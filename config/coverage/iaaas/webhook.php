<?php

return [
    [
        'id' => 'iaaas.webhook.get',
        'service' => 'iaaas',
        'group' => 'webhooks',
        'group_label' => 'Webhook',
        'name' => 'Consultar webhook da conta',
        'method' => 'GET',
        'endpoint' => '/v1/aaas/webhook/{account_id}',
        'mode' => 'read',
        'requires_kyc' => false,
        'is_onboarding' => false,
        'expected_statuses' => [
            200,
            404,
        ],
        'required_vars' => [
            'account_id',
        ],
        'in_transfers_mode' => false,
        'uses_progressive_amount' => false,
        'is_debit' => false,
    ],
    [
        'id' => 'iaaas.webhook.create',
        'service' => 'iaaas',
        'group' => 'webhooks',
        'group_label' => 'Webhook',
        'name' => 'Cadastrar webhook da conta',
        'method' => 'POST',
        'endpoint' => '/v1/aaas/webhook/{account_id}',
        'mode' => 'write',
        'requires_kyc' => false,
        'is_onboarding' => false,
        'expected_statuses' => [
            200,
            201,
        ],
        'required_vars' => [
            'account_id',
            'webhook_url',
        ],
        'body' => [
            'callback_address' => '{webhook_url}',
        ],
        'in_transfers_mode' => false,
        'uses_progressive_amount' => false,
        'is_debit' => false,
    ],
    [
        'id' => 'iaaas.webhook.update',
        'service' => 'iaaas',
        'group' => 'webhooks',
        'group_label' => 'Webhook',
        'name' => 'Atualizar webhook da conta',
        'method' => 'PUT',
        'endpoint' => '/v1/aaas/webhook/{account_id}',
        'mode' => 'write',
        'requires_kyc' => false,
        'is_onboarding' => false,
        'expected_statuses' => [
            200,
        ],
        'required_vars' => [
            'account_id',
            'webhook_url',
        ],
        'body' => [
            'callback_address' => '{webhook_url}',
        ],
        'in_transfers_mode' => false,
        'uses_progressive_amount' => false,
        'is_debit' => false,
    ],
];
