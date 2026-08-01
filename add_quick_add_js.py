import os

f = 'c:/Users/aryan/Desktop/perfume findwer/admin/app.js'
with open(f, 'r', encoding='utf-8') as file:
    content = file.read()

# Append loadQuickAddData to loadAllData()
old_load = """async function loadAllData() {
    await fetchRetailers();
    await fetchLuxuryPerfumes();
    await fetchClonePerfumes();
    await fetchMatches();
    await fetchAffiliates();
    await fetchLuxuryLinks();
}"""

new_load = """async function loadAllData() {
    await fetchRetailers();
    await fetchLuxuryPerfumes();
    await fetchClonePerfumes();
    await fetchMatches();
    await fetchAffiliates();
    await fetchLuxuryLinks();
    
    // Populate Quick Add dropdowns
    loadQuickAddData();
}"""
content = content.replace(old_load, new_load)

# Append Quick Add Logic to the end of the file
quick_add_js = """

// ==========================================
// QUICK ADD (ALL-IN-ONE) LOGIC
// ==========================================
let cloneBlockCount = 0;

window.toggleQaLuxMode = () => {
    const mode = document.querySelector('input[name="qa-lux-mode"]:checked').value;
    if (mode === 'existing') {
        document.getElementById('qa-lux-existing-wrap').classList.remove('hidden');
        document.getElementById('qa-lux-new-wrap').classList.add('hidden');
    } else {
        document.getElementById('qa-lux-existing-wrap').classList.add('hidden');
        document.getElementById('qa-lux-new-wrap').classList.remove('hidden');
    }
};

function loadQuickAddData() {
    // Populate Luxury Select
    const luxSelect = document.getElementById('qa-lux-existing-select');
    luxSelect.innerHTML = '<option value="">-- Select Luxury Perfume --</option>';
    luxuryPerfumes.forEach(p => {
        luxSelect.innerHTML += `<option value="${p.id}">${p.name} by ${p.brand}</option>`;
    });

    // Update any existing retailer rows
    document.querySelectorAll('.qa-retailer-select').forEach(select => {
        const val = select.value;
        select.innerHTML = '<option value="">-- Select Retailer --</option>';
        retailers.forEach(r => select.innerHTML += `<option value="${r.id}">${r.name}</option>`);
        select.value = val;
    });
}

window.addQaRetailerRow = (containerId) => {
    const container = document.getElementById(containerId);
    const rowId = `ret-row-${Math.random().toString(36).substr(2, 9)}`;
    let options = '<option value="">-- Select Retailer --</option>';
    retailers.forEach(r => options += `<option value="${r.id}">${r.name}</option>`);
    
    const html = `
        <div id="${rowId}" class="flex gap-2 items-center">
            <select class="qa-retailer-select border rounded px-2 py-1 flex-1 text-sm">${options}</select>
            <input type="url" placeholder="URL..." class="qa-retailer-url border rounded px-2 py-1 flex-[2] text-sm">
            <button type="button" onclick="document.getElementById('${rowId}').remove()" class="text-red-500 font-bold px-2">&times;</button>
        </div>
    `;
    container.insertAdjacentHTML('beforeend', html);
};

window.addQaCloneBlock = () => {
    cloneBlockCount++;
    const blockId = `qa-clone-block-${cloneBlockCount}`;
    const containerId = `qa-clone-retailers-${cloneBlockCount}`;
    const html = `
        <div id="${blockId}" class="qa-clone-block bg-gray-50 p-6 rounded shadow-sm border border-gray-200 relative">
            <button type="button" onclick="document.getElementById('${blockId}').remove()" class="absolute top-4 right-4 text-red-500 text-sm hover:underline font-bold">Remove Clone</button>
            <h4 class="font-bold mb-4">Clone #${cloneBlockCount}</h4>
            
            <div class="mb-4">
                <label class="block text-sm mb-1 font-bold text-blue-600">Smart Paste</label>
                <textarea class="qa-clone-smart w-full border border-blue-200 bg-blue-50 rounded px-3 py-2 text-sm" rows="2" placeholder="Brand - Name - Rs. XXXX - X.X/5 - Match Label"></textarea>
                <button type="button" onclick="window.qaParseClone('${blockId}')" class="mt-2 bg-blue-100 text-blue-700 px-3 py-1 rounded text-sm">Auto Fill Clone</button>
            </div>
            
            <div class="grid grid-cols-2 gap-4 mb-4">
                <div><label class="block text-sm mb-1">Name</label><input type="text" class="qa-clone-name w-full border rounded px-3 py-2" required></div>
                <div><label class="block text-sm mb-1">Brand</label><input type="text" class="qa-clone-brand w-full border rounded px-3 py-2" required></div>
            </div>
            <div class="grid grid-cols-3 gap-4 mb-4">
                <div><label class="block text-sm mb-1">Price (₹)</label><input type="number" class="qa-clone-price w-full border rounded px-3 py-2" required></div>
                <div><label class="block text-sm mb-1">Rating</label><input type="number" step="0.1" class="qa-clone-rating w-full border rounded px-3 py-2" required></div>
                <div><label class="block text-sm mb-1">Match Label</label><input type="text" class="qa-clone-match w-full border rounded px-3 py-2" required placeholder="e.g. Closest Match"></div>
            </div>
            <div class="grid grid-cols-2 gap-4 mb-4">
                <div>
                    <label class="block text-sm mb-1">Available Sizes</label>
                    <div class="flex flex-wrap gap-2 qa-clone-sizes">
                        <label class="text-sm flex items-center gap-1"><input type="checkbox" value="50ml"> 50ml</label>
                        <label class="text-sm flex items-center gap-1"><input type="checkbox" value="100ml"> 100ml</label>
                        <label class="text-sm flex items-center gap-1"><input type="checkbox" value="200ml"> 200ml</label>
                    </div>
                </div>
                <div>
                    <label class="block text-sm mb-1">Image</label>
                    <input type="file" class="qa-clone-image w-full border rounded px-3 py-2 text-sm" accept="image/*">
                </div>
            </div>
            
            <div class="border-t pt-4">
                <h5 class="text-sm font-bold mb-2">Retailer Links</h5>
                <div id="${containerId}" class="space-y-2 mb-2"></div>
                <button type="button" onclick="window.addQaRetailerRow('${containerId}')" class="text-sm text-blue-600 hover:underline">+ Add Retailer Link</button>
            </div>
        </div>
    `;
    document.getElementById('qa-clones-container').insertAdjacentHTML('beforeend', html);
    // Add one retailer row by default
    window.addQaRetailerRow(containerId);
};

// Smart Paste Logic for Luxury
document.getElementById('qa-lux-smart-btn')?.addEventListener('click', () => {
    const text = document.getElementById('qa-lux-smart').value;
    if (!text) return;
    
    // Example: "Baccarat Rouge 540 by Maison Francis Kurkdjian - Rs. 35000"
    // Or multi-line with notes
    try {
        const lines = text.split('\\n');
        const line1 = lines[0]; // Title/brand/price
        
        let priceMatch = line1.match(/(?:rs\.?|₹|inr)\\s*([0-9,]+)/i);
        if (priceMatch) {
            document.getElementById('qa-lux-price').value = parseInt(priceMatch[1].replace(/,/g, ''));
        }
        
        let byParts = line1.replace(/(?:rs\.?|₹|inr)\\s*[0-9,]+/i, '').split(/\\s+by\\s+/i);
        if (byParts.length >= 2) {
            document.getElementById('qa-lux-name').value = byParts[0].trim();
            document.getElementById('qa-lux-brand').value = byParts[1].replace(/-$/, '').trim();
        } else {
            let dashParts = line1.split('-');
            if (dashParts.length >= 2) {
                document.getElementById('qa-lux-brand').value = dashParts[0].trim();
                document.getElementById('qa-lux-name').value = dashParts[1].replace(/(?:rs\.?|₹|inr).*/i, '').trim();
            }
        }
        
        // Notes parsing
        for(let line of lines) {
            const l = line.toLowerCase();
            if (l.includes('top notes:')) document.getElementById('qa-lux-top').value = line.split(/top notes:/i)[1].trim();
            else if (l.includes('heart notes:')) document.getElementById('qa-lux-heart').value = line.split(/heart notes:/i)[1].trim();
            else if (l.includes('base notes:')) document.getElementById('qa-lux-base').value = line.split(/base notes:/i)[1].trim();
            else if (l.includes('category:')) {
                let c = line.split(/category:/i)[1].trim().toLowerCase();
                if (c.includes('men')) document.getElementById('qa-lux-category').value = 'For Him';
                else if (c.includes('women')) document.getElementById('qa-lux-category').value = 'For Her';
                else document.getElementById('qa-lux-category').value = 'Unisex';
            }
        }
        document.getElementById('qa-lux-smart').value = '';
    } catch (e) {
        console.error("Smart paste error", e);
    }
});

// Smart Paste Logic for Clones
window.qaParseClone = (blockId) => {
    const block = document.getElementById(blockId);
    const text = block.querySelector('.qa-clone-smart').value;
    if (!text) return;
    
    // Example: Lattafa - Fakhar Black - Rs. 1450 - 4.6/5 - Closest Match
    try {
        const parts = text.split('-').map(s => s.trim());
        if (parts.length >= 2) block.querySelector('.qa-clone-brand').value = parts[0];
        if (parts.length >= 2) block.querySelector('.qa-clone-name').value = parts[1];
        
        for (let p of parts) {
            let priceMatch = p.match(/(?:rs\.?|₹|inr)\\s*([0-9,]+)/i);
            if (priceMatch) block.querySelector('.qa-clone-price').value = parseInt(priceMatch[1].replace(/,/g, ''));
            
            let ratingMatch = p.match(/([0-9]\\.[0-9])\\/5/);
            if (ratingMatch) block.querySelector('.qa-clone-rating').value = ratingMatch[1];
            else if (p.toLowerCase().includes('match') || p.toLowerCase().includes('alternative') || p.toLowerCase().includes('clone')) {
                block.querySelector('.qa-clone-match').value = p;
            }
        }
        block.querySelector('.qa-clone-smart').value = '';
    } catch(e) {
        console.error("Clone parse error", e);
    }
};

// MASTER SUBMIT TRANSACTION
document.getElementById('form-quick-add')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('qa-msg');
    const btn = document.getElementById('qa-btn-submit');
    msg.textContent = 'Saving everything... Please wait.';
    msg.className = 'text-sm font-medium text-blue-600';
    btn.disabled = true;
    
    try {
        const luxMode = document.querySelector('input[name="qa-lux-mode"]:checked').value;
        let luxuryId = null;
        
        // 1. Process Luxury Perfume
        if (luxMode === 'existing') {
            luxuryId = document.getElementById('qa-lux-existing-select').value;
            if (!luxuryId) throw new Error("Please select an existing luxury perfume");
        } else {
            // Create New Luxury
            let imageUrl = null;
            const fileInput = document.getElementById('qa-lux-image');
            if (fileInput.files.length > 0) {
                imageUrl = await uploadImage(fileInput.files[0]);
            }
            
            const name = document.getElementById('qa-lux-name').value;
            const brand = document.getElementById('qa-lux-brand').value;
            const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.random().toString(36).substr(2, 4);
            
            const occ = Array.from(document.querySelectorAll('#qa-lux-occasions input:checked')).map(cb => cb.value);
            const sizes = Array.from(document.querySelectorAll('#qa-lux-sizes input:checked')).map(cb => cb.value);
            
            const { data, error } = await supabase.from('luxury_perfumes').insert([{
                name, brand, slug,
                description: document.getElementById('qa-lux-desc').value,
                top_notes: document.getElementById('qa-lux-top').value,
                heart_notes: document.getElementById('qa-lux-heart').value,
                base_notes: document.getElementById('qa-lux-base').value,
                category: document.getElementById('qa-lux-category').value,
                price: document.getElementById('qa-lux-price').value,
                occasions: occ.length > 0 ? occ : null,
                available_sizes: sizes.length > 0 ? sizes : null,
                image_url: imageUrl
            }]).select();
            
            if (error) throw error;
            luxuryId = data[0].id;
        }
        
        // 2. Process Luxury Links (Buy the Original)
        const luxRetailerRows = document.getElementById('qa-lux-retailers-container').children;
        for (let row of luxRetailerRows) {
            const rId = row.querySelector('.qa-retailer-select').value;
            const url = row.querySelector('.qa-retailer-url').value;
            if (rId && url) {
                await supabase.from('luxury_links').insert([{
                    luxury_perfume_id: luxuryId,
                    retailer_id: rId,
                    url: url
                }]);
            }
        }
        
        // 3. Process Clone Blocks
        const cloneBlocks = document.querySelectorAll('.qa-clone-block');
        for (let block of cloneBlocks) {
            // Insert Clone
            let cloneImageUrl = null;
            const cFileInput = block.querySelector('.qa-clone-image');
            if (cFileInput.files.length > 0) {
                cloneImageUrl = await uploadImage(cFileInput.files[0]);
            }
            
            const cSizes = Array.from(block.querySelectorAll('.qa-clone-sizes input:checked')).map(cb => cb.value);
            
            const { data: cData, error: cErr } = await supabase.from('clone_perfumes').insert([{
                name: block.querySelector('.qa-clone-name').value,
                brand: block.querySelector('.qa-clone-brand').value,
                price: block.querySelector('.qa-clone-price').value,
                rating: block.querySelector('.qa-clone-rating').value,
                available_sizes: cSizes.length > 0 ? cSizes : null,
                image_url: cloneImageUrl
            }]).select();
            if (cErr) throw cErr;
            
            const cloneId = cData[0].id;
            
            // Insert Match
            const matchLabel = block.querySelector('.qa-clone-match').value || 'Similar Match';
            const { error: mErr } = await supabase.from('matches').insert([{
                luxury_perfume_id: luxuryId,
                clone_perfume_id: cloneId,
                match_label: matchLabel
            }]);
            if (mErr) throw mErr;
            
            // Insert Affiliate Links
            const affRows = block.querySelectorAll('.qa-retailer-select');
            const affUrls = block.querySelectorAll('.qa-retailer-url');
            for (let i = 0; i < affRows.length; i++) {
                const rId = affRows[i].value;
                const url = affUrls[i].value;
                if (rId && url) {
                    await supabase.from('affiliate_links').insert([{
                        clone_perfume_id: cloneId,
                        retailer_id: rId,
                        url: url
                    }]);
                }
            }
        }
        
        // Success
        msg.textContent = 'Successfully saved everything!';
        msg.className = 'text-sm font-medium text-green-600';
        
        // Reload data to reflect changes
        await loadAllData();
        
        // Clear form
        document.getElementById('form-quick-add').reset();
        document.getElementById('qa-clones-container').innerHTML = '';
        document.getElementById('qa-lux-retailers-container').innerHTML = '';
        document.getElementById('qa-lux-existing-wrap').classList.remove('hidden');
        document.getElementById('qa-lux-new-wrap').classList.add('hidden');
        
    } catch (err) {
        console.error(err);
        msg.textContent = 'Error: ' + err.message;
        msg.className = 'text-sm font-medium text-red-600';
    } finally {
        btn.disabled = false;
    }
});
"""

with open(f, 'a', encoding='utf-8') as file:
    file.write(quick_add_js)
print('admin/app.js updated successfully!')
