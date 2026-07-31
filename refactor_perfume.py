import re

with open('c:/Users/aryan/Desktop/perfume findwer/perfume.html', 'r', encoding='utf-8') as f:
    html = f.read()

# We will replace the main content of perfume.html with an empty container and a script
start_tag = '<main class="max-w-container_max mx-auto px-lg py-xl">'
end_tag = '</main>'

start_idx = html.find(start_tag) + len(start_tag)
end_idx = html.find(end_tag)

if start_idx != -1 and end_idx != -1:
    new_content = """
    <div id="perfume-container">
        <p class="text-on-surface p-4">Loading...</p>
    </div>

    <script type="module">
        import { supabase } from './src/supabaseClient.js';

        async function loadPerfume() {
            const urlParams = new URLSearchParams(window.location.search);
            const slug = urlParams.get('slug');
            const container = document.getElementById('perfume-container');

            if (!slug) {
                container.innerHTML = '<p class="text-red-500 p-4">No perfume specified.</p>';
                return;
            }

            // 1. Fetch Luxury Perfume
            const { data: luxury, error: luxErr } = await supabase
                .from('luxury_perfumes')
                .select('*')
                .eq('slug', slug)
                .single();

            if (luxErr || !luxury) {
                console.error('Error fetching perfume:', luxErr);
                container.innerHTML = '<p class="text-red-500 p-4">Perfume not found.</p>';
                return;
            }

            // 2. Fetch Clones and Affiliate Links
            const { data: matches, error: matchErr } = await supabase
                .from('matches')
                .select(`
                    match_label,
                    match_notes,
                    clone_perfumes (
                        id,
                        name,
                        brand,
                        price,
                        image_url,
                        rating,
                        affiliate_links (
                            retailer,
                            url
                        )
                    )
                `)
                .eq('luxury_perfume_id', luxury.id);

            if (matchErr) {
                console.error('Error fetching clones:', matchErr);
            }

            // 3. Render HTML
            let clonesHtml = '';
            
            if (matches && matches.length > 0) {
                matches.forEach(m => {
                    const cp = m.clone_perfumes;
                    if (!cp) return;

                    let linksHtml = '';
                    if (cp.affiliate_links && cp.affiliate_links.length > 0) {
                        cp.affiliate_links.forEach(link => {
                            let icon = 'shopping_cart';
                            if (link.retailer.toLowerCase() === 'myntra') icon = 'local_mall';
                            if (link.retailer.toLowerCase() === 'flipkart') icon = 'payments';
                            
                            linksHtml += `
                            <a class="flex items-center gap-sm px-md py-sm border border-primary-container rounded-lg font-button text-primary hover:bg-primary-fixed transition-colors" href="${link.url}" target="_blank">
                                <span class="material-symbols-outlined">${icon}</span> ${link.retailer}
                            </a>`;
                        });
                    }

                    // Rating stars
                    let starsHtml = '';
                    const rating = Math.round(cp.rating || 0);
                    for(let i=0; i<5; i++) {
                        if (i < rating) {
                            starsHtml += `<span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">star</span>`;
                        } else {
                            starsHtml += `<span class="material-symbols-outlined">star_outline</span>`;
                        }
                    }

                    clonesHtml += `
                    <div class="bg-surface-container-lowest p-lg rounded-xl premium-shadow gold-glow transition-all flex flex-col md:flex-row md:items-center gap-xl border border-transparent hover:border-outline-variant mb-6">
                        <div class="flex items-center gap-lg md:w-1/3">
                            <div class="w-20 h-24 bg-surface-container rounded-lg overflow-hidden flex-shrink-0">
                                <img class="w-full h-full object-cover" alt="${cp.name}" src="${cp.image_url}"/>
                            </div>
                            <div>
                                <span class="text-on-secondary-container px-md py-xs bg-secondary-container rounded-full text-small font-button mb-xs inline-block">${m.match_label}</span>
                                <h4 class="font-h3 text-h3 text-on-background">${cp.name}</h4>
                                <p class="text-small text-outline font-body">by ${cp.brand}</p>
                            </div>
                        </div>
                        <div class="flex flex-col gap-xs md:w-1/6">
                            <span class="font-display text-h2 text-primary">₹${cp.price.toLocaleString("en-IN")}</span>
                            <div class="flex text-primary">
                                ${starsHtml}
                                <span class="text-on-surface-variant text-small ml-xs mt-1 font-bold">Our Rating: ${cp.rating}/5</span>
                            </div>
                        </div>
                        <div class="flex flex-wrap gap-sm md:flex-1 md:justify-end">
                            ${linksHtml}
                        </div>
                    </div>`;
                });
            } else {
                clonesHtml = '<p class="text-on-surface-variant">No verified clones found yet.</p>';
            }

            const topNotes = luxury.top_notes ? luxury.top_notes.split(',').map(n => `<span class="px-md py-xs rounded-full border border-primary-container text-primary font-button text-small">${n.trim()}</span>`).join('') : '';
            const heartNotes = luxury.heart_notes ? luxury.heart_notes.split(',').map(n => `<span class="px-md py-xs rounded-full border border-primary-container text-primary font-button text-small">${n.trim()}</span>`).join('') : '';
            const baseNotes = luxury.base_notes ? luxury.base_notes.split(',').map(n => `<span class="px-md py-xs rounded-full border border-primary-container text-primary font-button text-small">${n.trim()}</span>`).join('') : '';

            container.innerHTML = `
<!-- Breadcrumbs -->
<nav aria-label="Breadcrumb" class="flex items-center gap-xs text-on-surface-variant font-small mb-xl">
    <a class="hover:text-primary transition-colors" href="index.html">Home</a>
    <span class="material-symbols-outlined text-[16px]">chevron_right</span>
    <a class="hover:text-primary transition-colors" href="browse.html">Originals</a>
    <span class="material-symbols-outlined text-[16px]">chevron_right</span>
    <span class="text-primary font-medium truncate">${luxury.name}</span>
</nav>

<!-- Hero Section: Original Perfume -->
<section class="flex flex-col lg:flex-row gap-xl mb-enormous">
    <!-- Image -->
    <div class="lg:w-1/3">
        <div class="relative rounded-2xl overflow-hidden aspect-square bg-surface-container">
            <img class="w-full h-full object-cover" alt="${luxury.name}" src="${luxury.image_url}"/>
        </div>
    </div>
    
    <!-- Details -->
    <div class="lg:w-2/3 flex flex-col justify-center">
        <div class="mb-md">
            <h1 class="font-display text-display text-on-background mb-xs leading-tight">${luxury.name}</h1>
            <p class="font-button text-h3 text-primary uppercase tracking-widest">${luxury.brand}</p>
        </div>
        
        <p class="text-body text-on-surface-variant mb-lg max-w-2xl">
            ${luxury.description}
        </p>
        
        <!-- Fragrance Profile -->
        <div class="bg-surface-container-low rounded-xl p-lg mb-lg border border-outline-variant/30">
            <h3 class="font-h3 text-h3 text-on-surface mb-md">Fragrance Profile</h3>
            <div class="flex flex-col md:flex-row gap-lg md:items-center">
                <div class="flex flex-col gap-sm">
                    <span class="text-small font-button uppercase text-outline">Top Notes</span>
                    <div class="flex flex-wrap gap-xs">${topNotes}</div>
                </div>
                <div class="w-px h-12 bg-outline-variant hidden md:block mx-md"></div>
                <div class="flex flex-col gap-sm">
                    <span class="text-small font-button uppercase text-outline">Heart Notes</span>
                    <div class="flex flex-wrap gap-xs">${heartNotes}</div>
                </div>
                <div class="w-px h-12 bg-outline-variant hidden md:block mx-md"></div>
                <div class="flex flex-col gap-sm">
                    <span class="text-small font-button uppercase text-outline">Base Notes</span>
                    <div class="flex flex-wrap gap-xs">${baseNotes}</div>
                </div>
            </div>
        </div>
        
        <div class="flex items-center gap-lg">
            <span class="font-display text-h1 text-on-background">₹${luxury.price.toLocaleString("en-IN")}</span>
            <span class="px-md py-xs bg-surface-container-highest text-on-surface-variant rounded-lg font-button">${luxury.category}</span>
        </div>
    </div>
</section>

<!-- Available Clones Section -->
<section class="mb-enormous">
    <div class="flex flex-col md:flex-row md:items-end justify-between mb-xl gap-md">
        <div>
            <h2 class="font-display text-h1 text-on-background">Available Clones</h2>
            <p class="text-on-surface-variant font-body">Expertly curated alternatives that capture the essence of ${luxury.name}.</p>
        </div>
        <div class="flex gap-sm">
            <span class="material-symbols-outlined text-primary">verified</span>
            <span class="text-small font-button text-primary">Community Verified Accuracy</span>
        </div>
    </div>
    
    <!-- List of Clones -->
    <div class="space-y-lg">
        ${clonesHtml}
    </div>
</section>
            `;
        }

        document.addEventListener('DOMContentLoaded', loadPerfume);
    </script>
"""

    html = html[:start_idx] + new_content + html[end_idx:]

with open('c:/Users/aryan/Desktop/perfume findwer/perfume.html', 'w', encoding='utf-8') as f:
    f.write(html)

print("Done updating perfume.html")
