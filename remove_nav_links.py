import re

files = [
    'c:/Users/aryan/Desktop/perfume findwer/index.html',
    'c:/Users/aryan/Desktop/perfume findwer/browse.html',
    'c:/Users/aryan/Desktop/perfume findwer/baccarat-rouge.html'
]

pattern = r'\s*<!-- Center: Navigation -->\s*<div class="flex-1 flex justify-center">\s*<nav class="hidden md:flex gap-10 items-center mt-1">\s*<a class="font-body text-\[15px\] font-medium text-\[#c69c65\] border-b border-\[#c69c65\] pb-1\.5" href="browse\.html">Collections</a>\s*<a class="font-body text-\[15px\] font-medium text-\[#4a4a4a\] hover:text-\[#c69c65\] transition-colors pb-1\.5" href="baccarat-rouge\.html">How We Rate</a>\s*</nav>\s*</div>'

for file in files:
    with open(file, 'r', encoding='utf-8') as f:
        html = f.read()
    
    html = re.sub(pattern, '', html, flags=re.DOTALL)
    
    with open(file, 'w', encoding='utf-8') as f:
        f.write(html)

print("Done removing center navigation links")
