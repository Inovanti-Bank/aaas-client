<?php

namespace App\Services\Coverage;

use App\Exceptions\InvalidRequestBodyException;
use App\Exceptions\MissingIaaasCredentialsException;
use App\Services\ConsoleRequestService;
use App\Services\IaaasCredentialsService;
use App\Services\IbaasSessionService;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Request;
use Throwable;

class CoverageRunnerService
{
    public const CATEGORY_SUCCESS = 'success';

    public const CATEGORY_API_FAILURE = 'api_failure';

    public const CATEGORY_AUTOMATION_FAILURE = 'automation_failure';

    public function __construct(
        private readonly ConsoleRequestService $consoleRequestService,
        private readonly IbaasSessionService $ibaasSessionService,
        private readonly IaaasCredentialsService $iaaasCredentialsService,
        private readonly CoverageSanitizer $sanitizer,
        private readonly SyntheticDataGenerator $syntheticDataGenerator,
    ) {}

    public function getCatalog(): array
    {
        return config('coverage_catalog', [
            'iaaas' => [],
            'ibaas' => [],
        ]);
    }

    public function findTestDefinition(string $testId): ?array
    {
        foreach ($this->getCatalog() as $tests) {
            foreach ($tests as $test) {
                if (($test['id'] ?? null) === $testId) {
                    return $test;
                }
            }
        }

        return null;
    }

    public function runStep(Request $request, string $testId, array $config, array $context = []): array
    {
        $startedAt = microtime(true);
        $definition = $this->findTestDefinition($testId);

        if ($definition === null) {
            return $this->buildAutomationFailure(
                definition: [
                    'id' => $testId,
                    'service' => 'unknown',
                    'group' => 'unknown',
                    'group_label' => 'Desconhecido',
                    'name' => $testId,
                    'method' => 'GET',
                    'endpoint' => '',
                ],
                reason: "Caso de teste '{$testId}' não encontrado no catálogo de cobertura.",
                inputs: [],
                startedAt: $startedAt,
            );
        }

        $service = (string) $definition['service'];
        $baseUrl = trim((string) ($config['base_url'] ?? ''));

        $authCheckError = $this->validateServiceAuthentication($request, $service);
        if ($authCheckError !== null) {
            return $this->buildAutomationFailure(
                definition: $definition,
                reason: $authCheckError,
                inputs: ['service' => $service],
                startedAt: $startedAt,
            );
        }

        $maxAttempts = 1 + max(0, (int) ($definition['retry_on_failure'] ?? 0));
        $lastStepOutput = null;

        for ($attempt = 1; $attempt <= $maxAttempts; $attempt++) {
            $stepResult = $this->executeSingleAttempt(
                request: $request,
                definition: $definition,
                service: $service,
                baseUrl: $baseUrl,
                config: $config,
                context: $context,
                attempt: $attempt,
                maxAttempts: $maxAttempts,
                startedAt: $startedAt,
            );

            $lastStepOutput = $stepResult['output'];
            if ($stepResult['stop']) {
                return $lastStepOutput;
            }
        }

        return $lastStepOutput;
    }

    private function executeSingleAttempt(
        Request $request,
        array $definition,
        string $service,
        string $baseUrl,
        array $config,
        array $context,
        int $attempt,
        int $maxAttempts,
        float $startedAt,
    ): array {
        $variables = $this->buildVariables($config, $context);
        $missingVars = $this->findMissingVariables($definition['required_vars'] ?? [], $variables);

        if ($missingVars !== []) {
            $missingList = implode(', ', $missingVars);

            return [
                'stop' => true,
                'output' => $this->buildAutomationFailure(
                    definition: $definition,
                    reason: "Pré-requisito ausente para a automação: variável(is) obrigatória(s) não informada(s) ou não produzida(s) por passo anterior ({$missingList}).",
                    inputs: $this->sanitizer->sanitizeData($this->selectRelevantInputs($definition, $variables)),
                    startedAt: $startedAt,
                ),
            ];
        }

        $resolvedEndpoint = $this->interpolateString((string) $definition['endpoint'], $variables);
        $resolvedQuery = isset($definition['query'])
            ? $this->interpolateString((string) $definition['query'], $variables)
            : '';

        $resolvedBody = $this->resolveBody($definition, $variables);
        $encodedBody = $resolvedBody !== null
            ? json_encode($resolvedBody, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)
            : null;

        $inputsSnapshot = $this->sanitizer->sanitizeData([
            'config_vars' => $this->selectRelevantInputs($definition, $variables),
            'query_params' => $resolvedQuery,
            'endpoint_template' => $definition['endpoint'],
            'attempt' => $attempt,
            'max_attempts' => $maxAttempts,
        ]);

        try {
            $result = $this->consoleRequestService->send($request, [
                'service' => $service,
                'base_url' => $baseUrl !== '' ? $baseUrl : null,
                'endpoint' => $resolvedEndpoint,
                'method' => $definition['method'],
                'query_params' => $resolvedQuery !== '' ? $resolvedQuery : null,
                'body' => $encodedBody,
            ]);
        } catch (MissingIaaasCredentialsException|InvalidRequestBodyException $e) {
            return [
                'stop' => true,
                'output' => $this->buildAutomationFailure(
                    definition: $definition,
                    reason: $e->getMessage(),
                    inputs: $inputsSnapshot,
                    startedAt: $startedAt,
                    payload: $this->sanitizer->sanitizeData($resolvedBody),
                ),
            ];
        } catch (ConnectionException $e) {
            return [
                'stop' => false,
                'output' => [
                    'id' => $definition['id'],
                    'service' => $service,
                    'group' => $definition['group'],
                    'group_label' => $definition['group_label'],
                    'name' => $definition['name'],
                    'method' => $definition['method'],
                    'endpoint_template' => $definition['endpoint'],
                    'category' => self::CATEGORY_API_FAILURE,
                    'reason' => 'Falha de conexão ou timeout ao comunicar com a API: '.$e->getMessage(),
                    'status' => null,
                    'expected_statuses' => $definition['expected_statuses'] ?? [200],
                    'duration_ms' => $this->elapsedMs($startedAt),
                    'inputs' => $inputsSnapshot,
                    'route' => [
                        'method' => $definition['method'],
                        'url' => rtrim($baseUrl, '/').$resolvedEndpoint.($resolvedQuery !== '' ? '?'.$resolvedQuery : ''),
                        'endpoint' => $resolvedEndpoint,
                        'headers' => [],
                    ],
                    'payload' => $this->sanitizer->sanitizeData($resolvedBody),
                    'response' => [
                        'status' => null,
                        'headers' => [],
                        'body' => null,
                    ],
                    'extracted' => [],
                    'ibaas_session' => $this->ibaasSessionService->getSessionState($request),
                ],
            ];
        } catch (Throwable $e) {
            return [
                'stop' => true,
                'output' => $this->buildAutomationFailure(
                    definition: $definition,
                    reason: 'Erro interno no motor de automação: '.$e->getMessage(),
                    inputs: $inputsSnapshot,
                    startedAt: $startedAt,
                    payload: $this->sanitizer->sanitizeData($resolvedBody),
                ),
            ];
        }

        $status = (int) ($result['status'] ?? 0);
        $payloadData = $result['payload'] ?? [];
        $expectedStatuses = $definition['expected_statuses'] ?? [200];
        $passed = in_array($status, $expectedStatuses, true);

        $extracted = [];
        if ($passed && ! empty($definition['extract']) && is_array($payloadData['body'] ?? null)) {
            $extracted = $this->extractVariables($definition['extract'], $payloadData['body']);
        }

        $sentRequest = $payloadData['request'] ?? [];
        $sanitizedResponseBody = $this->sanitizer->sanitizeData($payloadData['body'] ?? $payloadData['raw'] ?? null);
        if ($passed) {
            $sanitizedResponseBody = $this->sanitizer->compactSuccessData($sanitizedResponseBody);
        }

        $attemptSuffix = $maxAttempts > 1 ? sprintf(' (tentativa %d/%d com dados distintos)', $attempt, $maxAttempts) : '';

        return [
            'stop' => $passed,
            'output' => [
                'id' => $definition['id'],
                'service' => $service,
                'group' => $definition['group'],
                'group_label' => $definition['group_label'],
                'name' => $definition['name'],
                'method' => $definition['method'],
                'endpoint_template' => $definition['endpoint'],
                'category' => $passed ? self::CATEGORY_SUCCESS : self::CATEGORY_API_FAILURE,
                'reason' => $passed
                    ? 'Resposta dentro do contrato esperado.'.$attemptSuffix
                    : sprintf('Status HTTP inesperado: recebido %d, esperado [%s].%s', $status, implode(', ', $expectedStatuses), $attemptSuffix),
                'status' => $status,
                'expected_statuses' => $expectedStatuses,
                'duration_ms' => $this->elapsedMs($startedAt),
                'inputs' => $inputsSnapshot,
                'route' => [
                    'method' => $sentRequest['method'] ?? $definition['method'],
                    'url' => $sentRequest['url'] ?? $resolvedEndpoint,
                    'endpoint' => $sentRequest['endpoint'] ?? $resolvedEndpoint,
                    'headers' => $this->sanitizer->sanitizeHeaders($sentRequest['headers'] ?? []),
                ],
                'payload' => $this->sanitizer->sanitizeData($sentRequest['body'] ?? $resolvedBody),
                'response' => [
                    'status' => $status,
                    'headers' => $this->sanitizer->sanitizeHeaders($payloadData['headers'] ?? []),
                    'body' => $sanitizedResponseBody,
                ],
                'extracted' => $extracted,
                'ibaas_session' => $payloadData['ibaas_session'] ?? $this->ibaasSessionService->getSessionState($request),
            ],
        ];
    }

    private function validateServiceAuthentication(Request $request, string $service): ?string
    {
        if ($service === ConsoleRequestService::SERVICE_IAAAS && ! $this->iaaasCredentialsService->hasKeys($request)) {
            return 'Credenciais do IAaaS não configuradas. Configure a API Key e a chave privada antes de executar os testes.';
        }

        if ($service === ConsoleRequestService::SERVICE_IBAAS && $this->ibaasSessionService->getToken($request) === '') {
            return 'Sessão do IBaaS não autenticada. Faça login na seção de configuração ou no console antes de executar os testes.';
        }

        return null;
    }

    private function buildVariables(array $config, array $context): array
    {
        $testAmount = isset($config['test_amount']) && is_numeric($config['test_amount'])
            ? (float) $config['test_amount']
            : 10.0;

        $defaults = [
            'start_date' => now()->subDays(30)->format('Y-m-d'),
            'end_date' => now()->format('Y-m-d'),
            'future_date' => now()->addDays(5)->format('Y-m-d'),
            'external_identifier' => $this->syntheticDataGenerator->generateExternalIdentifier(),
            'test_amount' => $testAmount,
            'test_amount_str' => (string) $testAmount,
            'pix_alias_type' => $config['pix_alias_type'] ?? 'EVP',
        ];

        $merged = array_merge($defaults, $context);
        foreach ($config as $key => $value) {
            if ($value !== null && $value !== '') {
                $merged[$key] = $value;
            }
        }

        return $merged;
    }

    private function findMissingVariables(array $requiredVars, array $variables): array
    {
        $missing = [];
        foreach ($requiredVars as $var) {
            if (! array_key_exists($var, $variables) || $variables[$var] === null || $variables[$var] === '') {
                $missing[] = $var;
            }
        }

        return $missing;
    }

    private function selectRelevantInputs(array $definition, array $variables): array
    {
        $keys = array_unique(array_merge(
            $definition['required_vars'] ?? [],
            ['start_date', 'end_date', 'test_amount']
        ));

        $selected = [];
        foreach ($keys as $key) {
            if (array_key_exists($key, $variables) && $variables[$key] !== '') {
                $selected[$key] = $variables[$key];
            }
        }

        return $selected;
    }

    private function resolveBody(array $definition, array $variables): ?array
    {
        if (! empty($definition['body_generator'])) {
            return $this->syntheticDataGenerator->generateBody((string) $definition['body_generator']);
        }

        if (! array_key_exists('body', $definition)) {
            return null;
        }

        return $this->interpolateArray($definition['body'], $variables);
    }

    private function interpolateArray(array $data, array $variables): array
    {
        $resolved = [];
        foreach ($data as $key => $value) {
            if (is_array($value)) {
                $resolved[$key] = $this->interpolateArray($value, $variables);

                continue;
            }

            if (is_string($value) && preg_match('/^\{([a-zA-Z0-9_]+)\}$/', $value, $matches)) {
                $varName = $matches[1];
                $resolvedValue = $variables[$varName] ?? $value;
                if ($varName === 'qr_value' && is_numeric($resolvedValue)) {
                    $resolvedValue = (float) $resolvedValue;
                }
                $resolved[$key] = $resolvedValue;

                continue;
            }

            $resolved[$key] = is_string($value)
                ? $this->interpolateString($value, $variables)
                : $value;
        }

        return $resolved;
    }

    private function interpolateString(string $template, array $variables): string
    {
        return (string) preg_replace_callback('/\{([a-zA-Z0-9_]+)\}/', static function (array $matches) use ($variables) {
            $name = $matches[1];
            if (! array_key_exists($name, $variables) || $variables[$name] === null) {
                return $matches[0];
            }

            return (string) $variables[$name];
        }, $template);
    }

    private function extractVariables(array $extractMap, array $responseBody): array
    {
        $extracted = [];

        foreach ($extractMap as $varName => $paths) {
            foreach ((array) $paths as $path) {
                $value = data_get($responseBody, $path);
                if (is_scalar($value) && (string) $value !== '') {
                    $extracted[$varName] = (string) $value;
                    break;
                }
            }
        }

        return $extracted;
    }

    private function buildAutomationFailure(
        array $definition,
        string $reason,
        array $inputs,
        float $startedAt,
        mixed $payload = null,
    ): array {
        return [
            'id' => $definition['id'],
            'service' => $definition['service'],
            'group' => $definition['group'],
            'group_label' => $definition['group_label'],
            'name' => $definition['name'],
            'method' => $definition['method'],
            'endpoint_template' => $definition['endpoint'],
            'category' => self::CATEGORY_AUTOMATION_FAILURE,
            'reason' => $reason,
            'status' => null,
            'expected_statuses' => $definition['expected_statuses'] ?? [200],
            'duration_ms' => $this->elapsedMs($startedAt),
            'inputs' => $inputs,
            'route' => [
                'method' => $definition['method'],
                'url' => $definition['endpoint'],
                'endpoint' => $definition['endpoint'],
                'headers' => [],
            ],
            'payload' => $payload,
            'response' => [
                'status' => null,
                'headers' => [],
                'body' => null,
            ],
            'extracted' => [],
        ];
    }

    private function elapsedMs(float $startedAt): int
    {
        return (int) round((microtime(true) - $startedAt) * 1000);
    }
}
