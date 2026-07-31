import re

# Update index.html
with open('c:/Users/aryan/Desktop/perfume findwer/index.html', 'r', encoding='utf-8') as f:
    html = f.read()

html = html.replace(
    'class="border border-gray-100 bg-white rounded-2xl px-3 py-2 flex flex-col gap-1 mt-auto mb-3"',
    'class="bg-[#1a1614] rounded-2xl px-3 py-2 flex flex-col gap-1 mt-auto mb-3"'
)
html = html.replace(
    '<span class="text-base text-on-surface">',
    '<span class="text-base text-white">'
)
html = html.replace(
    '<div class="flex justify-between items-center text-accent-gold text-[10px] font-bold tracking-wider pt-1 mt-0.5 border-t border-gray-50">',
    '<div class="flex justify-between items-center text-[#34d399] text-[10px] font-bold tracking-wider pt-1 mt-0.5 border-t border-[#332b26]">'
)

with open('c:/Users/aryan/Desktop/perfume findwer/index.html', 'w', encoding='utf-8') as f:
    f.write(html)

# Update browse.html
with open('c:/Users/aryan/Desktop/perfume findwer/browse.html', 'r', encoding='utf-8') as f:
    html = f.read()

html = html.replace(
    'class="border border-gray-100 bg-white rounded-2xl px-3 py-2 flex flex-col gap-1 mt-auto mb-3"',
    'class="bg-[#1a1614] rounded-2xl px-3 py-2 flex flex-col gap-1 mt-auto mb-3"'
)
html = html.replace(
    '<span class="text-base text-on-surface">₹${p.price.toLocaleString("en-IN")}</span>',
    '<span class="text-base text-white">₹${p.price.toLocaleString("en-IN")}</span>'
)
html = html.replace(
    '<div class="flex justify-between items-center text-primary text-[10px] font-bold tracking-wider pt-1 mt-0.5 border-t border-gray-50">',
    '<div class="flex justify-between items-center text-[#34d399] text-[10px] font-bold tracking-wider pt-1 mt-0.5 border-t border-[#332b26]">'
)

with open('c:/Users/aryan/Desktop/perfume findwer/browse.html', 'w', encoding='utf-8') as f:
    f.write(html)

print("Done making pricing box dark")
