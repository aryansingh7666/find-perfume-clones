import re

with open('c:/Users/aryan/Desktop/perfume findwer/browse.html', 'r', encoding='utf-8') as f:
    html = f.read()

# We need to replace everything from <script> to </script> at the bottom.
script_start = html.rfind('<script>')
if script_start != -1:
    script_end = html.find('</script>', script_start) + len('</script>')
    
    new_script = """
    <script type="module">
        import { supabase } from './src/supabaseClient.js';

        const productGrid = document.getElementById('product-grid');
        const activeFiltersContainer = document.getElementById('active-filters');
        
        const filterCategory = document.getElementById('filter-category');
        const filterBudget = document.getElementById('filter-budget');
        const sortSelect = document.getElementById('sort-select');

        const urlParams = new URLSearchParams(window.location.search);
        let searchQuery = urlParams.get('search') ? urlParams.get('search').toLowerCase() : '';

        // Store active data
        let luxuryPerfumes = [];

        async function fetchAndRender() {
            productGrid.innerHTML = '<p class="text-on-surface p-4">Loading...</p>';

            // Build Query
            let query = supabase.from('luxury_perfumes').select(`
                *,
                matches (
                    match_label,
                    clone_perfumes (*)
                )
            `);

            // Apply category filter directly to query
            const cat = filterCategory.value;
            if (cat !== 'all') {
                query = query.eq('category', cat);
            }

            // Execute Query
            const { data, error } = await query;

            if (error) {
                console.error('Error fetching perfumes:', error);
                productGrid.innerHTML = '<p class="text-red-500 p-4">Error loading data.</p>';
                return;
            }

            // Post-fetch filtering for search and budget 
            // (Budget requires looking at clone_perfumes price if the budget is on clones, 
            // but the UI doesn't specify. Assuming budget is on clone price as that's what people buy).
            const bud = filterBudget.value;
            
            let filtered = data.filter(lp => {
                // Get best clone
                const match = (lp.matches && lp.matches.length > 0) ? lp.matches[0] : null;
                const clonePrice = match && match.clone_perfumes ? match.clone_perfumes.price : 0;
                
                // Search filter
                if (searchQuery) {
                    const cloneName = match && match.clone_perfumes ? match.clone_perfumes.name.toLowerCase() : '';
                    const cloneBrand = match && match.clone_perfumes ? match.clone_perfumes.brand.toLowerCase() : '';
                    if (!lp.name.toLowerCase().includes(searchQuery) && 
                        !lp.brand.toLowerCase().includes(searchQuery) &&
                        !cloneName.includes(searchQuery) &&
                        !cloneBrand.includes(searchQuery)) {
                        return false;
                    }
                }

                // Budget filter
                if(bud === 'under2000' && clonePrice >= 2000) return false;
                if(bud === '50to100' && (clonePrice < 50 || clonePrice >= 100)) return false;
                if(bud === '100to150' && (clonePrice < 100 || clonePrice >= 150)) return false;
                if(bud === 'over150' && clonePrice < 150) return false;

                return true;
            });

            // Sorting
            const sort = sortSelect.value;
            filtered.sort((a, b) => {
                const priceA = (a.matches && a.matches.length > 0 && a.matches[0].clone_perfumes) ? a.matches[0].clone_perfumes.price : 0;
                const priceB = (b.matches && b.matches.length > 0 && b.matches[0].clone_perfumes) ? b.matches[0].clone_perfumes.price : 0;
                
                if(sort === 'price-low') {
                    return priceA - priceB;
                } else if (sort === 'price-high') {
                    return priceB - priceA;
                }
                return 0; // Default or Popularity
            });

            renderCards(filtered);
            renderActiveChips(cat, bud);
        }

        const renderCards = (perfumes) => {
            productGrid.innerHTML = '';
            
            if (perfumes.length === 0) {
                productGrid.innerHTML = '<p class="text-on-surface p-4">No matches found.</p>';
                document.querySelector('p.text-on-surface-variant').textContent = `Showing 0 matches`;
                return;
            }

            perfumes.forEach(lp => {
                const match = (lp.matches && lp.matches.length > 0) ? lp.matches[0] : null;
                const cloneName = match && match.clone_perfumes ? match.clone_perfumes.name : 'N/A';
                const cloneBrand = match && match.clone_perfumes ? match.clone_perfumes.brand : '';
                const clonePrice = match && match.clone_perfumes ? match.clone_perfumes.price : 0;
                
                const savings = lp.price - clonePrice;
                const savingsText = savings > 0 ? `₹${savings.toLocaleString("en-IN")}` : '₹0';

                const card = document.createElement('div');
                card.className = "perfume-card reveal active bg-[#fcf9f8] rounded-[24px] overflow-hidden soft-shadow p-4 group hover:-translate-y-1 transition-transform duration-300 border border-gray-100 flex flex-col";
                card.innerHTML = `
                    <div class="relative rounded-[16px] overflow-hidden aspect-square w-full bg-gray-100">
                        <img class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" alt="${lp.name}" src="${lp.image_url}"/>
                    </div>
                    
                    <div class="text-left mt-4 mb-3">
                        <h3 class="font-display text-[20px] leading-tight mb-1 text-on-surface truncate">${lp.name}</h3>
                        <p class="text-[9px] text-primary font-bold uppercase tracking-widest truncate">${lp.brand}</p>
                    </div>
                    
                    <div class="text-left mb-4">
                        <h4 class="font-body font-bold text-[16px] text-on-surface leading-tight truncate">
                            ${cloneName} <span class="text-gray-400 font-normal text-[13px] ml-1">&mdash; ${cloneBrand}</span>
                        </h4>
                    </div>
                    
                    <div class="flex flex-col gap-1 mt-auto mb-3">
                        <div class="flex justify-between items-center text-gray-500 text-[10px] font-bold tracking-wider">
                            <span>ORIGINAL</span>
                            <span class="line-through">₹${lp.price.toLocaleString("en-IN")}</span>
                        </div>
                        <div class="flex justify-between items-center font-bold">
                            <span class="text-primary text-[10px] tracking-wider">CLONE</span>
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
                `;
                productGrid.appendChild(card);
            });
            
            const resultsLabel = document.querySelector('p.text-on-surface-variant');
            if (resultsLabel) {
                 resultsLabel.textContent = `Showing ${perfumes.length} matches in our curated collection`;
            }
        };

        const renderActiveChips = (cat, bud) => {
            activeFiltersContainer.innerHTML = '';
            let hasFilters = false;

            const addChip = (text, type) => {
                hasFilters = true;
                const span = document.createElement('span');
                span.className = "flex items-center gap-xs px-md py-1.5 border border-primary text-primary rounded-full font-button text-[12px] bg-primary/5";
                span.innerHTML = `${text} <span class="material-symbols-outlined text-[14px] cursor-pointer" onclick="window.removeFilter('${type}')">close</span>`;
                activeFiltersContainer.appendChild(span);
            };

            if(searchQuery) addChip(`Search: "${searchQuery}"`, 'search');
            if(cat !== 'all') addChip(cat, 'category');
            if(bud !== 'all') {
                const bText = filterBudget.options[filterBudget.selectedIndex].text;
                addChip(bText, 'budget');
            }

            if(hasFilters) {
                const clearBtn = document.createElement('button');
                clearBtn.className = "font-button text-[12px] text-on-surface-variant hover:text-primary transition-colors underline ml-md";
                clearBtn.textContent = "Clear All";
                clearBtn.onclick = () => {
                    filterCategory.value = 'all';
                    filterBudget.value = 'all';
                    sortSelect.value = 'popularity';
                    searchQuery = '';
                    fetchAndRender();
                };
                activeFiltersContainer.appendChild(clearBtn);
            }
        };

        window.removeFilter = (type) => {
            if(type === 'search') {
                searchQuery = '';
            }
            if(type === 'category') filterCategory.value = 'all';
            if(type === 'budget') filterBudget.value = 'all';
            fetchAndRender();
        };

        filterCategory.addEventListener('change', fetchAndRender);
        filterBudget.addEventListener('change', fetchAndRender);
        sortSelect.addEventListener('change', fetchAndRender);

        // Initial fetch
        document.addEventListener('DOMContentLoaded', fetchAndRender);
    </script>
"""
    
    html = html[:script_start] + new_script + html[script_end:]
    
    with open('c:/Users/aryan/Desktop/perfume findwer/browse.html', 'w', encoding='utf-8') as f:
        f.write(html)

print("Done updating browse.html")
