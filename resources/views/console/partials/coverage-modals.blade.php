{{-- Modal de Código TOTP (2FA IBaaS) --}}
<div id="covTwoFactorModal" hidden
     class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm print:hidden">
    <div id="covTwoFactorModalContent"
         class="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-gray-800 dark:bg-gray-900">
        <h3 class="text-lg font-bold">Autenticação em Dois Fatores (TOTP)</h3>
        <p class="mb-4 mt-1 text-sm text-gray-500 dark:text-gray-400">
            O login no IBaaS exigiu verificação 2FA. Insira o código TOTP do seu autenticador para validar a sessão e continuar os testes automaticamente.
        </p>

        <label for="covTwoFactorInput" class="mb-1.5 block text-sm font-semibold">Código TOTP *</label>
        <input id="covTwoFactorInput" type="text" inputmode="numeric" autocomplete="one-time-code"
               placeholder="000000" class="form-input font-mono text-base tracking-widest" />

        <p id="covTwoFactorError" hidden class="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400"></p>

        <div class="mt-5 flex justify-end gap-2">
            <button id="covTwoFactorCancelBtn" type="button"
                    class="rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700">
                Cancelar
            </button>
            <button id="covTwoFactorSubmitBtn" type="button"
                    class="rounded-lg bg-energia px-4 py-2 text-sm font-semibold text-carvao shadow-sm transition hover:bg-energia/85 disabled:cursor-not-allowed disabled:opacity-60">
                Validar e Continuar
            </button>
        </div>
    </div>
</div>

{{-- Modal de Revisão de Endpoints por Modo --}}
<div id="covModesModal" hidden
     class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm print:hidden">
    <div id="covModesModalContent"
         class="flex max-h-[85vh] w-full max-w-4xl flex-col rounded-xl border border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-6 py-4 dark:border-gray-800">
            <div>
                <h3 class="text-base font-bold">Endpoints incluídos por Modo de Execução</h3>
                <p class="text-xs text-gray-500 dark:text-gray-400">
                    Revise exatamente quais rotas (IAaaS e IBaaS) são executadas em cada modo antes de iniciar.
                </p>
            </div>
            <button id="covModesModalCloseBtn" type="button"
                    class="rounded-lg bg-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-300 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700">
                Fechar
            </button>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-gray-50/80 px-6 py-3 dark:border-gray-800 dark:bg-carvao/40">
            <div class="flex flex-wrap gap-1.5" role="tablist" aria-label="Modos de execução">
                <button type="button" data-mode-tab="full" class="cov-mode-tab app-tab-btn active rounded-md px-3 py-1.5 text-xs font-semibold transition">
                    Completo <span id="covModeCountFull" class="ml-1 opacity-75"></span>
                </button>
                <button type="button" data-mode-tab="transfers" class="cov-mode-tab app-tab-btn rounded-md px-3 py-1.5 text-xs font-semibold transition">
                    Focado em Transferências <span id="covModeCountTransfers" class="ml-1 opacity-75"></span>
                </button>
                <button type="button" data-mode-tab="read" class="cov-mode-tab app-tab-btn rounded-md px-3 py-1.5 text-xs font-semibold transition">
                    Apenas Leitura <span id="covModeCountRead" class="ml-1 opacity-75"></span>
                </button>
            </div>
            <input id="covModesSearchInput" type="search" placeholder="Filtrar rota ou módulo..."
                   class="form-input w-full py-1.5 text-xs sm:w-56" />
        </div>

        <div id="covModesModalBody" class="flex-1 space-y-4 overflow-y-auto px-6 py-4 text-xs"></div>
    </div>
</div>

