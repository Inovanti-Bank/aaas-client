<?php

return [
    [
        'id' => 'iaaas.transactions.bank_slip',
        'service' => 'iaaas',
        'group' => 'transactions',
        'group_label' => 'Transactions',
        'name' => 'Consultar boleto por código de barras',
        'method' => 'GET',
        'endpoint' => '/v1/aaas/transactions/bank-slip/{bar_code}',
        'mode' => 'read',
        'requires_kyc' => false,
        'is_onboarding' => false,
        'expected_statuses' => [
            200,
        ],
        'required_vars' => [
            'bar_code',
        ],
        'in_transfers_mode' => false,
        'uses_progressive_amount' => false,
        'is_debit' => false,
    ],
    [
        'id' => 'iaaas.transactions.list',
        'service' => 'iaaas',
        'group' => 'transactions',
        'group_label' => 'Transactions',
        'name' => 'Listar detalhes de transação',
        'method' => 'GET',
        'endpoint' => '/v1/aaas/transactions/list/{account_id}/{transaction_id}',
        'mode' => 'read',
        'requires_kyc' => false,
        'is_onboarding' => false,
        'expected_statuses' => [
            200,
        ],
        'required_vars' => [
            'account_id',
            'transaction_id',
        ],
        'in_transfers_mode' => true,
        'uses_progressive_amount' => false,
        'is_debit' => false,
    ],
    [
        'id' => 'iaaas.transactions.receipt',
        'service' => 'iaaas',
        'group' => 'transactions',
        'group_label' => 'Transactions',
        'name' => 'Obter comprovante de transação',
        'method' => 'GET',
        'endpoint' => '/v1/aaas/transactions/{account_id}/{transaction_id}/receipt',
        'mode' => 'read',
        'requires_kyc' => false,
        'is_onboarding' => false,
        'expected_statuses' => [
            200,
        ],
        'required_vars' => [
            'account_id',
            'transaction_id',
        ],
        'in_transfers_mode' => true,
        'uses_progressive_amount' => false,
        'is_debit' => false,
    ],
];
