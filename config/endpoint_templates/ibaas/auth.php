<?php

return [
    '/v1/auth/login' => [
        'default_method' => 'POST',
        'methods' => [
            'POST' => [
                'query' => '',
                'body' => [
                    'username' => '{{username}}',
                    'password' => '{{password}}',
                ],
            ],
        ],
    ],
    '/v1/auth/login-2fa' => [
        'default_method' => 'POST',
        'methods' => [
            'POST' => [
                'query' => '',
                'body' => [
                    'two_factor_id' => '{{two_factor_id}}',
                    'code' => '123456',
                ],
            ],
        ],
    ],
    '/v1/auth/login-webhook' => [
        'default_method' => 'POST',
        'methods' => [
            'POST' => [
                'query' => '',
                'body' => [
                    'grant_type' => 'client_credentials',
                    'scope' => null,
                ],
            ],
        ],
    ],
    '/v1/auth/refresh' => [
        'default_method' => 'POST',
        'methods' => [
            'POST' => [
                'query' => '',
                'body' => [
                    'refresh_token' => '{{refresh_token}}',
                ],
            ],
        ],
    ],
    '/v1/auth/logout' => [
        'default_method' => 'POST',
        'methods' => [
            'POST' => [
                'query' => '',
                'body' => null,
            ],
        ],
    ],
    '/v1/auth/forgot-password' => [
        'default_method' => 'POST',
        'methods' => [
            'POST' => [
                'query' => '',
                'body' => [
                    'username' => 'usuario@dominio.com',
                ],
            ],
        ],
    ],
    '/v1/auth/update-password' => [
        'default_method' => 'POST',
        'methods' => [
            'POST' => [
                'query' => '',
                'body' => [
                    'old_password' => '{{current_password}}',
                    'password' => '{{new_password}}',
                    'password_confirmation' => '{{new_password}}',
                ],
            ],
        ],
    ],
];
