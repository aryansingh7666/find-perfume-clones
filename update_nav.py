import os
import re

files = ['index.html', 'browse.html', 'baccarat-rouge.html']

for file in files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()

    # Remove "For Him", "For Her", "Unisex" links
    # These are usually <a> tags with these texts inside.
    content = re.sub(r'<a[^>]*?>For Him</a>', '', content, flags=re.IGNORECASE)
    content = re.sub(r'<a[^>]*?>For Her</a>', '', content, flags=re.IGNORECASE)
    content = re.sub(r'<a[^>]*?>Unisex</a>', '', content, flags=re.IGNORECASE)

    # Remove search button
    # It looks like: <button class="material-symbols-outlined...">search</button>
    # Or in browse.html: <button class="p-2 ..."><span class="material-symbols-outlined...">search</span></button>
    content = re.sub(r'<button[^>]*?>\s*<span class="material-symbols-outlined[^>]*?>search</span>\s*</button>', '', content, flags=re.IGNORECASE)
    content = re.sub(r'<button class="material-symbols-outlined[^>]*?>search</button>', '', content, flags=re.IGNORECASE)

    # Remove Browse Clones button
    content = re.sub(r'<button[^>]*?>\s*Browse Clones\s*</button>', '', content, flags=re.IGNORECASE)

    # Fix the alignment of the logo. 
    # Currently it's grouped with the nav in some files, or justified between.
    # In index.html/baccarat-rouge.html it is: <div class="flex justify-between items-center..."><div class="font-display... logo">...
    # The logo should be on the left, but if we remove the search/browse clones buttons on the right, the nav might look weird.
    # We will just write the file back for now, and see if it looks fine.
    
    with open(file, 'w', encoding='utf-8') as f:
        f.write(content)

print("Nav updated")
