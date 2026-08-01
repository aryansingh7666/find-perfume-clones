import os

f = 'c:/Users/aryan/Desktop/perfume findwer/perfume.html'
with open(f, 'r', encoding='utf-8') as file:
    content = file.read()

# 1. Update related perfumes query
old_related_query = """            // 3. Fetch You May Also Like
            const { data: related } = await supabase
                .from('luxury_perfumes')
                .select('*')
                .neq('id', luxury.id)
                .limit(4);"""

new_related_query = """            // 3. Fetch You May Also Like (same category)
            let { data: related } = await supabase
                .from('luxury_perfumes')
                .select('*')
                .eq('category', luxury.category)
                .neq('id', luxury.id)
                .limit(4);
                
            // Fallback if not enough in same category
            if (!related || related.length < 4) {
                const { data: more } = await supabase
                    .from('luxury_perfumes')
                    .select('*')
                    .neq('id', luxury.id)
                    .neq('category', luxury.category)
                    .limit(4 - (related ? related.length : 0));
                if (more) related = [...(related || []), ...more];
            }"""

content = content.replace(old_related_query, new_related_query)

# 2. Clone Brand Links
old_brand = '<p class="text-[12px] md:text-[13px] text-outline font-body mb-2">by ${cp.brand}</p>'
new_brand = '<p class="text-[12px] md:text-[13px] text-outline font-body mb-2">by <a href="/clone-brands/${cp.brand.toLowerCase().replace(/[^a-z0-9]+/g, \'-\')}" class="hover:underline text-primary">${cp.brand}</a></p>'
content = content.replace(old_brand, new_brand)

# 3. Category Links
old_cat = '<span class="px-3 md:px-4 py-1.5 md:py-2 bg-surface-container-high text-on-surface-variant rounded-full font-small text-[11px] md:text-[13px]">${luxury.category}</span>'
new_cat = '<a href="/best-perfume-clones-for-${luxury.category.toLowerCase().replace(/[^a-z0-9]+/g, \'-\')}" class="px-3 md:px-4 py-1.5 md:py-2 bg-surface-container-high text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors rounded-full font-small text-[11px] md:text-[13px]">${luxury.category}</a>'
content = content.replace(old_cat, new_cat)

with open(f, 'w', encoding='utf-8') as file:
    file.write(content)

print('perfume.html updated')
