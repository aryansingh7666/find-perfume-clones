import os

files = ['index.html', 'browse.html', 'perfume.html', 'admin/index.html']
old_logo_html = '<a href="index.html" class="font-display text-[22px] md:text-[34px] font-bold text-primary cursor-pointer hover:opacity-80 transition-opacity whitespace-nowrap" style="letter-spacing: -0.5px;">Find Perfume Clones</a>'
new_logo_html = '<a href="index.html" class="cursor-pointer hover:opacity-80 transition-opacity flex items-center"><img src="/logo.png" alt="Find Perfume Clones Logo" class="h-10 md:h-14 object-contain"></a>'

admin_old_logo_html = '<a href="../index.html" class="font-display text-[22px] md:text-[34px] font-bold text-primary cursor-pointer hover:opacity-80 transition-opacity whitespace-nowrap" style="letter-spacing: -0.5px;">Find Perfume Clones</a>'
admin_new_logo_html = '<a href="../index.html" class="cursor-pointer hover:opacity-80 transition-opacity flex items-center"><img src="/logo.png" alt="Find Perfume Clones Logo" class="h-10 md:h-14 object-contain"></a>'

for f in files:
    if not os.path.exists(f): continue
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    
    if f == 'admin/index.html':
        content = content.replace(admin_new_logo_html, admin_old_logo_html)
    else:
        content = content.replace(new_logo_html, old_logo_html)

    with open(f, 'w', encoding='utf-8') as file:
        file.write(content)
    print(f'Reverted logo in {f}')
