import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { aventusDuplicate, aventusPrimary, collectionPages, collectionPath, guides, link, nameOf as fullName, profilePath as perfumePath, seoSlug } from '../src/catalogue-seo.js';
import { escapeHtml, formatPrice } from '../src/gold-catalogue.js';
import { isPublishedAlternative } from '../src/shopping.js';
import { checkedDate, comparisonSummaries, retailerOffers, retailerLinks, retailerButton } from '../src/retailer-offers.js';

const site = 'https://findperfumeclones.com';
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

async function allPerfumes(client, withMatches = false) {
    const rows = [];
    const size = 500;
    for (let offset = 0; ; offset += size) {
        const { data, error } = await client.from('luxury_perfumes')
            .select(withMatches ? 'id,slug,name,brand,category,matches(match_label,match_notes,clone_perfumes(id,name,brand,price,available_sizes))' : 'id,slug,name,brand').order('id').range(offset, offset + size - 1);
        if (error) throw error;
        rows.push(...data.filter(row => slugPattern.test(row.slug || '')));
        if (data.length < size) {
            if (withMatches) {
                const primary = rows.find(row => row.slug === aventusPrimary);
                const alternate = rows.find(row => row.slug === aventusDuplicate);
                if (primary && alternate) primary.matches.push(...alternate.matches);
            }
            return rows.filter(row => row.slug !== aventusDuplicate);
        }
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
    const description = comparisonSummaries[row.slug] || row.description;
    const notes = [
        ['Top notes', row.top_notes], ['Heart notes', row.heart_notes], ['Base notes', row.base_notes],
    ].filter(([, value]) => value);
    return `<section class="fragrance-hero">
        <div class="fragrance-hero-photo">${image ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(fullName(row))} bottle" width="400" height="400" fetchpriority="high">` : ''}</div>
        <div class="fragrance-hero-copy"><p class="fragrance-brand">${escapeHtml(row.brand)}</p>
        <h1>${escapeHtml(row.name)}</h1>
        ${description ? `<p class="fragrance-description">${escapeHtml(description)}</p>` : ''}
        ${notes.length ? `<section class="fragrance-notes"><h2>Fragrance notes</h2><dl>${notes.map(([label, value]) => `<div><dt>${label}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl></section>` : ''}
        ${row.price == null ? '' : `<p>Original catalogue price: ${formatPrice(row.price)}${row.available_sizes?.length ? ' · ' + escapeHtml(row.available_sizes.join(' · ')) : ''}</p>`}
        ${retailerOffers[row.slug] ? retailerButton(retailerOffers[row.slug], row.slug) : ''}</div></section>
        <section id="alternatives" class="seo-collection"><h2>${escapeHtml(fullName(row))} alternatives</h2>
        ${alternatives.length ? `<p>Compare notes, listed prices and bottle sizes. Confirm the retailer’s current price and delivery before buying.</p>
        ${alternatives.map(clone => {
            const offer = retailerOffers[clone.id];
            const sizes = offer ? [offer.size, offer.concentration] : clone.available_sizes || [];
            return `<article><h3>${escapeHtml(offer?.title || fullName(clone))}</h3>
                ${clone.match_label === 'Similar scent' ? '<p>Similar scent</p>' : ''}
                ${offer || clone.match_notes ? `<p>${escapeHtml(offer?.note || clone.match_notes)}</p>` : ''}
                <p>${[(offer?.price ?? clone.price) == null ? '' : formatPrice(offer?.price ?? clone.price), ...sizes].filter(Boolean).map(escapeHtml).join(' · ')}</p>
                ${retailerLinks(clone).map(link => retailerButton(link, clone.id)).join('')}
                ${link('/clone-brands/' + seoSlug(clone.brand), 'More from ' + clone.brand)}</article>`;
        }).join('')}`
        : '<p>No alternatives have been verified yet.</p>'}
        ${guides[row.slug] ? `<p class="comparison-date">Retail listings checked ${checkedDate}. ${link(guides[row.slug], 'See price sources')}.</p>` : ''}
        ${row.category ? `<h2>Related perfume comparisons</h2><p>${link('/best-perfume-clones-for-' + seoSlug(row.category), 'Explore ' + row.category.toLowerCase() + ' perfumes')}</p>` : ''}</section>`;
}

const withoutApp = html => html.replace(/<script type="module"[^>]*src="[^"]*\/perfume-[^"]+"[^>]*><\/script>/, '');

function breadcrumbs(entries) {
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: entries.map(([name, path], index) => ({
            '@type': 'ListItem', position: index + 1, name, item: site + path,
        })),
    };
}

function metadata(title, description, path, image) {
    const url = site + path;
    const fields = {
        description, 'og:title': title, 'og:description': description,
        'og:url': url, 'og:type': 'website', 'twitter:card': image ? 'summary_large_image' : 'summary',
        ...(image ? { 'og:image': image } : {}),
    };
    return `<link rel="canonical" href="${escapeHtml(url)}">` + Object.entries(fields).map(([key, value]) =>
        `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${escapeHtml(value)}">`).join('');
}

function missing(html, res) {
    return res.status(404).send(renderPage(withoutApp(html), 'Page not found | Find Perfume Clones',
        '<meta name="robots" content="noindex">', '<h1>Page not found</h1><p><a href="/perfumes">Browse the fragrance directory</a></p>'));
}

export default async function handler(req, res) {
    try {
        const client = database();
        const request = new URL(req.url, site);
        const mode = req.query?.mode || request.searchParams.get('mode');
        const slug = req.query?.slug || request.searchParams.get('slug');
        if ((mode === 'detail' || !mode) && slug === aventusDuplicate) {
            res.setHeader('Location', perfumePath(aventusPrimary));
            return res.status(308).send('');
        }
        if (mode === 'sitemap') {
            const rows = await allPerfumes(client, true);
            const urls = ['/', '/browse.html', '/perfumes', ...rows.map(row => perfumePath(row.slug)),
                ...[...collectionPages(rows).values()].filter(page => page.index).map(page => page.path)];
            res.setHeader('Content-Type', 'application/xml; charset=utf-8');
            res.setHeader('Cache-Control', cache);
            return res.status(200).send('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
                urls.map(url => `<url><loc>${escapeHtml(site + url)}</loc></url>`).join('\n') + '\n</urlset>');
        }

        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        const html = await template();
        if (mode === 'collection') {
            const kind = req.query?.kind || request.searchParams.get('kind');
            const key = req.query?.key || request.searchParams.get('key');
            const path = collectionPath(kind, key);
            const page = path && collectionPages(await allPerfumes(client, true)).get(path);
            if (!page) return missing(html, res);
            const title = page.title + ' | Find Perfume Clones';
            const meta = metadata(title, page.description, path) + (page.index ? '' : '<meta name="robots" content="noindex, follow">');
            res.setHeader('Cache-Control', cache);
            return res.status(200).send(renderPage(withoutApp(html), title, meta, page.body,
                breadcrumbs([['Home', '/'], [page.title, path]])));
        }
        if (mode === 'directory') {
            const rows = (await allPerfumes(client)).sort((a, b) => fullName(a).localeCompare(fullName(b)));
            const content = '<h1 class="font-display text-4xl mb-6">Perfume comparison directory</h1><p class="mb-6">' +
                [link('/brands', 'Browse by brand'), link('/clones', 'Find by alternative'), link('/comparisons', 'Comparison guides')].join(' · ') + '</p><ul class="space-y-3">' +
                rows.map(row => `<li><a class="text-primary underline" href="${perfumePath(row.slug)}">${escapeHtml(fullName(row))} alternatives</a></li>`).join('') + '</ul>';
            res.setHeader('Cache-Control', cache);
            return res.status(200).send(renderPage(html, 'Perfume comparison directory | Find Perfume Clones',
                `<link rel="canonical" href="${site}/perfumes"><meta name="description" content="Browse every original fragrance and its alternatives in the Find Perfume Clones catalogue.">`,
                `<div class="fragrance-directory">${content}</div>`).replace(/<script type="module"[^>]*src="[^"]*\/perfume-[^"]+"[^>]*><\/script>/, ''));
        }

        const selection = '*,matches(match_notes,match_label,clone_perfumes(id,name,brand,price,available_sizes))';
        const slugs = slug === aventusPrimary ? [aventusPrimary, aventusDuplicate] : [slug];
        const result = typeof slug === 'string' && slugPattern.test(slug)
            ? await client.from('luxury_perfumes').select(selection).in('slug', slugs)
            : { data: [] };
        if (result.error) throw result.error;
        const row = result.data.find(item => item.slug === slug);
        if (!row) return missing(html, res);
        const secondary = result.data.find(item => item.slug !== slug);
        const alternatives = [...row.matches, ...(secondary?.matches || [])].filter(match => isPublishedAlternative(match.clone_perfumes))
            .map(({ clone_perfumes, match_notes, match_label }) => ({ ...clone_perfumes, match_notes, match_label }));
        const path = perfumePath(slug);
        const name = fullName(row);
        const imagePath = row.image_url || '';
        const image = /^https:\/\//i.test(imagePath) ? imagePath : /^\/(?!\/)/.test(imagePath) ? site + imagePath : '';
        const title = name + (alternatives.length ? ' Alternatives in India' : ' Fragrance Notes') + ' | Find Perfume Clones';
        const comparisonNames = alternatives.slice(0, 2).map(fullName);
        const comparison = `Compare ${name} with ${comparisonNames.join(' and ')}. See scent notes, sizes and listed prices in India.`;
        const description = alternatives.length
            ? comparison.length <= 175 ? comparison : `Compare ${name} alternatives in India by scent notes, bottle sizes and listed prices.`
            : `Explore fragrance notes and edition details for ${name}.`;
        res.setHeader('Cache-Control', cache);
        return res.status(200).send(renderPage(html, title, metadata(title, description, path, image),
            originalContent(row, alternatives, image), breadcrumbs([['Home', '/'], ['Perfumes', '/perfumes'], [name, path]])));
    } catch (error) {
        console.error('Catalogue render failed:', error.message);
        res.setHeader('Retry-After', '60');
        return res.status(503).send('The fragrance catalogue is temporarily unavailable.');
    }
}
