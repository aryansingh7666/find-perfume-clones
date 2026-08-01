import os

f = 'c:/Users/aryan/Desktop/perfume findwer/admin/index.html'
with open(f, 'r', encoding='utf-8') as file:
    content = file.read()

# 1. Sidebar Nav
old_nav = """            <nav class="p-4 space-y-2">
                <a href="#luxury" class="nav-link block px-4 py-2 rounded bg-gray-100 font-medium" data-target="view-luxury">Luxury Perfumes</a>"""

new_nav = """            <nav class="p-4 space-y-2">
                <a href="#quick-add" class="nav-link block px-4 py-2 rounded bg-gray-100 font-medium" data-target="view-quick-add">Quick Add</a>
                <a href="#luxury" class="nav-link block px-4 py-2 rounded text-gray-600 hover:bg-gray-50" data-target="view-luxury">Luxury Perfumes</a>"""

content = content.replace(old_nav, new_nav)

# 2. Add Quick Add Section before Luxury view
old_main = """        <!-- Main Content -->
        <main class="flex-1 p-8 overflow-y-auto">
            
            <!-- Luxury Perfumes View -->
            <section id="view-luxury" class="dashboard-view hidden-view">"""
# Wait, luxury view might not have hidden-view right now since it was the default!
# Let's check what it has. I'll just find `<section id="view-luxury"` and replace before it.

old_main_alt = """        <!-- Main Content -->
        <main class="flex-1 p-8 overflow-y-auto">
            
            <!-- Luxury Perfumes View -->
            <section id="view-luxury" """

quick_add_html = """
            <!-- Quick Add View -->
            <section id="view-quick-add" class="dashboard-view">
                <div class="flex justify-between items-center mb-6">
                    <h2 class="text-2xl font-bold">Quick Add (All-in-One)</h2>
                </div>
                
                <form id="form-quick-add" class="space-y-8">
                    <!-- LUXURY SECTION -->
                    <div class="bg-white p-6 rounded shadow border-t-4 border-black">
                        <h3 class="text-lg font-bold mb-4">1. Luxury Perfume</h3>
                        
                        <div class="flex gap-4 mb-6">
                            <label class="flex items-center gap-2"><input type="radio" name="qa-lux-mode" value="existing" checked onchange="toggleQaLuxMode()"> Select Existing</label>
                            <label class="flex items-center gap-2"><input type="radio" name="qa-lux-mode" value="new" onchange="toggleQaLuxMode()"> Create New</label>
                        </div>
                        
                        <!-- Existing Dropdown -->
                        <div id="qa-lux-existing-wrap" class="mb-4">
                            <select id="qa-lux-existing-select" class="w-full border rounded px-3 py-2"></select>
                        </div>
                        
                        <!-- New Luxury Form (Hidden initially) -->
                        <div id="qa-lux-new-wrap" class="hidden space-y-4">
                            <div class="mb-4">
                                <label class="block text-sm mb-1 font-bold text-blue-600">Smart Paste</label>
                                <textarea id="qa-lux-smart" class="w-full border border-blue-200 bg-blue-50 rounded px-3 py-2" rows="3" placeholder="Paste data..."></textarea>
                                <button type="button" id="qa-lux-smart-btn" class="mt-2 bg-blue-100 text-blue-700 px-3 py-1 rounded text-sm">Auto Fill</button>
                            </div>
                            
                            <div class="grid grid-cols-2 gap-4">
                                <div><label class="block text-sm mb-1">Name</label><input type="text" id="qa-lux-name" class="w-full border rounded px-3 py-2"></div>
                                <div><label class="block text-sm mb-1">Brand</label><input type="text" id="qa-lux-brand" class="w-full border rounded px-3 py-2"></div>
                            </div>
                            <div><label class="block text-sm mb-1">Description</label><textarea id="qa-lux-desc" class="w-full border rounded px-3 py-2" rows="3"></textarea></div>
                            <div class="grid grid-cols-3 gap-4">
                                <div><label class="block text-sm mb-1">Top Notes</label><input type="text" id="qa-lux-top" class="w-full border rounded px-3 py-2"></div>
                                <div><label class="block text-sm mb-1">Heart Notes</label><input type="text" id="qa-lux-heart" class="w-full border rounded px-3 py-2"></div>
                                <div><label class="block text-sm mb-1">Base Notes</label><input type="text" id="qa-lux-base" class="w-full border rounded px-3 py-2"></div>
                            </div>
                            <div class="grid grid-cols-3 gap-4">
                                <div>
                                    <label class="block text-sm mb-1">Category</label>
                                    <select id="qa-lux-category" class="w-full border rounded px-3 py-2">
                                        <option value="For Him">For Him</option><option value="For Her">For Her</option><option value="Unisex">Unisex</option>
                                    </select>
                                </div>
                                <div><label class="block text-sm mb-1">Price (₹)</label><input type="number" id="qa-lux-price" class="w-full border rounded px-3 py-2"></div>
                                <div><label class="block text-sm mb-1">Image Upload</label><input type="file" id="qa-lux-image" accept="image/*" class="w-full border rounded px-3 py-2"></div>
                            </div>
                            
                            <!-- Occasions & Sizes -->
                            <div class="grid grid-cols-2 gap-4 mt-4">
                                <div>
                                    <label class="block text-sm mb-2">Occasions</label>
                                    <div class="flex flex-wrap gap-3" id="qa-lux-occasions">
                                        <label class="flex items-center gap-1 text-sm"><input type="checkbox" value="Date Night"> Date Night</label>
                                        <label class="flex items-center gap-1 text-sm"><input type="checkbox" value="Everyday Wear"> Everyday</label>
                                        <label class="flex items-center gap-1 text-sm"><input type="checkbox" value="Office Wear"> Office</label>
                                        <label class="flex items-center gap-1 text-sm"><input type="checkbox" value="Vacations"> Vacations</label>
                                        <label class="flex items-center gap-1 text-sm"><input type="checkbox" value="Clubbing"> Clubbing</label>
                                        <label class="flex items-center gap-1 text-sm"><input type="checkbox" value="Special Occasions"> Special</label>
                                    </div>
                                </div>
                                <div>
                                    <label class="block text-sm mb-2">Available Sizes</label>
                                    <div class="flex flex-wrap gap-3" id="qa-lux-sizes">
                                        <label class="flex items-center gap-1 text-sm"><input type="checkbox" value="50ml"> 50ml</label>
                                        <label class="flex items-center gap-1 text-sm"><input type="checkbox" value="100ml"> 100ml</label>
                                        <label class="flex items-center gap-1 text-sm"><input type="checkbox" value="200ml"> 200ml</label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Luxury Retailer Links -->
                        <div class="mt-6 border-t pt-4">
                            <h4 class="text-sm font-bold mb-2">Buy the Original (Optional)</h4>
                            <div id="qa-lux-retailers-container" class="space-y-2 mb-2"></div>
                            <button type="button" onclick="window.addQaRetailerRow('qa-lux-retailers-container')" class="text-sm text-blue-600 hover:underline">+ Add Retailer Link</button>
                        </div>
                    </div>

                    <!-- CLONES SECTION -->
                    <div>
                        <h3 class="text-lg font-bold mb-4">2. Clones & Matches</h3>
                        <div id="qa-clones-container" class="space-y-6"></div>
                        <button type="button" onclick="window.addQaCloneBlock()" class="mt-4 bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded shadow-sm font-medium">+ Add Another Clone</button>
                    </div>

                    <div class="border-t pt-6 flex flex-col md:flex-row items-center gap-4">
                        <button type="submit" id="qa-btn-submit" class="bg-black text-white px-8 py-3 rounded font-bold text-lg hover:bg-gray-800 w-full md:w-auto shadow">Save Everything</button>
                        <p id="qa-msg" class="text-sm font-medium"></p>
                    </div>
                </form>
            </section>
            
            <!-- Luxury Perfumes View -->
            <section id="view-luxury" """

# Also I need to hide view-luxury by default
old_lux_view = '<section id="view-luxury" class="dashboard-view">'
new_lux_view = '<section id="view-luxury" class="dashboard-view hidden-view">'
content = content.replace(old_lux_view, new_lux_view)

idx = content.find('<!-- Luxury Perfumes View -->')
if idx != -1:
    content = content[:idx] + quick_add_html.replace('<!-- Luxury Perfumes View -->\n            <section id="view-luxury" ', '') + content[idx:]
    with open(f, 'w', encoding='utf-8') as file:
        file.write(content)
    print('admin/index.html updated successfully!')
else:
    print('Error finding injection point')
