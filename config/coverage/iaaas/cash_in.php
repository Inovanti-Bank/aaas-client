<?php

return [
    [
        'id' => 'iaaas.cash_in.pix_static_qr',
        'service' => 'iaaas',
        'group' => 'cash_in',
        'group_label' => 'Cash In',
        'name' => 'Gerar QR Code Pix estático',
        'method' => 'POST',
        'endpoint' => '/v1/aaas/cash-in/{account_id}/pix/static-qr-code',
        'mode' => 'write',
        'requires_kyc' => false,
        'is_onboarding' => false,
        'expected_statuses' => [
            200,
            201,
        ],
        'required_vars' => [
            'account_id',
            'pix_alias',
        ],
        'body' => [
            'external_identifier' => '{external_identifier}',
            'alias' => '{pix_alias}',
            'alias_type' => '{pix_alias_type}',
            'amount' => '{test_amount}',
        ],
        'extract' => [
            'qr_code' => [
                'details.text_content',
                'qr_code',
                'text_content',
                'emv',
                'data.details.text_content',
                'data.qr_code',
                'data.text_content',
                'data.emv',
            ],
            'qr_txid' => [
                'details.reference',
                'data.details.reference',
            ],
            'qr_value' => [
                'total_amount',
                'data.total_amount',
            ],
        ],
        'in_transfers_mode' => true,
        'uses_progressive_amount' => true,
        'is_debit' => false,
    ],
    [
        'id' => 'iaaas.cash_in.pix_dynamic_qr',
        'service' => 'iaaas',
        'group' => 'cash_in',
        'group_label' => 'Cash In',
        'name' => 'Gerar QR Code Pix dinâmico',
        'method' => 'POST',
        'endpoint' => '/v1/aaas/cash-in/{account_id}/pix/dynamic-qr-code',
        'mode' => 'write',
        'requires_kyc' => false,
        'is_onboarding' => false,
        'expected_statuses' => [
            200,
            201,
        ],
        'required_vars' => [
            'account_id',
            'pix_alias',
        ],
        'body' => [
            'external_identifier' => '{external_identifier}',
            'total_amount' => '{test_amount}',
            'expiration' => 3600,
            'alias' => '{pix_alias}',
            'recipients' => [
                [
                    'account_id' => '{account_id}',
                    'amount' => '{test_amount}',
                    'currency' => 'BRL',
                ],
            ],
        ],
        'extract' => [
            'qr_code' => [
                'details.text_content',
                'qr_code',
                'text_content',
                'emv',
                'data.details.text_content',
                'data.qr_code',
                'data.text_content',
                'data.emv',
            ],
            'qr_txid' => [
                'details.reference',
                'data.details.reference',
            ],
            'qr_value' => [
                'total_amount',
                'data.total_amount',
            ],
        ],
        'in_transfers_mode' => true,
        'uses_progressive_amount' => true,
        'is_debit' => false,
    ],
    [
        'id' => 'iaaas.cash_in.deposit',
        'service' => 'iaaas',
        'group' => 'cash_in',
        'group_label' => 'Cash In',
        'name' => 'Criar depósito em conta',
        'method' => 'POST',
        'endpoint' => '/v1/aaas/cash-in/deposit',
        'mode' => 'full',
        'requires_kyc' => false,
        'is_onboarding' => false,
        'expected_statuses' => [
            200,
            201,
        ],
        'required_vars' => [
            'account_id',
        ],
        'body' => [
            'external_identifier' => '{external_identifier}',
            'recipients' => [
                [
                    'account_id' => '{account_id}',
                    'amount' => '{test_amount}',
                    'currency' => 'BRL',
                ],
            ],
        ],
        'extract' => [
            'transaction_id' => [
                'transaction_id',
                'data.transaction_id',
            ],
        ],
        'in_transfers_mode' => true,
        'uses_progressive_amount' => true,
        'is_debit' => false,
    ],
];
