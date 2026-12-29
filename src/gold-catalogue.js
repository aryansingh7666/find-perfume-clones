export function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[character]);
}

const currency = new Intl.NumberFormat('en-IN');

export function formatPrice(value) {
    return value == null || value === '' || !Number.isFinite(Number(value)) ? '—' : '₹' + currency.format(Number(value));
}

const fallback = new URL('../assets/fragrance-placeholder.svg', import.meta.url).href;

export function imageMarkup(perfume, alt = [perfume.brand, perfume.name].filter(Boolean).join(" "), { priority = false, className = "" } = {}) {
    const source = /^(?:https:\/\/|\/(?!\/))/.test(perfume.image_url || '') ? perfume.image_url : fallback;
    const label = source === fallback && alt ? 'Bottle photo unavailable for ' + alt : alt;
    return `<img data-fragrance-image${className ? ` class="${escapeHtml(className)}"` : ''} src="${escapeHtml(source)}" alt="${escapeHtml(label)}" width="400" height="400" ${priority ? 'fetchpriority="high" loading="eager"' : 'loading="lazy" decoding="async"'}>`;
}

if (typeof document !== 'undefined') document.addEventListener('error', event => {
    const image = event.target;
    if (image instanceof HTMLImageElement && image.hasAttribute('data-fragrance-image') && image.src !== fallback) {
        image.src = fallback;
    }
}, true);
