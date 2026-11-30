import { getStoredPreference, setStoredPreference } from '../preferences';
import { formatBrl } from './formatters';
import { triggerExportHtml } from './htmlExport';
import { createModesModal } from './modesModal';
import { buildExecutionPlan } from './plan';
import { renderPrerequisites, validateRequiredFieldsBeforeRun } from './prerequisites';
import { renderResults, triggerExportJson, triggerPrint } from './report';
import { createIbaasAuthenticator } from './twoFactorModal';

const STORAGE_KEY = 'aaasConsole.coverageConfig';
const ACTIVE_TAB_STORAGE_KEY = 'aaasConsole.activeTab';

function collectRefs() {
    const el = (id) => document.getElementById(id);

    return {
        tabButtons: document.querySelectorAll('.app-tab-btn'),
        consolePanel: el('consolePanel'),
        coveragePanel: el('coveragePanel'),
        runBtn: el('coverageRunBtn'),
        stopBtn: el('coverageStopBtn'),
        exportJsonBtn: el('coverageExportJsonBtn'),
        exportJsonBtnBottom: el('coverageExportJsonBtnBottom'),
        exportHtmlBtn: el('coverageExportHtmlBtn'),
        exportHtmlBtnBottom: el('coverageExportHtmlBtnBottom'),
        printBtn: el('coveragePrintBtn'),
        printBtnBottom: el('coveragePrintBtnBottom'),
        scopeIaaas: el('covScopeIaaas'),
        scopeIbaas: el('covScopeIbaas'),
        executionMode: el('covExecutionMode'),
        testAmount: el('covTestAmount'),
        iaaasConfigBox: el('covIaaasConfigBox'),
        ibaasConfigBox: el('covIbaasConfigBox'),
        validationError: el('covValidationError'),
        iaaasKeysBadge: el('covIaaasKeysBadge'),
        openIaaasKeysBtn: el('covOpenIaaasKeysBtn'),
        iaaasBaseUrl: el('covIaaasBaseUrl'),
        iaaasAccountId: el('covIaaasAccountId'),
        iaaasSecondaryAccountId: el('covIaaasSecondaryAccountId'),
        iaaasPixAlias: el('covIaaasPixAlias'),
        iaaasDestinationPixAlias: el('covIaaasDestinationPixAlias'),
        iaaasWebhookUrl: el('covIaaasWebhookUrl'),
        ibaasSessionStatus: el('covIbaasSessionStatus'),
        ibaasBaseUrl: el('covIbaasBaseUrl'),
        ibaasUsername: el('covIbaasUsername'),
        ibaasPassword: el('covIbaasPassword'),
        twoFactorModal: el('covTwoFactorModal'),
        twoFactorInput: el('covTwoFactorInput'),
        twoFactorError: el('covTwoFactorError'),
        twoFactorCancelBtn: el('covTwoFactorCancelBtn'),
        twoFactorSubmitBtn: el('covTwoFactorSubmitBtn'),
        ibaasRunOnboarding: el('covIbaasRunOnboarding'),
        ibaasAccountId: el('covIbaasAccountId'),
        ibaasSecondaryAccountId: el('covIbaasSecondaryAccountId'),
        ibaasPixAlias: el('covIbaasPixAlias'),
        ibaasDestinationPixAlias: el('covIbaasDestinationPixAlias'),
        minBalanceBadge: el('covMinBalanceBadge'),
        prerequisitesBody: el('covPrerequisitesBody'),
        inspectModesBtn: el('covInspectModesBtn'),
        modesModal: el('covModesModal'),
        modesModalCloseBtn: el('covModesModalCloseBtn'),
        modesModalBody: el('covModesModalBody'),
        modesSearchInput: el('covModesSearchInput'),
        modeTabButtons: document.querySelectorAll('.cov-mode-tab'),
        modeCountFull: el('covModeCountFull'),
        modeCountTransfers: el('covModeCountTransfers'),
        modeCountRead: el('covModeCountRead'),
        progressBox: el('coverageProgressBox'),
        progressLabel: el('coverageProgressLabel'),
        progressCount: el('coverageProgressCount'),
        progressBar: el('coverageProgressBar'),
        resultsArea: el('coverageResultsArea'),
        apiFailureCount: el('covApiFailureCount'),
        apiFailureList: el('covApiFailureList'),
        autoFailureCount: el('covAutoFailureCount'),
        autoFailureList: el('covAutoFailureList'),
        successCount: el('covSuccessCount'),
        successList: el('covSuccessList'),
        summaryMeta: el('covSummaryMeta'),
        kpiGrid: el('covKpiGrid'),
        moduleTableBody: el('covModuleTableBody'),
        printReport: el('coveragePrintReport'),
    };
}

export function initCoverageTab({
    config,
    csrf,
    openIaaasKeysModal,
    onIbaasSessionUpdate,
    getHasIaaasKeys,
    getIbaasSession,
}) {
    const refs = collectRefs();
    if (!refs.coveragePanel) {
        return { syncAuthBadges: () => {} };
    }

    const catalog = config.coverageCatalog || { iaaas: [], ibaas: [] };
    let isRunning = false;
    let stopRequested = false;
    let lastRun = null;

    function refreshPrerequisites() {
        renderPrerequisites({ refs, catalog, getHasIaaasKeys, getIbaasSession });
    }

    function syncAuthBadges() {
        const hasKeys = getHasIaaasKeys();
        refs.iaaasKeysBadge.textContent = hasKeys ? 'Chaves configuradas' : 'Sem chaves';
        refs.iaaasKeysBadge.className = hasKeys
            ? 'rounded-full bg-energia/25 px-2 py-0.5 text-xs font-semibold text-energia-dark dark:text-energia'
            : 'rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300';

        const session = getIbaasSession();
        const active = Boolean(session?.has_token);
        const pending2fa = Boolean(session?.has_two_factor_id) && !active;
        refs.ibaasSessionStatus.textContent = active ? 'Sessão ativa' : pending2fa ? 'Aguardando 2FA' : 'Não autenticado';
        refs.ibaasSessionStatus.className = active
            ? 'rounded-full bg-energia/25 px-2 py-0.5 text-xs font-semibold text-energia-dark dark:text-energia'
            : 'rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300';

        refreshPrerequisites();
    }

    const modesModal = createModesModal({
        refs,
        catalog,
        getCurrentMode: () => refs.executionMode.value,
    });

    const ibaasAuth = createIbaasAuthenticator({
        refs,
        sendUrl: config.sendUrl,
        csrf,
        getIbaasSession,
        onIbaasSessionUpdate,
        syncAuthBadges,
    });

    function switchTab(tabName) {
        const isCoverage = tabName === 'coverage';
        refs.consolePanel.hidden = isCoverage;
        refs.coveragePanel.hidden = !isCoverage;
        refs.tabButtons.forEach((btn) => {
            const active = btn.dataset.appTab === tabName;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        setStoredPreference(ACTIVE_TAB_STORAGE_KEY, isCoverage ? 'coverage' : 'console');
        if (isCoverage) {
            syncAuthBadges();
        }
    }

    function loadSavedConfig() {
        let saved = {};
        try {
            saved = JSON.parse(getStoredPreference(STORAGE_KEY, '{}')) || {};
        } catch {
            saved = {};
        }

        if (typeof saved.scopeIaaas === 'boolean') {
            refs.scopeIaaas.checked = saved.scopeIaaas;
        }
        if (typeof saved.scopeIbaas === 'boolean') {
            refs.scopeIbaas.checked = saved.scopeIbaas;
        }

        refs.iaaasBaseUrl.value = saved.iaaasBaseUrl || config.serviceDefaults?.iaaas?.baseUrl || '';
        refs.iaaasAccountId.value = saved.iaaasAccountId || '';
        refs.iaaasSecondaryAccountId.value = saved.iaaasSecondaryAccountId || '';
        refs.iaaasPixAlias.value = saved.iaaasPixAlias || '';
        refs.iaaasDestinationPixAlias.value = saved.iaaasDestinationPixAlias || '';
        refs.iaaasWebhookUrl.value = saved.iaaasWebhookUrl || '';

        refs.ibaasBaseUrl.value = saved.ibaasBaseUrl || config.serviceDefaults?.ibaas?.baseUrl || '';
        refs.ibaasUsername.value = saved.ibaasUsername || '';
        refs.ibaasAccountId.value = saved.ibaasAccountId || '';
        refs.ibaasSecondaryAccountId.value = saved.ibaasSecondaryAccountId || '';
        refs.ibaasPixAlias.value = saved.ibaasPixAlias || '';
        refs.ibaasDestinationPixAlias.value = saved.ibaasDestinationPixAlias || '';
        const savedMode = ['full', 'transfers', 'read'].includes(saved.executionMode) ? saved.executionMode : 'full';
        refs.executionMode.value = savedMode;
        const savedAmount = parseFloat(saved.testAmount);
        refs.testAmount.value = !Number.isNaN(savedAmount) && savedAmount >= 1 ? String(savedAmount) : '10';
        if (typeof saved.ibaasRunOnboarding === 'boolean') {
            refs.ibaasRunOnboarding.checked = saved.ibaasRunOnboarding;
        }
    }

    function persistConfig() {
        const snapshot = {
            scopeIaaas: refs.scopeIaaas.checked,
            scopeIbaas: refs.scopeIbaas.checked,
            iaaasBaseUrl: refs.iaaasBaseUrl.value.trim(),
            iaaasAccountId: refs.iaaasAccountId.value.trim(),
            iaaasSecondaryAccountId: refs.iaaasSecondaryAccountId.value.trim(),
            iaaasPixAlias: refs.iaaasPixAlias.value.trim(),
            iaaasDestinationPixAlias: refs.iaaasDestinationPixAlias.value.trim(),
            iaaasWebhookUrl: refs.iaaasWebhookUrl.value.trim(),
            ibaasBaseUrl: refs.ibaasBaseUrl.value.trim(),
            ibaasUsername: refs.ibaasUsername.value.trim(),
            ibaasAccountId: refs.ibaasAccountId.value.trim(),
            ibaasSecondaryAccountId: refs.ibaasSecondaryAccountId.value.trim(),
            ibaasPixAlias: refs.ibaasPixAlias.value.trim(),
            ibaasDestinationPixAlias: refs.ibaasDestinationPixAlias.value.trim(),
            executionMode: refs.executionMode.value,
            testAmount: refs.testAmount.value,
            ibaasRunOnboarding: refs.ibaasRunOnboarding.checked,
        };
        setStoredPreference(STORAGE_KEY, JSON.stringify(snapshot));
    }

    function buildServiceConfig(service, stepAmountOverride = null) {
        const baseAmount = Math.max(1, parseFloat(refs.testAmount.value) || 10);
        const testAmount = stepAmountOverride !== null ? stepAmountOverride : baseAmount;

        if (service === 'iaaas') {
            return {
                base_url: refs.iaaasBaseUrl.value.trim(),
                account_id: refs.iaaasAccountId.value.trim(),
                secondary_account_id: refs.iaaasSecondaryAccountId.value.trim(),
                pix_alias: refs.iaaasPixAlias.value.trim(),
                destination_pix_alias: refs.iaaasDestinationPixAlias.value.trim(),
                webhook_url: refs.iaaasWebhookUrl.value.trim(),
                test_amount: testAmount,
            };
        }

        return {
            base_url: refs.ibaasBaseUrl.value.trim(),
            account_id: refs.ibaasAccountId.value.trim(),
            secondary_account_id: refs.ibaasSecondaryAccountId.value.trim(),
            pix_alias: refs.ibaasPixAlias.value.trim(),
            destination_pix_alias: refs.ibaasDestinationPixAlias.value.trim(),
            test_amount: testAmount,
        };
    }

    async function runCoverageSuite() {
        if (isRunning) {
            return;
        }

        const plan = buildExecutionPlan({
            catalog,
            mode: refs.executionMode.value,
            includeIaaas: refs.scopeIaaas.checked,
            includeIbaas: refs.scopeIbaas.checked,
            includeOnboarding: refs.ibaasRunOnboarding.checked,
        });

        if (!plan.length) {
            if (refs.validationError) {
                refs.validationError.hidden = false;
                refs.validationError.textContent = 'Selecione ao menos um serviço (IAaaS ou IBaaS) para executar os testes de cobertura.';
            }
            return;
        }

        if (!validateRequiredFieldsBeforeRun({ refs, getHasIaaasKeys, getIbaasSession })) {
            return;
        }

        persistConfig();
        isRunning = true;
        stopRequested = false;

        refs.runBtn.disabled = true;
        refs.stopBtn.hidden = false;
        refs.exportJsonBtn.disabled = true;
        refs.exportHtmlBtn.disabled = true;
        refs.printBtn.disabled = true;
        refs.progressBox.hidden = false;
        refs.resultsArea.hidden = false;

        const runState = {
            startedAt: new Date(),
            finishedAt: null,
            totalPlanned: plan.length,
            results: [],
        };
        lastRun = runState;
        renderResults({ refs, runState });

        if (refs.scopeIbaas.checked) {
            const authResult = await ibaasAuth.ensureAuthenticated();
            if (!authResult.ok) {
                if (refs.validationError) {
                    refs.validationError.hidden = false;
                    refs.validationError.textContent = authResult.reason || 'Não foi possível autenticar a sessão do IBaaS.';
                }
                refs.progressLabel.textContent = 'Execução interrompida: autenticação IBaaS pendente.';
                isRunning = false;
                refs.runBtn.disabled = false;
                refs.stopBtn.hidden = true;
                return;
            }
        }

        const contextByService = { iaaas: {}, ibaas: {} };
        const amountSequenceByService = { iaaas: 0, ibaas: 0 };
        const baseAmount = Math.max(1, parseFloat(refs.testAmount.value) || 10);

        for (let i = 0; i < plan.length; i++) {
            if (stopRequested) {
                break;
            }

            const step = plan[i];
            let stepAmount = null;
            if (step.uses_progressive_amount) {
                stepAmount = Number((baseAmount + amountSequenceByService[step.service]).toFixed(2));
                amountSequenceByService[step.service] += 1;
            }

            refs.progressLabel.textContent =
                stepAmount !== null
                    ? `Executando [${step.service.toUpperCase()}] ${step.name} (${formatBrl(stepAmount)})...`
                    : `Executando [${step.service.toUpperCase()}] ${step.name}...`;
            refs.progressCount.textContent = `${i + 1} / ${plan.length}`;
            refs.progressBar.style.width = `${Math.round(((i + 1) / plan.length) * 100)}%`;

            try {
                const response = await fetch(config.coverageRunStepUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        'X-CSRF-TOKEN': csrf,
                    },
                    body: JSON.stringify({
                        test_id: step.id,
                        config: buildServiceConfig(step.service, stepAmount),
                        context: contextByService[step.service] || {},
                    }),
                });

                const result = await response.json();
                if (result.extracted && typeof result.extracted === 'object') {
                    Object.assign(contextByService[step.service], result.extracted);
                }
                if (result.ibaas_session) {
                    onIbaasSessionUpdate(result.ibaas_session);
                    syncAuthBadges();
                }

                runState.results.push(result);
            } catch (err) {
                runState.results.push({
                    id: step.id,
                    service: step.service,
                    group: step.group,
                    group_label: step.group_label,
                    name: step.name,
                    method: step.method,
                    endpoint_template: step.endpoint,
                    category: 'automation_failure',
                    reason: `Falha de comunicação com o runner local: ${err.message}`,
                    status: null,
                    expected_statuses: step.expected_statuses || [200],
                    duration_ms: 0,
                    inputs: {},
                    route: { method: step.method, endpoint: step.endpoint, url: step.endpoint, headers: {} },
                    payload: null,
                    response: { status: null, headers: {}, body: null },
                });
            }

            renderResults({ refs, runState });
        }

        runState.finishedAt = new Date();
        renderResults({ refs, runState });

        refs.progressLabel.textContent = stopRequested
            ? `Execução interrompida (${runState.results.length} de ${plan.length} concluídos).`
            : `Execução concluída (${runState.results.length} de ${plan.length} testes).`;

        isRunning = false;
        refs.runBtn.disabled = false;
        refs.stopBtn.hidden = true;
        refs.exportJsonBtn.disabled = runState.results.length === 0;
        refs.exportHtmlBtn.disabled = runState.results.length === 0;
        refs.printBtn.disabled = runState.results.length === 0;
    }

    refs.tabButtons.forEach((btn) => {
        btn.addEventListener('click', () => switchTab(btn.dataset.appTab));
    });

    refs.openIaaasKeysBtn.addEventListener('click', () => openIaaasKeysModal());
    refs.runBtn.addEventListener('click', runCoverageSuite);
    refs.stopBtn.addEventListener('click', () => {
        stopRequested = true;
        refs.progressLabel.textContent = 'Interrompendo após o passo atual...';
    });

    const handleExportJson = () => triggerExportJson({ refs, runState: lastRun });
    const handleExportHtml = () => triggerExportHtml({ refs, runState: lastRun });
    const handlePrint = () => triggerPrint({ runState: lastRun });
    refs.exportJsonBtn.addEventListener('click', handleExportJson);
    refs.exportJsonBtnBottom.addEventListener('click', handleExportJson);
    refs.exportHtmlBtn.addEventListener('click', handleExportHtml);
    refs.exportHtmlBtnBottom.addEventListener('click', handleExportHtml);
    refs.printBtn.addEventListener('click', handlePrint);
    refs.printBtnBottom.addEventListener('click', handlePrint);

    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') {
            return;
        }
        if (ibaasAuth.cancelIfOpen()) {
            return;
        }
        if (modesModal.isOpen()) {
            modesModal.close();
        }
    });

    [
        refs.scopeIaaas,
        refs.scopeIbaas,
        refs.executionMode,
        refs.testAmount,
        refs.iaaasBaseUrl,
        refs.iaaasAccountId,
        refs.iaaasSecondaryAccountId,
        refs.iaaasPixAlias,
        refs.iaaasDestinationPixAlias,
        refs.iaaasWebhookUrl,
        refs.ibaasBaseUrl,
        refs.ibaasUsername,
        refs.ibaasPassword,
        refs.ibaasRunOnboarding,
        refs.ibaasAccountId,
        refs.ibaasSecondaryAccountId,
        refs.ibaasPixAlias,
        refs.ibaasDestinationPixAlias,
    ].forEach((input) => {
        if (!input) return;
        const onFieldUpdate = () => {
            persistConfig();
            refreshPrerequisites();
        };
        input.addEventListener('input', onFieldUpdate);
        input.addEventListener('change', onFieldUpdate);
    });

    loadSavedConfig();
    syncAuthBadges();

    const savedTab = getStoredPreference(ACTIVE_TAB_STORAGE_KEY, 'console');
    if (savedTab === 'coverage') {
        switchTab('coverage');
    }

    return { syncAuthBadges };
}

