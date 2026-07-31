import re

# Update index.html
with open('c:/Users/aryan/Desktop/perfume findwer/index.html', 'r', encoding='utf-8') as f:
    html = f.read()

html = html.replace(
    'border border-accent-gold text-accent-gold px-xl py-sm rounded-full font-button uppercase tracking-widest text-[11px] hover:bg-accent-gold hover:text-white',
    'bg-accent-gold text-white px-xl py-sm rounded-full font-button uppercase tracking-widest text-[11px] shadow-sm hover:shadow-md hover:opacity-90'
)

with open('c:/Users/aryan/Desktop/perfume findwer/index.html', 'w', encoding='utf-8') as f:
    f.write(html)


# Update browse.html
with open('c:/Users/aryan/Desktop/perfume findwer/browse.html', 'r', encoding='utf-8') as f:
    html = f.read()

html = html.replace(
    'border border-primary text-primary px-xl py-sm rounded-full font-button uppercase tracking-widest text-[11px] hover:bg-primary hover:text-white',
    'bg-primary text-white px-xl py-sm rounded-full font-button uppercase tracking-widest text-[11px] shadow-sm hover:shadow-md hover:opacity-90'
)

with open('c:/Users/aryan/Desktop/perfume findwer/browse.html', 'w', encoding='utf-8') as f:
    f.write(html)


# Update baccarat-rouge.html
with open('c:/Users/aryan/Desktop/perfume findwer/baccarat-rouge.html', 'r', encoding='utf-8') as f:
    html = f.read()

html = html.replace(
    'border border-primary text-primary px-xl py-sm rounded-full font-button uppercase tracking-widest text-[11px] hover:bg-primary hover:text-white',
    'bg-primary text-white px-xl py-sm rounded-full font-button uppercase tracking-widest text-[11px] shadow-sm hover:shadow-md hover:opacity-90'
)

with open('c:/Users/aryan/Desktop/perfume findwer/baccarat-rouge.html', 'w', encoding='utf-8') as f:
    f.write(html)

print("Done updating nav buttons")
