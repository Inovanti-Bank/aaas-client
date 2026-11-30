<?php

return [
    [
        'id' => 'ibaas.process.batches_list',
        'service' => 'ibaas',
        'group' => 'batches_billings',
        'group_label' => 'Batches & Billings',
        'name' => 'Listar lotes de processamento',
        'method' => 'POST',
        'endpoint' => '/v1/baas/process/{account_id}/batches',
        'mode' => 'read',
        'requires_kyc' => true,
        'is_onboarding' => false,
        'expected_statuses' => [
            200,
        ],
        'required_vars' => [
            'account_id',
        ],
        'body' => [],
        'extract' => [
            'batch_uuid' => [
                'data.0.uuid',
                '0.uuid',
                'items.0.uuid',
            ],
        ],
        'in_transfers_mode' => false,
        'uses_progressive_amount' => false,
        'is_debit' => false,
    ],
    [
        'id' => 'ibaas.process.billings_list',
        'service' => 'ibaas',
        'group' => 'batches_billings',
        'group_label' => 'Batches & Billings',
        'name' => 'Listar cobranças (billings)',
        'method' => 'POST',
        'endpoint' => '/v1/baas/process/{account_id}/billings',
        'mode' => 'read',
        'requires_kyc' => true,
        'is_onboarding' => false,
        'expected_statuses' => [
            200,
        ],
        'required_vars' => [
            'account_id',
        ],
        'body' => [],
        'extract' => [
            'slip_uuid' => [
                'data.0.uuid',
                '0.uuid',
                'items.0.uuid',
            ],
        ],
        'in_transfers_mode' => false,
        'uses_progressive_amount' => false,
        'is_debit' => false,
    ],
    [
        'id' => 'ibaas.charge_report.search',
        'service' => 'ibaas',
        'group' => 'batches_billings',
        'group_label' => 'Batches & Billings',
        'name' => 'Consultar relatório de cobranças',
        'method' => 'POST',
        'endpoint' => '/v1/baas/charge-report/search',
        'mode' => 'read',
        'requires_kyc' => true,
        'is_onboarding' => false,
        'expected_statuses' => [
            200,
        ],
        'required_vars' => [
            'account_id',
        ],
        'body' => [
            'account_id' => '{account_id}',
        ],
        'in_transfers_mode' => false,
        'uses_progressive_amount' => false,
        'is_debit' => false,
    ],
];
