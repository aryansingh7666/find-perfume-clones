import re

files = [
    'c:/Users/aryan/Desktop/perfume findwer/index.html',
    'c:/Users/aryan/Desktop/perfume findwer/browse.html',
    'c:/Users/aryan/Desktop/perfume findwer/baccarat-rouge.html'
]

for file in files:
    with open(file, 'r', encoding='utf-8') as f:
        html = f.read()
    
    html = html.replace(
        '<div class="flex items-center px-10 max-w-7xl mx-auto h-full">',
        '<div class="flex items-center px-6 md:px-10 w-full h-full justify-between">'
    )
    
    with open(file, 'w', encoding='utf-8') as f:
        f.write(html)

print("Done moving logo to extreme left")
