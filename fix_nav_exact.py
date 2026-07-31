import re

replacement_nav = """<header class="sticky top-0 w-full h-[72px] bg-background border-b border-outline-variant shadow-sm z-50 transition-colors duration-300">
<div class="flex items-center px-lg max-w-container_max mx-auto h-full">
    <!-- Left: Logo -->
    <div class="flex-1 flex justify-start">
        <a href="index.html" class="font-display text-[26px] md:text-[30px] font-medium text-on-background tracking-tight hover:opacity-80 transition-opacity whitespace-nowrap">Find Perfume Clones</a>
    </div>
    
    <!-- Center: Navigation -->
    <div class="flex-1 flex justify-center">
        <nav class="hidden md:flex gap-8 items-center mt-1">
            <a class="font-body text-[15px] font-medium text-[#c39c65] border-b-2 border-[#c39c65] pb-1" href="browse.html">Collections</a>
            <a class="font-body text-[15px] font-medium text-on-background hover:text-[#c39c65] transition-colors pb-1" href="baccarat-rouge.html">How We Rate</a>
        </nav>
    </div>
    
    <!-- Right: Button -->
    <div class="flex-1 flex justify-end items-center">
        <span class="material-symbols-outlined text-on-background hover:text-[#c39c65] transition-colors cursor-pointer mr-6 hidden md:block" style="font-variation-settings: 'FILL' 0;">bookmark</span>
        <button class="bg-[#c39c65] text-white px-6 py-2.5 rounded-[24px] font-body font-medium text-[15px] shadow-sm hover:shadow-md hover:opacity-90 transition-all duration-300" onclick="window.location.href='browse.html'">
            Find Your Clone
        </button>
        <button class="md:hidden text-on-background ml-4" id="mobile-menu-btn">
            <span class="material-symbols-outlined">menu</span>
        </button>
    </div>
</div>
</header>"""

pattern = r'<header class="sticky top-0 w-full h-\[72px\].*?</header>'

files = [
    'c:/Users/aryan/Desktop/perfume findwer/index.html',
    'c:/Users/aryan/Desktop/perfume findwer/browse.html',
    'c:/Users/aryan/Desktop/perfume findwer/baccarat-rouge.html'
]

for file in files:
    with open(file, 'r', encoding='utf-8') as f:
        html = f.read()
    
    html = re.sub(pattern, replacement_nav, html, flags=re.DOTALL)
    
    with open(file, 'w', encoding='utf-8') as f:
        f.write(html)

print("Done updating nav block")
