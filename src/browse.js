import { supabase } from './supabaseClient.js';
import { formatPrice } from './gold-catalogue.js';
import { alternativesFor, hasPrice, loadCatalogue, resultCard, searchable, selectResult } from './shopping.js';

const form = document.querySelector('#browse-search');
const query = document.querySelector('#browse-search-input');
const category = document.querySelector('#filter-category');
const brand = document.querySelector('#filter-brand');
const budget = document.querySelector('#filter-budget');
const sort = document.querySelector('#sort-select');
const grid = document.querySelector('#product-grid');
const status = document.querySelector('#browse-status');
const reset = document.querySelector('#clear-filters');
const filters = document.querySelector('#browse-filters');
const params = new URLSearchParams(location.search);
for (const [field, key] of [[budget, 'budget'], [sort, 'sort']]) {
    const value = params.get(key);
    if ([...field.options].some(option => option.value === value)) field.value = value;
}
query.value = params.get('search') || params.get('q') || '';
let catalogue = [];

function render() {
    const maximum = budget.value ? Number(budget.value) : null;
    const highest = sort.value === 'price-high';
    const selected = catalogue
        .filter(perfume => !category.value || searchable(perfume.category) === searchable(category.value))
        .map(perfume => selectResult(perfume, {query: query.value, brand: brand.value, budget: maximum, highest}))
        .filter(Boolean);
    selected.sort((a, b) => {
        if (sort.value === 'name') return a.perfume.name.localeCompare(b.perfume.name, 'en-IN');
        if (!hasPrice(a.clone) || !hasPrice(b.clone)) return Number(!hasPrice(a.clone)) - Number(!hasPrice(b.clone));
        return (Number(a.clone.price) - Number(b.clone.price)) * (highest ? -1 : 1);
    });

    const filterCount = [category.value, brand.value, budget.value].filter(Boolean).length;
    filters.querySelector('summary').textContent = filterCount ? `Filters (${filterCount})` : 'Filters';
    reset.hidden = !filterCount && !query.value && sort.value === 'name';
    status.textContent = selected.length
        ? `${selected.length} comparison${selected.length === 1 ? '' : 's'}${maximum === null ? '' : ' · up to ' + formatPrice(maximum)}`
        : 'No comparisons match these filters. Try a larger budget, another search, or clear the filters.';
    grid.innerHTML = selected.map(resultCard).join('');
}

function options(select, values, key) {
    for (const value of [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'en-IN'))) {
        select.add(new Option(value, value));
    }
    const value = params.get(key);
    select.value = value ? [...select.options].find(option => searchable(option.value) === searchable(value))?.value || '' : '';
}

form.addEventListener('submit', event => {
    event.preventDefault();
    render();
});
for (const filter of [category, brand, budget, sort]) filter.addEventListener('change', render);
reset.addEventListener('click', () => {
    form.reset();
    category.value = brand.value = budget.value = query.value = '';
    sort.value = 'name';
    render();
});
if (matchMedia('(min-width: 720px)').matches) filters.open = true;

loadCatalogue(supabase).then(rows => {
    catalogue = rows;
    options(category, rows.map(row => row.category), 'category');
    options(brand, rows.flatMap(row => alternativesFor(row).map(clone => clone.brand)), 'brand');
    grid.setAttribute('aria-busy', 'false');
    render();
}).catch(() => {
    grid.setAttribute('aria-busy', 'false');
    status.textContent = 'The catalogue couldn’t load. Reload the page to try again.';
});
