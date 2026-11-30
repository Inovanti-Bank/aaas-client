import { escapeHtml, formatDateForTitle, formatJsonBlock } from './formatters';
import { computeMetrics } from './report';

const METHOD_BADGE_CLASS = {
    GET: 'method-get',
    POST: 'method-post',
    PUT: 'method-put',
    PATCH: 'method-patch',
    DELETE: 'method-delete',
};

function renderStandaloneCard(result) {
    const methodClass = METHOD_BADGE_CLASS[result.method] || 'method-default';
    const statusText = result.status !== null && result.status !== undefined ? `HTTP ${result.status}` : 'Sem resposta';
    const statusClass =
        result.category === 'success'
            ? 'pill-success'
            : result.category === 'api_failure'
              ? 'pill-api'
              : 'pill-auto';
    const cardToneClass =
        result.category === 'success'
            ? 'item-success'
            : result.category === 'api_failure'
              ? 'item-api'
              : 'item-auto';

    const searchIndex = [
        result.service,
        result.group_label,
        result.name,
        result.method,
        result.route?.endpoint || result.endpoint_template,
        statusText,
        result.reason,
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

    return `
        <details class="item-card ${cardToneClass}" data-search="${escapeHtml(searchIndex)}">
            <summary class="item-summary">
                <span class="item-title-group">
                    <span class="method-pill ${methodClass}">${escapeHtml(result.method)}</span>
                    <span class="service-pill">${escapeHtml(result.service)}</span>
                    <span class="item-name">${escapeHtml(result.name)}</span>
                    <span class="item-endpoint">${escapeHtml(result.route?.endpoint || result.endpoint_template)}</span>
                </span>
                <span class="item-meta-group">
                    <span class="item-duration">${escapeHtml(result.duration_ms)} ms</span>
                    <span class="status-pill ${statusClass}">${escapeHtml(statusText)}</span>
                    <span class="chevron">▾</span>
                </span>
            </summary>
            <div class="item-body">
                <div class="diagnostic-box">
                    <strong>Diagnóstico:</strong> ${escapeHtml(result.reason)}
                    <span class="expected-hint">(Esperado: ${escapeHtml((result.expected_statuses || []).join(', '))})</span>
                </div>
                <div class="payload-grid">
                    <div>
                        <p class="field-label">Inputs utilizados</p>
                        <pre class="code-box">${escapeHtml(formatJsonBlock(result.inputs))}</pre>
                    </div>
                    <div>
                        <p class="field-label">Detalhes da Rota &amp; Headers (mascarados)</p>
                        <pre class="code-box">${escapeHtml(formatJsonBlock(result.route))}</pre>
                    </div>
                    <div>
                        <p class="field-label">Payload enviado</p>
                        <pre class="code-box">${escapeHtml(formatJsonBlock(result.payload))}</pre>
                    </div>
                    <div>
                        <p class="field-label">Resposta recebida</p>
                        <pre class="code-box">${escapeHtml(formatJsonBlock(result.response))}</pre>
                    </div>
                </div>
            </div>
        </details>
    `;
}

function renderSection({ id, title, dotClass, pillClass, borderClass, items, emptyMessage, openByDefault }) {
    const cardsHtml = items.length
        ? items.map(renderStandaloneCard).join('')
        : `<p class="empty-msg">${escapeHtml(emptyMessage)}</p>`;

    return `
        <section class="section-break">
            <details id="${id}" ${openByDefault ? 'open' : ''} class="card section-card ${borderClass}">
                <summary class="section-summary">
                    <span class="section-title-group">
                        <span class="dot ${dotClass}"></span>
                        <span>${escapeHtml(title)}</span>
                        <span class="count-pill ${pillClass}">${items.length}</span>
                    </span>
                    <span class="chevron">▾</span>
                </summary>
                <div class="section-list">
                    ${cardsHtml}
                </div>
            </details>
        </section>
    `;
}

function buildStandaloneHtml({ refs, runState }) {
    const { results, totalPlanned, startedAt, finishedAt } = runState;
    const apiFailures = results.filter((r) => r.category === 'api_failure');
    const autoFailures = results.filter((r) => r.category === 'automation_failure');
    const successes = results.filter((r) => r.category === 'success');
    const metrics = computeMetrics(results, totalPlanned);

    const dateStr = startedAt.toLocaleString('pt-BR');
    const generatedStr = (finishedAt || new Date()).toLocaleString('pt-BR');
    const modeLabel = refs.executionMode.options[refs.executionMode.selectedIndex]?.text || refs.executionMode.value;
    const services = [
        ...(refs.scopeIaaas.checked ? ['IAaaS'] : []),
        ...(refs.scopeIbaas.checked ? ['IBaaS'] : []),
    ].join(' & ');
    const initialTheme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    const docTitle = `Relatorio-Cobertura-API-${formatDateForTitle(new Date())}`;

    const kpis = [
        { label: 'Cobertura', value: `${metrics.coveragePct}%`, sub: `${metrics.executed}/${metrics.planned} rotas`, cls: '' },
        { label: 'Pass Rate (API)', value: `${metrics.passRatePct}%`, sub: 'Sucessos / Executados API', cls: 'kpi-ok' },
        { label: 'Sucessos', value: String(metrics.success), sub: 'Contrato válido', cls: 'kpi-ok' },
        { label: 'Falhas API', value: String(metrics.api_failure), sub: 'Erro retornado pela API', cls: 'kpi-api' },
        { label: 'Falhas Automação', value: String(metrics.automation_failure), sub: 'Pré-requisito / runner', cls: 'kpi-auto' },
        { label: 'Latência Média', value: `${metrics.avgMs} ms`, sub: 'Por requisição', cls: '' },
    ];

    const kpiHtml = kpis
        .map(
            (kpi) => `
            <div class="kpi-box">
                <div class="kpi-label">${escapeHtml(kpi.label)}</div>
                <div class="kpi-value ${kpi.cls}">${escapeHtml(kpi.value)}</div>
                <div class="kpi-sub">${escapeHtml(kpi.sub)}</div>
            </div>
        `
        )
        .join('');

    const moduleRowsHtml = metrics.modules
        .map((mod) => {
            const effective = mod.success + mod.api_failure;
            const passRate = effective > 0 ? Math.round((mod.success / effective) * 100) : 0;
            const barClass = passRate >= 80 ? 'bar-ok' : passRate >= 50 ? 'bar-warn' : 'bar-fail';
            return `
                <tr>
                    <td><strong>${escapeHtml(mod.service)}</strong></td>
                    <td>${escapeHtml(mod.groupLabel)}</td>
                    <td class="num">${mod.total}</td>
                    <td class="num text-ok">${mod.success}</td>
                    <td class="num text-api">${mod.api_failure}</td>
                    <td class="num text-auto">${mod.automation_failure}</td>
                    <td class="num"><strong>${passRate}%</strong></td>
                    <td class="bar-col">
                        <div class="progress-track"><div class="progress-fill ${barClass}" style="width:${passRate}%"></div></div>
                    </td>
                </tr>
            `;
        })
        .join('');

    return `<!DOCTYPE html>
<html lang="pt-BR" data-theme="${initialTheme}">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(docTitle)}</title>
    <style>
        :root {
            --bg: #f3f4f6;
            --surface: #ffffff;
            --surface-alt: #f8fafc;
            --text: #111827;
            --text-muted: #64748b;
            --border: #e5e7eb;
            --energia: #abc928;
            --energia-dark: #4d630d;
            --energia-soft: rgba(171, 201, 40, 0.22);
            --rose: #e11d48;
            --rose-soft: #ffe4e6;
            --rose-card-bg: #fff5f6;
            --rose-border: #fecdd3;
            --amber: #d97706;
            --amber-soft: #fef3c7;
            --amber-card-bg: #fffcf5;
            --amber-border: #fde68a;
            --code-bg: #f8fafc;
            --code-text: #0f172a;
        }
        [data-theme="dark"] {
            --bg: #111315;
            --surface: #1b1e20;
            --surface-alt: #23272a;
            --text: #f3f4f6;
            --text-muted: #9ca3af;
            --border: #2f3438;
            --energia-dark: #c5e142;
            --rose-soft: rgba(225, 29, 72, 0.2);
            --rose-card-bg: rgba(225, 29, 72, 0.08);
            --rose-border: rgba(225, 29, 72, 0.35);
            --amber-soft: rgba(217, 119, 6, 0.22);
            --amber-card-bg: rgba(217, 119, 6, 0.08);
            --amber-border: rgba(217, 119, 6, 0.35);
            --code-bg: #121417;
            --code-text: #e5e7eb;
        }
        * { box-sizing: border-box; }
        body {
            margin: 0;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
            background: var(--bg);
            color: var(--text);
            line-height: 1.5;
            font-size: 14px;
        }
        .container { max-width: 1280px; margin: 0 auto; padding: 24px 16px 48px; }
        .topbar {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
            gap: 12px; margin-bottom: 20px;
        }
        .badge {
            display: inline-block; padding: 3px 10px; border-radius: 6px;
            background: var(--energia-soft); color: var(--energia-dark);
            font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: .04em;
        }
        h1 { margin: 6px 0 4px; font-size: 22px; font-weight: 800; }
        .meta { color: var(--text-muted); font-size: 12px; }
        .toolbar {
            display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
        }
        .btn {
            cursor: pointer; border-radius: 8px; border: 1px solid var(--border);
            background: var(--surface); color: var(--text);
            padding: 7px 12px; font-size: 12px; font-weight: 600;
        }
        .btn:hover { border-color: var(--energia); }
        .btn-primary {
            background: var(--energia); color: #1f2421; border-color: var(--energia);
        }
        .search-bar {
            display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 18px;
        }
        .search-input {
            flex: 1; min-width: 240px; padding: 9px 12px; border-radius: 8px;
            border: 1px solid var(--border); background: var(--surface); color: var(--text);
            font-size: 13px;
        }
        .card {
            background: var(--surface); border: 1px solid var(--border);
            border-radius: 12px; margin-bottom: 20px; overflow: hidden;
            box-shadow: 0 1px 2px rgba(0, 0, 0, .04);
        }
        .summary-card { padding: 20px; }
        .kpi-grid {
            display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 10px; margin-bottom: 18px;
        }
        .kpi-box {
            background: var(--surface-alt); border: 1px solid var(--border);
            border-radius: 8px; padding: 12px; text-align: center;
        }
        .kpi-label { font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); }
        .kpi-value { font-size: 20px; font-weight: 800; margin-top: 4px; }
        .kpi-sub { font-size: 11px; color: var(--text-muted); margin-top: 2px; }
        .kpi-ok, .text-ok { color: var(--energia-dark); font-weight: 700; }
        .kpi-api, .text-api { color: var(--rose); font-weight: 700; }
        .kpi-auto, .text-auto { color: var(--amber); font-weight: 700; }
        .table-wrap { overflow-x: auto; border: 1px solid var(--border); border-radius: 8px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; text-align: left; }
        thead { background: var(--surface-alt); font-size: 11px; text-transform: uppercase; color: var(--text-muted); }
        th, td { padding: 9px 12px; border-bottom: 1px solid var(--border); }
        tbody tr:last-child td { border-bottom: 0; }
        .num { text-align: right; }
        .bar-col { width: 140px; }
        .progress-track { height: 8px; border-radius: 999px; background: var(--border); overflow: hidden; }
        .progress-fill { height: 100%; border-radius: 999px; }
        .bar-ok { background: var(--energia); }
        .bar-warn { background: #f59e0b; }
        .bar-fail { background: var(--rose); }
        .section-card { border-left-width: 4px; }
        .border-api { border-left-color: var(--rose); }
        .border-auto { border-left-color: var(--amber); }
        .border-ok { border-left-color: var(--energia); }
        .section-summary {
            list-style: none; cursor: pointer; padding: 16px 20px;
            display: flex; align-items: center; justify-content: space-between;
            font-weight: 700; font-size: 15px; user-select: none;
        }
        .section-summary::-webkit-details-marker { display: none; }
        .section-title-group { display: flex; align-items: center; gap: 10px; }
        .dot { width: 10px; height: 10px; border-radius: 999px; display: inline-block; }
        .dot-api { background: var(--rose); }
        .dot-auto { background: var(--amber); }
        .dot-ok { background: var(--energia); }
        .count-pill { padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 700; }
        .pill-api { background: var(--rose-soft); color: var(--rose); }
        .pill-auto { background: var(--amber-soft); color: var(--amber); }
        .pill-success { background: var(--energia-soft); color: var(--energia-dark); }
        .section-list { padding: 0 20px 20px; display: flex; flex-direction: column; gap: 10px; }
        .empty-msg { color: var(--text-muted); margin: 0; font-size: 13px; }
        .item-card {
            border: 1px solid var(--border); border-radius: 10px;
            background: var(--surface-alt); overflow: hidden;
        }
        .item-summary {
            list-style: none; cursor: pointer; padding: 11px 14px;
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
            gap: 8px; user-select: none;
        }
        .item-summary::-webkit-details-marker { display: none; }
        .item-title-group, .item-meta-group { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
        .method-pill {
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-size: 11px; font-weight: 800; padding: 2px 6px; border-radius: 4px;
        }
        .method-get { background: #e0f2fe; color: #0369a1; }
        .method-post { background: #dcfce7; color: #15803d; }
        .method-put, .method-patch { background: #fef3c7; color: #b45309; }
        .method-delete { background: #ffe4e6; color: #be123c; }
        .method-default { background: var(--border); color: var(--text); }
        .service-pill {
            font-size: 10px; font-weight: 800; text-transform: uppercase;
            padding: 2px 6px; border-radius: 4px; background: var(--border); color: var(--text);
        }
        .item-name { font-weight: 700; }
        .item-endpoint { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: var(--text-muted); }
        .item-duration { font-size: 12px; color: var(--text-muted); }
        .status-pill { font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px; }
        .chevron { color: var(--text-muted); transition: transform .15s ease; }
        details[open] > summary .chevron { transform: rotate(180deg); }
        .item-body {
            border-top: 1px solid var(--border); padding: 14px;
            display: flex; flex-direction: column; gap: 12px; font-size: 12px;
        }
        .diagnostic-box {
            background: var(--surface); border: 1px solid var(--border);
            border-radius: 6px; padding: 9px 12px;
        }
        .expected-hint { color: var(--text-muted); margin-left: 6px; }
        .payload-grid {
            display: grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); gap: 12px;
        }
        .field-label { margin: 0 0 5px; font-weight: 700; font-size: 11px; color: var(--text-muted); text-transform: uppercase; }
        .code-box {
            margin: 0; padding: 10px; border-radius: 6px;
            background: var(--code-bg); color: var(--code-text);
            border: 1px solid var(--border); border-left: 3px solid #94a3b8;
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-size: 11px; line-height: 1.45; max-height: 260px; overflow: auto;
            white-space: pre-wrap; word-break: break-word;
        }
        .item-api .code-box { border-color: var(--rose-border); border-left-color: var(--rose); }
        .item-auto .code-box { border-color: var(--amber-border); border-left-color: var(--amber); }
        .item-success .code-box { border-left-color: var(--energia); }
        .footer {
            margin-top: 28px; padding-top: 12px; border-top: 1px solid var(--border);
            display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px;
            font-size: 11px; color: var(--text-muted);
        }
        .hidden-by-filter { display: none !important; }
        @media print {
            @page { size: A4; margin: 14mm 12mm; }
            body { background: #fff !important; color: #0f172a !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .toolbar, .search-bar { display: none !important; }
            .container { max-width: 100%; padding: 0; }
            .card { box-shadow: none; border-color: #e2e8f0; background: #fff; }
            .section-break { break-before: page; page-break-before: always; }
            .item-card { break-inside: avoid; page-break-inside: avoid; }
            .code-box { max-height: none; overflow: visible; font-size: 9px; }
        }
    </style>
</head>
<body>
    <div class="container">
        <header class="topbar">
            <div>
                <span class="badge">API Coverage Report</span>
                <h1>Relatório de Cobertura — ${escapeHtml(services || 'IAaaS & IBaaS')}</h1>
                <div class="meta">
                    Executado em ${escapeHtml(dateStr)} • Modo: ${escapeHtml(modeLabel)} • Duração total: ${(metrics.totalDurationMs / 1000).toFixed(2)}s
                </div>
            </div>
            <div class="toolbar">
                <button type="button" class="btn" id="toggleThemeBtn">Alternar tema</button>
                <button type="button" class="btn" id="expandAllBtn">Expandir todos</button>
                <button type="button" class="btn" id="collapseAllBtn">Recolher todos</button>
                <button type="button" class="btn btn-primary" onclick="window.print()">🖨 Imprimir / PDF</button>
            </div>
        </header>

        <section class="card summary-card">
            <div class="kpi-grid">${kpiHtml}</div>
            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Serviço</th>
                            <th>Módulo</th>
                            <th class="num">Total</th>
                            <th class="num">Sucesso</th>
                            <th class="num">Falha API</th>
                            <th class="num">Falha Automação</th>
                            <th class="num">Pass Rate</th>
                            <th class="bar-col">Cobertura</th>
                        </tr>
                    </thead>
                    <tbody>${moduleRowsHtml}</tbody>
                </table>
            </div>
        </section>

        <div class="search-bar">
            <input type="search" id="filterInput" class="search-input" placeholder="Filtrar testes por endpoint, módulo, método, status ou diagnóstico..." />
        </div>

        ${renderSection({
            id: 'secApiFailures',
            title: 'Testes Falhos (API)',
            dotClass: 'dot-api',
            pillClass: 'pill-api',
            borderClass: 'border-api',
            items: apiFailures,
            emptyMessage: 'Nenhuma falha de API registrada.',
            openByDefault: true,
        })}

        ${renderSection({
            id: 'secAutoFailures',
            title: 'Testes com Falha da Automação',
            dotClass: 'dot-auto',
            pillClass: 'pill-auto',
            borderClass: 'border-auto',
            items: autoFailures,
            emptyMessage: 'Nenhuma falha de automação registrada.',
            openByDefault: true,
        })}

        ${renderSection({
            id: 'secSuccesses',
            title: 'Testes com Sucesso',
            dotClass: 'dot-ok',
            pillClass: 'pill-success',
            borderClass: 'border-ok',
            items: successes,
            emptyMessage: 'Nenhum teste concluído com sucesso.',
            openByDefault: false,
        })}

        <footer class="footer">
            <span>Humu Service • Relatório Interativo de Cobertura de API (Credenciais redigidas)</span>
            <span>Exportado em ${escapeHtml(generatedStr)}</span>
        </footer>
    </div>

    <script>
        (function () {
            const root = document.documentElement;
            document.getElementById('toggleThemeBtn').addEventListener('click', () => {
                root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
            });
            document.getElementById('expandAllBtn').addEventListener('click', () => {
                document.querySelectorAll('details').forEach((d) => { d.open = true; });
            });
            document.getElementById('collapseAllBtn').addEventListener('click', () => {
                document.querySelectorAll('.item-card').forEach((d) => { d.open = false; });
            });
            const filterInput = document.getElementById('filterInput');
            filterInput.addEventListener('input', () => {
                const q = filterInput.value.trim().toLowerCase();
                document.querySelectorAll('.item-card').forEach((card) => {
                    const hay = card.getAttribute('data-search') || '';
                    card.classList.toggle('hidden-by-filter', Boolean(q) && !hay.includes(q));
                });
            });
        })();
    </script>
</body>
</html>`;
}

export function triggerExportHtml({ refs, runState }) {
    if (!runState || !runState.results.length) {
        return;
    }

    const html = buildStandaloneHtml({ refs, runState });
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Relatorio-Cobertura-API-${formatDateForTitle(new Date())}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

