import { isPublishedAlternative } from './shopping.js';
import { escapeHtml as esc, formatPrice } from './gold-catalogue.js';

export const aventusPrimary = 'creed';
export const aventusDuplicate = 'creed-aventus';
export const profilePath = slug => '/perfume.html?slug=' + encodeURIComponent(slug === aventusDuplicate ? aventusPrimary : slug);
export const nameOf = row => row.name.toLowerCase().startsWith(row.brand.toLowerCase() + ' ') ? row.name : row.brand + ' ' + row.name;
export const seoSlug = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const guides = {
    creed: '/guides/aventus-alternatives-india.html',
    'sauvage-eau-de-parfum-aoj4': '/guides/sauvage-edp-alternatives-india.html',
    'maison-francis-kurkdjian-mfk': '/guides/baccarat-rouge-540-alternatives-india.html',
};
export const link = (href, label) => `<a class="text-primary underline" href="${esc(href)}">${esc(label)}</a>`;
const list = entries => `<ul class="space-y-3">${entries.map(value => `<li>${value}</li>`).join('')}</ul>`;
const profileLink = row => link(profilePath(row.slug) + '#alternatives', nameOf(row));
const budgets = [500, 1000, 2000];
const budgetPath = limit => '/clones/under-' + limit;
const brandPath = key => '/brands/' + key;
const cloneBrandPath = key => '/clone-brands/' + key;
const categoryPath = key => '/best-perfume-clones-for-' + key;
const order = (a, b) => nameOf(a).localeCompare(nameOf(b), 'en-IN');
const sortedEntries = map => [...map].sort(([, a], [, b]) => a.label.localeCompare(b.label, 'en-IN'));
const knownPrice = row => Number.isFinite(Number(row.price)) && Number(row.price) > 0;
const localPrice = (clone, match) => knownPrice(clone) && !/foreign|import|approx|converted|overseas|ships? (?:from|to)|\b(?:USD|GBP|EUR)\b/i.test(`${match.match_label || ''} ${match.match_notes || ''}`);

function addGroup(groups, label, value) {
    const key = seoSlug(label);
    if (!key) return;
    if (!groups.has(key)) groups.set(key, { label, values: [] });
    groups.get(key).values.push(value);
}

function addPage(pages, path, title, description, body, index = true) {
    pages.set(path, { path, title, description, body, index });
}

function comparisonRows(entries) {
    return list(entries.map(({ original, clone }) => `<strong>${esc(nameOf(clone))}</strong> · ${formatPrice(clone.price)}${clone.available_sizes?.length ? ' · ' + esc(clone.available_sizes.join(' / ')) : ''}<br>Alternative listed for ${profileLink(original)}`));
}

function reverseEntries(entries) {
    const groups = new Map();
    for (const entry of entries) addGroup(groups, nameOf(entry.clone), entry);
    return list(sortedEntries(groups).map(([key, { label, values }]) => {
        const originals = [...new Map(values.map(({ original }) => [original.slug, original])).values()].sort(order);
        return `<strong id="clone-${key}">${esc(label)}</strong><br>${originals.map(profileLink).join(' · ')}`;
    }));
}

export function collectionPath(kind, key) {
    const safeKey = key ? seoSlug(String(key)) : '';
    return {
        brands: '/brands', brand: brandPath(safeKey),
        'clone-brand': cloneBrandPath(safeKey), category: categoryPath(safeKey),
        clones: '/clones', budget: budgetPath(safeKey),
        comparisons: '/comparisons', policy: '/editorial-policy',
    }[kind];
}

export function collectionPages(rows) {
    const pages = new Map();
    const brands = new Map();
    const cloneBrands = new Map();
    const categories = new Map();
    const entries = [];
    for (const original of [...rows].sort(order)) {
        addGroup(brands, original.brand, original);
        if (original.category) addGroup(categories, original.category, original);
        for (const match of original.matches) {
            const clone = match.clone_perfumes;
            if (!isPublishedAlternative(clone) || !clone.brand) continue;
            const entry = { original, clone, match };
            entries.push(entry);
            addGroup(cloneBrands, clone.brand, entry);
        }
    }

    const navigation = `<p>${link('/perfumes', 'All originals')} · ${link('/brands', 'Brands and scent families')} · ${link('/clones', 'Find by alternative')} · ${link('/comparisons', 'Comparison guides')}</p>`;
    const budgetLinks = budgets.map(limit => link(budgetPath(limit), 'Under ' + formatPrice(limit))).join(' · ');
    addPage(pages, '/brands', 'Perfume brands and scent families',
        'Find alternatives to designer and niche perfumes, or browse by clone brand and fragrance family.',
        `<h2>Original perfume brands</h2>${list(sortedEntries(brands).map(([key, { label, values }]) => values.length === 1 ? profileLink(values[0]) : link(brandPath(key), label)))}
        <h2>Alternative brands</h2>${list(sortedEntries(cloneBrands).map(([key, { label }]) => link(cloneBrandPath(key), label)))}
        <h2>Fragrance families and audiences</h2>${list(sortedEntries(categories).filter(([, g]) => g.values.length >= 3).map(([key, { label }]) => link(categoryPath(key), label)))}`);
    for (const [key, { label, values }] of brands) {
        addPage(pages, brandPath(key), `${label} perfume alternatives in India`,
            `Compare ${label} fragrances and their alternatives by original perfume, scent notes and listed prices.`,
            `<h2>Compare by original perfume</h2>${list(values.map(profileLink))}`, values.length >= 2);
    }
    for (const [key, { label, values }] of cloneBrands) {
        addPage(pages, cloneBrandPath(key), `${label} fragrance alternatives`,
            `See which original perfumes have ${label} alternatives in the catalogue, then compare notes, bottle sizes and listed prices.`,
            `<h2>Find the original perfume</h2>${reverseEntries(values)}`, new Set(values.map(v => v.original.slug)).size >= 3);
    }
    for (const [key, { label, values }] of categories) {
        addPage(pages, categoryPath(key), `${label} perfume alternatives`,
            `Browse ${label.toLowerCase()} fragrances and compare their listed alternatives by notes, bottle size and price.`,
            `<h2>Original fragrances in this collection</h2>${list(values.map(profileLink))}`, values.length >= 3);
    }

    addPage(pages, '/clones', 'Find an original perfume by its alternative',
        'Search this A–Z list of perfume clones and similar scents to see the originals they are compared with.',
        `<h2>Compare by budget</h2><p>${budgetLinks}</p><h2>Alternative fragrances A–Z</h2>${reverseEntries(entries)}`);
    for (const limit of budgets) {
        const affordable = entries.filter(({ clone, match }) => localPrice(clone, match) && Number(clone.price) < limit)
            .sort((a, b) => a.clone.price - b.clone.price || order(a.clone, b.clone));
        addPage(pages, budgetPath(limit), `Perfume alternatives under ${formatPrice(limit)} in India`,
            `Compare perfume alternatives with catalogue prices below ${formatPrice(limit)}. Check listed sizes and the original fragrances they resemble.`,
            `<p>${budgetLinks}</p><h2>Alternatives by listed price</h2>${comparisonRows(affordable)}
            <h2>What does the budget include?</h2><p>The cutoff uses listed item prices. A smaller bottle or perfume oil can cost less upfront. Check the size, stock and delivery total on the seller’s page.</p>`,
            new Set(affordable.map(v => v.original.slug)).size >= 3);
    }

    addPage(pages, '/comparisons', 'Perfume comparison guides for India',
        'Compare alternatives to Aventus, Sauvage Eau de Parfum and Baccarat Rouge 540, with pointers on scent, price and bottle size.',
        `<h2>Guides by original perfume</h2>${list(Object.entries(guides).flatMap(([slug, href]) => {
            const original = rows.find(row => row.slug === slug);
            return original ? [link(href, nameOf(original) + ' buying guide') + ' · ' + profileLink(original)] : [];
        }))}
        <h2>How do I compare a clone with the original?</h2><p>Start with the exact concentration and edition. Compare the opening and the base notes, then check the bottle size and price. If you care most about the dry-down, sample both on skin before buying a full bottle.</p>
        <h2>What does “similar scent” mean?</h2><p>A similar scent shares a recognisable part of the fragrance profile, such as a sandalwood base or a smoky opening. Read the individual comparison for the main difference before choosing.</p>`);
    addPage(pages, '/editorial-policy', 'Editorial policy and affiliate disclosure',
        'How Find Perfume Clones describes alternatives, presents prices and uses affiliate links.',
        `<h2>How to read our comparisons</h2><p>Our catalogue groups fragrances by the original they are compared with. Editorial comparisons use published fragrance notes and product listings. A similar scent may share just one note or style. We label the bottle size and concentration when the source provides them.</p>
        <h2>Prices and availability</h2><p>Prices are catalogue references. Check the retailer for the current price, volume, stock and delivery to your address. Where a comparison describes a foreign listing, shipping and import costs may apply.</p>
        <h2>Corrections</h2><p>Find Perfume Clones publishes these comparisons. If a bottle, price or seller link looks wrong, ${link('https://github.com/aryansingh7666/find-perfume-clones/issues', 'report a catalogue correction')} with the comparison URL and the source you checked.</p>
        <h2>Visitor privacy</h2><p>This website uses Google Analytics to measure visits and interactions such as clicks on retailer links. Google Analytics can use cookies and device information for these measurements. When you open a retailer’s website, its privacy policy applies. See ${link('https://policies.google.com/technologies/partner-sites', 'how Google uses data from sites that use its services')}.</p>
        <h2 id="affiliate-disclosure">Affiliate disclosure</h2><p>Find Perfume Clones may earn a commission when a purchase qualifies through a retailer link. The retailer sets prices, stock and delivery terms.</p>`);

    for (const page of pages.values()) {
        page.body = navigation + `<article class="seo-collection"><h1>${esc(page.title)}</h1><p>${esc(page.description)}</p>${page.body}</article>`;
    }
    return pages;
}
