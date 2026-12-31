import { escapeHtml } from './gold-catalogue.js';

// Editorial links to exact bottle variants checked on December 30, 2026.
export const checkedDate = '30 December 2026';
export const retailerOffers = {
    "creed": {
        "retailer": "Perfume Network",
        "url": "https://perfumenetwork.in/products/creed-aventus-eau-de-parfum-1?variant=43212970262703",
        "price": 36250,
        "size": "100 mL",
        "concentration": "EDP"
    },
    "3": {
        "retailer": "Mom Perfume",
        "url": "https://momperfume.in/products/armaf-club-de-nuit-intense-man-edt-made-in-uae?variant=48966049530168",
        "price": 4100,
        "size": "105 mL",
        "concentration": "EDT",
        "title": "Armaf Club de Nuit Intense Man EDT",
        "label": "Smokier dry-down",
        "note": "A sharper citrus opening and smoky dry-down. The price shown is for the Eau de Toilette."
    },
    "4": {
        "retailer": "Perfume Network",
        "url": "https://perfumenetwork.in/products/afnan-supremacy-silver?variant=41138415239343",
        "price": 3250,
        "size": "100 mL",
        "concentration": "EDP",
        "title": "Afnan Supremacy Silver",
        "label": "Fruitier opening",
        "note": "The lower-priced option in this snapshot. Try it if you prefer the fruitier opening."
    },
    "5": {
        "retailer": "Mom Perfume",
        "url": "https://momperfume.in/products/al-haramain-laventure-edp-for-men?variant=48965997658424",
        "price": 4550,
        "size": "100 mL",
        "concentration": "EDP",
        "title": "Al Haramain L'Aventure",
        "label": "Brighter citrus",
        "note": "Lemon and bergamot give a brighter opening. This is the original L’Aventure Eau de Parfum."
    },
    "13": {
        "retailer": "Fragstalk",
        "url": "https://fragstalk.in/products/afnan-supremacy-not-only-intense-100ml-extrait-de-parfum?variant=53516625150266",
        "price": 4699,
        "size": "100 mL",
        "concentration": "Extrait",
        "title": "Afnan Supremacy Not Only Intense",
        "label": "Blackcurrant and moss",
        "note": "An extrait with a blackcurrant-and-moss direction."
    },
    "14": {
        "retailer": "Wild Stone",
        "url": "https://wildstone.in/products/code-titanium-body-perfume-for-men-pack-of-2-150ml-each",
        "price": 420,
        "size": "2 × 150 mL",
        "concentration": "Body perfume multipack",
        "title": "Wild Stone CODE Titanium body perfume",
        "label": "Body perfume",
        "note": "A body perfume multipack at the brand’s listed pack price."
    },
    "sauvage-eau-de-parfum-aoj4": {
        "retailer": "FridayCharm",
        "url": "https://fridaycharm.com/products/christian-dior-sauvage-eau-de-parfum-for-men-100ml?variant=44686179991798",
        "price": 14800,
        "size": "100 mL",
        "concentration": "EDP"
    },
    "10": {
        "retailer": "Fragstalk",
        "url": "https://fragstalk.in/products/afnan-modest-pour-homme-une-100ml-edp?variant=53516625445178",
        "price": 2962,
        "size": "100 mL",
        "concentration": "EDP",
        "title": "Afnan Modest Une",
        "label": "Fresh and aromatic",
        "note": "Start here if the fresh, aromatic side of Sauvage is what you want."
    },
    "9": {
        "retailer": "Fragstalk",
        "url": "https://fragstalk.in/products/armaf-club-de-nuit-urban-elixir-105ml-edp?variant=53516919374138",
        "price": 3864,
        "size": "105 mL",
        "concentration": "EDP",
        "title": "Armaf Club De Nuit Urban Elixir",
        "label": "Sweeter dry-down",
        "note": "Consider it if you want a fresh opening with a fuller, sweeter dry-down."
    },
    "11": {
        "retailer": "Belvish",
        "url": "https://belvish.com/products/lattafa-asad-edp?variant=47449379045680",
        "price": 2650,
        "size": "100 mL",
        "concentration": "EDP",
        "title": "Lattafa Asad",
        "label": "Warmer and spicier",
        "note": "A warmer, spicier comparison usually associated with Sauvage Elixir."
    },
    "maison-francis-kurkdjian-mfk": {
        "retailer": "Belvish",
        "url": "https://belvish.com/products/maison-francis-kurkdjian-mfk-baccarat-rouge-540-edp?variant=50168080269616",
        "price": 28500,
        "size": "70 mL",
        "concentration": "EDP"
    },
    "6": {
        "retailer": "Fragstalk",
        "url": "https://fragstalk.in/products/armaf-club-de-nuit-untold-105ml-edp?variant=53516921340218",
        "price": 4525,
        "size": "105 mL",
        "concentration": "EDP",
        "title": "Armaf Club de Nuit Untold",
        "label": "Saffron and amber",
        "note": "An option if you want the saffron and sweet amber side of the original."
    },
    "7": {
        "retailer": "Mom Perfume",
        "url": "https://momperfume.in/products/lattafa-ana-abiyedh-rouge-for-men-and-women-edp-60ml",
        "price": 1810,
        "size": "60 mL",
        "concentration": "EDP",
        "title": "Lattafa Ana Abiyedh Rouge",
        "label": "Lower bottle price",
        "note": "The lowest bottle price in this snapshot, with a smaller bottle."
    },
    "8": {
        "retailer": "Fragstalk",
        "url": "https://fragstalk.in/products/al-haramain-amber-oud-ruby-edition-100ml-edp?variant=53995005411642",
        "price": 7150,
        "size": "100 mL",
        "concentration": "EDP",
        "title": "Al Haramain Amber Oud Ruby Edition",
        "label": "Almond and amber",
        "note": "Has a richer almond facet closer to the Baccarat Rouge 540 Extrait style."
    }
};

// Exact product listings. The catalogue price remains a reference unless an offer is recorded above.
const retailerReferences = {
    "25": {
        "retailer": "Belvish",
        "url": "https://belvish.com/products/armaf-club-de-nuit-blue-iconic-edp-for-men?variant=47448227381552"
    },
    "15": {
        "retailer": "Fragstalk",
        "url": "https://fragstalk.in/products/armaf-club-de-nuit-untold-105ml-edp"
    },
    "30": {
        "retailer": "Beardo",
        "url": "https://beardo.in/products/beardo-godfather-perfume-edp"
    },
    "16": {
        "retailer": "Bella Vita",
        "url": "https://bellavitaorganic.com/products/honey-oud-unisex-perfume"
    },
    "36": {
        "retailer": "Denver",
        "url": "https://denverformen.com/products/perfume-imperial-100ml"
    },
    "38": {
        "retailer": "Belvish",
        "url": "https://belvish.com/products/franck-olivier-blue-touch-edt-for-men"
    },
    "37": {
        "retailer": "Belvish",
        "url": "https://belvish.com/products/lattafa-suqraat-edp-for-men"
    },
    "20": {
        "retailer": "Belvish",
        "url": "https://belvish.com/products/maison-alhambra-salvo-elixir-edp-for-men"
    },
    "31": {
        "retailer": "Fragstalk",
        "url": "https://fragstalk.in/products/fragrance-world-suits-100ml-edp"
    },
    "24": {
        "retailer": "The Man Company",
        "url": "https://themancompany.com/products/eau-de-parfum-black-50ml"
    },
    "21": {
        "retailer": "Villain",
        "url": "https://villain.in/products/villain-desire-eau-de-parfum-100ml"
    }
};

export const comparisonSummaries = {
    'creed': 'Aventus pairs a fruity pineapple and blackcurrant opening with smoky woods. The alternatives below lean fruitier, smokier, or brighter on citrus.',
    'sauvage-eau-de-parfum-aoj4': 'Sauvage EDP opens with bergamot and pepper over a warm vanilla-ambroxan base. Choose Modest Une for a fresher aromatic profile, or Asad for a warmer, spicier direction closer to Sauvage Elixir.',
    'maison-francis-kurkdjian-mfk': 'Baccarat Rouge 540 EDP blends airy saffron with sweet amber woods. Try Untold for the saffron and amber contrast, or Ruby Edition for a richer almond note closer to the Extrait style.',
};

export function retailerLinks(item, key = item.id) {
    const affiliates = (item.affiliate_links || []).filter(link => link.retailer && URL.canParse(link.url) && new URL(link.url).protocol === 'https:');
    const reference = retailerOffers[key] || retailerReferences[key];
    return affiliates.length ? affiliates.map(link => ({...link, affiliate: true})) : reference ? [reference] : [];
}

export function retailerButton(link, key) {
    return `<a class="gold-action retailer-action" href="${escapeHtml(link.url)}" data-retailer="${escapeHtml(link.retailer)}" data-item="${escapeHtml(key)}"${link.affiliate ? ' rel="sponsored"' : ''}>Check at ${escapeHtml(link.retailer)} →</a>`;
}
