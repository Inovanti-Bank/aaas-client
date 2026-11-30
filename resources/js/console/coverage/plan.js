export function filterServiceEndpoints(items, mode, includeOnboarding = true) {
    return (items || []).filter((item) => {
        if (mode === 'read') {
            return item.mode === 'read';
        }
        if (mode === 'transfers') {
            return Boolean(item.in_transfers_mode);
        }
        if (item.is_onboarding && !includeOnboarding) {
            return false;
        }
        return true;
    });
}

export function getEndpointsByServiceForMode(catalog, mode, includeOnboarding = true) {
    return {
        iaaas: filterServiceEndpoints(catalog?.iaaas, mode, includeOnboarding),
        ibaas: filterServiceEndpoints(catalog?.ibaas, mode, includeOnboarding),
    };
}

export function buildExecutionPlan({ catalog, mode, includeIaaas, includeIbaas, includeOnboarding }) {
    const byService = getEndpointsByServiceForMode(catalog, mode, includeOnboarding);
    const plan = [];

    if (includeIaaas) {
        plan.push(...byService.iaaas);
    }
    if (includeIbaas) {
        plan.push(...byService.ibaas);
    }

    return plan;
}

export function computePlanAmounts({ catalog, mode, baseAmount, includeIaaas, includeIbaas, includeOnboarding }) {
    const byService = getEndpointsByServiceForMode(catalog, mode, includeOnboarding);
    const sequence = { iaaas: 0, ibaas: 0 };
    const totals = { iaaas: 0, ibaas: 0, iaaasOps: [], ibaasOps: [] };

    const evaluateService = (service, enabled) => {
        if (!enabled) {
            return;
        }

        byService[service].forEach((item) => {
            if (!item.uses_progressive_amount) {
                return;
            }
            const stepValue = Number((baseAmount + sequence[service]).toFixed(2));
            sequence[service] += 1;
            if (item.is_debit) {
                totals[service] += stepValue;
                totals[`${service}Ops`].push({ name: item.name, amount: stepValue });
            }
        });
    };

    evaluateService('iaaas', includeIaaas);
    evaluateService('ibaas', includeIbaas);

    return totals;
}

