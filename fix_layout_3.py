import re
import sys

def main():
    try:
        with open('c:/Users/aryan/Desktop/perfume findwer/index.html', 'r', encoding='utf-8') as f:
            html = f.read()

        # 1. Image container height
        html = html.replace('overflow-hidden h-[220px] w-full', 'overflow-hidden aspect-square w-full')

        # 2. Original block margin
        html = html.replace('class="text-left mt-5 mb-4"', 'class="text-left mt-4 mb-3"')

        # 3. Original title styling
        html = re.sub(r'<h3 class="font-display text-2xl mb-1 text-on-surface">(.*?)</h3>', r'<h3 class="font-display text-[20px] leading-tight mb-1 text-on-surface truncate">\1</h3>', html)

        # 4. Clone block layout and spacing
        pattern = r'<div class="text-left mb-5">\s*<p class="text-\[9px\] text-accent-gold font-bold uppercase tracking-widest mb-1">Top Alternative</p>\s*<h4 class="font-body font-bold text-\[17px\] text-on-surface leading-tight">(.*?)</h4>\s*<p class="text-\[9px\] text-gray-400 font-bold uppercase tracking-widest mt-1">(.*?)</p>\s*</div>'

        replacement = r'''<div class="text-left mb-4">
        <p class="text-[9px] text-accent-gold font-bold uppercase tracking-widest mb-0.5">Top Alternative</p>
        <h4 class="font-body font-bold text-[16px] text-on-surface leading-tight truncate">\1 <span class="text-gray-400 font-normal text-[13px] ml-1">&mdash; \2</span></h4>
    </div>'''

        html = re.sub(pattern, replacement, html)

        with open('c:/Users/aryan/Desktop/perfume findwer/index.html', 'w', encoding='utf-8') as f:
            f.write(html)
            
        print("Success")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == '__main__':
    main()
