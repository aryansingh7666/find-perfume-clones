import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { escapeHtml, formatPrice } from '../src/gold-catalogue.js';

const site = 'https://findperfumeclones.com';
const perfumePath = slug => '/perfume.html?slug=' + encodeURIComponent(slug);
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const slugPattern = /^[a-z0-9][a-z0-9-]{0,159}$/;
const cache = 'public, s-maxage=300, stale-while-revalidate=600';

function database() {
    return createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY, {
        auth: { persistSession: false },
    });
}

function jsonLd(value) {
    return `<script type="application/ld+json">${json(value)}</script>`;
}

function fullName(row) {
    return row.name.toLowerCase().startsWith(row.brand.toLowerCase() + ' ') ? row.name : row.brand + ' ' + row.name;
}

async function allPerfumes(client) {
    const rows = [];
    const size = 500;
    for (let offset = 0; ; offset += size) {
        const { data, error } = await client.from('luxury_perfumes')
            .select('id,slug,name,brand').order('id').range(offset, offset + size - 1);
        if (error) throw error;
        rows.push(...data.filter(row => slugPattern.test(row.slug || '')));
        if (data.length < size) return rows;
    }
}

async function template() {
    const directory = resolve(process.cwd(), 'dist');
    try {
        return await readFile(resolve(directory, 'fragrance-template.html'), 'utf8');
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        return readFile(resolve(directory, 'perfume.html'), 'utf8');
    }
}

function renderPage(html, title, meta, content, schema) {
    return html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(title)}</title>`)
        .replace('</head>', () => meta + (schema ? jsonLd(schema) : '') + '</head>')
        .replace(/(<main\b[^>]*id="perfume-container"[^>]*>)[\s\S]*?(<\/main>)/, (_, start, end) => start + content + end);
}

function originalContent(row, alternatives, image) {
    const notes = [
        ['Top notes', row.top_notes], ['Heart notes', row.heart_notes], ['Base notes', row.base_notes],
    ].filter(([, value]) => value);
    return `<section class="fragrance-hero">
        <div class="fragrance-hero-photo">${image ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(fullName(row))} bottle" width="400" height="400" fetchpriority="high">` : ''}</div>
        <div class="fragrance-hero-copy"><p class="fragrance-brand">${escapeHtml(row.brand)}</p>
        <h1>${escapeHtml(row.name)}</h1>
        ${row.description ? `<p class="fragrance-description">${escapeHtml(row.description)}</p>` : ''}
        ${notes.length ? `<section class="fragrance-notes"><h2>Fragrance notes</h2><dl>${notes.map(([label, value]) => `<div><dt>${label}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl></section>` : ''}
        ${row.price == null ? '' : `<p>Original catalogue price: ${formatPrice(row.price)}</p>`}</div></section>
        <section id="alternatives"><h2>Available alternatives</h2>
        ${alternatives.length ? `<ul>${alternatives.map(clone => `<li>${escapeHtml(fullName(clone))}${clone.price == null ? '' : ` · ${formatPrice(clone.price)}`}${clone.match_notes ? `<p>${escapeHtml(clone.match_notes)}</p>` : ''}</li>`).join('')}</ul>` : '<p>No alternatives have been verified yet.</p>'}</section>`;
}

export default async function handler(req, res) {
    try {
        const client = database();
        const request = new URL(req.url, site);
        const mode = req.query?.mode || request.searchParams.get('mode');
        const slug = req.query?.slug || request.searchParams.get('slug');
        if (mode === 'sitemap') {
            const rows = await allPerfumes(client);
            const urls = ['/', '/browse.html', '/perfumes', ...rows.map(row => perfumePath(row.slug))];
            res.setHeader('Content-Type', 'application/xml; charset=utf-8');
            res.setHeader('Cache-Control', cache);
            return res.status(200).send('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
                urls.map(url => `<url><loc>${escapeHtml(site + url)}</loc></url>`).join('\n') + '\n</urlset>');
        }

        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        const html = await template();
        if (mode === 'directory') {
            const rows = (await allPerfumes(client)).sort((a, b) => fullName(a).localeCompare(fullName(b)));
            const content = '<h1 class="font-display text-4xl mb-6">Perfume comparison directory</h1><ul class="space-y-3">' +
                rows.map(row => `<li><a class="text-primary underline" href="${perfumePath(row.slug)}">${escapeHtml(fullName(row))} alternatives</a></li>`).join('') + '</ul>';
            res.setHeader('Cache-Control', cache);
            return res.status(200).send(renderPage(html, 'Perfume comparison directory | Find Perfume Clones',
                `<link rel="canonical" href="${site}/perfumes"><meta name="description" content="Browse every original fragrance and its alternatives in the Find Perfume Clones catalogue.">`,
                content).replace(/<script type="module"[^>]*src="[^"]*\/perfume-[^"]+"[^>]*><\/script>/, ''));
        }

        const result = typeof slug === 'string' && slugPattern.test(slug)
            ? await client.from('luxury_perfumes').select('*,matches(match_notes,clone_perfumes(name,brand,price))').eq('slug', slug).maybeSingle()
            : { data: null };
        if (result.error) throw result.error;
        const row = result.data;
        if (!row) {
            return res.status(404).send(renderPage(html, 'Fragrance not found | Find Perfume Clones',
                '<meta name="robots" content="noindex">', '<h1>Fragrance not found</h1><p><a href="/perfumes">Browse the fragrance directory</a></p>')
                .replace(/<script type="module"[^>]*src="[^"]*\/perfume-[^"]+"[^>]*><\/script>/, ''));
        }
        const alternatives = row.matches.filter(match => match.clone_perfumes).map(match => ({ ...match.clone_perfumes, match_notes: match.match_notes }));
        const url = site + perfumePath(slug);
        const name = fullName(row);
        const imagePath = row.image_url || '';
        const image = /^https:\/\//i.test(imagePath) ? imagePath : /^\/(?!\/)/.test(imagePath) ? site + imagePath : '';
        const titleSuffix = slug === 'creed-aventus'
            ? 'Clone Comparison in India'
            : alternatives.length ? 'Alternatives in India' : 'Fragrance Notes';
        const title = name + ' ' + titleSuffix + ' | Find Perfume Clones';
        const description = alternatives.length
            ? `Compare fragrance notes and alternative prices for ${name} in India.`
            : `Explore the fragrance notes and edition details for ${name}.`;
        const metadata = {
            description,
            'og:title': title, 'og:description': description, 'og:url': url, 'og:type': 'website',
            ...(image ? { 'og:image': image } : {}),
        };
        const meta = `<link rel="canonical" href="${url}">` + Object.entries(metadata).map(([key, value]) =>
            `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${escapeHtml(value)}">`).join('');
        const schema = {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [['Home', site + '/'], ['Perfumes', site + '/perfumes'], [name, url]]
                .map(([label, item], index) => ({ '@type': 'ListItem', position: index + 1, name: label, item })),
        };
        res.setHeader('Cache-Control', cache);
        return res.status(200).send(renderPage(html, title, meta, originalContent(row, alternatives, image), schema));
    } catch (error) {
        console.error('Catalogue render failed:', error.message);
        res.setHeader('Retry-After', '60');
        return res.status(503).send('The fragrance catalogue is temporarily unavailable.');
    }
}
