import re

with open('c:/Users/aryan/Desktop/perfume findwer/browse.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Replace filters HTML
html = html.replace('<option value="under50">Under $50</option>', '<option value="under2000">Under ₹2,000</option>')
html = html.replace('<option value="50to100">$50 - $100</option>', '<option value="2000to3000">₹2,000 - ₹3,000</option>')
html = html.replace('<option value="100to150">$100 - $150</option>', '<option value="3000to4000">₹3,000 - ₹4,000</option>')
html = html.replace('<option value="over150">Over $150</option>', '<option value="over4000">Over ₹4,000</option>')

# Replace data generation
html = html.replace(
    'const originalPrice = Math.floor(Math.random() * (350 - 150 + 1)) + 150;',
    'const originalPrice = Math.floor(Math.random() * (35 - 8 + 1) + 8) * 1000;'
)
html = html.replace(
    'const price = Math.floor(Math.random() * (50 - 20 + 1)) + 20;',
    'const price = Math.floor(Math.random() * (45 - 15 + 1) + 15) * 100;'
)

# Replace template $ with ₹ and add commas
html = html.replace('>$${p.originalPrice}<', '>₹${p.originalPrice.toLocaleString("en-IN")}<')
html = html.replace('>$${p.price}<', '>₹${p.price.toLocaleString("en-IN")}<')
html = html.replace('>$${p.save}<', '>₹${p.save.toLocaleString("en-IN")}<')

# Replace filter logic
html = html.replace("if(bud === 'under50' && p.price >= 50) return false;", "if(bud === 'under2000' && p.price >= 2000) return false;")
html = html.replace("if(bud === '50to100' && (p.price < 50 || p.price > 100)) return false;", "if(bud === '2000to3000' && (p.price < 2000 || p.price > 3000)) return false;")
html = html.replace("if(bud === '100to150' && (p.price < 100 || p.price > 150)) return false;", "if(bud === '3000to4000' && (p.price < 3000 || p.price > 4000)) return false;")
html = html.replace("if(bud === 'over150' && p.price <= 150) return false;", "if(bud === 'over4000' && p.price <= 4000) return false;")

with open('c:/Users/aryan/Desktop/perfume findwer/browse.html', 'w', encoding='utf-8') as f:
    f.write(html)
print('Done browse.html')
