<section id="coveragePanel" hidden class="space-y-6 print:hidden">
    <div class="console-card p-5">
        <div class="mb-4 flex flex-wrap items-start justify-between gap-4 border-b border-gray-200 pb-4 dark:border-gray-800">
            <div>
                <h2 class="text-lg font-bold">Teste de Cobertura Automatizado (IAaaS &amp; IBaaS)</h2>
                <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Configure as contas e o escopo antes de iniciar. Todas as requisições são assinadas e enviadas pelo backend, com redação automática de credenciais no relatório.
                </p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
                <button id="coverageRunBtn" type="button"
                        class="rounded-lg bg-energia px-4 py-2 text-sm font-semibold text-carvao shadow-sm transition hover:bg-energia/85 disabled:cursor-not-allowed disabled:opacity-60">
                    ▶ Iniciar Teste de Cobertura
                </button>
                <button id="coverageStopBtn" type="button" hidden
                        class="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700">
                    ■ Parar
                </button>
                <button id="coverageExportJsonBtn" type="button" disabled
                        class="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm transition hover:border-energia disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100">
                    ⬇ Exportar JSON
                </button>
                <button id="coverageExportHtmlBtn" type="button" disabled
                        class="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm transition hover:border-energia disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100">
                    🌐 Exportar HTML
                </button>
                <button id="coveragePrintBtn" type="button" disabled
                        class="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm transition hover:border-energia disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100">
                    🖨 Imprimir Relatório
                </button>
            </div>
        </div>

        <div class="mb-5 grid gap-4 md:grid-cols-3">
            <div class="rounded-lg border border-gray-200 bg-gray-50/70 p-3.5 dark:border-gray-800 dark:bg-carvao/40">
                <p class="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">Serviços no escopo</p>
                <div class="flex flex-wrap gap-4 text-sm">
                    <label class="inline-flex cursor-pointer items-center gap-2 font-medium">
                        <input id="covScopeIaaas" type="checkbox" checked class="h-4 w-4 rounded accent-energia">
                        <span>IAaaS</span>
                    </label>
                    <label class="inline-flex cursor-pointer items-center gap-2 font-medium">
                        <input id="covScopeIbaas" type="checkbox" checked class="h-4 w-4 rounded accent-energia">
                        <span>IBaaS</span>
                    </label>
                </div>
            </div>

            <div class="rounded-lg border border-gray-200 bg-gray-50/70 p-3.5 dark:border-gray-800 dark:bg-carvao/40">
                <div class="mb-1.5 flex items-center justify-between gap-2">
                    <label for="covExecutionMode" class="block text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Modo de execução
                    </label>
                    <button id="covInspectModesBtn" type="button"
                            class="text-[11px] font-semibold text-cobalto hover:underline dark:text-energia">
                        Ver endpoints por modo
                    </button>
                </div>
                <select id="covExecutionMode" class="form-input">
                    <option value="full" selected>Completo (Todos os endpoints e movimentações)</option>
                    <option value="transfers">Focado em Transferências (Cash-In, Cash-Out e Bloqueios)</option>
                    <option value="read">Apenas Leitura (Consultas sem movimentação)</option>
                </select>
            </div>

            <div class="rounded-lg border border-gray-200 bg-gray-50/70 p-3.5 dark:border-gray-800 dark:bg-carvao/40">
                <label for="covTestAmount" class="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Valor inicial de transferência (R$)
                </label>
                <div class="flex items-center gap-2">
                    <input id="covTestAmount" type="number" step="1" min="1" value="10" title="Valor inicial de transferência (R$) — incrementa +1 a cada nova movimentação"
                           class="form-input w-28 py-1.5 text-xs" />
                    <span class="text-[11px] text-gray-500 dark:text-gray-400">+R$ 1,00 por movimentação</span>
                </div>
            </div>
        </div>

        {{-- Pré-requisitos e Condições (Collapse) --}}
        <details id="covPrerequisitesSection" class="mb-5 rounded-xl border border-amber-200 bg-amber-50/60 dark:border-amber-900/60 dark:bg-amber-950/20">
            <summary class="cov-item-summary">
                <span class="flex flex-wrap items-center gap-2.5">
                    <span class="inline-block h-2.5 w-2.5 rounded-full bg-amber-500"></span>
                    <span class="font-bold text-gray-900 dark:text-gray-100">Pré-requisitos e Condições para Sucesso dos Testes</span>
                    <span id="covMinBalanceBadge" class="rounded-full bg-amber-200/80 px-2.5 py-0.5 text-xs font-bold text-amber-900 dark:bg-amber-900/70 dark:text-amber-200">
                        Saldo mínimo: R$ 0,00
                    </span>
                </span>
                <span class="chevron text-xs text-gray-500">▾</span>
            </summary>
            <div id="covPrerequisitesBody" class="space-y-4 border-t border-amber-200/80 px-4 py-4 text-xs dark:border-amber-900/50"></div>
        </details>

        <div id="covValidationError" hidden class="mb-5 rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200"></div>

        <div class="grid gap-5 lg:grid-cols-2">
            {{-- Configuração IAaaS --}}
            <div id="covIaaasConfigBox" class="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                <div class="mb-3 flex items-center justify-between gap-2">
                    <h3 class="text-sm font-bold uppercase tracking-wide text-gray-700 dark:text-gray-200">Configuração IAaaS</h3>
                    <div class="flex items-center gap-2">
                        <span id="covIaaasKeysBadge" class="rounded-full px-2 py-0.5 text-xs font-semibold"></span>
                        <button id="covOpenIaaasKeysBtn" type="button"
                                class="text-xs font-medium text-cobalto hover:underline dark:text-energia">
                            Configurar chaves
                        </button>
                    </div>
                </div>

                <div class="grid gap-3 sm:grid-cols-2">
                    <div class="sm:col-span-2">
                        <label for="covIaaasBaseUrl" class="mb-1 block text-xs font-semibold">Base URL IAaaS *</label>
                        <input id="covIaaasBaseUrl" type="text" class="form-input text-xs" />
                    </div>
                    <div data-cov-field="iaaas.account_id">
                        <label for="covIaaasAccountId" class="mb-1 block text-xs font-semibold">Conta Alvo (account_id) *</label>
                        <input id="covIaaasAccountId" type="text" placeholder="UUID da conta alvo" class="form-input text-xs" />
                    </div>
                    <div data-cov-field="iaaas.secondary_account_id">
                        <label for="covIaaasSecondaryAccountId" class="mb-1 block text-xs font-semibold">Conta Destino *</label>
                        <input id="covIaaasSecondaryAccountId" type="text" placeholder="UUID para transferência interna" class="form-input text-xs" />
                    </div>
                    <div data-cov-field="iaaas.pix_alias">
                        <label for="covIaaasPixAlias" class="mb-1 block text-xs font-semibold">Chave Pix da Conta Alvo (QR Code) *</label>
                        <input id="covIaaasPixAlias" type="text" placeholder="Chave Pix da conta alvo (Cash-In)" class="form-input text-xs" />
                    </div>
                    <div data-cov-field="iaaas.destination_pix_alias">
                        <label for="covIaaasDestinationPixAlias" class="mb-1 block text-xs font-semibold">Chave Pix da Conta Destino (Cash-Out Pix) *</label>
                        <input id="covIaaasDestinationPixAlias" type="text" placeholder="Chave Pix de outra conta (Cash-Out)" class="form-input text-xs" />
                    </div>
                    <div data-cov-field="iaaas.webhook_url" class="sm:col-span-2">
                        <label for="covIaaasWebhookUrl" class="mb-1 block text-xs font-semibold">URL de Webhook de teste *</label>
                        <input id="covIaaasWebhookUrl" type="url" placeholder="https://webhook.site/..." class="form-input text-xs" />
                    </div>
                </div>
            </div>

            {{-- Configuração IBaaS --}}
            <div id="covIbaasConfigBox" class="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                <div class="mb-3 flex items-center justify-between gap-2">
                    <h3 class="text-sm font-bold uppercase tracking-wide text-gray-700 dark:text-gray-200">Configuração IBaaS</h3>
                    <span id="covIbaasSessionStatus" class="rounded-full px-2 py-0.5 text-xs font-semibold"></span>
                </div>

                <div class="grid gap-3 sm:grid-cols-2">
                    <div class="sm:col-span-2">
                        <label for="covIbaasBaseUrl" class="mb-1 block text-xs font-semibold">Base URL IBaaS *</label>
                        <input id="covIbaasBaseUrl" type="text" class="form-input text-xs" />
                    </div>
                    <div>
                        <label for="covIbaasUsername" class="mb-1 block text-xs font-semibold">Usuário IBaaS (se não logado)</label>
                        <input id="covIbaasUsername" type="text" autocomplete="username" placeholder="usuario@dominio.com" class="form-input text-xs" />
                    </div>
                    <div>
                        <label for="covIbaasPassword" class="mb-1 block text-xs font-semibold">Senha IBaaS (não é salva)</label>
                        <input id="covIbaasPassword" type="password" autocomplete="current-password" placeholder="••••••••" class="form-input text-xs" />
                    </div>
                    <div data-cov-field="ibaas.onboarding" class="sm:col-span-2 rounded-lg border border-dashed border-gray-300 px-3 py-2 dark:border-gray-700">
                        <label class="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
                            <input id="covIbaasRunOnboarding" type="checkbox" checked class="h-4 w-4 rounded accent-energia">
                            <span>Testar criação/onboarding de nova conta (gera CPF e dados sintéticos automaticamente)</span>
                        </label>
                    </div>
                    <div data-cov-field="ibaas.account_id">
                        <label for="covIbaasAccountId" class="mb-1 block text-xs font-semibold">Conta BaaS Aprovada-KYC Principal *</label>
                        <input id="covIbaasAccountId" type="text" placeholder="UUID de conta já aprovada em KYC" class="form-input text-xs" />
                    </div>
                    <div data-cov-field="ibaas.secondary_account_id">
                        <label for="covIbaasSecondaryAccountId" class="mb-1 block text-xs font-semibold">Conta BaaS Aprovada-KYC Destino *</label>
                        <input id="covIbaasSecondaryAccountId" type="text" placeholder="UUID de segunda conta Aprovada-KYC" class="form-input text-xs" />
                    </div>
                    <div data-cov-field="ibaas.pix_alias">
                        <label for="covIbaasPixAlias" class="mb-1 block text-xs font-semibold">Chave Pix da Conta Principal (QR Code) *</label>
                        <input id="covIbaasPixAlias" type="text" placeholder="Chave Pix da conta principal (Cash-In)" class="form-input text-xs" />
                    </div>
                    <div data-cov-field="ibaas.destination_pix_alias">
                        <label for="covIbaasDestinationPixAlias" class="mb-1 block text-xs font-semibold">Chave Pix da Conta Destino (Cash-Out Pix) *</label>
                        <input id="covIbaasDestinationPixAlias" type="text" placeholder="Chave Pix de outra conta (Cash-Out)" class="form-input text-xs" />
                    </div>
                </div>
            </div>
        </div>

        {{-- Progresso --}}
        <div id="coverageProgressBox" hidden class="mt-5 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-carvao/50">
            <div class="mb-2 flex items-center justify-between text-xs font-semibold">
                <span id="coverageProgressLabel">Preparando execução...</span>
                <span id="coverageProgressCount">0 / 0</span>
            </div>
            <div class="h-2.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
                <div id="coverageProgressBar" class="h-full rounded-full bg-energia transition-all duration-200" style="width: 0%"></div>
            </div>
        </div>
    </div>

    {{-- 3 Seções de Resultado com Collapse --}}
    <div id="coverageResultsArea" hidden class="space-y-5">
        {{-- Seção 1: Testes Falhos (API) --}}
        <details id="covApiFailureSection" open class="console-card border-l-4 border-l-rose-600">
            <summary class="console-summary">
                <span class="flex items-center gap-3">
                    <span class="inline-block h-2.5 w-2.5 rounded-full bg-rose-600"></span>
                    <span>Testes Falhos (API)</span>
                    <span id="covApiFailureCount" class="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700 dark:bg-rose-950 dark:text-rose-300">0</span>
                </span>
                <span class="chevron">▾</span>
            </summary>
            <div id="covApiFailureList" class="space-y-3 px-5 pb-5">
                <p class="text-sm text-gray-500 dark:text-gray-400">Nenhuma falha de API registrada.</p>
            </div>
        </details>

        {{-- Seção 2: Testes com Falha da Automação --}}
        <details id="covAutoFailureSection" open class="console-card border-l-4 border-l-amber-600">
            <summary class="console-summary">
                <span class="flex items-center gap-3">
                    <span class="inline-block h-2.5 w-2.5 rounded-full bg-amber-600"></span>
                    <span>Testes com Falha da Automação</span>
                    <span id="covAutoFailureCount" class="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">0</span>
                </span>
                <span class="chevron">▾</span>
            </summary>
            <div id="covAutoFailureList" class="space-y-3 px-5 pb-5">
                <p class="text-sm text-gray-500 dark:text-gray-400">Nenhuma falha de automação registrada.</p>
            </div>
        </details>

        {{-- Seção 3: Testes com Sucesso --}}
        <details id="covSuccessSection" class="console-card border-l-4 border-l-energia">
            <summary class="console-summary">
                <span class="flex items-center gap-3">
                    <span class="inline-block h-2.5 w-2.5 rounded-full bg-energia"></span>
                    <span>Testes com Sucesso</span>
                    <span id="covSuccessCount" class="rounded-full bg-energia/25 px-2.5 py-0.5 text-xs font-bold text-energia-dark dark:text-energia">0</span>
                </span>
                <span class="chevron">▾</span>
            </summary>
            <div id="covSuccessList" class="space-y-3 px-5 pb-5">
                <p class="text-sm text-gray-500 dark:text-gray-400">Nenhum teste concluído com sucesso ainda.</p>
            </div>
        </details>

        {{-- Relatório de Cobertura Consolidado (Padrão OpenAPI / Allure Coverage) --}}
        <div id="coverageSummaryCard" class="console-card p-6">
            <div class="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-4 dark:border-gray-800">
                <div>
                    <span class="inline-block rounded bg-energia/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-energia-dark dark:text-energia">
                        API Coverage Report
                    </span>
                    <h2 class="mt-1 text-lg font-extrabold">Relatório de Cobertura</h2>
                    <p id="covSummaryMeta" class="text-xs text-gray-500 dark:text-gray-400"></p>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    <button id="coverageExportJsonBtnBottom" type="button"
                            class="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm transition hover:border-energia dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100">
                        ⬇ Exportar JSON
                    </button>
                    <button id="coverageExportHtmlBtnBottom" type="button"
                            class="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm transition hover:border-energia dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100">
                        🌐 Exportar HTML
                    </button>
                    <button id="coveragePrintBtnBottom" type="button"
                            class="rounded-lg bg-energia px-4 py-2 text-sm font-semibold text-carvao shadow-sm transition hover:bg-energia/85">
                        🖨 Imprimir Relatório (PDF)
                    </button>
                </div>
            </div>

            <div id="covKpiGrid" class="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-6"></div>

            <div class="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
                <table class="w-full border-collapse text-left text-xs">
                    <thead class="bg-gray-50 text-[11px] font-bold uppercase tracking-wide text-gray-600 dark:bg-gray-800/70 dark:text-gray-300">
                        <tr>
                            <th class="px-3 py-2.5">Serviço</th>
                            <th class="px-3 py-2.5">Módulo</th>
                            <th class="px-3 py-2.5 text-right">Total</th>
                            <th class="px-3 py-2.5 text-right">Sucesso</th>
                            <th class="px-3 py-2.5 text-right">Falha API</th>
                            <th class="px-3 py-2.5 text-right">Falha Automação</th>
                            <th class="px-3 py-2.5 text-right">Pass Rate</th>
                            <th class="px-3 py-2.5 w-36">Cobertura</th>
                        </tr>
                    </thead>
                    <tbody id="covModuleTableBody" class="divide-y divide-gray-200 dark:divide-gray-800"></tbody>
                </table>
            </div>
        </div>
    </div>
</section>

@include('console.partials.coverage-modals')

{{-- Área dedicada de Impressão (Padrão /bug-analysis-export - Tema Claro A4) --}}
<div id="coveragePrintReport" class="coverage-print-root" aria-hidden="true"></div>

