<?php

return [
    [
        'id' => 'ibaas.history_codes.list',
        'service' => 'ibaas',
        'group' => 'history_codes',
        'group_label' => 'Transaction History Codes',
        'name' => 'Listar códigos de histórico de transação',
        'method' => 'GET',
        'endpoint' => '/v1/baas/transaction-history-codes',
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
