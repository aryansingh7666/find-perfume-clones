import re

# index.html
with open('c:/Users/aryan/Desktop/perfume findwer/index.html', 'r', encoding='utf-8') as f:
    html = f.read()

html = html.replace('text-[#2ea84b]', 'text-accent-gold')

with open('c:/Users/aryan/Desktop/perfume findwer/index.html', 'w', encoding='utf-8') as f:
    f.write(html)

# browse.html
with open('c:/Users/aryan/Desktop/perfume findwer/browse.html', 'r', encoding='utf-8') as f:
    html = f.read()

html = html.replace('text-[#2ea84b]', 'text-primary')

with open('c:/Users/aryan/Desktop/perfume findwer/browse.html', 'w', encoding='utf-8') as f:
    f.write(html)

print("Done")
