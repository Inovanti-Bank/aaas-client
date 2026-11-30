<?php

namespace Tests\Feature;

use Illuminate\Http\Client\Request as HttpClientRequest;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class CoverageRunnerTest extends TestCase
{
    private function generateEcPrivateKeyPem(): string
    {
        $res = openssl_pkey_new([
            'private_key_type' => OPENSSL_KEYTYPE_EC,
            'curve_name' => 'secp521r1',
        ]);
        openssl_pkey_export($res, $pem);

        return $pem;
    }

    public function test_console_page_renders_coverage_tab_and_print_container(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('Teste de Cobertura');
        $response->assertSee('id="coveragePanel"', false);
        $response->assertSee('id="covPrerequisitesSection"', false);
        $response->assertSee('id="coverageExportJsonBtn"', false);
        $response->assertSee('id="covModesModal"', false);
        $response->assertSee('id="covTwoFactorModal"', false);
        $response->assertSee('id="restoreTemplateBtn"', false);
        $response->assertSee('endpointTemplates', false);
        $response->assertSee('Ver endpoints por modo');
        $response->assertSee('Pré-requisitos e Condições para Sucesso dos Testes');
        $response->assertSee('id="coveragePrintReport"', false);
        $response->assertSee('coverageRunStepUrl', false);
    }

    public function test_iaaas_step_succeeds_extracts_context_and_masks_sensitive_headers(): void
    {
        Http::fake([
            'https://homolog-iaaas.example.com/v1/aaas/account/acc-123' => Http::response([
                'uuid' => 'acc-123',
                'agency' => '0001',
                'account_number' => '123456',
                'taxid_number' => '12345678901',
                'access_token' => 'secret-leak-should-be-masked',
            ], 200),
        ]);

        $response = $this->withSession([
            'iaaas_api_key' => 'my-secret-api-key',
            'iaaas_private_key' => $this->generateEcPrivateKeyPem(),
        ])->postJson('/coverage/run-step', [
            'test_id' => 'iaaas.account.get',
            'config' => [
                'base_url' => 'https://homolog-iaaas.example.com',
                'account_id' => 'acc-123',
            ],
            'context' => [],
        ]);

        $response->assertOk();
        $response->assertJsonPath('category', 'success');
        $response->assertJsonPath('status', 200);
        $response->assertJsonPath('extracted.agency', '0001');
        $response->assertJsonPath('extracted.account_number', '123456');
        $response->assertJsonPath('extracted.tax_id_number', '12345678901');
        $response->assertJsonPath('route.headers.X-api-key', '***REDACTED***');
        $response->assertJsonPath('route.headers.X-auth-token', 'Bearer ***REDACTED***');
        $response->assertJsonPath('response.body.access_token', '***REDACTED***');
    }

    public function test_unexpected_http_status_is_classified_as_api_failure(): void
    {
        Http::fake([
            'https://homolog-iaaas.example.com/v1/aaas/account/acc-123/balance' => Http::response([
                'message' => 'Internal error',
            ], 500),
        ]);

        $response = $this->withSession([
            'iaaas_api_key' => 'my-secret-api-key',
            'iaaas_private_key' => $this->generateEcPrivateKeyPem(),
        ])->postJson('/coverage/run-step', [
            'test_id' => 'iaaas.account.balance',
            'config' => [
                'base_url' => 'https://homolog-iaaas.example.com',
                'account_id' => 'acc-123',
            ],
        ]);

        $response->assertOk();
        $response->assertJsonPath('category', 'api_failure');
        $response->assertJsonPath('status', 500);
    }

    public function test_missing_required_variable_is_classified_as_automation_failure(): void
    {
        Http::fake();

        $response = $this->withSession([
            'iaaas_api_key' => 'my-secret-api-key',
            'iaaas_private_key' => $this->generateEcPrivateKeyPem(),
        ])->postJson('/coverage/run-step', [
            'test_id' => 'iaaas.account.get',
            'config' => [
                'base_url' => 'https://homolog-iaaas.example.com',
            ],
        ]);

        $response->assertOk();
        $response->assertJsonPath('category', 'automation_failure');
        Http::assertNothingSent();
    }

    public function test_ibaas_onboarding_generates_synthetic_payload_and_extracts_account_uuid(): void
    {
        Http::fake([
            'https://homolog-ibaas.example.com/v1/baas/account' => Http::response([
                'uuid' => 'new-acc-uuid-999',
                'status' => 'PENDING_KYC',
            ], 201),
        ]);

        $response = $this->withSession([
            'ibaas.token' => 'valid-ibaas-token',
        ])->postJson('/coverage/run-step', [
            'test_id' => 'ibaas.onboarding.create_account',
            'config' => [
                'base_url' => 'https://homolog-ibaas.example.com',
            ],
        ]);

        $response->assertOk();
        $response->assertJsonPath('category', 'success');
        $response->assertJsonPath('status', 201);
        $response->assertJsonPath('extracted.created_account_uuid', 'new-acc-uuid-999');
        $response->assertJsonPath('route.headers.Authorization', 'Bearer ***REDACTED***');

        Http::assertSent(function (HttpClientRequest $request) {
            $body = json_decode($request->body(), true);

            return $request->url() === 'https://homolog-ibaas.example.com/v1/baas/account'
                && ($body['person_type'] ?? null) === 'PERSON'
                && preg_match('/^\d{11}$/', (string) ($body['taxid_number'] ?? '')) === 1
                && ! empty($body['documents'])
                && ($body['physical_detail']['marital_status'] ?? null) === 'single'
                && in_array($body['physical_detail']['gender'] ?? null, ['M', 'F'], true)
                && ($body['physical_detail']['financial_statistic'] ?? null) === 4600;
        });
    }

    public function test_ibaas_onboarding_retries_with_new_documents_and_extracts_account_uuid(): void
    {
        $seenCpfs = [];

        Http::fake([
            'https://homolog-ibaas.example.com/v1/baas/account' => function (HttpClientRequest $request) use (&$seenCpfs) {
                $body = json_decode($request->body(), true);
                $seenCpfs[] = $body['taxid_number'] ?? '';

                if (count($seenCpfs) < 3) {
                    return Http::response(['message' => 'CPF já utilizado'], 422);
                }

                return Http::response(['account_uuid' => 'created-uuid-attempt-3'], 201);
            },
        ]);

        $response = $this->withSession([
            'ibaas.token' => 'valid-ibaas-token',
        ])->postJson('/coverage/run-step', [
            'test_id' => 'ibaas.onboarding.create_account',
            'config' => [
                'base_url' => 'https://homolog-ibaas.example.com',
            ],
        ]);

        $response->assertOk();
        $response->assertJsonPath('category', 'success');
        $response->assertJsonPath('status', 201);
        $response->assertJsonPath('extracted.created_account_uuid', 'created-uuid-attempt-3');
        $response->assertJsonPath('inputs.attempt', 3);
        $this->assertCount(3, $seenCpfs);
        $this->assertCount(3, array_unique($seenCpfs));
    }

    public function test_large_list_response_is_compacted_on_success(): void
    {
        $psps = [];
        for ($i = 1; $i <= 30; $i++) {
            $psps[] = ['id' => (string) $i, 'name' => "Bank {$i}"];
        }

        Http::fake([
            'https://homolog-ibaas.example.com/v1/baas/pix/BRA/psps' => Http::response($psps, 200),
        ]);

        $response = $this->withSession([
            'ibaas.token' => 'valid-ibaas-token',
        ])->postJson('/coverage/run-step', [
            'test_id' => 'ibaas.pix.psps',
            'config' => [
                'base_url' => 'https://homolog-ibaas.example.com',
            ],
        ]);

        $response->assertOk();
        $response->assertJsonPath('category', 'success');
        $response->assertJsonCount(16, 'response.body');
        $response->assertJsonPath('response.body.15._truncated', true);
        $response->assertJsonPath('response.body.15.total_items', 30);
    }

    public function test_ibaas_step_without_session_returns_automation_failure(): void
    {
        Http::fake();

        $response = $this->postJson('/coverage/run-step', [
            'test_id' => 'ibaas.auth.me',
            'config' => [
                'base_url' => 'https://homolog-ibaas.example.com',
            ],
        ]);

        $response->assertOk();
        $response->assertJsonPath('category', 'automation_failure');
        Http::assertNothingSent();
    }
}
