<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RunCoverageStepRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'test_id' => ['required', 'string', 'max:120'],
            'config' => ['nullable', 'array'],
            'context' => ['nullable', 'array'],
        ];
    }
}

