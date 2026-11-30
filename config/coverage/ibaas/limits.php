<?php

return [
    [
        'id' => 'ibaas.limits.get',
        'service' => 'ibaas',
        'group' => 'limits',
        'group_label' => 'Limits',
        'name' => 'Consultar limites da conta',
        'method' => 'GET',
        'endpoint' => '/v1/baas/limits/{account_id}',
        'mode' => 'read',
        'requires_kyc' => true,
        'is_onboarding' => false,
        'expected_statuses' => [
            200,
        ],
        'required_vars' => [
            'account_id',
        ],
        'in_transfers_mode' => false,
        'uses_progressive_amount' => false,
        'is_debit' => false,
    ],
    [
        'id' => 'ibaas.limits.requests_search',
        'service' => 'ibaas',
        'group' => 'limits',
        'group_label' => 'Limits',
        'name' => 'Pesquisar solicitações de alteração de limite',
        'method' => 'POST',
        'endpoint' => '/v1/baas/limits/update-requests/search',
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
