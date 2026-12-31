import { escapeHtml, formatPrice, imageMarkup } from './gold-catalogue.js';
import { retailerOffers } from './retailer-offers.js';

// The extra Aventus EDT entry and the seven unverified legacy products remain in admin.
const excludedAlternatives = new Set([12, 23, 27, 29, 33, 34, 35, 39]);
export const isPublishedAlternative = clone => Boolean(clone?.name && !excludedAlternatives.has(Number(clone.id)));
export const searchable = value => String(value ?? '').normalize('NFKD').replace(/\p{Mark}/gu, '')
    .toLowerCase().replace(/['’]/g, '').replace(/[^\p{Letter}\p{Number}]+/gu, ' ').trim();
function matchesWords(value, query) {
    const normalized = searchable(value);
    return searchable(query).split(' ').every(word => normalized.includes(word));
}
const title = item => [item.brand, item.name].filter(Boolean).join(' ');
const priceOf = clone => Number(clone?.price);
export const hasPrice = clone => clone?.price != null && clone.price !== '' && Number.isFinite(priceOf(clone)) && priceOf(clone) > 0;

export function alternativesFor(perfume) {
    return (perfume.matches || []).map(match => match.clone_perfumes).filter(isPublishedAlternative);
}

export function selectResult(perfume, {query = '', brand = '', budget = null, highest = false} = {}) {
    const originalMatches = matchesWords(title(perfume), query);
    const eligible = alternativesFor(perfume).filter(clone =>
        (!brand || searchable(clone.brand) === searchable(brand))
        && (budget === null || (hasPrice(clone) && priceOf(clone) <= budget))
        && (originalMatches || matchesWords(title(clone), query))
    );
    if (!eligible.length) {
        return originalMatches && !brand && budget === null && !alternativesFor(perfume).length ? {perfume, clone: null} : null;
    }
    eligible.sort((a, b) => Number(!hasPrice(a)) - Number(!hasPrice(b))
        || (hasPrice(a) && hasPrice(b) ? (priceOf(a) - priceOf(b)) * (highest ? -1 : 1) : 0));
    return {perfume, clone: eligible[0]};
}

export function mergeAventus(rows) {
    const primary = rows.find(row => row.slug === 'creed');
    const alias = rows.find(row => row.slug === 'creed-aventus');
    if (!primary || !alias) return rows;
    return rows.flatMap(row => row === alias ? [] : row === primary
        ? [{...row, matches: [...(row.matches || []), ...(alias.matches || [])]}] : [row]);
}

export async function loadCatalogue(client) {
    const rows = [];
    const size = 100;
    for (let start = 0; ; start += size) {
        const {data, error} = await client.from('luxury_perfumes')
            .select('id, name, brand, slug, category, image_url, occasions, matches(clone_perfumes(id, name, brand, price, available_sizes))')
            .order('id').range(start, start + size - 1);
        if (error) throw error;
        rows.push(...data);
        if (data.length < size) return mergeAventus(rows);
    }
}

export function resultCard({perfume, clone}) {
    const href = '/perfume.html?slug=' + encodeURIComponent(perfume.slug);
    return `<article class="gold-card perfume-card">
        <div class="gold-photo">${imageMarkup(perfume)}</div>
        <div class="gold-card-body">
            <p class="gold-label">${escapeHtml(perfume.brand)}</p>
            <h3>${escapeHtml(perfume.name)}</h3>
            ${clone ? `<p>${escapeHtml(retailerOffers[clone.id]?.title || title(clone))}</p>` : ''}
            ${hasPrice(clone) ? `<p class="shop-card-price"><strong>${formatPrice(clone.price)}</strong>${clone.available_sizes?.[0] ? ' · ' + escapeHtml(clone.available_sizes[0]) : ' · Listed price'}</p>` : ''}
            <a class="gold-action" href="${href}">${clone ? 'Compare alternatives' : 'View fragrance'} →</a>
        </div>
    </article>`;
}
