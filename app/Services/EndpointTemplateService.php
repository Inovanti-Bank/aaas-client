<?php

namespace App\Services;

use App\Services\Coverage\SyntheticDataGenerator;

class EndpointTemplateService
{
    public function __construct(
        private readonly SyntheticDataGenerator $syntheticDataGenerator,
    ) {}

    public function getTemplatesByService(): array
    {
        $catalog = config('coverage_catalog', ['iaaas' => [], 'ibaas' => []]);
        $explicit = config('endpoint_templates', ['iaaas' => [], 'ibaas' => []]);

        $result = [
            'iaaas' => [],
            'ibaas' => [],
        ];

        foreach (['iaaas', 'ibaas'] as $service) {
            foreach ($catalog[$service] ?? [] as $item) {
                $endpoint = $this->normalizeConsoleEndpoint((string) ($item['endpoint'] ?? ''));
                $method = strtoupper((string) ($item['method'] ?? 'GET'));
                if ($endpoint === '') {
                    continue;
                }

                $query = isset($item['query'])
                    ? $this->formatPlaceholders((string) $item['query'])
                    : '';

                $body = null;
                if (! empty($item['body_generator'])) {
                    $body = $this->syntheticDataGenerator->generateBody((string) $item['body_generator']);
                } elseif (array_key_exists('body', $item) && is_array($item['body'])) {
                    $body = $this->formatBodyPlaceholders($item['body']);
                }

                if (! isset($result[$service][$endpoint])) {
                    $result[$service][$endpoint] = [
                        'default_method' => $method,
                        'methods' => [],
                    ];
                }

                $result[$service][$endpoint]['methods'][$method] = [
                    'query' => $query,
                    'body' => $body,
                ];
            }

            foreach ($explicit[$service] ?? [] as $endpoint => $block) {
                $normalized = '/'.ltrim((string) $endpoint, '/');
                if (! isset($result[$service][$normalized])) {
                    $result[$service][$normalized] = $block;

                    continue;
                }

                if (! empty($block['default_method'])) {
                    $result[$service][$normalized]['default_method'] = strtoupper((string) $block['default_method']);
                }

                foreach ($block['methods'] ?? [] as $method => $methodSpec) {
                    $result[$service][$normalized]['methods'][strtoupper((string) $method)] = $methodSpec;
                }
            }
        }

        return $result;
    }

    private function normalizeConsoleEndpoint(string $endpoint): string
    {
        $normalized = '/'.ltrim($endpoint, '/');

        return str_replace(
            [
                '{secondary_account_id}',
                '{created_account_uuid}',
                '{internal_transfer_id}',
                '{pix_transaction_id}',
                '{history_code_uuid}',
                '{payer_uuid}',
            ],
            [
                '{account_id}',
                '{uuid}',
                '{transaction_id}',
                '{transaction_id}',
                '{uuid}',
                '{uuid}',
            ],
            $normalized
        );
    }

    private function formatPlaceholders(string $value): string
    {
        $today = now()->format('Y-m-d');
        $start = now()->subDays(30)->format('Y-m-d');
        $future = now()->addDays(5)->format('Y-m-d');

        $replaced = str_replace(
            ['{start_date}', '{end_date}', '{future_date}', '{test_amount}', '{test_amount_str}'],
            [$start, $today, $future, '10.00', '10.00'],
            $value
        );

        return (string) preg_replace('/(?<!\{)\{([a-zA-Z0-9_]+)\}(?!\})/', '{{$1}}', $replaced);
    }

    private function formatBodyPlaceholders(array $body): array
    {
        $formatted = [];
        foreach ($body as $key => $value) {
            if (is_array($value)) {
                $formatted[$key] = $this->formatBodyPlaceholders($value);

                continue;
            }

            if ($value === '{test_amount}' || $value === '{qr_value}') {
                $formatted[$key] = 10.00;

                continue;
            }

            if ($value === '{test_amount_str}') {
                $formatted[$key] = '10.00';

                continue;
            }

            if ($value === '{external_identifier}') {
                $formatted[$key] = '{{external_identifier}}';

                continue;
            }

            if ($value === '{pix_alias_type}') {
                $formatted[$key] = 'EVP';

                continue;
            }

            $formatted[$key] = is_string($value)
                ? $this->formatPlaceholders($value)
                : $value;
        }

        return $formatted;
    }
}
