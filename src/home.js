import { supabase } from './supabaseClient.js';
import { escapeHtml, formatPrice, imageMarkup } from './gold-catalogue.js';
import { loadCatalogue, resultCard, selectResult } from './shopping.js';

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

function renderCatalogue() {
    for (const button of filters) {
        const active = button.dataset.filter === occasion;
        button.setAttribute('aria-pressed', String(active));
        button.classList.toggle('bg-accent-gold', active);
    }
    if (!catalogue.length) return;
    const eligible = catalogue.map(perfume => selectResult(perfume, {query: input.value, budget})).filter(Boolean);
    const label = occasions[occasion];
    const selected = label ? eligible.filter(({perfume}) => perfume.occasions?.includes(label)) : eligible;
    const fallback = label && !selected.length && eligible.length;
    const results = fallback ? eligible : selected;
    const priceLimit = budget === null ? '' : ' up to ' + formatPrice(budget);
    status.textContent = fallback
        ? `No ${label.toLowerCase()} matches${priceLimit}. Showing alternatives${priceLimit}.`
        : results.length ? `${label ? label + ' · ' : ''}${results.length} comparison${results.length === 1 ? '' : 's'}${priceLimit}`
            : 'No matches. Try another perfume, brand or spelling.';
    grid.innerHTML = results.map(resultCard).join('');
}

function renderSuggestions() {
    const results = input.value.trim() ? catalogue
        .map(perfume => selectResult(perfume, {query: input.value})).filter(Boolean).slice(0, 5) : [];
    suggestions.innerHTML = results.map(({perfume}) =>
        `<a href="/perfume.html?slug=${encodeURIComponent(perfume.slug)}">${imageMarkup(perfume, '')}<span>${escapeHtml(perfume.name)} · ${escapeHtml(perfume.brand)}</span></a>`).join('');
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
    if (!catalogue.length) return;
    event.preventDefault();
    occasion = 'all';
    budget = null;
    suggestions.hidden = true;
    renderCatalogue();
    status.scrollIntoView();
});
input.addEventListener('input', renderSuggestions);
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !suggestions.hidden) {
        if (suggestions.contains(document.activeElement)) input.focus();
        suggestions.hidden = true;
    }
});
document.addEventListener('click', event => {
    if (!form.contains(event.target) && !suggestions.contains(event.target)) suggestions.hidden = true;
});
for (const button of filters) button.addEventListener('click', () => selectOccasion(button.dataset.filter));
for (const button of document.querySelectorAll('[data-budget]')) {
    button.addEventListener('click', () => {
        selectOccasion(button.dataset.occasion, Number(button.dataset.budget));
        status.scrollIntoView();
    });
}

loadCatalogue(supabase).then(rows => {
    catalogue = rows;
    grid.setAttribute('aria-busy', 'false');
    if (catalogue.length) renderCatalogue();
    else status.textContent = 'No fragrances are available.';
}).catch(() => {
    grid.setAttribute('aria-busy', 'false');
    status.textContent = 'The catalogue couldn’t load. Use View all originals or reload to try again.';
});
