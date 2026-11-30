<?php

return [
    [
        'id' => 'ibaas.webhooks.list',
        'service' => 'ibaas',
        'group' => 'webhooks',
        'group_label' => 'Webhooks & Auditoria',
        'name' => 'Listar webhooks configurados',
        'method' => 'GET',
        'endpoint' => '/v1/baas/webhooks',
        'mode' => 'read',
        'requires_kyc' => false,
        'is_onboarding' => false,
        'expected_statuses' => [
            200,
        ],
        'required_vars' => [],
        'in_transfers_mode' => false,
        'uses_progressive_amount' => false,
        'is_debit' => false,
    ],
    [
        'id' => 'ibaas.audits.search',
        'service' => 'ibaas',
        'group' => 'webhooks',
        'group_label' => 'Webhooks & Auditoria',
        'name' => 'Pesquisar logs de auditoria',
        'method' => 'POST',
        'endpoint' => '/v1/baas/audits/search',
        'mode' => 'read',
        'requires_kyc' => false,
        'is_onboarding' => false,
        'expected_statuses' => [
            200,
        ],
        'required_vars' => [],
        'body' => [],
        'in_transfers_mode' => false,
        'uses_progressive_amount' => false,
        'is_debit' => false,
    ],
];
