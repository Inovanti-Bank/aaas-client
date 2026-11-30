<?php

return [
    '/v1/baas/cash-in/deposit' => [
        'default_method' => 'POST',
        'methods' => [
            'POST' => [
                'query' => '',
                'body' => [
                    'external_identifier' => '{{external_identifier}}',
                    'recipients' => [
                        [
                            'account_id' => '{{account_id}}',
                            'amount' => 10.00,
                            'currency' => 'BRL',
                            'recipient_comment' => 'Depósito de teste',
                        ],
                    ],
                ],
            ],
        ],
    ],
    '/v1/baas/cash-in/bank-slip' => [
        'default_method' => 'POST',
        'methods' => [
            'POST' => [
                'query' => '',
                'body' => [
                    'external_identifier' => '{{external_identifier}}',
                    'bank' => '001',
                    'shopper_statement' => 'Boleto de teste',
                    'accounting_method' => 'DEFAULT',
                    'recipients' => [
                        [
                            'account_id' => '{{account_id}}',
                            'amount' => 10.00,
                            'currency' => 'BRL',
                        ],
                    ],
                ],
            ],
        ],
    ],
    '/v1/baas/cash-out/{account_id}/bank-transfer' => [
        'default_method' => 'POST',
        'methods' => [
            'POST' => [
                'query' => '',
                'body' => [
                    'external_identifier' => '{{external_identifier}}',
                    'total_amount' => 10.00,
                    'currency' => 'BRL',
                    'bank' => '001',
                    'branch' => '0001',
                    'account' => '123456',
                    'account_type' => 'CC',
                    'recipient_name' => 'Nome Destinatário',
                    'tax_id_number' => '12345678901',
                ],
            ],
        ],
    ],
    '/v1/baas/cash-out/{account_id}/bank-slip-payment' => [
        'default_method' => 'POST',
        'methods' => [
            'POST' => [
                'query' => '',
                'body' => [
                    'external_identifier' => '{{external_identifier}}',
                    'total_amount' => 10.00,
                    'barcode' => '{{bar_code}}',
                    'due_date' => '2026-12-10',
                    'sender_comment' => 'Pagamento de boleto',
                ],
            ],
        ],
    ],
    '/v1/baas/cash-out/{account_id}/utilities-payment' => [
        'default_method' => 'POST',
        'methods' => [
            'POST' => [
                'query' => '',
                'body' => [
                    'external_identifier' => '{{external_identifier}}',
                    'total_amount' => 10.00,
                    'currency' => 'BRL',
                    'typeable_line' => '{{typeable_line}}',
                    'due_date' => '2026-12-10',
                    'sender_comment' => 'Pagamento de conta de consumo',
                ],
            ],
        ],
    ],
];
