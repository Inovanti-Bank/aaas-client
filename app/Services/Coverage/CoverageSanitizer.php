<?php

namespace App\Services\Coverage;

class CoverageSanitizer
{
    private const SENSITIVE_HEADERS = [
        'authorization',
        'x-auth-token',
        'x-api-key',
        'cookie',
        'set-cookie',
        'x-csrf-token',
    ];

    private const SENSITIVE_KEYS = [
        'password',
        'password_confirmation',
        'old_password',
        'private_key',
        'api_key',
        'access_token',
        'refresh_token',
        'token',
        'base32secret',
        'pin',
        'secret',
    ];

    public function sanitizeHeaders(array $headers): array
    {
        $sanitized = [];

        foreach ($headers as $key => $value) {
            $normalizedKey = strtolower((string) $key);
            if (in_array($normalizedKey, self::SENSITIVE_HEADERS, true)) {
                $sanitized[$key] = $this->maskSecret($value);

                continue;
            }

            $sanitized[$key] = $value;
        }

        return $sanitized;
    }

    public function sanitizeData(mixed $data): mixed
    {
        if (! is_array($data)) {
            return $data;
        }

        $sanitized = [];
        foreach ($data as $key => $value) {
            if (is_string($key) && in_array(strtolower($key), self::SENSITIVE_KEYS, true)) {
                $sanitized[$key] = '***REDACTED***';

                continue;
            }

            $sanitized[$key] = is_array($value) ? $this->sanitizeData($value) : $value;
        }

        return $sanitized;
    }

    public function compactSuccessData(mixed $data, int $maxListItems = 15, int $maxStringLength = 500): mixed
    {
        if (is_string($data)) {
            if (strlen($data) > $maxStringLength && (str_starts_with($data, 'data:image/') || ! str_contains($data, ' '))) {
                return substr($data, 0, 80).sprintf('... [TRUNCATED %d chars]', strlen($data));
            }

            return $data;
        }

        if (! is_array($data)) {
            return $data;
        }

        if (array_is_list($data) && count($data) > $maxListItems) {
            $sliced = array_slice($data, 0, $maxListItems);
            $compacted = array_map(fn ($item) => $this->compactSuccessData($item, $maxListItems, $maxStringLength), $sliced);
            $compacted[] = [
                '_truncated' => true,
                'shown_items' => $maxListItems,
                'total_items' => count($data),
                'note' => 'Lista resumida para manter o relatório leve (resposta HTTP validada com sucesso).',
            ];

            return $compacted;
        }

        $compacted = [];
        foreach ($data as $key => $value) {
            $compacted[$key] = $this->compactSuccessData($value, $maxListItems, $maxStringLength);
        }

        return $compacted;
    }

    private function maskSecret(mixed $value): string
    {
        if (is_array($value)) {
            $value = implode(', ', array_map(static fn ($item) => (string) $item, $value));
        }

        $stringValue = (string) $value;
        if ($stringValue === '') {
            return '';
        }

        if (str_starts_with(strtolower($stringValue), 'bearer ')) {
            return 'Bearer ***REDACTED***';
        }

        return '***REDACTED***';
    }
}
