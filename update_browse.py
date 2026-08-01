import os

f = 'c:/Users/aryan/Desktop/perfume findwer/browse.html'
with open(f, 'r', encoding='utf-8') as file:
    content = file.read()

old_search = """        const urlParams = new URLSearchParams(window.location.search);
        let searchQuery = urlParams.get('search') ? urlParams.get('search').toLowerCase() : '';"""

new_search = """        const urlParams = new URLSearchParams(window.location.search);
        let searchQuery = urlParams.get('search') ? urlParams.get('search').toLowerCase() : '';
        let urlCategory = urlParams.get('category') ? urlParams.get('category').toLowerCase().replace(/-/g, ' ') : '';
        let urlBrand = urlParams.get('brand') ? urlParams.get('brand').toLowerCase().replace(/-/g, ' ') : '';"""

old_cat = """            // Apply category filter directly to query
            const cat = filterCategory.value;
            if (cat !== 'all') {
                if (cat === 'For Him') {
                    query = query.or('category.ilike.%men%,category.ilike.%him%');
                } else if (cat === 'For Her') {
                    query = query.or('category.ilike.%women%,category.ilike.%her%');
                } else if (cat === 'Unisex') {
                    query = query.ilike('category', '%unisex%');
                } else {
                    query = query.eq('category', cat);
                }
            }"""

new_cat = """            // Apply category filter directly to query
            const cat = filterCategory.value;
            if (urlCategory) {
                query = query.ilike('category', `%${urlCategory}%`);
            } else if (cat !== 'all') {
                if (cat === 'For Him') {
                    query = query.or('category.ilike.%men%,category.ilike.%him%');
                } else if (cat === 'For Her') {
                    query = query.or('category.ilike.%women%,category.ilike.%her%');
                } else if (cat === 'Unisex') {
                    query = query.ilike('category', '%unisex%');
                } else {
                    query = query.eq('category', cat);
                }
            }"""

old_filter = """                // Brand filter
                if (brandVal !== 'all') {
                    if (brandVal === 'luxury' && !lp.brand.toLowerCase().includes('tom ford')) return false; // mock logic
                }"""

new_filter = """                // Brand filter
                if (urlBrand) {
                    const cloneBrandMatch = match && match.clone_perfumes ? match.clone_perfumes.brand.toLowerCase() : '';
                    if (!cloneBrandMatch.includes(urlBrand)) return false;
                } else if (brandVal !== 'all') {
                    if (brandVal === 'luxury' && !lp.brand.toLowerCase().includes('tom ford')) return false; // mock logic
                }"""

content = content.replace(old_search, new_search)
content = content.replace(old_cat, new_cat)
content = content.replace(old_filter, new_filter)

with open(f, 'w', encoding='utf-8') as file:
    file.write(content)
print('browse.html updated')
