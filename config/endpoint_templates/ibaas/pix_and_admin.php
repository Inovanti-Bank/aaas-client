<?php

return [
    '/v1/baas/pix/{account_id}/aliases' => [
        'default_method' => 'GET',
        'methods' => [
            'GET' => [
                'query' => '',
                'body' => null,
            ],
            'POST' => [
                'query' => '',
                'body' => [
                    'external_identifier' => '{{external_identifier}}',
                    'type' => 'EVP',
                ],
            ],
        ],
    ],
    '/v1/baas/pix/{account_id}/returns/{transaction_id}' => [
        'default_method' => 'POST',
        'methods' => [
            'POST' => [
                'query' => '',
                'body' => [
                    'external_identifier' => '{{external_identifier}}',
                    'amount' => 10.00,
                    'return_reason_code' => 'MD06',
                    'return_type' => 'TransactionValue',
                ],
            ],
        ],
    ],
    '/v1/baas/webhooks' => [
        'default_method' => 'GET',
        'methods' => [
            'GET' => [
                'query' => '',
                'body' => null,
            ],
            'POST' => [
                'query' => '',
                'body' => [
                    'type' => 'transaction',
                    'hosts' => ['https://webhook.site/seu-endpoint'],
                    'events' => [],
                ],
            ],
        ],
    ],
    '/v1/baas/limits/update/request' => [
        'default_method' => 'POST',
        'methods' => [
            'POST' => [
                'query' => '',
                'body' => [
                    'account_uuid' => '{{account_id}}',
                    'limit_type' => 'DAILY',
                    'transaction_type' => 'PIX',
                    'limit_value' => 5000,
                    'limit_time_init' => '06:00',
                    'limit_time_end' => '20:00',
                ],
            ],
        ],
    ],
];
