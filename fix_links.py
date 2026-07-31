import os

files = ['index.html', 'browse.html', 'baccarat-rouge.html']
for file in files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()

    # Brand span in browse.html
    content = content.replace('<span class="font-display text-h2 text-primary dark:text-primary-fixed-dim cursor-pointer">Find Perfume Clones</span>', '<a href="index.html" class="font-display text-h2 text-primary dark:text-primary-fixed-dim cursor-pointer">Find Perfume Clones</a>')

    # Brand div in baccarat-rouge.html
    content = content.replace('<div class="font-display text-h2 text-primary">Find Perfume Clones</div>', '<a href="index.html" class="font-display text-h2 text-primary">Find Perfume Clones</a>')

    # Home links
    content = content.replace('href="#">Home</a>', 'href="index.html">Home</a>')

    # Browse links
    content = content.replace('href="#">Browse</a>', 'href="browse.html">Browse</a>')
    content = content.replace('href="#">Browse All Clones</a>', 'href="browse.html">Browse All Clones</a>')

    # Baccarat links - let's find Baccarat Rouge cards in index.html and link them.
    # Typically they have a class or something, let's just make sure "Baccarat Rouge 540" clicks go to the baccarat-rouge.html page
    # Since I don't know the exact HTML structure, I'll replace the href="#" if it's right before the Baccarat Rouge image.
    # Or just replace all href="#" in the Baccarat Rouge card.
    
    # Let's fix the Browse Clones buttons
    content = content.replace('>Browse Clones</button>', ' onclick="window.location.href=\'browse.html\'">Browse Clones</button>')
    content = content.replace('>\n                    Browse Clones\n                </button>', ' onclick="window.location.href=\'browse.html\'">\n                    Browse Clones\n                </button>')

    with open(file, 'w', encoding='utf-8') as f:
        f.write(content)

print("Links updated successfully.")
