<?php

use App\Http\Controllers\ApiConsoleController;
use App\Http\Controllers\CoverageController;
use Illuminate\Support\Facades\Route;

Route::get('/', [ApiConsoleController::class, 'showConsole'])->name('console.show');
Route::post('/console/send', [ApiConsoleController::class, 'send'])->name('console.send');
Route::post('/console/iaaas-keys', [ApiConsoleController::class, 'saveIaaasCredentials'])->name('console.iaaas-keys');
Route::post('/coverage/run-step', [CoverageController::class, 'runStep'])->name('coverage.run-step');
