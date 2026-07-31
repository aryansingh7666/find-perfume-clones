import re

price_map = {
    r'\$160': '₹13,500',
    r'\$40': '₹1,999',
    r'\$120': '₹11,501',
    r'\$325': '₹28,500',
    r'\$50': '₹2,499',
    r'\$275': '₹26,001',
    r'\$395': '₹34,000',
    r'\$25': '₹1,599',
    r'\$370': '₹32,401',
    r'\$495': '₹42,000',
    r'\$35': '₹1,899',
    r'\$460': '₹40,101',
    r'\$375': '₹32,500',
    r'\$28': '₹1,799',
    r'\$347': '₹30,701',
    r'\$320': '₹27,500',
    r'\$30': '₹1,999',
    r'\$290': '₹25,501',
    r'\$250': '₹21,000',
    r'\$225': '₹19,301',
    r'\$280': '₹25,301',
}

with open('c:/Users/aryan/Desktop/perfume findwer/index.html', 'r', encoding='utf-8') as f:
    html = f.read()

for k, v in price_map.items():
    html = re.sub(k + r'(?!\d)', v, html)

with open('c:/Users/aryan/Desktop/perfume findwer/index.html', 'w', encoding='utf-8') as f:
    f.write(html)
print('Done index.html')
