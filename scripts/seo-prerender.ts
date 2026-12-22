import fs from 'node:fs';
import path from 'node:path';

interface StaticRouteSpec {
  route: string; // e.g. '/' or '/mandi-rate'
  title: string;
  description: string;
  keywords: string;
  breadcrumb?: string;
  robots?: string;
  htmlLang?: string;
  htmlDir?: 'ltr' | 'rtl';
  heading: string;
  summary: string;
  bullets: string[];
  extraJsonLd?: Record<string, unknown>;
}

const SITE_URL = 'https://ahgrassandsilage.com';

const SHARED_NAV_HTML = `
      <nav aria-label="Site navigation">
        <a href="/">Home</a> ·
        <a href="/mandi-rate">Karachi Mandi Rate</a> ·
        <a href="/products">Fodder Products</a> ·
        <a href="/export">Export Grass &amp; Corn Silage</a> ·
        <a href="/blog">Silage Blog &amp; Guides</a> ·
        <a href="/order">Order Online</a> ·
        <a href="/bill">Dairy Bill Maker</a> ·
        <a href="/tools">Farm Ration Tools</a> ·
        <a href="/whatsapp">WhatsApp Order</a> ·
        <a href="/about">About &amp; Branches</a>
      </nav>`;

const SHARED_BRANCH_HTML = `
      <section>
        <h2>Karachi Branches &amp; Contact</h2>
        <ul>
          <li><strong>Cattle Colony Branch:</strong> Road No. 7, Cattle Colony, Near Gujar Chowk, Karachi · Phone/WhatsApp: <a href="tel:+923055221857">0305-5221857</a></li>
          <li><strong>Super Highway / Memon Goth Branch:</strong> Major Fasih, Memon Goth Highway, Near Sulangi Stop, Karachi · Phone: <a href="tel:+923181199520">0318-1199520</a></li>
        </ul>
        <p>Karachi Dairy Ecosystem Partner: <a href="https://gujjarmilkwholesalers.com/" rel="noopener">Gujjar Milk Wholesalers</a> — daily Karachi wholesale milk mandi rates &amp; dairy benchmarks · <a href="https://abtrader.pk/" rel="noopener">AB Trader (abtrader.pk)</a> — Bhains Colony wholesale cattle feed raw materials (chokar, soybean meal, sarso khal, wheat, maize &amp; cow mats).</p>
      </section>`;

const STATIC_ROUTES: StaticRouteSpec[] = [
  {
    route: '/',
    title: 'A-H Grass & Silage Karachi – Corn Silage Price, Maize Grass & Rhodes Grass',
    description:
      'A-quality Corn Silage (Rs. 24/kg · 60/80/90kg & Bori), Maize grass (makai ki kuttar), sun-cured Rhodes grass hay (80kg · Rs. 18/kg) & Mix kuttar in Bhains Colony (Cattle Colony) & Memon Goth Karachi.',
    keywords:
      'A-H Grass and Silage, corn silage price in Pakistan, Bhains Colony Karachi fodder, Cattle Colony grass supplier, Corn Silage Karachi, maize silage Pakistan, Rhodes grass hay Pakistan, double compressed Rhodes grass bales, makai ki kuttar, mix kuttar, Memon Goth grass',
    heading: 'Maize Grass, Corn Silage with Premium Packaging, and Rhodes Grass in Karachi',
    summary:
      'Leading Karachi (Bhains Colony / Cattle Colony & Super Highway Memon Goth) dairy & beef fattening fodder supplier and Pakistan exporter of sun-cured double-compressed Rhodes grass hay (Chloris gayana, 0% admixture), A-quality Corn Silage (Rs. 24/kg · 60/80/90 kg bundles, Bori & 750–850 kg jumbo export bales), Pure Maize Grass (makai ki kuttar), and Mix Grass (Napier & Maize kuttar).',
    bullets: [
      'A-Quality Corn Silage: Rs. 24/kg — 60 kg (Rs. 1,440), 80 kg (Rs. 1,920), 90 kg (Rs. 2,160) airtight bundles & Bori.',
      'Sun-Cured Rhodes Grass Hay (Chloris gayana): Rs. 18/kg — 80 kg bundle (Rs. 1,440), <12% moisture, 1,500 MT/month export capacity.',
      'Pure Maize Grass (Makai ki Kuttar) & Mix Grass (Napier + Maize Kuttar): 36 kg mun per bag with daily Karachi mandi rates.',
      'Two Karachi branches: Cattle Colony Road No. 7 (03055221857) & Super Highway / Memon Goth (03181199520).',
    ],
  },
  {
    route: '/mandi-rate',
    title: 'Mix Kuttar, Makai ki Kuttar & Rhodes Grass Mandi Rate Karachi',
    description:
      'Check today’s live Mix Grass (mix kuttar / Napier aur makai ki kuttar) mandi rate, Rhodes grass hay bundle price (Rs. 18/kg), and silage bundle rates (Rs. 24/kg) in Karachi.',
    keywords:
      'Karachi fodder mandi rate today, mix kuttar rate Karachi, makai ki kuttar rate, Cattle Colony mandi rate, green grass rate Karachi, silage price Pakistan',
    breadcrumb: 'Mandi Rate',
    heading: 'Daily Karachi Fodder Mandi Rate — Mix Grass (Kuttar), Rhodes Grass & Corn Silage',
    summary:
      'Live daily updated Karachi fodder mandi rates in Pakistani Rupees (PKR) published by A-H Grass & Silage for Cattle Colony, Landhi, Malir, and Memon Goth dairy farms.',
    bullets: [
      'Mix Grass Mandi Rate (Napier & Maize Kuttar, 36 kg mun/bag): Updated daily every morning.',
      'Rhodes Grass Hay (Chloris gayana, 80 kg bundle): Rs. 18/kg (Rs. 1,440 per bundle).',
      'A-Quality Corn Silage (60/80/90 kg bundles & Bori): Rs. 24/kg.',
    ],
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Daily Karachi Fodder Mandi Rate',
      url: `${SITE_URL}/mandi-rate`,
      description:
        'Daily morning arrival benchmark rates for Mix Grass (mix kuttar), Rhodes Grass hay, and Corn Silage in Karachi.',
    },
  },
  {
    route: '/products',
    title: 'Fodder Products, Kuttar & Nutrition – A-H Grass & Silage Karachi',
    description:
      'Browse silage bundles (60/80/90kg & Bori), Rhodes grass hay (80kg), Mix grass (mix kuttar / Napier aur makai ki kuttar), and maize grass (makai ki kuttar, 36kg/mun) with nutrition specs.',
    keywords:
      'corn silage bundle 60kg 80kg 90kg Bori, Rhodes grass hay 80kg, pure maize grass kuttar 36kg mun, mix grass napier maize, dairy cattle fodder nutrition',
    breadcrumb: 'Products',
    heading: 'Dairy Fodder Products, Kuttar & Nutrition Specs — Karachi',
    summary:
      'Complete fodder catalog with transparent PKR pricing, bundle sizes, and Dry Matter / Crude Protein / TDN / ME nutrition values for milking cows and buffaloes.',
    bullets: [
      'A-Quality Corn Silage: Rs. 24/kg (60/80/90 kg airtight bundles & Bori) · 32% DM, 8.2% CP, 68% TDN, 10.6 MJ/kg DM.',
      'Sun-Cured Rhodes Grass Hay (80 kg): Rs. 1,440 (Rs. 18/kg) · 89% DM, <12% moisture, 8.5% CP, 68% NDF.',
      'Pure Maize Grass (Makai ki Kuttar, 36 kg bag): 24% DM, 8.5% CP, 64% TDN, 9.8 MJ/kg DM.',
      'Mix Grass (Napier & Maize Kuttar, 36 kg bag): 22% DM, 9.8% CP, 58% TDN, 8.9 MJ/kg DM.',
    ],
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'A-H Grass & Silage Fodder Products',
      url: `${SITE_URL}/products`,
      mainEntity: { '@id': `${SITE_URL}/#catalog` },
    },
  },
  {
    route: '/export',
    title: 'Export Grass: Rhodes Grass & Corn Silage – A-H Pakistan',
    description:
      'Export grass from Pakistan: A-grade Rhodes grass hay (Chloris gayana, <12% moisture) & Corn Silage in compressed bales, 40ft container loading, EX-FARM & CNF.',
    keywords:
      'export grass Pakistan, Rhodes grass hay export Pakistan, Chloris gayana exporter Karachi, corn silage export Pakistan, 40ft container hay loading, EX-FARM CNF Rhodes grass',
    breadcrumb: 'Export Grass',
    heading: 'Export Rhodes Grass Hay (Chloris gayana) & Corn Silage from Pakistan',
    summary:
      'Export-grade sun-cured Rhodes Grass Hay cultivated across 1,300+ acres (900+ acres Central Punjab, 400+ acres Mirpur Khas) and airtight A-quality Corn Silage for international 40ft container shipments.',
    bullets: [
      'Rhodes Grass Hay (Chloris gayana): <12% moisture, 1,500 MT/month capacity, 20–500 kg custom compressed bales, 06–18 MT per 40ft container.',
      'A-Quality Corn Silage: Airtight UV-protected bales and bundles (68% TDN, 10.6 MJ/kg DM, 32% DM).',
      'Trade Terms: EX-FARM & CNF shipping to UAE, Saudi Arabia, Qatar, Oman, Bahrain, Kuwait, and global ports.',
    ],
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          name: 'Export-Grade Rhodes Grass Hay (Chloris gayana)',
          description:
            'Sun-cured export grass from Pakistan with <12% moisture, 8.5% crude protein, 1,500 MT/month supply capacity, 20–500 kg compressed bales, 06–18 MT per 40ft container, EX-FARM & CNF.',
          image: `${SITE_URL}/src/assets/images/product_road_grass_1797787816242.jpg`,
          brand: { '@type': 'Brand', name: 'A-H Grass & Silage' },
          offers: {
            '@type': 'Offer',
            priceCurrency: 'PKR',
            price: '1440',
            availability: 'https://schema.org/InStock',
            url: `${SITE_URL}/export`,
          },
        },
        {
          '@type': 'Product',
          name: 'Export-Grade Corn Silage',
          description:
            'A-quality fermented Corn Silage in airtight UV-protected packaging (68% TDN, 10.6 MJ/kg DM) for export and commercial dairy farms.',
          image: `${SITE_URL}/src/assets/images/product_silage_bales_1797787817749.jpg`,
          brand: { '@type': 'Brand', name: 'A-H Grass & Silage' },
          offers: {
            '@type': 'Offer',
            priceCurrency: 'PKR',
            price: '1920',
            availability: 'https://schema.org/InStock',
            url: `${SITE_URL}/export`,
          },
        },
      ],
    },
  },
  {
    route: '/corn-silage-export',
    title: 'Corn Silage Export from Pakistan (HS 2308 · 40ft HQ Container) – A-H Grass & Silage',
    description:
      'Bulk A-quality Corn Silage export from Pakistan: HS Code 2308, 40ft HQ container (22–24 MT MOQ), 750–850 kg jumbo wrapped bales & 60/80/90 kg bundles, FOB Karachi, CNF & EX-FARM (L/C & T/T).',
    keywords:
      'corn silage export Pakistan, bulk corn silage exporter Karachi, maize silage export Pakistan HS 2308, 40ft HQ container corn silage, jumbo silage bales 750kg 850kg, corn silage export UAE Saudi Arabia Qatar',
    breadcrumb: 'Corn Silage Export',
    heading: 'Corn Silage Export from Pakistan — Bulk 40ft HQ Containers (HS 2308)',
    summary:
      'Export-grade A-quality fermented Corn Silage from Pakistan (whole-crop hybrid maize at milk-line stage, pH 3.8–4.2, 68% TDN, 10.6 MJ/kg DM) packed in 750–850 kg jumbo UV-wrapped bales and 60/80/90 kg bundles for 40ft High Cube (22–24 MT) shipments to GCC & global ports.',
    bullets: [
      'HS Code 2308.00 / 2308.90 · 40ft HQ Container (22–24 MT FCL MOQ) · Shelf life up to 24–36 months airtight.',
      'Trade & Payment Terms: EX-FARM, FOB Karachi / Port Qasim, CNF / CIF · L/C & T/T.',
      'Full Export Docs: DPP Phytosanitary Certificate, ISPM-15 Fumigation, SGS Lab Option, Certificate of Origin & B/L.',
      'GCC Destination Ports: UAE (Jebel Ali), Saudi Arabia (Dammam/Jeddah), Qatar (Hamad), Oman, Kuwait & Bahrain.',
    ],
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: 'Export-Grade Corn Silage from Pakistan (HS Code 2308)',
      description:
        'A-quality hybrid whole-crop Corn Silage for export in 750–850 kg jumbo UV-wrapped bales & 60/80/90 kg bundles, 40ft HQ container loading (22–24 MT), FOB Karachi / CNF / EX-FARM.',
      image: `${SITE_URL}/src/assets/images/product_silage_bales_1797787817749.jpg`,
      brand: { '@type': 'Brand', name: 'A-H Grass & Silage' },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'PKR',
        price: '1920',
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/corn-silage-export`,
      },
    },
  },
  {
    route: '/rhodes-grass-export',
    title: 'Rhodes Grass Hay Export from Pakistan (Chloris gayana · HS 1214) – A-H Grass & Silage',
    description:
      'Export-grade sun-cured Rhodes Grass Hay (Chloris gayana) from Pakistan: HS 1214.90, <12% moisture, 1,500 MT/month, 20–500 kg compressed bales, 40ft HQ container (06–18 MT), FOB Karachi & CNF.',
    keywords:
      'Rhodes grass export Pakistan, Chloris gayana exporter Karachi, sun-cured Rhodes grass hay bales Pakistan, HS 1214.90 hay export, Rhodes grass export UAE Saudi Arabia Qatar Oman',
    breadcrumb: 'Rhodes Grass Export',
    heading: 'Rhodes Grass Hay Export from Pakistan (Chloris gayana · HS 1214.90)',
    summary:
      'Sun-cured, dust-free green Rhodes Grass Hay cultivated across 1,300+ acres (900+ acres Central Punjab & 400+ acres Mirpur Khas), under 12% moisture, 1,500 MT/month capacity, compressed into 20–500 kg export bales for 40ft HQ container shipping to GCC & global buyers.',
    bullets: [
      'HS Code 1214.90 · Moisture <12% (~11%) · 89% Dry Matter · 8.5% Crude Protein · 68% NDF Fiber.',
      '40ft High Cube Container Loading: 06 MT to 18 MT in 20–500 kg high-density compressed bales.',
      'DPP Phytosanitary Certificate, ISPM-15 Fumigation, SGS Lab Testing option, EX-FARM / FOB Karachi / CNF / CIF.',
    ],
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: 'Export-Grade Sun-Cured Rhodes Grass Hay (Chloris gayana · HS 1214.90)',
      description:
        'Sun-cured Rhodes Grass Hay from Pakistan (<12% moisture, 1,500 MT/month, 20–500 kg compressed bales, 06–18 MT per 40ft HQ container) on EX-FARM, FOB Karachi & CNF terms.',
      image: `${SITE_URL}/src/assets/images/product_road_grass_1797787816242.jpg`,
      brand: { '@type': 'Brand', name: 'A-H Grass & Silage' },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'PKR',
        price: '1440',
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/rhodes-grass-export`,
      },
    },
  },
  {
    route: '/ar/export',
    title: 'تصدير رودس جراس وسيلاج الذرة من باكستان إلى الخليج – A-H Grass & Silage',
    description:
      'تصدير علف رودس جراس (رطوبة أقل من 12%، 1,500 طن/شهر) وسيلاج الذرة درجة أولى من باكستان بحاويات 40 قدم (HQ) إلى الإمارات والسعودية وقطر وعُمان والكويت والبحرين بشروط FOB و CNF.',
    keywords:
      'تصدير رودس جراس من باكستان, تصدير سيلاج الذرة باكستان, علف رودس جراس الامارات السعودية قطر عمان, استيراد اعلاف من باكستان, بالات رودس جراس مضغوطة, حاوية 40 قدم سيلاج ذرة',
    breadcrumb: 'التصدير بالعربية',
    htmlLang: 'ar',
    htmlDir: 'rtl',
    heading: 'تصدير رودس جراس وسيلاج الذرة من باكستان إلى دول الخليج',
    summary:
      'شركة A-H Grass & Silage (AH Export Grass) توفر رودس جراس مجفف بالشمس (HS 1214.90 · رطوبة أقل من 12% · 1,500 طن/شهر) وسيلاج الذرة درجة أولى (HS 2308 · حاويات 40 قدم HQ · 22–24 طن) مع شهادة الصحة النباتية DPP وفحص SGS والشحن إلى الإمارات والسعودية وقطر وعُمان والكويت والبحرين.',
    bullets: [
      'رودس جراس (Chloris gayana · HS 1214.90): رطوبة أقل من 12%، بالات مضغوطة 20–500 كجم، 06–18 طن/حاوية 40 قدم.',
      'سيلاج الذرة (HS 2308): بالات جامبو 750–850 كجم وربطات 60/80/90 كجم، 22–24 طن/حاوية 40 قدم HQ، صلاحية 24–36 شهراً.',
      'الشحن من ميناء كراتشي وميناء قاسم بشروط EX-FARM و FOB و CNF و CIF والدفع L/C و T/T.',
    ],
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: 'تصدير رودس جراس وسيلاج الذرة من باكستان (HS 1214.90 & HS 2308)',
      inLanguage: 'ar',
      description:
        'تصدير رودس جراس (رطوبة أقل من 12%) وسيلاج الذرة درجة أولى من باكستان بحاويات 40 قدم مرتفعة إلى دول الخليج.',
      image: `${SITE_URL}/src/assets/images/product_road_grass_1797787816242.jpg`,
      brand: { '@type': 'Brand', name: 'A-H Grass & Silage (AH Export Grass)' },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/ar/export`,
      },
    },
  },
  {
    route: '/order',
    title: 'Order Rhodes Grass, Mix Kuttar, Makai ki Kuttar & Silage – Karachi',
    description:
      'Place farm delivery or pickup orders for Rhodes grass hay bundles, Mix grass (mix kuttar), maize grass (makai ki kuttar), and silage bundles in Karachi.',
    keywords:
      'order fodder online Karachi, dairy farm grass delivery Karachi, buy corn silage Karachi, buy Rhodes grass Cattle Colony',
    breadcrumb: 'Order Online',
    heading: 'Order Dairy Fodder, Rhodes Grass & Corn Silage Online in Karachi',
    summary:
      'Order Corn Silage bundles, sun-cured Rhodes Grass hay, Pure Maize Grass, and Mix Grass online for Karachi farm delivery or quick branch pickup.',
    bullets: [
      'Direct delivery across Cattle Colony, Landhi, Malir, Memon Goth, Super Highway & Gadap Town.',
      'Transparent PKR totals with instant WhatsApp confirmation.',
    ],
  },
  {
    route: '/bill',
    title: 'Dairy Fodder Bill Maker & PDF Invoice – A-H Grass & Silage',
    description:
      'Create printable PDF dairy fodder bills, track balances, and share clean Urdu or English receipts directly on WhatsApp.',
    keywords:
      'dairy fodder bill maker, farm invoice PDF generator, Urdu WhatsApp receipt, cattle feed billing tool Karachi',
    breadcrumb: 'Bill Maker',
    heading: 'Free Dairy Fodder Bill Maker & PDF Invoice Generator',
    summary:
      'Generate clean bilingual (Urdu & English) dairy fodder invoices, calculate bundle totals and balances, print PDFs, and share receipts on WhatsApp.',
    bullets: [
      'Supports 60/80/90 kg silage bundles, 80 kg Rhodes grass bundles, and 36 kg mun bags.',
      'Free browser-based tool with instant PDF print and WhatsApp receipt formatting.',
    ],
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'A-H Dairy Fodder Bill Maker',
      url: `${SITE_URL}/bill`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'PKR' },
    },
  },
  {
    route: '/whatsapp',
    title: 'WhatsApp Order Center – A-H Grass & Silage Karachi',
    description:
      'Send instant fodder orders and daily rate inquiries to A-H Grass & Silage branches in Cattle Colony (03055221857) and Memon Goth (03181199520).',
    keywords:
      'A-H Grass and Silage WhatsApp, 03055221857, 03181199520, Cattle Colony grass WhatsApp order, Memon Goth fodder contact',
    breadcrumb: 'WhatsApp Order',
    heading: 'WhatsApp Order Center — A-H Grass & Silage Karachi',
    summary:
      'Build a quick fodder order or daily mandi rate inquiry and send it straight to our official WhatsApp desk (0305-5221857).',
    bullets: [
      'Instant daily mandi rate confirmation on WhatsApp.',
      'Direct coordination with Cattle Colony and Memon Goth loading yards.',
    ],
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: 'WhatsApp Order Center — A-H Grass & Silage',
      url: `${SITE_URL}/whatsapp`,
    },
  },
  {
    route: '/tools',
    title: 'Dairy Farm Ration & Silage Calculators – A-H Grass & Silage',
    description:
      'Free herd ration planner, kg/maund/bale converter, milk profit estimator, and silage storage capacity calculator for dairy farms.',
    keywords:
      'dairy ration calculator Pakistan, silage storage calculator, kg to maund fodder converter, milk profit calculator dairy farm',
    breadcrumb: 'Farm Tools',
    heading: 'Free Dairy Farm Ration, Silage Storage & Fodder Calculators',
    summary:
      'Plan daily cow and buffalo rations, convert kg/maunds/bundles, estimate milk feed profitability, and calculate silage pit storage capacity.',
    bullets: [
      'Herd Ration Planner tailored for Pakistani milking cows and buffaloes.',
      'Kg / 36 kg Mun / 40 kg Maund / Bundle converter & Silage Storage Calculator.',
    ],
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'A-H Dairy Farm Ration & Silage Calculators',
      url: `${SITE_URL}/tools`,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'PKR' },
    },
  },
  {
    route: '/about',
    title: 'About Us & Karachi Branches – A-H Grass & Silage',
    description:
      'Learn about A-H Grass & Silage serving Karachi dairy farms from Cattle Colony Road No. 7 and Major Fasih, Memon Goth Highway.',
    keywords:
      'A-H Grass and Silage branches, Cattle Colony Road 7 Gujar Chowk, Super Highway Memon Goth Sulangi Stop, Karachi dairy fodder supplier',
    breadcrumb: 'About Us',
    heading: 'About A-H Grass & Silage — Two Karachi Dairy Fodder Branches',
    summary:
      'Better Fodder, Healthier Animals, Higher Production. Serving Karachi dairy farms and international buyers with reliable daily fodder and export hay.',
    bullets: [
      'Cattle Colony Branch: Road No. 7, Near Gujar Chowk, Karachi (0305-5221857).',
      'Super Highway / Memon Goth Branch: Major Fasih, Memon Goth Highway, Near Sulangi Stop (0318-1199520).',
      'Daily fresh morning harvest, airtight silage packaging, and transparent fixed weights.',
    ],
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: 'About A-H Grass & Silage Karachi',
      url: `${SITE_URL}/about`,
      mainEntity: { '@id': `${SITE_URL}/#organization` },
    },
  },
  {
    route: '/blog',
    title: 'Silage & Dairy Fodder Guides (Blog) – A-H Grass & Silage',
    description:
      'Practical guides on how to make quality corn & grass silage, improve dairy farm returns, test dry matter & fermentation, and store silage in Karachi.',
    keywords:
      'how to make grass silage, making silage for better dairy returns, quality silage guide Pakistan, corn silage fermentation guide, dairy fodder blog Karachi',
    breadcrumb: 'Blog',
    heading: 'How to Make & Feed Quality Silage — Practical Dairy Farm Guides',
    summary:
      'Science-backed English and Urdu guides for Pakistani dairy farms on making high-return silage, step-by-step fermentation, dry matter testing, and balancing rations with Rhodes Grass Hay.',
    bullets: [
      'Making Quality Silage for Better Dairy Farm Returns in Pakistan (/blog/making-silage-for-better-dairy-returns)',
      'How Is Corn & Grass Silage Made? Complete Step-by-Step Guide (/blog/how-is-silage-made-step-by-step)',
      'Quality Silage Guide: How to Inspect Color, Smell, Nutrition & Storage (/blog/quality-silage-nutrition-and-storage-guide)',
    ],
  },
  {
    route: '/blog/making-silage-for-better-dairy-returns',
    title: 'Making Quality Silage for Better Dairy Farm Returns in Pakistan – A-H Grass & Silage',
    description:
      'Learn how high-energy corn & grass silage cuts concentrate feed cost, increases daily milk yield, and protects dairy farm profit in Karachi and Pakistan.',
    keywords:
      'making silage for better returns, corn silage dairy profit Pakistan, milk yield silage Karachi, silage vs loose fodder cost',
    breadcrumb: 'Making Quality Silage for Better Returns',
    heading: 'Making Quality Silage for Better Dairy Farm Returns in Pakistan',
    summary:
      'Feed accounts for over 60% of dairy farm expenses. Cutting at 30–35% dry matter, targeting 68% TDN and 10.6 MJ/kg DM, and sealing silage airtight lifts milk yield while lowering concentrate (wanda) bills.',
    bullets: [
      'Target 30–35% Dry Matter (milk-line stage) for peak starch and clean lactic fermentation.',
      'Pair 15–22 kg/day Corn Silage with 4–8 kg/day Sun-Cured Rhodes Grass Hay for balanced rumen fiber.',
      'Order airtight 60/80/90 kg bundles, Bori, or 36–1,000 kg custom weights from A-H Grass & Silage Karachi.',
    ],
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: 'Making Quality Silage for Better Dairy Farm Returns in Pakistan',
      url: `${SITE_URL}/blog/making-silage-for-better-dairy-returns`,
      datePublished: '2026-12-21',
      image: `${SITE_URL}/src/assets/images/product_silage_bales_1797787817749.jpg`,
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
  },
  {
    route: '/blog/how-is-silage-made-step-by-step',
    title: 'How Is Corn & Grass Silage Made? Complete Step-by-Step Guide – A-H Grass & Silage',
    description:
      'Step-by-step guide to making clean, mold-free corn and grass silage: harvesting, wilting, precision chopping, airtight compaction, sealing, and anaerobic fermentation.',
    keywords:
      'how is grass silage made, how corn silage is made step by step, silage fermentation process, silage chop length, anaerobic sealing silage Pakistan',
    breadcrumb: 'How Is Silage Made?',
    heading: 'How Is Corn & Grass Silage Made? Complete Step-by-Step Guide',
    summary:
      'From clean field harvesting and 12–20 mm precision chopping to oxygen-free compaction, UV airtight wrapping, and 21–35 day anaerobic lactic fermentation (pH 3.8–4.2).',
    bullets: [
      'Step 1: Harvest clean forage at 30–35% Dry Matter (10–15 cm above soil to prevent contamination).',
      'Step 2: Precision chop (12–20 mm) and crack maize kernels for full digestibility.',
      'Step 3: Compress densely and seal airtight in UV-protected wrapping for 21–35 days to lock in sweet aroma.',
    ],
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: 'How Is Corn & Grass Silage Made? Complete Step-by-Step Guide',
      url: `${SITE_URL}/blog/how-is-silage-made-step-by-step`,
      datePublished: '2026-12-21',
      image: `${SITE_URL}/src/assets/images/maize_grass_field_1797790591633.jpg`,
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
  },
  {
    route: '/blog/quality-silage-nutrition-and-storage-guide',
    title: 'Quality Silage Guide: Color, Smell, Nutrition & Storage – A-H Grass & Silage',
    description:
      'How to check silage quality before feeding dairy cattle: ideal olive-green color, sweet aroma, zero mold, nutrition benchmarks, and pairing with Rhodes grass hay.',
    keywords:
      'quality grass silage guide, how to check silage quality, mold free corn silage Karachi, silage storage tips Pakistan',
    breadcrumb: 'Quality Silage Guide',
    heading: 'Quality Silage Guide: How to Inspect Color, Smell, Nutrition & Storage',
    summary:
      'A practical 60-second farm checklist to evaluate olive-green color, sweet aroma, cool texture, moisture squeeze test, and warm-climate storage tips for Karachi dairy farms.',
    bullets: [
      'Ideal quality: Olive-green/golden-yellow color, clean sweet mildly tangy aroma, cool and non-slimy texture.',
      'Store sealed bundles off direct soil under shade; feed opened bundles within 24–48 hours.',
      'Balance daily cow & buffalo rations with 15–22 kg Corn Silage + 4–8 kg Sun-Cured Rhodes Grass Hay.',
    ],
    extraJsonLd: {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: 'Quality Silage Guide: How to Inspect Color, Smell, Nutrition & Storage',
      url: `${SITE_URL}/blog/quality-silage-nutrition-and-storage-guide`,
      datePublished: '2026-12-21',
      image: `${SITE_URL}/src/assets/images/product_road_grass_1797787816242.jpg`,
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
  },
  {
    route: '/admin',
    title: 'Owner Admin Panel – A-H Grass & Silage',
    description: 'Manage daily mandi rates, product prices, customer orders, and bills.',
    keywords: 'admin',
    robots: 'noindex, nofollow',
    heading: 'Owner Admin Panel',
    summary: 'Authorized owner dashboard for A-H Grass & Silage.',
    bullets: [],
  },
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildRouteHtml(baseHtml: string, spec: StaticRouteSpec): string {
  const fullUrl = `${SITE_URL}${spec.route}`;
  const robots =
    spec.robots || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  let html = baseHtml
    .replace(
      /<html\s+lang="[^"]*"\s+dir="[^"]*">/,
      `<html lang="${spec.htmlLang || 'en'}" dir="${spec.htmlDir || 'ltr'}">`
    )
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(spec.title)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${escapeHtml(spec.description)}" />`
    )
    .replace(
      /<meta\s+name="keywords"[\s\S]*?\/>/,
      `<meta name="keywords" content="${escapeHtml(spec.keywords)}" />`
    )
    .replace(
      /<meta\s+name="robots"[\s\S]*?\/>/,
      `<meta name="robots" content="${escapeHtml(robots)}" />`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${fullUrl}" />`
    )
    .replace(
      /<link\s+rel="alternate"\s+hreflang="en-PK"\s+href="[^"]*"\s*\/>/,
      `<link rel="alternate" hreflang="en-PK" href="${fullUrl}" />`
    )
    .replace(
      /<link\s+rel="alternate"\s+hreflang="ur-PK"\s+href="[^"]*"\s*\/>/,
      `<link rel="alternate" hreflang="ur-PK" href="${fullUrl}" />`
    )
    .replace(
      /<link\s+rel="alternate"\s+hreflang="x-default"\s+href="[^"]*"\s*\/>/,
      `<link rel="alternate" hreflang="x-default" href="${fullUrl}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${fullUrl}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${escapeHtml(spec.title)}" />`
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/,
      `<meta property="og:description" content="${escapeHtml(spec.description)}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${escapeHtml(spec.title)}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"[\s\S]*?\/>/,
      `<meta name="twitter:description" content="${escapeHtml(spec.description)}" />`
    );

  // Bidirectional hreflang for English/Urdu Export <-> Arabic GCC Export
  if (
    spec.route === '/export' ||
    spec.route === '/corn-silage-export' ||
    spec.route === '/rhodes-grass-export'
  ) {
    html = html.replace(
      /<link\s+rel="alternate"\s+hreflang="x-default"\s+href="[^"]*"\s*\/>/,
      `<link rel="alternate" hreflang="ar" href="${SITE_URL}/ar/export" />\n    <link rel="alternate" hreflang="x-default" href="${fullUrl}" />`
    );
  } else if (spec.route === '/ar/export') {
    html = html
      .replace(
        /<link\s+rel="alternate"\s+hreflang="en-PK"\s+href="[^"]*"\s*\/>/,
        `<link rel="alternate" hreflang="en-PK" href="${SITE_URL}/export" />`
      )
      .replace(
        /<link\s+rel="alternate"\s+hreflang="ur-PK"\s+href="[^"]*"\s*\/>/,
        `<link rel="alternate" hreflang="ur-PK" href="${SITE_URL}/export" />\n    <link rel="alternate" hreflang="ar" href="${SITE_URL}/ar/export" />`
      )
      .replace(
        /<link\s+rel="alternate"\s+hreflang="x-default"\s+href="[^"]*"\s*\/>/,
        `<link rel="alternate" hreflang="x-default" href="${SITE_URL}/export" />`
      );
  }

  // Inject route-specific BreadcrumbList + extra JSON-LD before </head>
  const extraScripts: string[] = [];
  if (spec.breadcrumb) {
    extraScripts.push(
      `<script type="application/ld+json">${JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: spec.breadcrumb, item: fullUrl },
        ],
      })}</script>`
    );
  }
  if (spec.extraJsonLd) {
    extraScripts.push(
      `<script type="application/ld+json">${JSON.stringify(spec.extraJsonLd)}</script>`
    );
  }
  if (extraScripts.length > 0) {
    html = html.replace('</head>', `    ${extraScripts.join('\n    ')}\n  </head>`);
  }

  // Pre-rendered semantic HTML inside <div id="root"> for non-JS crawlers (AI bots, Googlebot Wave 1, link previewers).
  // React replaces #root contents immediately on client mount.
  const bulletsHtml =
    spec.bullets.length > 0
      ? `<ul>${spec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
      : '';

  const prerenderBody =
    spec.route === '/admin'
      ? `<div id="root"></div>`
      : `<div id="root">
      <main style="max-width:960px;margin:0 auto;padding:24px;font-family:system-ui,sans-serif;color:#0c2612">
        ${SHARED_NAV_HTML}
        <h1>${escapeHtml(spec.heading)}</h1>
        <p>${escapeHtml(spec.summary)}</p>
        ${bulletsHtml}
        ${SHARED_BRANCH_HTML}
      </main>
    </div>`;

  html = html.replace('<div id="root"></div>', prerenderBody);
  return html;
}

export function generateStaticSeoRoutes(distDir: string): void {
  const indexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexPath)) return;

  const baseHtml = fs.readFileSync(indexPath, 'utf-8');

  for (const spec of STATIC_ROUTES) {
    const rendered = buildRouteHtml(baseHtml, spec);
    if (spec.route === '/') {
      fs.writeFileSync(indexPath, rendered, 'utf-8');
    } else {
      const slug = spec.route.replace(/^\/+|\/+$/g, '');
      const routeDir = path.join(distDir, slug);
      fs.mkdirSync(routeDir, { recursive: true });
      fs.writeFileSync(path.join(routeDir, 'index.html'), rendered, 'utf-8');
    }
  }
}
