<?php

return [
    [
        'id' => 'ibaas.auth.me',
        'service' => 'ibaas',
        'group' => 'auth',
        'group_label' => 'Autenticação',
        'name' => 'Consultar perfil autenticado (/v1/auth/me)',
        'method' => 'GET',
        'endpoint' => '/v1/auth/me',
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
];
