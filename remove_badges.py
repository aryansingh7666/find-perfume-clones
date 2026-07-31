import re

# Update index.html
with open('c:/Users/aryan/Desktop/perfume findwer/index.html', 'r', encoding='utf-8') as f:
    index_html = f.read()

# Pattern for the tag in index.html (could have <!-- Tag --> or not)
index_html = re.sub(
    r'\s*(?:<!-- Tag -->\s*)?<div class="absolute bottom-3 left-1/2 -translate-x-1/2 bg-white rounded-full px-3 py-1 shadow-sm whitespace-nowrap z-10">\s*<span class="text-\[9px\] font-bold text-accent-gold uppercase tracking-widest">.*?</span>\s*</div>',
    '',
    index_html
)

with open('c:/Users/aryan/Desktop/perfume findwer/index.html', 'w', encoding='utf-8') as f:
    f.write(index_html)


# Update browse.html
with open('c:/Users/aryan/Desktop/perfume findwer/browse.html', 'r', encoding='utf-8') as f:
    browse_html = f.read()

browse_html = re.sub(
    r'\s*<div class="absolute bottom-3 left-1/2 -translate-x-1/2 bg-white rounded-full px-3 py-1 shadow-sm whitespace-nowrap z-10">\s*<span class="text-\[9px\] font-bold text-primary uppercase tracking-widest">\$\{p\.tag\}</span>\s*</div>',
    '',
    browse_html
)

with open('c:/Users/aryan/Desktop/perfume findwer/browse.html', 'w', encoding='utf-8') as f:
    f.write(browse_html)

print("Done removing badges")
