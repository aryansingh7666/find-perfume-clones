import re
import os

files = ['index.html', 'browse.html', 'baccarat-rouge.html']

header_html = """<header class="sticky top-0 w-full h-[72px] bg-background border-b border-outline-variant shadow-sm z-50">
<div class="flex justify-between items-center px-lg max-w-container_max mx-auto h-full">
<a href="index.html" class="font-display text-h2 text-primary cursor-pointer hover:opacity-80 transition-opacity">Find Perfume Clones</a>
<nav class="hidden md:flex gap-xl items-center">
<a class="font-button text-button uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors" href="index.html">Home</a>
<a class="font-button text-button uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors" href="browse.html">Browse</a>
<a class="font-button text-button uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors" href="#">About</a>
</nav>
</div>
</header>"""

for file in files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()

    # Replace the <header> block entirely
    content = re.sub(r'<header.*?</header>', header_html, content, flags=re.DOTALL)
    
    if file == 'browse.html':
        # Let's replace the sticky filter bar
        old_filter = r'<div class="sticky top-\[72px\].*?<!-- Active Filter Chips -->'
        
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
<!-- Budget Range -->
<div class="flex flex-col gap-sm">
<div class="flex justify-between items-center px-1">
<label class="font-small font-bold uppercase tracking-widest text-primary text-[11px] opacity-80">Budget</label>
<span class="font-small text-primary font-bold text-[13px] bg-primary/10 px-2 py-0.5 rounded-full">Under $150</span>
</div>
<div class="px-2 py-3">
<input class="w-full h-1.5 bg-outline-variant/50 rounded-lg appearance-none custom-range cursor-pointer" max="500" min="20" type="range" value="150"/>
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
