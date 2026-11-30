<?php

namespace App\Http\Controllers;

use App\Http\Requests\RunCoverageStepRequest;
use App\Services\Coverage\CoverageRunnerService;
use Illuminate\Http\JsonResponse;

class CoverageController extends Controller
{
    public function __construct(
        private readonly CoverageRunnerService $coverageRunnerService,
    ) {}

    public function runStep(RunCoverageStepRequest $request): JsonResponse
    {
        $data = $request->validated();

        $result = $this->coverageRunnerService->runStep(
            request: $request,
            testId: $data['test_id'],
            config: $data['config'] ?? [],
            context: $data['context'] ?? [],
        );

        return response()->json($result);
    }
}

