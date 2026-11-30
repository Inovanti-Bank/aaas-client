import { escapeHtml, formatBrl } from './formatters';
import { computePlanAmounts } from './plan';

export function getVisibleFieldKeysForMode(mode) {
    if (mode === 'read') {
        return new Set(['iaaas.account_id', 'ibaas.account_id']);
    }
    if (mode === 'transfers') {
        return new Set([
            'iaaas.account_id',
            'iaaas.secondary_account_id',
            'iaaas.pix_alias',
            'iaaas.destination_pix_alias',
            'ibaas.account_id',
            'ibaas.secondary_account_id',
            'ibaas.pix_alias',
            'ibaas.destination_pix_alias',
        ]);
    }
    return new Set([
        'iaaas.account_id',
        'iaaas.secondary_account_id',
        'iaaas.pix_alias',
        'iaaas.destination_pix_alias',
        'iaaas.webhook_url',
        'ibaas.onboarding',
        'ibaas.account_id',
        'ibaas.secondary_account_id',
        'ibaas.pix_alias',
        'ibaas.destination_pix_alias',
    ]);
}

export function syncFormFieldsByMode(refs) {
    const mode = refs.executionMode.value;
    const visibleKeys = getVisibleFieldKeysForMode(mode);

    if (refs.iaaasConfigBox) {
        refs.iaaasConfigBox.hidden = !refs.scopeIaaas.checked;
    }
    if (refs.ibaasConfigBox) {
        refs.ibaasConfigBox.hidden = !refs.scopeIbaas.checked;
    }

    document.querySelectorAll('[data-cov-field]').forEach((wrapper) => {
        const key = wrapper.dataset.covField;
        const visible = visibleKeys.has(key);
        wrapper.hidden = !visible;
        const input = wrapper.querySelector('input:not([type="checkbox"])');
        if (input) {
            input.required = visible;
        }
    });

    if (refs.validationError) {
        refs.validationError.hidden = true;
        refs.validationError.textContent = '';
    }
}

export function validateRequiredFieldsBeforeRun({ refs, getHasIaaasKeys, getIbaasSession }) {
    const mode = refs.executionMode.value;
    const visibleKeys = getVisibleFieldKeysForMode(mode);
    const missing = [];
    let firstEmptyInput = null;

    const requireInput = (input, label) => {
        if (!input || input.value.trim() !== '') return;
        missing.push(label);
        if (!firstEmptyInput) firstEmptyInput = input;
    };

    if (refs.scopeIaaas.checked) {
        if (!getHasIaaasKeys()) {
            missing.push('IAaaS: configurar API Key e Chave Privada');
        }
        requireInput(refs.iaaasBaseUrl, 'IAaaS: Base URL');
        if (visibleKeys.has('iaaas.account_id')) requireInput(refs.iaaasAccountId, 'IAaaS: Conta Alvo (account_id)');
        if (visibleKeys.has('iaaas.secondary_account_id')) requireInput(refs.iaaasSecondaryAccountId, 'IAaaS: Conta Destino');
        if (visibleKeys.has('iaaas.pix_alias')) requireInput(refs.iaaasPixAlias, 'IAaaS: Chave Pix da Conta Alvo');
        if (visibleKeys.has('iaaas.destination_pix_alias')) requireInput(refs.iaaasDestinationPixAlias, 'IAaaS: Chave Pix da Conta Destino');
        if (visibleKeys.has('iaaas.webhook_url')) requireInput(refs.iaaasWebhookUrl, 'IAaaS: URL de Webhook de teste');
    }

    if (refs.scopeIbaas.checked) {
        requireInput(refs.ibaasBaseUrl, 'IBaaS: Base URL');
        const session = getIbaasSession();
        if (!session?.has_token) {
            requireInput(refs.ibaasUsername, 'IBaaS: Usuário (ou faça login no Console)');
            requireInput(refs.ibaasPassword, 'IBaaS: Senha (ou faça login no Console)');
        }
        if (visibleKeys.has('ibaas.account_id')) requireInput(refs.ibaasAccountId, 'IBaaS: Conta BaaS Aprovada-KYC Principal');
        if (visibleKeys.has('ibaas.secondary_account_id')) requireInput(refs.ibaasSecondaryAccountId, 'IBaaS: Conta BaaS Aprovada-KYC Destino');
        if (visibleKeys.has('ibaas.pix_alias')) requireInput(refs.ibaasPixAlias, 'IBaaS: Chave Pix da Conta Principal (QR Code)');
        if (visibleKeys.has('ibaas.destination_pix_alias')) requireInput(refs.ibaasDestinationPixAlias, 'IBaaS: Chave Pix da Conta Destino (Cash-Out Pix)');
    }

    if (missing.length > 0) {
        if (refs.validationError) {
            refs.validationError.hidden = false;
            refs.validationError.innerHTML = `<strong>Preencha os campos obrigatórios para o modo selecionado:</strong> ${escapeHtml(missing.join(' • '))}`;
        }
        if (firstEmptyInput) {
            firstEmptyInput.focus();
        }
        return false;
    }

    if (refs.validationError) {
        refs.validationError.hidden = true;
        refs.validationError.textContent = '';
    }

    return true;
}

export function renderPrerequisites({ refs, catalog, getHasIaaasKeys, getIbaasSession }) {
    syncFormFieldsByMode(refs);
    if (!refs.prerequisitesBody || !refs.minBalanceBadge) {
        return;
    }

    const mode = refs.executionMode.value;
    const unitAmount = Math.max(1, parseFloat(refs.testAmount.value) || 10);
    const includeIaaas = refs.scopeIaaas.checked;
    const includeIbaas = refs.scopeIbaas.checked;
    const includeOnboarding = refs.ibaasRunOnboarding.checked;
    const hasMovements = mode === 'full' || mode === 'transfers';

    const currentAmounts = computePlanAmounts({
        catalog,
        mode,
        baseAmount: unitAmount,
        includeIaaas,
        includeIbaas,
        includeOnboarding,
    });
    const transfersPreview = computePlanAmounts({
        catalog,
        mode: 'transfers',
        baseAmount: unitAmount,
        includeIaaas: true,
        includeIbaas: true,
        includeOnboarding,
    });

    const iaaasExactMin = currentAmounts.iaaas;
    const ibaasExactMin = currentAmounts.ibaas;
    const iaaasRecommended = iaaasExactMin > 0 ? iaaasExactMin + 10 : 0;
    const ibaasRecommended = ibaasExactMin > 0 ? ibaasExactMin + 10 : 0;
    const totalExact = iaaasExactMin + ibaasExactMin;
    const totalRecommended = iaaasRecommended + ibaasRecommended;

    refs.minBalanceBadge.textContent =
        hasMovements && totalExact > 0
            ? `Saldo mínimo p/ movimentações: ${formatBrl(totalExact)} (rec. ${formatBrl(totalRecommended)})`
            : `Apenas Leitura: R$ 0,00 (Transferências exige mín. ${formatBrl(transfersPreview.iaaas)} IAaaS / ${formatBrl(transfersPreview.ibaas)} IBaaS)`;

    const statusPill = (ok, labelOk = 'Pronto', labelPending = 'Pendente') =>
        ok
            ? `<span class="rounded-full bg-energia/25 px-2 py-0.5 text-[10px] font-bold text-energia-dark dark:text-energia">✓ ${escapeHtml(labelOk)}</span>`
            : `<span class="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">⚠ ${escapeHtml(labelPending)}</span>`;

    const sections = [];

    if (includeIaaas) {
        const hasKeys = getHasIaaasKeys();
        const hasAcc = Boolean(refs.iaaasAccountId.value.trim());
        const hasSecondary = Boolean(refs.iaaasSecondaryAccountId.value.trim());
        const hasPix = Boolean(refs.iaaasPixAlias.value.trim());
        const hasDestPix = Boolean(refs.iaaasDestinationPixAlias.value.trim());
        const hasWebhook = Boolean(refs.iaaasWebhookUrl.value.trim());

        sections.push(`
            <div class="rounded-lg border border-gray-200 bg-white p-3.5 dark:border-gray-800 dark:bg-gray-900">
                <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <h4 class="font-bold text-gray-900 dark:text-gray-100">Pré-requisitos IAaaS</h4>
                    <span class="rounded bg-gray-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-200">
                        Saldo mínimo na conta alvo: ${iaaasExactMin > 0 ? `${formatBrl(iaaasExactMin)} (recomendado ${formatBrl(iaaasRecommended)})` : 'R$ 0,00'}
                    </span>
                </div>
                <ul class="space-y-1.5 text-gray-600 dark:text-gray-300">
                    <li class="flex items-center justify-between gap-2">
                        <span><strong>Credenciais de assinatura:</strong> API Key e Chave Privada ECDSA configuradas.</span>
                        ${statusPill(hasKeys)}
                    </li>
                    <li class="flex items-center justify-between gap-2">
                        <span><strong>Conta Alvo ativa (<code>account_id</code>):</strong> obrigatória para consultas de conta, saldo, extrato, Pix e cobranças.</span>
                        ${statusPill(hasAcc)}
                    </li>
                    ${
                        hasMovements
                            ? `<li class="flex items-center justify-between gap-2">
                                <span><strong>Chave Pix da Conta Alvo:</strong> obrigatória para gerar QR Code estático e dinâmico (Cash-In).</span>
                                ${statusPill(hasPix, 'Pronto', 'Obrigatório')}
                              </li>
                              <li class="flex items-center justify-between gap-2">
                                <span><strong>Chave Pix da Conta Destino:</strong> obrigatória para transferência Pix por chave (evita erro de Pix para a mesma conta).</span>
                                ${statusPill(hasDestPix, 'Pronto', 'Obrigatório')}
                              </li>
                              <li class="flex items-center justify-between gap-2">
                                <span><strong>Conta Destino (<code>secondary_account_id</code>):</strong> obrigatória para transferência interna e estorno (mín. ${formatBrl(unitAmount)} disponível).</span>
                                ${statusPill(hasSecondary, 'Pronto', 'Obrigatório')}
                              </li>`
                            : ''
                    }
                    ${
                        mode === 'full'
                            ? `<li class="flex items-center justify-between gap-2">
                                <span><strong>URL de Webhook válida (HTTPS):</strong> obrigatória no modo Completo para testar cadastro e atualização de webhook.</span>
                                ${statusPill(hasWebhook, 'Pronto', 'Obrigatório')}
                              </li>`
                            : ''
                    }
                    <li class="text-[11px] text-gray-500 dark:text-gray-400">
                        • Rotas dependentes de histórico (metadados de extrato, comprovante, detalhes de lote/boleto) aproveitam automaticamente IDs retornados nos passos anteriores. Se a conta não tiver histórico prévio, podem aparecer em <em>Falha da Automação</em>.
                    </li>
                </ul>
            </div>
        `);
    }

    if (includeIbaas) {
        const session = getIbaasSession();
        const hasSessionOrLogin = Boolean(session?.has_token) || (Boolean(refs.ibaasUsername.value.trim()) && Boolean(refs.ibaasPassword.value));
        const hasAcc = Boolean(refs.ibaasAccountId.value.trim());
        const hasSecondary = Boolean(refs.ibaasSecondaryAccountId.value.trim());
        const hasIbaasPix = Boolean(refs.ibaasPixAlias.value.trim());
        const hasIbaasDestPix = Boolean(refs.ibaasDestinationPixAlias.value.trim());

        sections.push(`
            <div class="rounded-lg border border-gray-200 bg-white p-3.5 dark:border-gray-800 dark:bg-gray-900">
                <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <h4 class="font-bold text-gray-900 dark:text-gray-100">Pré-requisitos IBaaS</h4>
                    <span class="rounded bg-gray-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-200">
                        Saldo mínimo na conta KYC: ${ibaasExactMin > 0 ? `${formatBrl(ibaasExactMin)} (recomendado ${formatBrl(ibaasRecommended)})` : 'R$ 0,00'}
                    </span>
                </div>
                <ul class="space-y-1.5 text-gray-600 dark:text-gray-300">
                    <li class="flex items-center justify-between gap-2">
                        <span><strong>Sessão autenticada:</strong> usuário logado no IBaaS (sem 2FA pendente) ou credenciais preenchidas para login automático.</span>
                        ${statusPill(hasSessionOrLogin)}
                    </li>
                    <li class="flex items-center justify-between gap-2">
                        <span><strong>Conta BaaS Aprovada-KYC Principal (<code>account_id</code>):</strong> conta já aprovada em KYC, obrigatória para saldo, extrato, Pix, limites, pagadores, MED e carteira.</span>
                        ${statusPill(hasAcc)}
                    </li>
                    ${
                        includeOnboarding && mode === 'full'
                            ? `<li class="flex items-center justify-between gap-2">
                                <span><strong>Criação/Onboarding sintético:</strong> não exige KYC prévio — gera CPF válido e e-mail único automaticamente em <code>POST /v1/baas/account</code>.</span>
                                ${statusPill(true, 'Automático')}
                              </li>`
                            : ''
                    }
                    ${
                        hasMovements
                            ? `<li class="flex items-center justify-between gap-2">
                                <span><strong>Chave Pix da Conta Principal:</strong> obrigatória para geração de QR Code Pix estático e dinâmico (Cash-In).</span>
                                ${statusPill(hasIbaasPix, 'Pronto', 'Obrigatório')}
                              </li>
                              <li class="flex items-center justify-between gap-2">
                                <span><strong>Chave Pix da Conta Destino:</strong> obrigatória para transferência Pix por chave (Cash-Out).</span>
                                ${statusPill(hasIbaasDestPix, 'Pronto', 'Obrigatório')}
                              </li>
                              <li class="flex items-center justify-between gap-2">
                                <span><strong>Conta BaaS Aprovada-KYC Destino (<code>secondary_account_id</code>):</strong> obrigatória para transferência interna + estorno e bloqueio/desbloqueio de saldo.</span>
                                ${statusPill(hasSecondary, 'Pronto', 'Obrigatório')}
                              </li>`
                            : ''
                    }
                </ul>
            </div>
        `);
    }

    if (!sections.length) {
        refs.prerequisitesBody.innerHTML =
            '<p class="text-gray-500 dark:text-gray-400">Selecione ao menos um serviço (IAaaS ou IBaaS) para visualizar os pré-requisitos.</p>';
        return;
    }

    const formatOpsSummary = (ops) =>
        ops.length ? ops.map((op) => `${op.name} (${formatBrl(op.amount)})`).join(', ') : 'sem débitos';

    sections.push(`
        <div class="rounded-lg border border-dashed border-gray-300 bg-white/70 px-3.5 py-2.5 text-[11px] text-gray-600 dark:border-gray-700 dark:bg-gray-900/50 dark:text-gray-300">
            ${
                mode === 'read'
                    ? `<p class="mb-1.5"><strong>Modo Apenas Leitura:</strong> executa somente consultas sem movimentar saldo. Para testar movimentações financeiras, selecione <strong>Focado em Transferências</strong> ou <strong>Completo</strong>.</p>`
                    : `<p class="mb-1.5"><strong>Regra antifraude (valores progressivos +R$ 1,00):</strong> cada nova movimentação começa em <code>${formatBrl(unitAmount)}</code> e incrementa <code>+R$ 1,00</code> (<code>${formatBrl(unitAmount)}</code>, <code>${formatBrl(unitAmount + 1)}</code>, <code>${formatBrl(unitAmount + 2)}</code>...) para evitar bloqueio por duplicidade.</p>
                       <p class="mb-1.5"><strong>Débitos previstos nesta execução:</strong>${includeIaaas ? ` IAaaS → ${escapeHtml(formatOpsSummary(currentAmounts.iaaasOps))}.` : ''}${includeIbaas ? ` IBaaS → ${escapeHtml(formatOpsSummary(currentAmounts.ibaasOps))}.` : ''}</p>`
            }
            <p><strong>Boas práticas de ambiente:</strong> execute preferencialmente em <strong>homologação/staging</strong> e mantenha uma folga extra de saldo (+R$ 10,00) para tarifas ou múltiplas rodadas.</p>
        </div>
    `);

    refs.prerequisitesBody.innerHTML = sections.join('');
}

