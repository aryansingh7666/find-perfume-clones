import { supabase } from '../src/supabaseClient.js';

// --- Auth & UI State ---
const authContainer = document.getElementById('auth-container');
const dashboardContainer = document.getElementById('dashboard-container');
const loginForm = document.getElementById('login-form');
const logoutBtn = document.getElementById('logout-btn');

supabase.auth.onAuthStateChange((event, session) => {
    if (session) {
        authContainer.classList.add('hidden-view');
        dashboardContainer.classList.remove('hidden-view');
        loadAllData();
    } else {
        authContainer.classList.remove('hidden-view');
        dashboardContainer.classList.add('hidden-view');
    }
});

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const errorEl = document.getElementById('login-error');
    errorEl.classList.add('hidden');

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
        errorEl.textContent = error.message;
        errorEl.classList.remove('hidden');
    }
});

logoutBtn.addEventListener('click', async () => {
    await supabase.auth.signOut();
});

// --- Navigation ---
const navLinks = document.querySelectorAll('.nav-link');
const views = document.querySelectorAll('.dashboard-view');

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('data-target');
        
        views.forEach(v => v.classList.add('hidden-view'));
        document.getElementById(targetId).classList.remove('hidden-view');
        
        navLinks.forEach(l => {
            l.classList.remove('bg-gray-100', 'font-medium');
            l.classList.add('text-gray-600');
        });
        link.classList.remove('text-gray-600');
        link.classList.add('bg-gray-100', 'font-medium');
    });
});

// --- File Upload Helper with Compression ---
async function compressImage(file, maxWidth = 800, maxHeight = 800, quality = 0.8) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = event => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > maxWidth) {
                        height = Math.round((height * maxWidth) / width);
                        width = maxWidth;
                    }
                } else {
                    if (height > maxHeight) {
                        width = Math.round((width * maxHeight) / height);
                        height = maxHeight;
                    }
                }

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                
                canvas.toBlob(blob => {
                    if (!blob) return reject(new Error('Canvas is empty'));
                    const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, "") + ".webp", {
                        type: 'image/webp',
                        lastModified: Date.now()
                    });
                    resolve(compressedFile);
                }, 'image/webp', quality);
            };
            img.onerror = error => reject(error);
        };
        reader.onerror = error => reject(error);
    });
}

async function uploadImage(file) {
    if (!file) return null;
    
    const compressedFile = await compressImage(file);
    const fileName = `${Math.random().toString(36).substring(2, 15)}.webp`;
    const filePath = `public/${fileName}`;

    const { error: uploadError } = await supabase.storage
        .from('perfume-images')
        .upload(filePath, compressedFile);

    if (uploadError) {
        throw uploadError;
    }

    const { data } = supabase.storage
        .from('perfume-images')
        .getPublicUrl(filePath);

    return data.publicUrl;
}

// --- Data Loading & Rendering ---
let luxuryPerfumes = [];
let clonePerfumes = [];
let retailers = [];

async function loadAllData() {
    await fetchRetailers();
    await fetchLuxuryPerfumes();
    await fetchClonePerfumes();
    await fetchMatches();
    await fetchAffiliates();
    await fetchLuxuryLinks();
}

async function fetchLuxuryPerfumes() {
    const { data, error } = await supabase.from('luxury_perfumes').select('*').order('id', { ascending: false });
    if (error) return console.error(error);
    luxuryPerfumes = data;
    
    const tbody = document.getElementById('table-luxury');
    tbody.innerHTML = data.map(p => `
        <tr class="border-b">
            <td class="p-4"><img src="${p.image_url}" class="w-10 h-10 object-cover rounded"></td>
            <td class="p-4">${p.name}</td>
            <td class="p-4">${p.brand}</td>
            <td class="p-4">₹${p.price}</td>
            <td class="p-4">
                <button onclick="deleteRow('luxury_perfumes', ${p.id})" class="text-red-500 text-sm hover:underline">Delete</button>
            </td>
        </tr>
    `).join('');

    // Update Dropdowns
    updateSelectOptions('match-lux', luxuryPerfumes);
    updateSelectOptions('lux-link-perfume', luxuryPerfumes);
}

async function fetchRetailers() {
    const { data, error } = await supabase.from('retailers').select('*').order('id', { ascending: false });
    if (error) return console.error(error);
    retailers = data;

    const tbody = document.getElementById('table-retailers');
    tbody.innerHTML = data.map(r => `
        <tr class="border-b">
            <td class="p-4">${r.name}</td>
            <td class="p-4">
                <button onclick="deleteRow('retailers', ${r.id})" class="text-red-500 text-sm hover:underline">Delete</button>
            </td>
        </tr>
    `).join('');

    // Update Dropdown
    const el = document.getElementById('aff-retailer');
    el.innerHTML = '<option value="">Select...</option>' + data.map(r => `<option value="${r.name}">${r.name}</option>`).join('');

    const elLux = document.getElementById('lux-link-retailer');
    elLux.innerHTML = '<option value="">Select...</option>' + data.map(r => `<option value="${r.id}">${r.name}</option>`).join('');
}

async function fetchClonePerfumes() {
    const { data, error } = await supabase.from('clone_perfumes').select('*').order('id', { ascending: false });
    if (error) return console.error(error);
    clonePerfumes = data;

    const tbody = document.getElementById('table-clones');
    tbody.innerHTML = data.map(p => `
        <tr class="border-b">
            <td class="p-4"><img src="${p.image_url}" class="w-10 h-10 object-cover rounded"></td>
            <td class="p-4">${p.name}</td>
            <td class="p-4">${p.brand}</td>
            <td class="p-4">₹${p.price}</td>
            <td class="p-4">
                <button onclick="deleteRow('clone_perfumes', ${p.id})" class="text-red-500 text-sm hover:underline">Delete</button>
            </td>
        </tr>
    `).join('');

    // Update Dropdowns
    updateSelectOptions('match-clone', clonePerfumes);
    updateSelectOptions('aff-clone', clonePerfumes);
}

async function fetchMatches() {
    const { data, error } = await supabase.from('matches').select(`
        id,
        match_label,
        luxury_perfumes (name),
        clone_perfumes (name)
    `);
    if (error) return console.error(error);

    const tbody = document.getElementById('table-matches');
    tbody.innerHTML = data.map(m => `
        <tr class="border-b">
            <td class="p-4">${m.luxury_perfumes?.name || 'N/A'}</td>
            <td class="p-4">${m.clone_perfumes?.name || 'N/A'}</td>
            <td class="p-4">${m.match_label}</td>
            <td class="p-4">
                <button onclick="deleteRow('matches', ${m.id})" class="text-red-500 text-sm hover:underline">Delete</button>
            </td>
        </tr>
    `).join('');
}

async function fetchAffiliates() {
    const { data, error } = await supabase.from('affiliate_links').select(`
        id,
        retailer,
        url,
        clone_perfumes (name)
    `);
    if (error) return console.error(error);

    const tbody = document.getElementById('table-affiliates');
    tbody.innerHTML = data.map(a => `
        <tr class="border-b">
            <td class="p-4">${a.clone_perfumes?.name || 'N/A'}</td>
            <td class="p-4">${a.retailer}</td>
            <td class="p-4"><a href="${a.url}" target="_blank" class="text-blue-500 underline text-sm">Link</a></td>
            <td class="p-4">
                <button onclick="deleteRow('affiliate_links', ${a.id})" class="text-red-500 text-sm hover:underline">Delete</button>
            </td>
        </tr>
    `).join('');
}

async function fetchLuxuryLinks() {
    const { data, error } = await supabase.from('luxury_links').select(`
        id,
        url,
        luxury_perfumes (name),
        retailers (name)
    `);
    if (error) return console.error(error);

    const tbody = document.getElementById('table-luxury-links');
    tbody.innerHTML = data.map(l => `
        <tr class="border-b">
            <td class="p-4">${l.luxury_perfumes?.name || 'N/A'}</td>
            <td class="p-4">${l.retailers?.name || 'N/A'}</td>
            <td class="p-4"><a href="${l.url}" target="_blank" class="text-blue-500 underline text-sm">Link</a></td>
            <td class="p-4">
                <button onclick="deleteRow('luxury_links', ${l.id})" class="text-red-500 text-sm hover:underline">Delete</button>
            </td>
        </tr>
    `).join('');
}

function updateSelectOptions(elementId, items) {
    const el = document.getElementById(elementId);
    el.innerHTML = '<option value="">Select...</option>' + items.map(i => `<option value="${i.id}">${i.name} (${i.brand})</option>`).join('');
}

// Global delete function
window.deleteRow = async (table, id) => {
    if(!confirm("Are you sure?")) return;
    const { error } = await supabase.from(table).delete().eq('id', id);
    if(error) alert(error.message);
    else loadAllData();
};


// --- Luxury Perfumes Form ---
document.getElementById('lux-name').addEventListener('blur', (e) => {
    const slugInput = document.getElementById('lux-slug');
    if (!slugInput.value && e.target.value) {
        slugInput.value = e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    }
});

document.getElementById('form-luxury').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('lux-msg');
    msg.textContent = "Uploading image...";
    msg.className = "text-sm mt-2 text-blue-500";

    try {
        const file = document.getElementById('lux-image').files[0];
        const imageUrl = await uploadImage(file);

        msg.textContent = "Saving to database...";
        const { error } = await supabase.from('luxury_perfumes').insert({
            name: document.getElementById('lux-name').value,
            brand: document.getElementById('lux-brand').value,
            description: document.getElementById('lux-desc').value,
            top_notes: document.getElementById('lux-top').value,
            heart_notes: document.getElementById('lux-heart').value,
            base_notes: document.getElementById('lux-base').value,
            category: document.getElementById('lux-category').value,
            price: document.getElementById('lux-price').value,
            slug: document.getElementById('lux-slug').value,
            image_url: imageUrl
        });

        if (error) throw error;
        
        msg.textContent = "Saved successfully!";
        msg.className = "text-sm mt-2 text-green-500";
        e.target.reset();
        fetchLuxuryPerfumes();
        setTimeout(() => msg.textContent = "", 3000);
    } catch (err) {
        msg.textContent = err.message;
        msg.className = "text-sm mt-2 text-red-500";
    }
});

// --- Clone Perfumes Form ---
document.getElementById('form-clone').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('clone-msg');
    msg.textContent = "Uploading image...";
    msg.className = "text-sm mt-2 text-blue-500";

    try {
        const file = document.getElementById('clone-image').files[0];
        const imageUrl = await uploadImage(file);

        msg.textContent = "Saving to database...";
        const { error } = await supabase.from('clone_perfumes').insert({
            name: document.getElementById('clone-name').value,
            brand: document.getElementById('clone-brand').value,
            price: document.getElementById('clone-price').value,
            rating: document.getElementById('clone-rating').value,
            image_url: imageUrl
        });

        if (error) throw error;
        
        msg.textContent = "Saved successfully!";
        msg.className = "text-sm mt-2 text-green-500";
        e.target.reset();
        fetchClonePerfumes();
        setTimeout(() => msg.textContent = "", 3000);
    } catch (err) {
        msg.textContent = err.message;
        msg.className = "text-sm mt-2 text-red-500";
    }
});

// --- Matches Form ---
document.getElementById('form-match').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('match-msg');
    
    try {
        msg.textContent = "Saving to database...";
        msg.className = "text-sm mt-2 text-blue-500";

        const { error } = await supabase.from('matches').insert({
            luxury_perfume_id: document.getElementById('match-lux').value,
            clone_perfume_id: document.getElementById('match-clone').value,
            match_label: document.getElementById('match-label').value,
            match_notes: document.getElementById('match-notes').value
        });

        if (error) throw error;
        
        msg.textContent = "Saved successfully!";
        msg.className = "text-sm mt-2 text-green-500";
        e.target.reset();
        fetchMatches();
        setTimeout(() => msg.textContent = "", 3000);
    } catch (err) {
        msg.textContent = err.message;
        msg.className = "text-sm mt-2 text-red-500";
    }
});

// --- Affiliate Links Form ---
document.getElementById('form-affiliate').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('aff-msg');
    
    try {
        msg.textContent = "Saving to database...";
        msg.className = "text-sm mt-2 text-blue-500";

        const { error } = await supabase.from('affiliate_links').insert({
            clone_perfume_id: document.getElementById('aff-clone').value,
            retailer: document.getElementById('aff-retailer').value,
            url: document.getElementById('aff-url').value,
            last_updated: new Date().toISOString()
        });

        if (error) throw error;
        
        msg.textContent = "Saved successfully!";
        msg.className = "text-sm mt-2 text-green-500";
        e.target.reset();
        fetchAffiliates();
        setTimeout(() => msg.textContent = "", 3000);
    } catch (err) {
        msg.textContent = err.message;
        msg.className = "text-sm mt-2 text-red-500";
    }
});

// --- Retailers Form ---
document.getElementById('form-retailer').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('ret-msg');
    
    try {
        msg.textContent = "Saving to database...";
        msg.className = "text-sm mt-2 text-blue-500";

        const { error } = await supabase.from('retailers').insert({
            name: document.getElementById('ret-name').value
        });

        if (error) throw error;
        
        msg.textContent = "Saved successfully!";
        msg.className = "text-sm mt-2 text-green-500";
        e.target.reset();
        fetchRetailers();
        setTimeout(() => msg.textContent = "", 3000);
    } catch (err) {
        msg.textContent = err.message;
        msg.className = "text-sm mt-2 text-red-500";
    }
});

// --- Luxury Links Form ---
document.getElementById('form-luxury-link').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('lux-link-msg');
    
    try {
        msg.textContent = "Saving to database...";
        msg.className = "text-sm mt-2 text-blue-500";

        const { error } = await supabase.from('luxury_links').insert({
            luxury_perfume_id: document.getElementById('lux-link-perfume').value,
            retailer_id: document.getElementById('lux-link-retailer').value,
            url: document.getElementById('lux-link-url').value,
            last_updated: new Date().toISOString()
        });

        if (error) throw error;
        
        msg.textContent = "Saved successfully!";
        msg.className = "text-sm mt-2 text-green-500";
        e.target.reset();
        fetchLuxuryLinks();
        setTimeout(() => msg.textContent = "", 3000);
    } catch (err) {
        msg.textContent = err.message;
        msg.className = "text-sm mt-2 text-red-500";
    }
});
