import re

with open('c:/Users/aryan/Desktop/perfume findwer/index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Replace the grid content with an empty container
# We need to find the grid and replace everything inside it until the end of the section
grid_start = html.find('<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-xl">')
section_end = html.find('</section>', grid_start)

if grid_start != -1 and section_end != -1:
    new_grid = '<div id="trending-container" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-xl"></div>\n'
    
    script_block = """
<script type="module">
    import { supabase } from './src/supabaseClient.js';

    async function loadTrending() {
        const container = document.getElementById('trending-container');
        if (!container) return;

        // Fetch 4 luxury perfumes and their top clone
        // Since we don't have a complex view, we'll fetch luxury perfumes, 
        // then for each, fetch its top clone from matches.
        const { data: luxuryPerfumes, error: luxErr } = await supabase
            .from('luxury_perfumes')
            .select('*')
            .limit(4);

        if (luxErr) {
            console.error('Error fetching trending:', luxErr);
            container.innerHTML = '<p class="text-red-500">Failed to load trending perfumes.</p>';
            return;
        }

        if (luxuryPerfumes.length === 0) {
            container.innerHTML = '<p class="text-gray-500">No trending perfumes found.</p>';
            return;
        }

        let htmlContent = '';
        let delay = 0;

        for (const lp of luxuryPerfumes) {
            // Get best clone
            const { data: matches, error: matchErr } = await supabase
                .from('matches')
                .select(`
                    *,
                    clone_perfumes (*)
                `)
                .eq('luxury_perfume_id', lp.id)
                .limit(1);

            let cloneName = 'N/A';
            let cloneBrand = '';
            let clonePrice = 0;
            let cloneLabel = 'Best Alternative';
            
            if (matches && matches.length > 0 && matches[0].clone_perfumes) {
                const cp = matches[0].clone_perfumes;
                cloneName = cp.name;
                cloneBrand = cp.brand;
                clonePrice = cp.price;
                cloneLabel = matches[0].match_label;
            }

            const savings = lp.price - clonePrice;
            const savingsText = savings > 0 ? `₹${savings.toLocaleString("en-IN")}` : '₹0';

            htmlContent += `
<div data-category="${lp.category.toLowerCase().replace(' ', '-')}" class="perfume-card reveal active bg-[#fcf9f8] rounded-[24px] overflow-hidden soft-shadow p-4 group hover:-translate-y-1 transition-transform duration-300 border border-gray-100 flex flex-col" style="transition-delay: ${delay}ms;">
    <div class="relative rounded-[16px] overflow-hidden aspect-square w-full bg-gray-100">
        <img class="w-full h-full object-cover" alt="${lp.name}" src="${lp.image_url}"/>
    </div>
    
    <div class="text-left mt-4 mb-3">
        <h3 class="font-display text-[20px] leading-tight mb-1 text-on-surface truncate">${lp.name}</h3>
        <p class="text-[9px] text-accent-gold font-bold uppercase tracking-widest">${lp.brand}</p>
    </div>
    
    <div class="text-left mb-4">
        <h4 class="font-body font-bold text-[16px] text-on-surface leading-tight truncate">${cloneName} <span class="text-gray-400 font-normal text-[13px] ml-1">&mdash; ${cloneBrand}</span></h4>
    </div>
    
    <div class="flex flex-col gap-1 mt-auto mb-3">
        <div class="flex justify-between items-center text-gray-500 text-[10px] font-bold tracking-wider">
            <span>ORIGINAL</span>
            <span class="line-through">₹${lp.price.toLocaleString("en-IN")}</span>
        </div>
        <div class="flex justify-between items-center font-bold">
            <span class="text-accent-gold text-[10px] tracking-wider">CLONE</span>
            <span class="text-base text-gray-900">₹${clonePrice.toLocaleString("en-IN")}</span>
        </div>
        <div class="flex justify-between items-center text-emerald-600 text-[10px] font-bold tracking-wider pt-1 mt-0.5 border-t border-gray-200">
            <span>SAVE</span>
            <span>${savingsText}</span>
        </div>
    </div>
    
    <button onclick="window.location.href='perfume.html?slug=${lp.slug}'" class="w-full bg-[#251e18] text-white rounded-xl py-3.5 text-[11px] font-bold uppercase tracking-widest hover:bg-black transition-colors">
        Best Alternatives &rarr;
    </button>
</div>
`;
            delay += 100;
        }

        container.innerHTML = htmlContent;
    }

    document.addEventListener('DOMContentLoaded', loadTrending);
</script>
"""
    
    html = html[:grid_start] + new_grid + script_block + html[section_end:]

# Let's do the same for the "Top Picks This Week" section
# Wait, "Top Picks This Week" was part of the original HTML maybe?
# I'll just check if it exists and replace it similarly, but the user said "Update the homepage Trending Luxury Perfumes and Top Picks This Week sections".
# Let's check if "Top Picks" exists. We searched for it and found nothing, so there is only "Trending Luxury Perfumes".

with open('c:/Users/aryan/Desktop/perfume findwer/index.html', 'w', encoding='utf-8') as f:
    f.write(html)

print("Done updating index.html")
