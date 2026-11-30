import { pretty } from '../jsonHighlight';

export function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function formatJsonBlock(value) {
    if (value === null || value === undefined || value === '') {
        return '—';
    }
    if (typeof value === 'string') {
        try {
            return pretty(JSON.parse(value));
        } catch {
            return value;
        }
    }
    return pretty(value);
}

export function formatBrl(value) {
    return Number(value || 0).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });
}

export function formatDateForTitle(date) {
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = date.getFullYear();
    const hh = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    return `${dd}-${mm}-${yyyy}_${hh}h${min}`;
}

