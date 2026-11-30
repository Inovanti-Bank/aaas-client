import { HTTP_METHOD_CLASSES } from '../ui';
import { escapeHtml } from './formatters';
import { getEndpointsByServiceForMode } from './plan';

export function createModesModal({ refs, catalog, getCurrentMode }) {
    let activeTab = 'full';

    function render() {
        if (!refs.modesModalBody) {
            return;
        }

        const fullData = getEndpointsByServiceForMode(catalog, 'full', true);
        const transfersData = getEndpointsByServiceForMode(catalog, 'transfers', true);
        const readData = getEndpointsByServiceForMode(catalog, 'read', true);

        if (refs.modeCountFull) refs.modeCountFull.textContent = `(${fullData.iaaas.length + fullData.ibaas.length})`;
        if (refs.modeCountTransfers) refs.modeCountTransfers.textContent = `(${transfersData.iaaas.length + transfersData.ibaas.length})`;
        if (refs.modeCountRead) refs.modeCountRead.textContent = `(${readData.iaaas.length + readData.ibaas.length})`;

        refs.modeTabButtons.forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.modeTab === activeTab);
        });

        const selected = getEndpointsByServiceForMode(catalog, activeTab, true);
        const query = (refs.modesSearchInput?.value || '').trim().toLowerCase();

        const renderServiceBlock = (title, items) => {
            const filtered = query
                ? items.filter(
                      (item) =>
                          item.endpoint.toLowerCase().includes(query) ||
                          item.name.toLowerCase().includes(query) ||
                          (item.group_label || '').toLowerCase().includes(query) ||
                          item.method.toLowerCase().includes(query)
                  )
                : items;

            if (!filtered.length) {
                return `
                    <div>
                        <h4 class="mb-2 text-xs font-extrabold uppercase tracking-wide text-gray-500 dark:text-gray-400">${escapeHtml(title)} (0)</h4>
                        <p class="text-xs text-gray-400">Nenhum endpoint encontrado para o filtro atual.</p>
                    </div>
                `;
            }

            const rows = filtered
                .map((item) => {
                    const methodClass = HTTP_METHOD_CLASSES[item.method] || 'bg-gray-100 text-gray-800';
                    const tags = [];
                    if (item.is_debit) {
                        tags.push('<span class="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-950 dark:text-rose-300">Débito</span>');
                    } else if (item.mode === 'read') {
                        tags.push('<span class="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-sky-700 dark:bg-sky-950 dark:text-sky-300">Consulta</span>');
                    } else {
                        tags.push('<span class="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">Escrita</span>');
                    }
                    if (item.is_onboarding) {
                        tags.push('<span class="rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-bold text-purple-700 dark:bg-purple-950 dark:text-purple-300">Onboarding</span>');
                    }
                    if (item.requires_kyc) {
                        tags.push('<span class="rounded bg-gray-200 px-1.5 py-0.5 text-[10px] font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-300">Aprovada-KYC</span>');
                    }

                    return `
                        <tr class="border-b border-gray-100 last:border-b-0 dark:border-gray-800">
                            <td class="py-2 pr-2 align-top">
                                <span class="inline-block rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${methodClass}">${escapeHtml(item.method)}</span>
                            </td>
                            <td class="py-2 pr-3 align-top font-mono text-[11px] text-gray-800 dark:text-gray-200">${escapeHtml(item.endpoint)}</td>
                            <td class="py-2 pr-3 align-top text-gray-600 dark:text-gray-300">
                                <span class="font-semibold text-gray-800 dark:text-gray-100">${escapeHtml(item.group_label)}</span> — ${escapeHtml(item.name)}
                            </td>
                            <td class="py-2 align-top text-right whitespace-nowrap space-x-1">${tags.join('')}</td>
                        </tr>
                    `;
                })
                .join('');

            return `
                <div>
                    <h4 class="mb-2 text-xs font-extrabold uppercase tracking-wide text-gray-700 dark:text-gray-200">${escapeHtml(title)} (${filtered.length})</h4>
                    <div class="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
                        <table class="w-full border-collapse text-left">
                            <tbody class="divide-y divide-gray-100 px-3 dark:divide-gray-800">${rows}</tbody>
                        </table>
                    </div>
                </div>
            `;
        };

        refs.modesModalBody.innerHTML = [
            renderServiceBlock('IAaaS', selected.iaaas),
            renderServiceBlock('IBaaS', selected.ibaas),
        ].join('');
    }

    function open() {
        if (!refs.modesModal) {
            return;
        }
        activeTab = getCurrentMode() || 'full';
        if (refs.modesSearchInput) {
            refs.modesSearchInput.value = '';
        }
        render();
        refs.modesModal.hidden = false;
    }

    function close() {
        if (refs.modesModal) {
            refs.modesModal.hidden = true;
        }
    }

    refs.inspectModesBtn?.addEventListener('click', open);
    refs.modesModalCloseBtn?.addEventListener('click', close);
    refs.modesModal?.addEventListener('click', (event) => {
        if (event.target === refs.modesModal) {
            close();
        }
    });
    refs.modeTabButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            activeTab = btn.dataset.modeTab;
            render();
        });
    });
    refs.modesSearchInput?.addEventListener('input', render);

    return {
        open,
        close,
        isOpen: () => Boolean(refs.modesModal && !refs.modesModal.hidden),
    };
}

