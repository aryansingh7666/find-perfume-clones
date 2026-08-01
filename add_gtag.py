import os

files = ['index.html', 'browse.html', 'perfume.html', 'admin/index.html']
gtag_snippet = """
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-T27DETR7Z5"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-T27DETR7Z5');
</script>
"""

for f in files:
    if not os.path.exists(f): continue
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    
    if 'G-T27DETR7Z5' in content:
        print(f'GTAG already in {f}')
        continue

    # Insert immediately after <head>
    # Note: index.html has <head> on line 3 as `<html class="light" lang="en"><head>`
    head_idx = content.find('<head>')
    if head_idx != -1:
        insert_idx = head_idx + len('<head>')
        new_content = content[:insert_idx] + gtag_snippet + content[insert_idx:]
        with open(f, 'w', encoding='utf-8') as file:
            file.write(new_content)
        print(f'Added GTAG to {f}')
