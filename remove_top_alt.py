import re

# Update index.html
with open('c:/Users/aryan/Desktop/perfume findwer/index.html', 'r', encoding='utf-8') as f:
    index_html = f.read()

index_html = re.sub(
    r'<p class="text-\[9px\] text-accent-gold font-bold uppercase tracking-widest mb-0\.5">Top Alternative</p>\s*',
    '',
    index_html
)

with open('c:/Users/aryan/Desktop/perfume findwer/index.html', 'w', encoding='utf-8') as f:
    f.write(index_html)

# Update browse.html
with open('c:/Users/aryan/Desktop/perfume findwer/browse.html', 'r', encoding='utf-8') as f:
    browse_html = f.read()

browse_html = re.sub(
    r'<p class="text-\[9px\] text-primary font-bold uppercase tracking-widest mb-0\.5">Top Alternative</p>\s*',
    '',
    browse_html
)

with open('c:/Users/aryan/Desktop/perfume findwer/browse.html', 'w', encoding='utf-8') as f:
    f.write(browse_html)

print("Done removing Top Alternative")
