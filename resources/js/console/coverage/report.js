import { HTTP_METHOD_CLASSES } from '../ui';
import { escapeHtml, formatDateForTitle, formatJsonBlock } from './formatters';

function createTestCollapseCard(result) {
    const methodClass = HTTP_METHOD_CLASSES[result.method] || 'bg-gray-100 text-gray-800';
    const statusText = result.status !== null && result.status !== undefined ? `HTTP ${result.status}` : 'Sem resposta';
    const statusClass =
        result.category === 'success'
            ? 'bg-energia/25 text-energia-dark dark:text-energia'
            : result.category === 'api_failure'
              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';

    const details = document.createElement('details');
    details.className = 'cov-item-card';

    details.innerHTML = `
        <summary class="cov-item-summary">
            <span class="flex flex-wrap items-center gap-2">
                <span class="rounded px-1.5 py-0.5 font-mono text-[11px] font-bold ${methodClass}">${escapeHtml(result.method)}</span>
                <span class="rounded bg-gray-200 px-1.5 py-0.5 text-[10px] font-bold uppercase text-gray-700 dark:bg-gray-800 dark:text-gray-300">${escapeHtml(result.service)}</span>
                <span class="font-semibold text-gray-900 dark:text-gray-100">${escapeHtml(result.name)}</span>
                <span class="font-mono text-xs text-gray-500 dark:text-gray-400">${escapeHtml(result.route?.endpoint || result.endpoint_template)}</span>
            </span>
            <span class="flex items-center gap-2">
                <span class="text-xs text-gray-500 dark:text-gray-400">${escapeHtml(result.duration_ms)} ms</span>
                <span class="rounded-full px-2 py-0.5 text-[11px] font-bold ${statusClass}">${escapeHtml(statusText)}</span>
                <span class="chevron text-xs text-gray-400">▾</span>
            </span>
        </summary>
        <div class="space-y-3 border-t border-gray-200 px-4 py-3 text-xs dark:border-gray-800">
            <div class="rounded-md bg-white p-2.5 dark:bg-gray-900">
                <span class="font-bold text-gray-700 dark:text-gray-200">Diagnóstico:</span>
                <span class="text-gray-600 dark:text-gray-300">${escapeHtml(result.reason)}</span>
                <span class="ml-2 text-gray-400">(Esperado: ${escapeHtml((result.expected_statuses || []).join(', '))})</span>
            </div>
            <div class="grid gap-3 lg:grid-cols-2">
                <div>
                    <p class="mb-1 font-semibold text-gray-600 dark:text-gray-300">Inputs utilizados</p>
                    <pre class="console-pre max-h-56 text-[11px]">${escapeHtml(formatJsonBlock(result.inputs))}</pre>
                </div>
                <div>
                    <p class="mb-1 font-semibold text-gray-600 dark:text-gray-300">Detalhes da Rota &amp; Headers (mascarados)</p>
                    <pre class="console-pre max-h-56 text-[11px]">${escapeHtml(formatJsonBlock(result.route))}</pre>
                </div>
                <div>
                    <p class="mb-1 font-semibold text-gray-600 dark:text-gray-300">Payload enviado</p>
                    <pre class="console-pre max-h-56 text-[11px]">${escapeHtml(formatJsonBlock(result.payload))}</pre>
                </div>
                <div>
                    <p class="mb-1 font-semibold text-gray-600 dark:text-gray-300">Resposta recebida</p>
                    <pre class="console-pre max-h-56 text-[11px]">${escapeHtml(formatJsonBlock(result.response))}</pre>
                </div>
            </div>
        </div>
    `;

    return details;
}

export function computeMetrics(results, totalPlanned) {
    const counts = {
        planned: totalPlanned,
        executed: results.length,
        success: 0,
        api_failure: 0,
        automation_failure: 0,
        totalDurationMs: 0,
    };

    const modulesMap = new Map();

    results.forEach((item) => {
        counts[item.category] = (counts[item.category] || 0) + 1;
        counts.totalDurationMs += Number(item.duration_ms || 0);

        const key = `${item.service}::${item.group}`;
        if (!modulesMap.has(key)) {
            modulesMap.set(key, {
                service: item.service.toUpperCase(),
                groupLabel: item.group_label || item.group,
                total: 0,
                success: 0,
                api_failure: 0,
                automation_failure: 0,
            });
        }
        const mod = modulesMap.get(key);
        mod.total += 1;
        mod[item.category] += 1;
    });

    const coveragePct = counts.planned > 0 ? Math.round((counts.executed / counts.planned) * 1000) / 10 : 0;
    const effectiveExecuted = counts.success + counts.api_failure;
    const passRatePct = effectiveExecuted > 0 ? Math.round((counts.success / effectiveExecuted) * 1000) / 10 : 0;
    const avgMs = counts.executed > 0 ? Math.round(counts.totalDurationMs / counts.executed) : 0;

    return {
        ...counts,
        coveragePct,
        passRatePct,
        avgMs,
        modules: Array.from(modulesMap.values()),
    };
}

function renderPrintReport({ refs, runState, metrics, apiFailures, autoFailures }) {
    const logoSrc = document.querySelector('header img')?.getAttribute('src') || '/logo-black.png';
    const dateStr = runState.startedAt.toLocaleString('pt-BR');
    const modeLabel = refs.executionMode.options[refs.executionMode.selectedIndex].text;

    const renderFailureCards = (items, type) => {
        if (!items.length) {
            return '<p style="color:#64748b;font-size:11px;margin:6px 0 12px 0;">Nenhuma ocorrência registrada nesta categoria.</p>';
        }

        const cardClass = type === 'api' ? 'cov-print-card-api' : 'cov-print-card-auto';
        const pillClass = type === 'api' ? 'cov-print-pill-api' : 'cov-print-pill-auto';
        const pillLabel = type === 'api' ? 'FALHA API' : 'FALHA AUTOMAÇÃO';

        return items
            .map(
                (item) => `
                <div class="cov-print-card ${cardClass}">
                    <div class="cov-print-card-header">
                        <span>
                            <span class="cov-print-pill ${pillClass}">${pillLabel}</span>
                            &nbsp;${escapeHtml(item.service.toUpperCase())} • ${escapeHtml(item.group_label)} — ${escapeHtml(item.name)}
                        </span>
                        <span style="font-size:10px;color:#475569;">
                            ${escapeHtml(item.method)} ${escapeHtml(item.route?.endpoint || item.endpoint_template)} |
                            ${item.status !== null && item.status !== undefined ? `HTTP ${escapeHtml(item.status)}` : 'Sem HTTP'} |
                            ${escapeHtml(item.duration_ms)} ms
                        </span>
                    </div>
                    <div class="cov-print-reason"><strong>Diagnóstico:</strong> ${escapeHtml(item.reason)}</div>
                    <div class="cov-print-label">Inputs utilizados</div>
                    <pre class="cov-print-pre">${escapeHtml(formatJsonBlock(item.inputs))}</pre>
                    <div class="cov-print-label">Rota &amp; Headers (mascarados)</div>
                    <pre class="cov-print-pre">${escapeHtml(formatJsonBlock(item.route))}</pre>
                    ${
                        item.payload !== null && item.payload !== undefined
                            ? `<div class="cov-print-label">Payload enviado</div><pre class="cov-print-pre">${escapeHtml(formatJsonBlock(item.payload))}</pre>`
                            : ''
                    }
                    ${
                        type === 'api'
                            ? `<div class="cov-print-label">Resposta recebida</div><pre class="cov-print-pre">${escapeHtml(formatJsonBlock(item.response))}</pre>`
                            : ''
                    }
                </div>
            `
            )
            .join('');
    };

    refs.printReport.innerHTML = `
        <div class="cov-print-topbar">
            <div><img src="${escapeHtml(logoSrc)}" alt="Humu"></div>
            <span class="cov-print-badge">Relatório de Cobertura de API</span>
        </div>

        <div class="cov-print-title">Relatório de Cobertura e Falhas — IAaaS &amp; IBaaS</div>
        <div class="cov-print-meta">
            <span><strong>Data/Hora:</strong> ${escapeHtml(dateStr)}</span>
            <span><strong>Modo:</strong> ${escapeHtml(modeLabel)}</span>
            <span><strong>Duração total:</strong> ${(metrics.totalDurationMs / 1000).toFixed(2)}s</span>
        </div>

        <h2 class="cov-print-h2">1. Relatório de Cobertura (Resumo Executivo)</h2>
        <div class="cov-print-kpis">
            <div class="cov-print-kpi">
                <div class="cov-print-kpi-label">Cobertura</div>
                <div class="cov-print-kpi-value">${metrics.coveragePct}%</div>
            </div>
            <div class="cov-print-kpi">
                <div class="cov-print-kpi-label">Pass Rate</div>
                <div class="cov-print-kpi-value" style="color:#4d630d;">${metrics.passRatePct}%</div>
            </div>
            <div class="cov-print-kpi">
                <div class="cov-print-kpi-label">Sucessos</div>
                <div class="cov-print-kpi-value" style="color:#4d630d;">${metrics.success}</div>
            </div>
            <div class="cov-print-kpi">
                <div class="cov-print-kpi-label">Falhas API</div>
                <div class="cov-print-kpi-value" style="color:#e11d48;">${metrics.api_failure}</div>
            </div>
            <div class="cov-print-kpi">
                <div class="cov-print-kpi-label">Falhas Auto</div>
                <div class="cov-print-kpi-value" style="color:#d97706;">${metrics.automation_failure}</div>
            </div>
            <div class="cov-print-kpi">
                <div class="cov-print-kpi-label">Latência Méd.</div>
                <div class="cov-print-kpi-value">${metrics.avgMs} ms</div>
            </div>
        </div>

        <table class="cov-print-table">
            <thead>
                <tr>
                    <th>Serviço</th>
                    <th>Módulo</th>
                    <th>Total</th>
                    <th>Sucesso</th>
                    <th>Falha API</th>
                    <th>Falha Automação</th>
                    <th>Pass Rate</th>
                </tr>
            </thead>
            <tbody>
                ${metrics.modules
                    .map((mod) => {
                        const effective = mod.success + mod.api_failure;
                        const passRate = effective > 0 ? Math.round((mod.success / effective) * 100) : 0;
                        return `
                            <tr>
                                <td><strong>${escapeHtml(mod.service)}</strong></td>
                                <td>${escapeHtml(mod.groupLabel)}</td>
                                <td>${mod.total}</td>
                                <td style="color:#4d630d;font-weight:700;">${mod.success}</td>
                                <td style="color:#e11d48;font-weight:700;">${mod.api_failure}</td>
                                <td style="color:#d97706;font-weight:700;">${mod.automation_failure}</td>
                                <td><strong>${passRate}%</strong></td>
                            </tr>
                        `;
                    })
                    .join('')}
            </tbody>
        </table>

        <section class="cov-print-section-break">
            <h2 class="cov-print-h2">2. Detalhamento de Testes Falhos — API (${apiFailures.length})</h2>
            ${renderFailureCards(apiFailures, 'api')}
        </section>

        <section class="cov-print-section-break">
            <h2 class="cov-print-h2">3. Detalhamento de Falhas da Automação (${autoFailures.length})</h2>
            ${renderFailureCards(autoFailures, 'auto')}
        </section>

        <div class="cov-print-footer">
            <span>Humu Service • Automação de Cobertura de API (Credenciais redigidas)</span>
            <span>Gerado em ${escapeHtml(dateStr)}</span>
        </div>
    `;
}

export function renderResults({ refs, runState }) {
    const { results, totalPlanned, startedAt, finishedAt } = runState;
    const apiFailures = results.filter((r) => r.category === 'api_failure');
    const autoFailures = results.filter((r) => r.category === 'automation_failure');
    const successes = results.filter((r) => r.category === 'success');

    refs.apiFailureCount.textContent = String(apiFailures.length);
    refs.autoFailureCount.textContent = String(autoFailures.length);
    refs.successCount.textContent = String(successes.length);

    const renderList = (container, items, emptyMessage) => {
        container.innerHTML = '';
        if (!items.length) {
            const p = document.createElement('p');
            p.className = 'text-sm text-gray-500 dark:text-gray-400';
            p.textContent = emptyMessage;
            container.appendChild(p);
            return;
        }
        items.forEach((item) => container.appendChild(createTestCollapseCard(item)));
    };

    renderList(refs.apiFailureList, apiFailures, 'Nenhuma falha de API registrada.');
    renderList(refs.autoFailureList, autoFailures, 'Nenhuma falha de automação registrada.');
    renderList(refs.successList, successes, 'Nenhum teste concluído com sucesso.');

    const metrics = computeMetrics(results, totalPlanned);
    refs.summaryMeta.textContent = `Executado em ${startedAt.toLocaleString('pt-BR')} • Modo: ${refs.executionMode.options[refs.executionMode.selectedIndex].text} • Duração total: ${(metrics.totalDurationMs / 1000).toFixed(2)}s`;

    const kpis = [
        { label: 'Cobertura', value: `${metrics.coveragePct}%`, sub: `${metrics.executed}/${metrics.planned} rotas`, color: 'text-gray-900 dark:text-white' },
        { label: 'Pass Rate (API)', value: `${metrics.passRatePct}%`, sub: 'Sucessos / Executados API', color: 'text-energia-dark dark:text-energia' },
        { label: 'Sucessos', value: String(metrics.success), sub: 'Contrato válido', color: 'text-energia-dark dark:text-energia' },
        { label: 'Falhas API', value: String(metrics.api_failure), sub: 'Erro retornado pela API', color: 'text-rose-600 dark:text-rose-400' },
        { label: 'Falhas Automação', value: String(metrics.automation_failure), sub: 'Pré-requisito / runner', color: 'text-amber-600 dark:text-amber-400' },
        { label: 'Latência Média', value: `${metrics.avgMs} ms`, sub: 'Por requisição', color: 'text-gray-900 dark:text-white' },
    ];

    refs.kpiGrid.innerHTML = kpis
        .map(
            (kpi) => `
            <div class="rounded-lg border border-gray-200 bg-gray-50 p-3 text-center dark:border-gray-800 dark:bg-carvao/40">
                <p class="text-[11px] font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">${escapeHtml(kpi.label)}</p>
                <p class="mt-1 text-xl font-extrabold ${kpi.color}">${escapeHtml(kpi.value)}</p>
                <p class="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">${escapeHtml(kpi.sub)}</p>
            </div>
        `
        )
        .join('');

    refs.moduleTableBody.innerHTML = metrics.modules
        .map((mod) => {
            const effective = mod.success + mod.api_failure;
            const passRate = effective > 0 ? Math.round((mod.success / effective) * 100) : 0;
            const barColor = passRate >= 80 ? 'bg-energia' : passRate >= 50 ? 'bg-amber-500' : 'bg-rose-600';
            return `
                <tr>
                    <td class="px-3 py-2 font-bold">${escapeHtml(mod.service)}</td>
                    <td class="px-3 py-2 font-medium">${escapeHtml(mod.groupLabel)}</td>
                    <td class="px-3 py-2 text-right">${mod.total}</td>
                    <td class="px-3 py-2 text-right font-semibold text-energia-dark dark:text-energia">${mod.success}</td>
                    <td class="px-3 py-2 text-right font-semibold text-rose-600 dark:text-rose-400">${mod.api_failure}</td>
                    <td class="px-3 py-2 text-right font-semibold text-amber-600 dark:text-amber-400">${mod.automation_failure}</td>
                    <td class="px-3 py-2 text-right font-bold">${passRate}%</td>
                    <td class="px-3 py-2">
                        <div class="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
                            <div class="h-full rounded-full ${barColor}" style="width: ${passRate}%"></div>
                        </div>
                    </td>
                </tr>
            `;
        })
        .join('');

    if (finishedAt) {
        renderPrintReport({ refs, runState, metrics, apiFailures, autoFailures });
    }
}

export function triggerExportJson({ refs, runState }) {
    if (!runState || !runState.results.length) {
        return;
    }

    const metrics = computeMetrics(runState.results, runState.totalPlanned);
    const payload = {
        metadata: {
            report: 'API Coverage Report',
            generated_at: (runState.finishedAt || new Date()).toISOString(),
            started_at: runState.startedAt.toISOString(),
            execution_mode: refs.executionMode.value,
            execution_mode_label: refs.executionMode.options[refs.executionMode.selectedIndex]?.text || refs.executionMode.value,
            services: [
                ...(refs.scopeIaaas.checked ? ['iaaas'] : []),
                ...(refs.scopeIbaas.checked ? ['ibaas'] : []),
            ],
            initial_amount: Math.max(1, parseFloat(refs.testAmount.value) || 10),
            amount_increment_per_movement: 1,
            total_duration_ms: metrics.totalDurationMs,
        },
        summary: {
            planned: metrics.planned,
            executed: metrics.executed,
            coverage_pct: metrics.coveragePct,
            pass_rate_pct: metrics.passRatePct,
            success: metrics.success,
            api_failure: metrics.api_failure,
            automation_failure: metrics.automation_failure,
            avg_latency_ms: metrics.avgMs,
            modules: metrics.modules,
        },
        sections: {
            api_failures: runState.results.filter((r) => r.category === 'api_failure'),
            automation_failures: runState.results.filter((r) => r.category === 'automation_failure'),
            successes: runState.results.filter((r) => r.category === 'success'),
        },
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Relatorio-Cobertura-API-${formatDateForTitle(new Date())}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function triggerPrint({ runState }) {
    if (!runState || !runState.results.length) {
        return;
    }
    const originalTitle = document.title;
    document.title = `Relatorio-Cobertura-API-${formatDateForTitle(new Date())}`;
    window.print();
    setTimeout(() => {
        document.title = originalTitle;
    }, 500);
}

