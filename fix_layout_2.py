import re
import os

files = ['index.html', 'browse.html', 'baccarat-rouge.html']

header_html = """<header class="sticky top-0 w-full h-[72px] bg-background border-b border-outline-variant shadow-sm z-50">
<div class="flex items-center px-lg max-w-container_max mx-auto h-full">
    <!-- Left: Logo -->
    <div class="flex-1 flex justify-start">
        <a href="index.html" class="font-display text-h2 text-primary cursor-pointer hover:opacity-80 transition-opacity whitespace-nowrap">Find Perfume Clones</a>
    </div>
    
    <!-- Center: Navigation -->
    <div class="flex-1 flex justify-center">
        <nav class="hidden md:flex gap-xl items-center">
            <a class="font-button text-button uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors" href="index.html">Home</a>
            <a class="font-button text-button uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors" href="browse.html">Browse</a>
            <a class="font-button text-button uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors" href="#">About</a>
        </nav>
    </div>
    
    <!-- Right: Button -->
    <div class="flex-1 flex justify-end">
        <button class="bg-primary text-on-primary px-lg py-sm rounded-lg font-button uppercase tracking-wider hover:opacity-90 transition-all duration-300 shadow-sm" onclick="window.location.href='browse.html'">
            Browse Clones
        </button>
    </div>
</div>
</header>"""

for file in files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()

    # Replace the <header> block entirely
    content = re.sub(r'<header.*?</header>', header_html, content, flags=re.DOTALL)
    
    if file == 'browse.html':
        # Replace the sticky filter bar
        old_filter = r'<!-- Sticky Filter Bar Container -->.*?<!-- Active Filter Chips -->'
        
        new_filter = """<!-- Sticky Filter Bar Container -->
<div class="sticky top-[72px] bg-surface/90 backdrop-blur-lg z-40 py-lg mb-lg border-b border-outline-variant shadow-sm">
<div class="grid grid-cols-1 md:grid-cols-4 gap-xl items-end max-w-container_max mx-auto px-lg">
<!-- Dropdown: Category -->
<div class="flex flex-col gap-sm">
<label class="font-small font-bold uppercase tracking-widest text-primary text-[11px] opacity-80">Category</label>
<div class="relative">
<select class="w-full bg-surface-container-highest border border-outline-variant/30 rounded-xl px-lg py-3 focus:ring-2 focus:ring-primary focus:border-primary appearance-none text-body font-button cursor-pointer hover:bg-surface-dim transition-colors">
<option>All Categories</option>
<option>For Him</option>
<option>For Her</option>
<option>Unisex</option>
</select>
</div>
</div>
<!-- Dropdown: Fragrance Family -->
<div class="flex flex-col gap-sm">
<label class="font-small font-bold uppercase tracking-widest text-primary text-[11px] opacity-80">Fragrance Family</label>
<div class="relative">
<select class="w-full bg-surface-container-highest border border-outline-variant/30 rounded-xl px-lg py-3 focus:ring-2 focus:ring-primary focus:border-primary appearance-none text-body font-button cursor-pointer hover:bg-surface-dim transition-colors">
<option>All Families</option>
<option>Floral</option>
<option>Woody</option>
<option>Oriental</option>
<option>Fresh</option>
<option>Aromatic</option>
</select>
</div>
</div>
<!-- Dropdown: Budget Range -->
<div class="flex flex-col gap-sm">
<label class="font-small font-bold uppercase tracking-widest text-primary text-[11px] opacity-80">Budget</label>
<div class="relative">
<select class="w-full bg-surface-container-highest border border-outline-variant/30 rounded-xl px-lg py-3 focus:ring-2 focus:ring-primary focus:border-primary appearance-none text-body font-button cursor-pointer hover:bg-surface-dim transition-colors">
<option>Any Budget</option>
<option>Under $50</option>
<option>$50 - $100</option>
<option>$100 - $150</option>
<option>Over $150</option>
</select>
</div>
</div>
<!-- Dropdown: Sort -->
<div class="flex flex-col gap-sm">
<label class="font-small font-bold uppercase tracking-widest text-primary text-[11px] opacity-80">Sort By</label>
<div class="relative">
<select class="w-full bg-surface-container-highest border border-outline-variant/30 rounded-xl px-lg py-3 focus:ring-2 focus:ring-primary focus:border-primary appearance-none text-body font-button cursor-pointer hover:bg-surface-dim transition-colors">
<option>Popularity</option>
<option>Price: Low-High</option>
<option>Price: High-Low</option>
<option>Newest Arrivals</option>
</select>
</div>
</div>
</div>
</div>
<!-- Active Filter Chips -->"""
        content = re.sub(old_filter, new_filter, content, flags=re.DOTALL)
        
    with open(file, 'w', encoding='utf-8') as f:
        f.write(content)
