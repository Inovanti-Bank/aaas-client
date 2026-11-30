import { pretty } from './jsonHighlight';

function normalizeEndpointPath(endpoint) {
    const cleaned = String(endpoint || '').trim();
    if (!cleaned) {
        return '';
    }
    return `/${cleaned.replace(/^\/+/, '').replace(/\/+$/, '')}`;
}

function toStructuralKey(endpoint) {
    return normalizeEndpointPath(endpoint).replace(/\{[^{}]+\}/g, '{}');
}

function generateUuidV4() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
}

function hydrateTemplateBody(body, dynamicValues = {}) {
    if (body === null || body === undefined) {
        return '';
    }

    const rawJson = typeof body === 'string' ? body : pretty(body);

    return rawJson
        .replace(/\{\{external_identifier\}\}/g, () => generateUuidV4())
        .replace(/\{\{(two_factor_id|twoFactorId)\}\}/g, () => dynamicValues.twoFactorId || '{{two_factor_id}}');
}

export function createEndpointTemplateManager(templatesByService = {}) {
    const structuralIndex = {};

    Object.entries(templatesByService || {}).forEach(([service, map]) => {
        structuralIndex[service] = new Map();
        Object.entries(map || {}).forEach(([path, block]) => {
            structuralIndex[service].set(toStructuralKey(path), block);
        });
    });

    function findBlock(service, endpoint) {
        const normalized = normalizeEndpointPath(endpoint);
        if (!normalized) {
            return null;
        }

        const serviceMap = templatesByService?.[service] || {};
        if (Object.prototype.hasOwnProperty.call(serviceMap, normalized)) {
            return serviceMap[normalized];
        }

        return structuralIndex[service]?.get(toStructuralKey(normalized)) || null;
    }

    function resolveSpec(service, endpoint, preferredMethod = null) {
        const block = findBlock(service, endpoint);
        if (!block || !block.methods) {
            return null;
        }

        const methodKey = preferredMethod ? String(preferredMethod).toUpperCase() : null;
        if (methodKey && Object.prototype.hasOwnProperty.call(block.methods, methodKey)) {
            return {
                method: methodKey,
                spec: block.methods[methodKey],
                availableMethods: Object.keys(block.methods),
            };
        }

        const fallbackMethod = block.default_method || Object.keys(block.methods)[0];
        if (!fallbackMethod || !block.methods[fallbackMethod]) {
            return null;
        }

        return {
            method: fallbackMethod,
            spec: block.methods[fallbackMethod],
            availableMethods: Object.keys(block.methods),
        };
    }

    function formatSpec(resolved, dynamicValues = {}) {
        if (!resolved || !resolved.spec) {
            return null;
        }

        return {
            method: resolved.method,
            query: resolved.spec.query || '',
            bodyText: hydrateTemplateBody(resolved.spec.body, dynamicValues),
        };
    }

    return {
        hasTemplate(service, endpoint) {
            return findBlock(service, endpoint) !== null;
        },
        getForEndpoint(service, endpoint, dynamicValues = {}) {
            return formatSpec(resolveSpec(service, endpoint, null), dynamicValues);
        },
        getForMethod(service, endpoint, method, dynamicValues = {}) {
            const block = findBlock(service, endpoint);
            const methodKey = String(method || '').toUpperCase();
            if (!block || !block.methods || !Object.prototype.hasOwnProperty.call(block.methods, methodKey)) {
                return null;
            }
            return formatSpec({ method: methodKey, spec: block.methods[methodKey] }, dynamicValues);
        },
    };
}

