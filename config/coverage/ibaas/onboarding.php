<?php

return [
    [
        'id' => 'ibaas.onboarding.create_account',
        'service' => 'ibaas',
        'group' => 'onboarding',
        'group_label' => 'Onboarding / Criação de Conta',
        'name' => 'Criar nova conta PF (dados sintéticos)',
        'method' => 'POST',
        'endpoint' => '/v1/baas/account',
        'mode' => 'write',
        'requires_kyc' => false,
        'is_onboarding' => true,
        'retry_on_failure' => 2,
        'expected_statuses' => [
            200,
            201,
        ],
        'required_vars' => [],
        'body_generator' => 'ibaas_onboarding_pf',
        'extract' => [
            'created_account_uuid' => [
                'account_uuid',
                'data.account_uuid',
                'uuid',
                'data.uuid',
                'account_id',
                'data.account_id',
            ],
        ],
        'in_transfers_mode' => false,
        'uses_progressive_amount' => false,
        'is_debit' => false,
    ],
    [
        'id' => 'ibaas.onboarding.get_created',
        'service' => 'ibaas',
        'group' => 'onboarding',
        'group_label' => 'Onboarding / Criação de Conta',
        'name' => 'Consultar conta recém-criada',
        'method' => 'GET',
        'endpoint' => '/v1/baas/account/{created_account_uuid}',
        'mode' => 'write',
        'requires_kyc' => false,
        'is_onboarding' => true,
        'expected_statuses' => [
            200,
        ],
        'required_vars' => [
            'created_account_uuid',
        ],
        'in_transfers_mode' => false,
        'uses_progressive_amount' => false,
        'is_debit' => false,
    ],
];
