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

// --- Data Loading & Rendering & State ---
let luxuryPerfumes = [];
let clonePerfumes = [];
let retailers = [];
let matches = [];
let affiliates = [];
let luxuryLinks = [];

let editingState = {
    luxury: null,
    clone: null,
    match: null,
    retailer: null,
    affiliate: null,
    luxury_link: null
};

async function loadAllData() {
    await fetchRetailers();
    await fetchLuxuryPerfumes();
    await fetchClonePerfumes();
    await fetchMatches();
    await fetchAffiliates();
    await fetchLuxuryLinks();
}

// Global edit state controls
window.cancelEdit = (section) => {
    editingState[section] = null;
    const formId = `form-${section === 'luxury_link' ? 'luxury-link' : section}`;
    const btnSubmitId = `btn-submit-${section}`;
    const btnCancelId = `btn-cancel-${section}`;
    
    document.getElementById(formId).reset();
    document.querySelectorAll(`#${formId} input[type="checkbox"]`).forEach(cb => cb.checked = false);
    document.getElementById(btnSubmitId).textContent = 'Save ' + section.charAt(0).toUpperCase() + section.slice(1);
    document.getElementById(btnCancelId).classList.add('hidden');
    document.getElementById(formId).classList.add('hidden');
};

window.editRow = (section, id) => {
    editingState[section] = id;
    const formId = `form-${section === 'luxury_link' ? 'luxury-link' : section}`;
    const btnSubmitId = `btn-submit-${section}`;
    const btnCancelId = `btn-cancel-${section}`;
    const form = document.getElementById(formId);
    
    form.classList.remove('hidden');
    document.getElementById(btnSubmitId).textContent = 'Update';
    document.getElementById(btnCancelId).classList.remove('hidden');
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });

    if (section === 'luxury') {
        const p = luxuryPerfumes.find(x => x.id === id);
        document.getElementById('lux-name').value = p.name;
        document.getElementById('lux-brand').value = p.brand;
        document.getElementById('lux-desc').value = p.description || '';
        document.getElementById('lux-top').value = p.top_notes || '';
        document.getElementById('lux-heart').value = p.heart_notes || '';
        document.getElementById('lux-base').value = p.base_notes || '';
        document.getElementById('lux-category').value = p.category || '';
        document.getElementById('lux-price').value = p.price;
        document.getElementById('lux-slug').value = p.slug;
        
        const occ = p.occasions || [];
        document.querySelectorAll('#lux-occasions input[type="checkbox"]').forEach(cb => cb.checked = occ.includes(cb.value));
        
        const sizes = p.available_sizes || [];
        document.querySelectorAll('#lux-sizes input[type="checkbox"]').forEach(cb => cb.checked = sizes.includes(cb.value));
    } else if (section === 'clone') {
        const p = clonePerfumes.find(x => x.id === id);
        document.getElementById('clone-name').value = p.name;
        document.getElementById('clone-brand').value = p.brand;
        document.getElementById('clone-price').value = p.price;
        document.getElementById('clone-rating').value = p.rating;
        
        const sizes = p.available_sizes || [];
        document.querySelectorAll('#clone-sizes input[type="checkbox"]').forEach(cb => cb.checked = sizes.includes(cb.value));
    } else if (section === 'match') {
        const m = matches.find(x => x.id === id);
        document.getElementById('match-lux').value = m.luxury_perfume_id;
        document.getElementById('match-clone').value = m.clone_perfume_id;
        document.getElementById('match-label').value = m.match_label || '';
        document.getElementById('match-notes').value = m.match_notes || '';
    } else if (section === 'retailer') {
        const r = retailers.find(x => x.id === id);
        document.getElementById('ret-name').value = r.name;
    } else if (section === 'affiliate') {
        const a = affiliates.find(x => x.id === id);
        document.getElementById('aff-clone').value = a.clone_perfume_id;
        document.getElementById('aff-retailer').value = a.retailer;
        document.getElementById('aff-url').value = a.url;
    } else if (section === 'luxury_link') {
        const l = luxuryLinks.find(x => x.id === id);
        document.getElementById('lux-link-perfume').value = l.luxury_perfume_id;
        document.getElementById('lux-link-retailer').value = l.retailer_id;
        document.getElementById('lux-link-url').value = l.url;
    }
};

window.deleteRow = async (table, id) => {
    if(!confirm("Are you sure?")) return;
    const { error } = await supabase.from(table).delete().eq('id', id);
    if(error) alert(error.message);
    else loadAllData();
};

// Render Functions & Search

async function fetchLuxuryPerfumes() {
    const { data, error } = await supabase.from('luxury_perfumes').select('*').order('id', { ascending: false });
    if (error) return console.error(error);
    luxuryPerfumes = data;
    renderLuxuryPerfumes(luxuryPerfumes);
    updateSelectOptions('match-lux', luxuryPerfumes);
    updateSelectOptions('lux-link-perfume', luxuryPerfumes);
}

function renderLuxuryPerfumes(data) {
    document.getElementById('table-luxury').innerHTML = data.map(p => `
        <tr class="border-b">
            <td class="p-4"><img src="${p.image_url}" class="w-10 h-10 object-cover rounded"></td>
            <td class="p-4">${p.name}</td>
            <td class="p-4">${p.brand}</td>
            <td class="p-4">₹${p.price}</td>
            <td class="p-4">
                <button onclick="editRow('luxury', ${p.id})" class="text-blue-500 text-sm hover:underline mr-2">Edit</button>
                <button onclick="deleteRow('luxury_perfumes', ${p.id})" class="text-red-500 text-sm hover:underline">Delete</button>
            </td>
        </tr>
    `).join('');
}

document.getElementById('search-luxury').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    renderLuxuryPerfumes(luxuryPerfumes.filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)));
});

async function fetchRetailers() {
    const { data, error } = await supabase.from('retailers').select('*').order('id', { ascending: false });
    if (error) return console.error(error);
    retailers = data;
    renderRetailers(retailers);

    // Update Dropdown
    document.getElementById('aff-retailer').innerHTML = '<option value="">Select...</option>' + data.map(r => `<option value="${r.name}">${r.name}</option>`).join('');
    document.getElementById('lux-link-retailer').innerHTML = '<option value="">Select...</option>' + data.map(r => `<option value="${r.id}">${r.name}</option>`).join('');
}

function renderRetailers(data) {
    document.getElementById('table-retailers').innerHTML = data.map(r => `
        <tr class="border-b">
            <td class="p-4">${r.name}</td>
            <td class="p-4">
                <button onclick="editRow('retailer', ${r.id})" class="text-blue-500 text-sm hover:underline mr-2">Edit</button>
                <button onclick="deleteRow('retailers', ${r.id})" class="text-red-500 text-sm hover:underline">Delete</button>
            </td>
        </tr>
    `).join('');
}

document.getElementById('search-retailer').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    renderRetailers(retailers.filter(r => r.name.toLowerCase().includes(q)));
});

async function fetchClonePerfumes() {
    const { data, error } = await supabase.from('clone_perfumes').select('*').order('id', { ascending: false });
    if (error) return console.error(error);
    clonePerfumes = data;
    renderClonePerfumes(clonePerfumes);
    updateSelectOptions('match-clone', clonePerfumes);
    updateSelectOptions('aff-clone', clonePerfumes);
}

function renderClonePerfumes(data) {
    document.getElementById('table-clones').innerHTML = data.map(p => `
        <tr class="border-b">
            <td class="p-4"><img src="${p.image_url}" class="w-10 h-10 object-cover rounded"></td>
            <td class="p-4">${p.name}</td>
            <td class="p-4">${p.brand}</td>
            <td class="p-4">₹${p.price}</td>
            <td class="p-4">
                <button onclick="editRow('clone', ${p.id})" class="text-blue-500 text-sm hover:underline mr-2">Edit</button>
                <button onclick="deleteRow('clone_perfumes', ${p.id})" class="text-red-500 text-sm hover:underline">Delete</button>
            </td>
        </tr>
    `).join('');
}

document.getElementById('search-clone').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    renderClonePerfumes(clonePerfumes.filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)));
});

async function fetchMatches() {
    const { data, error } = await supabase.from('matches').select(`
        id, match_label, match_notes, luxury_perfume_id, clone_perfume_id,
        luxury_perfumes (name),
        clone_perfumes (name)
    `);
    if (error) return console.error(error);
    matches = data;
    renderMatches(matches);
}

function renderMatches(data) {
    document.getElementById('table-matches').innerHTML = data.map(m => `
        <tr class="border-b">
            <td class="p-4">${m.luxury_perfumes?.name || 'N/A'}</td>
            <td class="p-4">${m.clone_perfumes?.name || 'N/A'}</td>
            <td class="p-4">${m.match_label}</td>
            <td class="p-4">
                <button onclick="editRow('match', ${m.id})" class="text-blue-500 text-sm hover:underline mr-2">Edit</button>
                <button onclick="deleteRow('matches', ${m.id})" class="text-red-500 text-sm hover:underline">Delete</button>
            </td>
        </tr>
    `).join('');
}

document.getElementById('search-match').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    renderMatches(matches.filter(m => 
        (m.luxury_perfumes?.name || '').toLowerCase().includes(q) || 
        (m.clone_perfumes?.name || '').toLowerCase().includes(q)
    ));
});

async function fetchAffiliates() {
    const { data, error } = await supabase.from('affiliate_links').select(`
        id, retailer, url, clone_perfume_id,
        clone_perfumes (name)
    `);
    if (error) return console.error(error);
    affiliates = data;
    renderAffiliates(affiliates);
}

function renderAffiliates(data) {
    document.getElementById('table-affiliates').innerHTML = data.map(a => `
        <tr class="border-b">
            <td class="p-4">${a.clone_perfumes?.name || 'N/A'}</td>
            <td class="p-4">${a.retailer}</td>
            <td class="p-4"><a href="${a.url}" target="_blank" class="text-blue-500 underline text-sm">Link</a></td>
            <td class="p-4">
                <button onclick="editRow('affiliate', ${a.id})" class="text-blue-500 text-sm hover:underline mr-2">Edit</button>
                <button onclick="deleteRow('affiliate_links', ${a.id})" class="text-red-500 text-sm hover:underline">Delete</button>
            </td>
        </tr>
    `).join('');
}

document.getElementById('search-affiliate').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    renderAffiliates(affiliates.filter(a => 
        (a.clone_perfumes?.name || '').toLowerCase().includes(q) || 
        a.retailer.toLowerCase().includes(q)
    ));
});

async function fetchLuxuryLinks() {
    const { data, error } = await supabase.from('luxury_links').select(`
        id, url, luxury_perfume_id, retailer_id,
        luxury_perfumes (name),
        retailers (name)
    `);
    if (error) return console.error(error);
    luxuryLinks = data;
    renderLuxuryLinks(luxuryLinks);
}

function renderLuxuryLinks(data) {
    document.getElementById('table-luxury-links').innerHTML = data.map(l => `
        <tr class="border-b">
            <td class="p-4">${l.luxury_perfumes?.name || 'N/A'}</td>
            <td class="p-4">${l.retailers?.name || 'N/A'}</td>
            <td class="p-4"><a href="${l.url}" target="_blank" class="text-blue-500 underline text-sm">Link</a></td>
            <td class="p-4">
                <button onclick="editRow('luxury_link', ${l.id})" class="text-blue-500 text-sm hover:underline mr-2">Edit</button>
                <button onclick="deleteRow('luxury_links', ${l.id})" class="text-red-500 text-sm hover:underline">Delete</button>
            </td>
        </tr>
    `).join('');
}

document.getElementById('search-luxury-link').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    renderLuxuryLinks(luxuryLinks.filter(l => 
        (l.luxury_perfumes?.name || '').toLowerCase().includes(q) || 
        (l.retailers?.name || '').toLowerCase().includes(q)
    ));
});

function updateSelectOptions(elementId, items) {
    const el = document.getElementById(elementId);
    el.innerHTML = '<option value="">Select...</option>' + items.map(i => `<option value="${i.id}">${i.name} (${i.brand || ''})</option>`).join('');
}

// --- Submit Handlers with Edit Support ---

document.getElementById('lux-name').addEventListener('blur', (e) => {
    const slugInput = document.getElementById('lux-slug');
    if (!slugInput.value && e.target.value && !editingState.luxury) {
        slugInput.value = e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    }
});

document.getElementById('form-luxury').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('lux-msg');
    
    try {
        const file = document.getElementById('lux-image').files[0];
        let imageUrl = null;
        
        if (file) {
            msg.textContent = "Uploading image...";
            msg.className = "text-sm mt-2 text-blue-500";
            imageUrl = await uploadImage(file);
        } else if (!editingState.luxury) {
            throw new Error("Image is required for new perfumes.");
        } else {
            // Keep existing image
            const existing = luxuryPerfumes.find(x => x.id === editingState.luxury);
            imageUrl = existing.image_url;
        }

        msg.textContent = editingState.luxury ? "Updating..." : "Saving...";
        
        const payload = {
            name: document.getElementById('lux-name').value,
            brand: document.getElementById('lux-brand').value,
            description: document.getElementById('lux-desc').value,
            top_notes: document.getElementById('lux-top').value,
            heart_notes: document.getElementById('lux-heart').value,
            base_notes: document.getElementById('lux-base').value,
            category: document.getElementById('lux-category').value,
            price: document.getElementById('lux-price').value,
            slug: document.getElementById('lux-slug').value,
            occasions: Array.from(document.querySelectorAll('#lux-occasions input:checked')).map(cb => cb.value),
            available_sizes: Array.from(document.querySelectorAll('#lux-sizes input:checked')).map(cb => cb.value),
            image_url: imageUrl
        };

        let error;
        if (editingState.luxury) {
            const res = await supabase.from('luxury_perfumes').update(payload).eq('id', editingState.luxury);
            error = res.error;
        } else {
            const res = await supabase.from('luxury_perfumes').insert(payload);
            error = res.error;
        }

        if (error) throw error;
        
        msg.textContent = editingState.luxury ? "Updated successfully!" : "Saved successfully!";
        msg.className = "text-sm mt-2 text-green-500";
        cancelEdit('luxury');
        fetchLuxuryPerfumes();
        setTimeout(() => msg.textContent = "", 3000);
    } catch (err) {
        msg.textContent = err.message;
        msg.className = "text-sm mt-2 text-red-500";
    }
});

document.getElementById('form-clone').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('clone-msg');
    
    try {
        const file = document.getElementById('clone-image').files[0];
        let imageUrl = null;
        
        if (file) {
            msg.textContent = "Uploading image...";
            msg.className = "text-sm mt-2 text-blue-500";
            imageUrl = await uploadImage(file);
        } else if (!editingState.clone) {
            throw new Error("Image is required for new perfumes.");
        } else {
            const existing = clonePerfumes.find(x => x.id === editingState.clone);
            imageUrl = existing.image_url;
        }

        msg.textContent = editingState.clone ? "Updating..." : "Saving...";
        
        const payload = {
            name: document.getElementById('clone-name').value,
            brand: document.getElementById('clone-brand').value,
            price: document.getElementById('clone-price').value,
            rating: document.getElementById('clone-rating').value,
            available_sizes: Array.from(document.querySelectorAll('#clone-sizes input:checked')).map(cb => cb.value),
            image_url: imageUrl
        };

        let error;
        if (editingState.clone) {
            const res = await supabase.from('clone_perfumes').update(payload).eq('id', editingState.clone);
            error = res.error;
        } else {
            const res = await supabase.from('clone_perfumes').insert(payload);
            error = res.error;
        }

        if (error) throw error;
        
        msg.textContent = editingState.clone ? "Updated successfully!" : "Saved successfully!";
        msg.className = "text-sm mt-2 text-green-500";
        cancelEdit('clone');
        fetchClonePerfumes();
        setTimeout(() => msg.textContent = "", 3000);
    } catch (err) {
        msg.textContent = err.message;
        msg.className = "text-sm mt-2 text-red-500";
    }
});

document.getElementById('form-match').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('match-msg');
    
    try {
        msg.textContent = editingState.match ? "Updating..." : "Saving...";
        msg.className = "text-sm mt-2 text-blue-500";

        const payload = {
            luxury_perfume_id: document.getElementById('match-lux').value,
            clone_perfume_id: document.getElementById('match-clone').value,
            match_label: document.getElementById('match-label').value,
            match_notes: document.getElementById('match-notes').value
        };

        let error;
        if (editingState.match) {
            const res = await supabase.from('matches').update(payload).eq('id', editingState.match);
            error = res.error;
        } else {
            const res = await supabase.from('matches').insert(payload);
            error = res.error;
        }

        if (error) throw error;
        
        msg.textContent = editingState.match ? "Updated successfully!" : "Saved successfully!";
        msg.className = "text-sm mt-2 text-green-500";
        cancelEdit('match');
        fetchMatches();
        setTimeout(() => msg.textContent = "", 3000);
    } catch (err) {
        msg.textContent = err.message;
        msg.className = "text-sm mt-2 text-red-500";
    }
});

document.getElementById('form-affiliate').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('aff-msg');
    
    try {
        msg.textContent = editingState.affiliate ? "Updating..." : "Saving...";
        msg.className = "text-sm mt-2 text-blue-500";

        const payload = {
            clone_perfume_id: document.getElementById('aff-clone').value,
            retailer: document.getElementById('aff-retailer').value,
            url: document.getElementById('aff-url').value,
            last_updated: new Date().toISOString()
        };

        let error;
        if (editingState.affiliate) {
            const res = await supabase.from('affiliate_links').update(payload).eq('id', editingState.affiliate);
            error = res.error;
        } else {
            const res = await supabase.from('affiliate_links').insert(payload);
            error = res.error;
        }

        if (error) throw error;
        
        msg.textContent = editingState.affiliate ? "Updated successfully!" : "Saved successfully!";
        msg.className = "text-sm mt-2 text-green-500";
        cancelEdit('affiliate');
        fetchAffiliates();
        setTimeout(() => msg.textContent = "", 3000);
    } catch (err) {
        msg.textContent = err.message;
        msg.className = "text-sm mt-2 text-red-500";
    }
});

document.getElementById('form-retailer').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('ret-msg');
    
    try {
        msg.textContent = editingState.retailer ? "Updating..." : "Saving...";
        msg.className = "text-sm mt-2 text-blue-500";

        const payload = {
            name: document.getElementById('ret-name').value
        };

        let error;
        if (editingState.retailer) {
            const res = await supabase.from('retailers').update(payload).eq('id', editingState.retailer);
            error = res.error;
        } else {
            const res = await supabase.from('retailers').insert(payload);
            error = res.error;
        }

        if (error) throw error;
        
        msg.textContent = editingState.retailer ? "Updated successfully!" : "Saved successfully!";
        msg.className = "text-sm mt-2 text-green-500";
        cancelEdit('retailer');
        fetchRetailers();
        setTimeout(() => msg.textContent = "", 3000);
    } catch (err) {
        msg.textContent = err.message;
        msg.className = "text-sm mt-2 text-red-500";
    }
});

document.getElementById('form-luxury-link').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('lux-link-msg');
    
    try {
        msg.textContent = editingState.luxury_link ? "Updating..." : "Saving...";
        msg.className = "text-sm mt-2 text-blue-500";

        const payload = {
            luxury_perfume_id: document.getElementById('lux-link-perfume').value,
            retailer_id: document.getElementById('lux-link-retailer').value,
            url: document.getElementById('lux-link-url').value,
            last_updated: new Date().toISOString()
        };

        let error;
        if (editingState.luxury_link) {
            const res = await supabase.from('luxury_links').update(payload).eq('id', editingState.luxury_link);
            error = res.error;
        } else {
            const res = await supabase.from('luxury_links').insert(payload);
            error = res.error;
        }

        if (error) throw error;
        
        msg.textContent = editingState.luxury_link ? "Updated successfully!" : "Saved successfully!";
        msg.className = "text-sm mt-2 text-green-500";
        cancelEdit('luxury_link');
        fetchLuxuryLinks();
        setTimeout(() => msg.textContent = "", 3000);
    } catch (err) {
        msg.textContent = err.message;
        msg.className = "text-sm mt-2 text-red-500";
    }
});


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
        <div id="${blockId}" class="qa-clone-block bg-gray-50 p-6 rounded shadow-sm border border-gray-200">
            <div class="flex justify-between items-center mb-4">
                <h4 class="font-bold">Clone #${cloneBlockCount}</h4>
                <button type="button" onclick="document.getElementById('${blockId}').remove()" class="text-red-500 text-sm hover:underline font-bold">Remove Clone</button>
            </div>
            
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
    
    try {
        console.log("Parsing Luxury Text:\\n", text);
        const lines = text.split('\\n').map(l => l.trim()).filter(l => l);
        
        // Multi-line structured format detection
        if (lines.includes('Brand') || lines.some(l => l.includes('Price')) || lines.includes('Description')) {
            let name = lines[0] !== 'Brand' ? lines[0] : '';
            if (name) document.getElementById('qa-lux-name').value = name;
            
            for (let i = 0; i < lines.length; i++) {
                const l = lines[i].toLowerCase();
                if (l === 'brand' && lines[i+1]) {
                    document.getElementById('qa-lux-brand').value = lines[i+1];
                }
                else if (l.includes('price') && lines[i+1]) {
                    let priceMatch = lines[i+1].match(/(?:rs\.?|₹|inr)\s*([0-9,]+)/i);
                    if (priceMatch) document.getElementById('qa-lux-price').value = parseInt(priceMatch[1].replace(/,/g, ''));
                }
                else if (l === 'description') {
                    let desc = [];
                    for (let j = i+1; j < lines.length; j++) {
                        const nextL = lines[j].toLowerCase();
                        if (['brand','price','rating','similarity','top notes:','heart notes:','base notes:','category:'].some(k => nextL.startsWith(k))) break;
                        desc.push(lines[j]);
                    }
                    document.getElementById('qa-lux-desc').value = desc.join(' ');
                }
                else if (l.includes('top notes:')) document.getElementById('qa-lux-top').value = l.split(/top notes:/i)[1].trim();
                else if (l.includes('heart notes:')) document.getElementById('qa-lux-heart').value = l.split(/heart notes:/i)[1].trim();
                else if (l.includes('base notes:')) document.getElementById('qa-lux-base').value = l.split(/base notes:/i)[1].trim();
                else if (l.includes('category:')) {
                    let c = l.split(/category:/i)[1].trim().toLowerCase();
                    if (c.includes('men')) document.getElementById('qa-lux-category').value = 'For Him';
                    else if (c.includes('women')) document.getElementById('qa-lux-category').value = 'For Her';
                    else document.getElementById('qa-lux-category').value = 'Unisex';
                }
            }
        } else {
            // Old one-line parser fallback
            const line1 = lines[0]; // Title/brand/price
            
            let priceMatch = line1.match(/(?:rs\.?|₹|inr)\s*([0-9,]+)/i);
            if (priceMatch) {
                document.getElementById('qa-lux-price').value = parseInt(priceMatch[1].replace(/,/g, ''));
            }
            
            let byParts = line1.replace(/(?:rs\.?|₹|inr)\s*[0-9,]+/i, '').split(/\s+by\s+/i);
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
            
            // Notes parsing fallback
            for(let line of lines) {
                const l = line.toLowerCase();
                if (l.includes('top notes:')) document.getElementById('qa-lux-top').value = l.split(/top notes:/i)[1].trim();
                else if (l.includes('heart notes:')) document.getElementById('qa-lux-heart').value = l.split(/heart notes:/i)[1].trim();
                else if (l.includes('base notes:')) document.getElementById('qa-lux-base').value = l.split(/base notes:/i)[1].trim();
                else if (l.includes('category:')) {
                    let c = l.split(/category:/i)[1].trim().toLowerCase();
                    if (c.includes('men')) document.getElementById('qa-lux-category').value = 'For Him';
                    else if (c.includes('women')) document.getElementById('qa-lux-category').value = 'For Her';
                    else document.getElementById('qa-lux-category').value = 'Unisex';
                }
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
    
    try {
        console.log("Parsing Clone Text:\\n", text);
        const lines = text.split('\\n').map(l => l.trim()).filter(l => l);
        
        if (lines.includes('Brand') || lines.some(l => l.includes('Price')) || lines.some(l => l.includes('Rating'))) {
            let name = lines[0] !== 'Brand' ? lines[0] : '';
            if (name) block.querySelector('.qa-clone-name').value = name;
            
            for (let i = 0; i < lines.length; i++) {
                const l = lines[i].toLowerCase();
                if (l === 'brand' && lines[i+1]) {
                    block.querySelector('.qa-clone-brand').value = lines[i+1];
                }
                else if (l.includes('price') && lines[i+1]) {
                    let priceMatch = lines[i+1].match(/(?:rs\.?|₹|inr)\s*([0-9,]+)/i);
                    if (priceMatch) block.querySelector('.qa-clone-price').value = parseInt(priceMatch[1].replace(/,/g, ''));
                }
                else if (l.includes('rating') && lines[i+1]) {
                    let ratingMatch = lines[i+1].match(/([0-9]+(\.[0-9]+)?)\s*\/\s*5/);
                    if (ratingMatch) block.querySelector('.qa-clone-rating').value = ratingMatch[1];
                }
                else if (l.includes('similarity') && lines[i+1]) {
                    block.querySelector('.qa-clone-match').value = lines[i+1];
                }
            }
        } else {
            // Old one-line parser fallback
            const parts = text.split('-').map(s => s.trim());
            if (parts.length >= 2) block.querySelector('.qa-clone-brand').value = parts[0];
            if (parts.length >= 2) block.querySelector('.qa-clone-name').value = parts[1];
            
            for (let p of parts) {
                let priceMatch = p.match(/(?:rs\.?|₹|inr)\s*([0-9,]+)/i);
                if (priceMatch) block.querySelector('.qa-clone-price').value = parseInt(priceMatch[1].replace(/,/g, ''));
                
                let ratingMatch = p.match(/([0-9]+(\.[0-9]+)?)\s*\/\s*5/);
                if (ratingMatch) block.querySelector('.qa-clone-rating').value = ratingMatch[1];
                else if (p.toLowerCase().includes('match') || p.toLowerCase().includes('alternative') || p.toLowerCase().includes('clone') || p.includes('%')) {
                    block.querySelector('.qa-clone-match').value = p;
                }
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
                price: document.getElementById('qa-lux-price').value || null,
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
                price: block.querySelector('.qa-clone-price').value || null,
                rating: block.querySelector('.qa-clone-rating').value || null,
                available_sizes: cSizes.length > 0 ? cSizes : null,
                image_url: cloneImageUrl
            }]).select();
            if (cErr) throw new Error(`Error in ${block.querySelector('h4').textContent}: ${cErr.message}`);
            
            const cloneId = cData[0].id;
            
            // Insert Match
            const matchLabel = block.querySelector('.qa-clone-match').value || 'Similar Match';
            const { error: mErr } = await supabase.from('matches').insert([{
                luxury_perfume_id: luxuryId,
                clone_perfume_id: cloneId,
                match_label: matchLabel
            }]);
            if (mErr) throw new Error(`Error in Match for ${block.querySelector('h4').textContent}: ${mErr.message}`);
            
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
