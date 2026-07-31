import os

files = ['index.html', 'browse.html', 'perfume.html', 'admin/index.html']
link_tag = '    <link rel="icon" type="image/png" href="/favicon.png">\n'

for f in files:
    if not os.path.exists(f): continue
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    
    if '<link rel="icon"' not in content:
        # Insert after <head>
        head_idx = content.find('<head>')
        if head_idx != -1:
            insert_idx = head_idx + len('<head>\n')
            new_content = content[:insert_idx] + link_tag + content[insert_idx:]
            with open(f, 'w', encoding='utf-8') as file:
                file.write(new_content)
            print(f'Added favicon to {f}')
