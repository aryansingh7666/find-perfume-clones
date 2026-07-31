import re

# Update index.html
with open('c:/Users/aryan/Desktop/perfume findwer/index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Remove box styling
html = html.replace(
    'class="bg-[#1a1614] rounded-2xl px-3 py-2 flex flex-col gap-1 mt-auto mb-3"',
    'class="flex flex-col gap-1 mt-auto mb-3"'
)
# Revert clone price to dark
html = html.replace(
    '<span class="text-base text-white">',
    '<span class="text-base text-gray-900">'
)
# Make Original text slightly darker than before (gray-400 to gray-500)
html = html.replace(
    'class="flex justify-between items-center text-gray-400 text-[10px] font-bold tracking-wider"',
    'class="flex justify-between items-center text-gray-500 text-[10px] font-bold tracking-wider"'
)
# Revert save row with darker green and lighter border
html = html.replace(
    'class="flex justify-between items-center text-[#34d399] text-[10px] font-bold tracking-wider pt-1 mt-0.5 border-t border-[#332b26]"',
    'class="flex justify-between items-center text-emerald-600 text-[10px] font-bold tracking-wider pt-1 mt-0.5 border-t border-gray-200"'
)

with open('c:/Users/aryan/Desktop/perfume findwer/index.html', 'w', encoding='utf-8') as f:
    f.write(html)

# Update browse.html
with open('c:/Users/aryan/Desktop/perfume findwer/browse.html', 'r', encoding='utf-8') as f:
    html = f.read()

html = html.replace(
    'class="bg-[#1a1614] rounded-2xl px-3 py-2 flex flex-col gap-1 mt-auto mb-3"',
    'class="flex flex-col gap-1 mt-auto mb-3"'
)
html = html.replace(
    '<span class="text-base text-white">₹${p.price.toLocaleString("en-IN")}</span>',
    '<span class="text-base text-gray-900">₹${p.price.toLocaleString("en-IN")}</span>'
)
html = html.replace(
    'class="flex justify-between items-center text-gray-400 text-[10px] font-bold tracking-wider"',
    'class="flex justify-between items-center text-gray-500 text-[10px] font-bold tracking-wider"'
)
html = html.replace(
    'class="flex justify-between items-center text-[#34d399] text-[10px] font-bold tracking-wider pt-1 mt-0.5 border-t border-[#332b26]"',
    'class="flex justify-between items-center text-emerald-600 text-[10px] font-bold tracking-wider pt-1 mt-0.5 border-t border-gray-200"'
)

with open('c:/Users/aryan/Desktop/perfume findwer/browse.html', 'w', encoding='utf-8') as f:
    f.write(html)

print("Done reverting box")
