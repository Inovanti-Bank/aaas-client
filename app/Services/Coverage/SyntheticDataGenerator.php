<?php

namespace App\Services\Coverage;

use Illuminate\Support\Str;

class SyntheticDataGenerator
{
    private const SAMPLE_PNG_BASE64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=';

    private const FIRST_NAMES = [
        'Lucas', 'Gabriel', 'Mateus', 'Rafael', 'Bruno', 'Felipe', 'Gustavo', 'Thiago',
        'Mariana', 'Camila', 'Beatriz', 'Larissa', 'Fernanda', 'Juliana', 'Patricia', 'Aline',
    ];

    private const LAST_NAMES = [
        'Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Alves', 'Pereira',
        'Lima', 'Gomes', 'Costa', 'Ribeiro', 'Martins', 'Carvalho', 'Almeida', 'Mendes',
    ];

    private const MOTHER_FIRST_NAMES = [
        'Maria', 'Ana', 'Sandra', 'Claudia', 'Lucia', 'Adriana', 'Marcia', 'Regina',
        'Simone', 'Cristina', 'Helena', 'Rosa',
    ];

    private const ADDRESSES = [
        ['street' => 'Avenida Paulista', 'district' => 'Bela Vista', 'city' => 'Sao Paulo', 'state' => 'SP', 'zip_code' => '01310100', 'ddd' => '11'],
        ['street' => 'Rua XV de Novembro', 'district' => 'Centro', 'city' => 'Curitiba', 'state' => 'PR', 'zip_code' => '80020310', 'ddd' => '41'],
        ['street' => 'Avenida Rio Branco', 'district' => 'Centro', 'city' => 'Rio de Janeiro', 'state' => 'RJ', 'zip_code' => '20040002', 'ddd' => '21'],
        ['street' => 'Avenida Afonso Pena', 'district' => 'Centro', 'city' => 'Belo Horizonte', 'state' => 'MG', 'zip_code' => '30130002', 'ddd' => '31'],
        ['street' => 'Avenida Borges de Medeiros', 'district' => 'Centro Historico', 'city' => 'Porto Alegre', 'state' => 'RS', 'zip_code' => '90020025', 'ddd' => '51'],
        ['street' => 'Rua Felipe Schmidt', 'district' => 'Centro', 'city' => 'Florianopolis', 'state' => 'SC', 'zip_code' => '88010001', 'ddd' => '48'],
    ];

    public function generateCpf(): string
    {
        $digits = [];
        for ($i = 0; $i < 9; $i++) {
            $digits[] = random_int(0, 9);
        }

        if (count(array_unique($digits)) === 1) {
            $digits[8] = ($digits[8] + 1) % 10;
        }

        $digits[] = $this->calculateCpfDigit($digits, 10);
        $digits[] = $this->calculateCpfDigit($digits, 11);

        return implode('', $digits);
    }

    public function generateCnpj(): string
    {
        $digits = [];
        for ($i = 0; $i < 8; $i++) {
            $digits[] = random_int(0, 9);
        }
        $digits = array_merge($digits, [0, 0, 0, 1]);

        $digits[] = $this->calculateCnpjDigit($digits, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
        $digits[] = $this->calculateCnpjDigit($digits, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);

        return implode('', $digits);
    }

    public function generateRg(): string
    {
        $digits = [];
        $digits[] = random_int(1, 5);
        for ($i = 1; $i < 8; $i++) {
            $digits[] = random_int(0, 9);
        }

        $sum = 0;
        for ($i = 0; $i < 8; $i++) {
            $sum += $digits[$i] * (2 + $i);
        }

        $remainder = $sum % 11;
        $checkDigit = match (11 - $remainder) {
            10, 11 => 0,
            default => 11 - $remainder,
        };

        return implode('', $digits).$checkDigit;
    }

    public function generateExternalIdentifier(string $prefix = 'cov'): string
    {
        return Str::uuid()->toString();
    }

    public function generateBody(string $generatorKey): array
    {
        return match ($generatorKey) {
            'ibaas_onboarding_pf' => $this->buildIbaasOnboardingPf(),
            'ibaas_payer' => $this->buildIbaasPayer(),
            default => [],
        };
    }

    private function buildIbaasOnboardingPf(): array
    {
        $cpf = $this->generateCpf();
        $rg = $this->generateRg();
        $firstName = self::FIRST_NAMES[array_rand(self::FIRST_NAMES)];
        $lastName1 = self::LAST_NAMES[array_rand(self::LAST_NAMES)];
        $lastName2 = self::LAST_NAMES[array_rand(self::LAST_NAMES)];
        $motherFirst = self::MOTHER_FIRST_NAMES[array_rand(self::MOTHER_FIRST_NAMES)];
        $address = self::ADDRESSES[array_rand(self::ADDRESSES)];
        $suffix = Str::lower(Str::random(6));

        $birthYear = random_int(1975, 2002);
        $birthMonth = str_pad((string) random_int(1, 12), 2, '0', STR_PAD_LEFT);
        $birthDay = str_pad((string) random_int(1, 28), 2, '0', STR_PAD_LEFT);
        $issueYear = min((int) now()->format('Y') - 1, $birthYear + random_int(18, 22));

        $gender = in_array($firstName, ['Mariana', 'Camila', 'Beatriz', 'Larissa', 'Fernanda', 'Juliana', 'Patricia', 'Aline'], true)
            ? 'F'
            : 'M';

        return [
            'person_type' => 'PERSON',
            'taxid_number' => $cpf,
            'name' => "{$firstName} {$lastName1} {$lastName2}",
            'mobile_phone_country' => 'BRA',
            'mobile_phone' => $address['ddd'].'9'.random_int(10000000, 99999999),
            'email' => Str::lower($firstName).".{$suffix}@example.com",
            'address' => [
                'street' => $address['street'],
                'number' => (string) random_int(10, 2500),
                'complement' => 'Sala '.random_int(1, 90),
                'district' => $address['district'],
                'city' => $address['city'],
                'state' => $address['state'],
                'zip_code' => $address['zip_code'],
                'country' => 'BRA',
            ],
            'documents' => [
                [
                    'type' => 'identity_front',
                    'content' => self::SAMPLE_PNG_BASE64,
                ],
                [
                    'type' => 'picture',
                    'content' => self::SAMPLE_PNG_BASE64,
                ],
            ],
            'physical_detail' => [
                'mother_name' => "{$motherFirst} {$lastName1} {$lastName2}",
                'birth_date' => "{$birthYear}-{$birthMonth}-{$birthDay}",
                'birth_city' => $address['city'],
                'birth_state' => $address['state'],
                'birth_country' => 'BRA',
                'document_type' => 'RG',
                'document_number' => $rg,
                'document_issue_date' => "{$issueYear}-06-15",
                'document_issuer' => 'SSP',
                'document_state' => $address['state'],
                'marital_status' => 'single',
                'gender' => $gender,
                'financial_statistic' => 4600,
                'monthly_income' => random_int(3000, 12000),
            ],
        ];
    }

    private function buildIbaasPayer(): array
    {
        $cpf = $this->generateCpf();
        $firstName = self::FIRST_NAMES[array_rand(self::FIRST_NAMES)];
        $lastName = self::LAST_NAMES[array_rand(self::LAST_NAMES)];
        $address = self::ADDRESSES[array_rand(self::ADDRESSES)];
        $suffix = Str::lower(Str::random(6));

        return [
            'name' => "{$firstName} {$lastName}",
            'taxid_number' => $cpf,
            'email' => "pagador.{$suffix}@example.com",
            'mobile_phone_country' => 'BRA',
            'mobile_phone' => $address['ddd'].'9'.random_int(10000000, 99999999),
            'street' => $address['street'],
            'number' => (string) random_int(10, 1500),
            'complement' => 'Conjunto '.random_int(1, 30),
            'district' => $address['district'],
            'city' => $address['city'],
            'state' => $address['state'],
            'zip_code' => $address['zip_code'],
            'country' => 'BRA',
        ];
    }

    private function calculateCpfDigit(array $digits, int $weightStart): int
    {
        $sum = 0;
        foreach ($digits as $index => $digit) {
            $sum += $digit * ($weightStart - $index);
        }

        $remainder = $sum % 11;

        return $remainder < 2 ? 0 : 11 - $remainder;
    }

    private function calculateCnpjDigit(array $digits, array $weights): int
    {
        $sum = 0;
        foreach ($weights as $index => $weight) {
            $sum += $digits[$index] * $weight;
        }

        $remainder = $sum % 11;

        return $remainder < 2 ? 0 : 11 - $remainder;
    }
}
