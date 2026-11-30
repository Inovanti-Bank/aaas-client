<?php

return [
    '/v1/aaas/cash-out/{account_id}/bank-transfer' => [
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
    '/v1/aaas/cash-out/{account_id}/bank-slip-payment' => [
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
    '/v1/aaas/transaction-history-codes/create' => [
        'default_method' => 'POST',
        'methods' => [
            'POST' => [
                'query' => '',
                'body' => [
                    'code' => 9001,
                    'key' => 'CUSTOM_CODE_EXEMPLO',
                    'name' => 'Código Personalizado Exemplo',
                    'direction' => 'credit',
                    'description' => 'Descrição opcional',
                    'is_active' => true,
                ],
            ],
        ],
    ],
    '/v1/aaas/process/{account_id}/slips/{identifier}/webhook-simulation' => [
        'default_method' => 'POST',
        'methods' => [
            'POST' => [
                'query' => '',
                'body' => [
                    'event' => 'paid',
                    'simulation_data' => [
                        'paid_amount' => 10.00,
                    ],
                ],
            ],
        ],
    ],
];
