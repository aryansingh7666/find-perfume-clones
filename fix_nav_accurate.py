import re

replacement_nav = """<header class="sticky top-0 w-full h-[84px] bg-[#f8f5ee] border-b border-[#e8e4db] z-50">
<div class="flex items-center px-10 max-w-7xl mx-auto h-full">
    <!-- Left: Logo -->
    <div class="flex-1 flex justify-start">
        <a href="index.html" class="font-display text-[34px] font-bold text-[#1c1b1b] tracking-normal hover:opacity-80 transition-opacity whitespace-nowrap">Find Perfume Clones</a>
    </div>
    
    <!-- Center: Navigation -->
    <div class="flex-1 flex justify-center">
        <nav class="hidden md:flex gap-10 items-center mt-1">
            <a class="font-body text-[15px] font-medium text-[#c69c65] border-b border-[#c69c65] pb-1.5" href="browse.html">Collections</a>
            <a class="font-body text-[15px] font-medium text-[#4a4a4a] hover:text-[#c69c65] transition-colors pb-1.5" href="baccarat-rouge.html">How We Rate</a>
        </nav>
    </div>
    
    <!-- Right: Button -->
    <div class="flex-1 flex justify-end items-center">
        <span class="material-symbols-outlined text-[#1c1b1b] hover:text-[#c69c65] transition-colors cursor-pointer mr-6 hidden md:block" style="font-variation-settings: 'FILL' 0, 'wght' 300; font-size: 22px;">bookmark</span>
        <button class="bg-[#cc9f62] text-white px-7 py-2.5 rounded-full font-body font-medium text-[14.5px] hover:opacity-90 transition-all duration-300" onclick="window.location.href='browse.html'">
            Find Your Clone
        </button>
        <button class="md:hidden text-[#1c1b1b] ml-4" id="mobile-menu-btn">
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
