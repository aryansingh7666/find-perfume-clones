import re

with open('c:/Users/aryan/Desktop/perfume findwer/baccarat-rouge.html', 'r', encoding='utf-8') as f:
    html = f.read()

# 1. Update Prices
html = html.replace('$325.00', '₹28,500')
html = html.replace('$45.00', '₹2,499')
html = html.replace('$65.00', '₹3,499')
html = html.replace('$22.00', '₹1,299')

html = html.replace('$235.00', '₹19,999')
html = html.replace('$200.00', '₹17,000')
html = html.replace('$220.00', '₹18,500')
html = html.replace('$175.00', '₹14,999')
html = html.replace('$395.00', '₹34,000')

# 2. Update Reviews
html = html.replace('(428)', 'Our Rating: 4.5/5')
html = html.replace('(156)', 'Our Rating: 4.8/5')
html = html.replace('(1,024)', 'Our Rating: 4.1/5')

# Make the Our Rating text bold for clarity by replacing the opening span class
html = html.replace('<span class="text-on-surface-variant text-small ml-xs mt-1">Our Rating', '<span class="text-on-surface-variant text-small ml-xs mt-1 font-bold">Our Rating')

# 3. Update Links
html = re.sub(r'href="#"([^>]*?)>\s*<span class="material-symbols-outlined">shopping_cart</span> Amazon', r'href="https://www.amazon.in/dp/B00PLACEHOLDER"\1>\n<span class="material-symbols-outlined">shopping_cart</span> Amazon', html)
html = re.sub(r'href="#"([^>]*?)>\s*<span class="material-symbols-outlined">local_mall</span> Myntra', r'href="https://www.myntra.com/fragrance/placeholder"\1>\n<span class="material-symbols-outlined">local_mall</span> Myntra', html)
html = re.sub(r'href="#"([^>]*?)>\s*<span class="material-symbols-outlined">payments</span> Flipkart', r'href="https://www.flipkart.com/placeholder"\1>\n<span class="material-symbols-outlined">payments</span> Flipkart', html)

with open('c:/Users/aryan/Desktop/perfume findwer/baccarat-rouge.html', 'w', encoding='utf-8') as f:
    f.write(html)
print('Done baccarat-rouge.html')
