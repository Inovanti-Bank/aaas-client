<?php

return [
    [
        'id' => 'iaaas.history_codes.list',
        'service' => 'iaaas',
        'group' => 'history_codes',
        'group_label' => 'Transaction History Codes',
        'name' => 'Listar códigos de histórico de transação',
        'method' => 'GET',
        'endpoint' => '/v1/aaas/transaction-history-codes',
        'mode' => 'read',
        'requires_kyc' => false,
        'is_onboarding' => false,
        'expected_statuses' => [
            200,
        ],
        'required_vars' => [],
        'extract' => [
            'history_code_uuid' => [
                'data.0.uuid',
                '0.uuid',
            ],
        ],
        'in_transfers_mode' => false,
        'uses_progressive_amount' => false,
        'is_debit' => false,
    ],
    [
        'id' => 'iaaas.history_codes.get',
        'service' => 'iaaas',
        'group' => 'history_codes',
        'group_label' => 'Transaction History Codes',
        'name' => 'Consultar código de histórico por UUID',
        'method' => 'GET',
        'endpoint' => '/v1/aaas/transaction-history-codes/{history_code_uuid}',
        'mode' => 'read',
        'requires_kyc' => false,
        'is_onboarding' => false,
        'expected_statuses' => [
            200,
        ],
        'required_vars' => [
            'history_code_uuid',
        ],
        'in_transfers_mode' => false,
        'uses_progressive_amount' => false,
        'is_debit' => false,
    ],
];
