import { supabase } from './supabaseClient.js';
import { escapeHtml, formatPrice, imageMarkup } from './gold-catalogue.js';

const form = document.querySelector('#catalogue-search');
const input = document.querySelector('#home-search-input');
const suggestions = document.querySelector('#suggestions');
const grid = document.querySelector('#trending-container');
const status = document.querySelector('#catalogue-status');
const filters = [...document.querySelectorAll('.filter-btn')];
const occasions = {
    'date-night': 'Date Night',
    everyday: 'Everyday Wear',
    office: 'Office Wear',
    vacation: 'Vacations',
    clubbing: 'Clubbing',
    special: 'Special Occasions',
};
let catalogue = [];
let occasion = 'all';
let budget = null;
let loadState = 'loading';

function detailUrl(perfume) {
    return 'perfume.html?slug=' + encodeURIComponent(perfume.slug);
}

function matchesSearch(perfume) {
    const name = (perfume.brand + ' ' + perfume.name).toLowerCase();
    return input.value.trim().toLowerCase().split(/\s+/).every(word => name.includes(word));
}

function bestClone(perfume) {
    const clones = perfume.matches.map(match => match.clone_perfumes).filter(Boolean);
    return budget === null ? clones[0] : clones.find(clone => clone.price != null && Number(clone.price) < budget);
}

function renderCatalogue() {
    for (const button of filters) {
        const active = button.dataset.filter === occasion;
        button.setAttribute('aria-pressed', String(active));
        button.classList.toggle('bg-accent-gold', active);
        button.classList.toggle('text-white', active);
        button.classList.toggle('text-accent-gold', !active);
    }
    if (loadState !== 'ready') return;
    const results = catalogue.filter(perfume =>
        matchesSearch(perfume)
        && (occasion === 'all' || perfume.occasions?.includes(occasions[occasion]))
        && (budget === null || bestClone(perfume))
    );
    const selection = [occasions[occasion], budget === null ? '' : 'Under ' + formatPrice(budget)].filter(Boolean);
    status.textContent = results.length ? [...selection, results.length + (results.length === 1 ? ' fragrance' : ' fragrances')].join(' · ') : 'No fragrances match. Try another search or occasion.';
    grid.innerHTML = results.map(perfume => {
        const clone = bestClone(perfume);
        const saving = perfume.price != null && clone?.price != null && Number(perfume.price) > Number(clone.price)
            ? formatPrice(Number(perfume.price) - Number(clone.price)) : '';
        return `<article class="gold-card">
            <div class="gold-photo">${imageMarkup(perfume)}</div>
            <div class="gold-card-body">
                <p class="gold-label">${escapeHtml(perfume.brand)}</p>
                <h3>${escapeHtml(perfume.name)}</h3>
                <p>${clone ? 'Try ' + escapeHtml(clone.name) : 'Explore this fragrance'}</p>
                ${perfume.price != null || clone?.price != null ? `<dl class="gold-prices">
                    ${perfume.price != null ? `<div><dt>Original</dt><dd>${formatPrice(perfume.price)}</dd></div>` : ''}
                    ${clone?.price != null ? `<div><dt>Alternative</dt><dd>${formatPrice(clone.price)}</dd></div>` : ''}
                    ${saving ? `<div><dt>Save</dt><dd>${saving}</dd></div>` : ''}
                </dl>` : ''}
                <a class="gold-action" href="${detailUrl(perfume)}">${clone ? 'View Alternatives' : 'View Fragrance'} →</a>
            </div>
        </article>`;
    }).join('');
}

function renderSuggestions() {
    const results = input.value.trim() ? catalogue.filter(matchesSearch).slice(0, 5) : [];
    suggestions.innerHTML = results.map(perfume => `<a href="${detailUrl(perfume)}">${imageMarkup(perfume, '')}<span>${escapeHtml(perfume.name)} · ${escapeHtml(perfume.brand)}</span></a>`).join('');
    suggestions.hidden = !results.length;
}

function selectOccasion(nextOccasion, nextBudget = null) {
    input.value = '';
    suggestions.hidden = true;
    occasion = nextOccasion;
    budget = nextBudget;
    renderCatalogue();
}

form.addEventListener('submit', event => {
    event.preventDefault();
    occasion = 'all';
    budget = null;
    suggestions.hidden = true;
    renderCatalogue();
    status.scrollIntoView();
});
input.addEventListener('input', renderSuggestions);
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        if (suggestions.contains(document.activeElement)) input.focus();
        suggestions.hidden = true;
    }
});
document.addEventListener('click', event => {
    if (!form.contains(event.target) && !suggestions.contains(event.target)) suggestions.hidden = true;
});
for (const button of filters) {
    button.addEventListener('click', () => selectOccasion(button.dataset.filter));
}
for (const button of document.querySelectorAll('[data-budget]')) {
    button.addEventListener('click', () => {
        selectOccasion(button.dataset.occasion, Number(button.dataset.budget));
        status.scrollIntoView();
    });
}

async function init() {
    const pageSize = 100;
    for (let offset = 0; ; offset += pageSize) {
        const { data, error } = await supabase.from('luxury_perfumes')
            .select('id, name, brand, slug, price, image_url, occasions, matches(clone_perfumes(name, price))')
            .order('id')
            .range(offset, offset + pageSize - 1);
        if (error) {
            loadState = 'error';
            status.textContent = 'The fragrance catalogue couldn’t load. Please try again.';
            return;
        }
        catalogue.push(...data);
        if (data.length < pageSize) break;
    }
    loadState = 'ready';
    renderCatalogue();
    const schema = document.createElement('script');
    schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        itemListElement: catalogue.slice(0, 8).map((perfume, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: {
                '@type': 'Product',
                name: perfume.name,
                brand: { '@type': 'Brand', name: perfume.brand },
                image: perfume.image_url,
                url: new URL(detailUrl(perfume), location.href).href,
            },
        })),
    });
    document.head.appendChild(schema);
}

init();
