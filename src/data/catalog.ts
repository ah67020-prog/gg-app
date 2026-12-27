export type Lang = 'en' | 'ur';
export type PageId =
  | 'home'
  | 'mandi'
  | 'products'
  | 'order'
  | 'bill'
  | 'whatsapp'
  | 'tools'
  | 'about'
  | 'export'
  | 'ar_export'
  | 'blog'
  | 'admin';
export type ProductCategory = 'all' | 'silage' | 'road_grass' | 'green_grass' | 'dry_fodder';

export interface BranchInfo {
  id: 'branch1' | 'branch2';
  labelEn: string;
  labelUr: string;
  nameEn: string;
  nameUr: string;
  addressEn: string;
  addressUr: string;
  phone: string;
  phoneDisplay: string;
  whatsappDigits: string;
  mapsQuery: string;
  mapsUrl?: string;
  reviewUrl?: string;
}

export interface ProductNutrition {
  dryMatterPct: number;
  crudeProteinPct: number;
  tdnPct: number;
  ndfFiberPct: number;
  moisturePct: number;
  calciumPct: number;
  phosphorusPct: number;
  meMjPerKgDm: number;
  dailyIntakeEn: string;
  dailyIntakeUr: string;
  bestForEn: string;
  bestForUr: string;
}

export interface ProductBundleSize {
  weightKg: number;
  labelEn: string;
  labelUr: string;
  pricePkr: number;
  isBori?: boolean;
}

export interface ProductItem {
  id: string;
  category: Exclude<ProductCategory, 'all'>;
  nameEn: string;
  nameUr: string;
  summaryEn: string;
  summaryUr: string;
  unitEn: string;
  unitUr: string;
  weightKg: number;
  pricePkr: number;
  inStock: boolean;
  imageKey: 'silage' | 'road_grass' | 'fresh_grass' | 'maize_grass';
  sortOrder: number;
  nutrition?: ProductNutrition;
  bundleSizes?: ProductBundleSize[];
}

export interface MandiRateItem {
  id: string;
  nameEn: string;
  nameUr: string;
  unitEn: string;
  unitUr: string;
  marketLocationEn: string;
  marketLocationUr: string;
  ratePkr: number;
  previousRatePkr: number;
  isFeatured: boolean;
  notesEn: string;
  notesUr: string;
  effectiveDate: string;
  sortOrder: number;
  updatedAt: string;
}

export interface MandiHistoryEntry {
  id: string;
  rateId: string;
  itemNameEn: string;
  ratePkr: number;
  effectiveDate: string;
  recordedAt: string;
}

export const ASSET_PATHS = {
  heroPasture: '/src/assets/images/hero_grass_pasture_1797787816900.jpg',
  roadGrass: '/src/assets/images/product_road_grass_1797787816242.jpg',
  silage: '/src/assets/images/product_silage_bales_1797787817749.jpg',
  freshGrass: '/src/assets/images/mix_maize_field_1797797688178.jpg',
  maizeGrass: '/src/assets/images/maize_grass_field_1797790591633.jpg',
  milkCan: '/src/assets/images/benefits_milk_can_1797787818390.jpg',
  originalPoster: '/assets/aistudio/image_8a951ee1.png',
} as const;

export const PRODUCT_IMAGES: Record<ProductItem['imageKey'], string> = {
  silage: ASSET_PATHS.silage,
  road_grass: ASSET_PATHS.roadGrass,
  fresh_grass: ASSET_PATHS.freshGrass,
  maize_grass: ASSET_PATHS.maizeGrass,
};

export const OFFICIAL_WHATSAPP_URL = 'https://wa.me/923055221857';

export function buildOfficialWhatsAppUrl(message?: string): string {
  if (!message || !message.trim()) return OFFICIAL_WHATSAPP_URL;
  return `${OFFICIAL_WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
}

export function getBranchMapsUrl(branch: BranchInfo): string {
  return (
    branch.mapsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branch.mapsQuery)}`
  );
}

export const BRANCHES: BranchInfo[] = [
  {
    id: 'branch1',
    labelEn: 'First Branch',
    labelUr: 'پہلی برانچ',
    nameEn: 'A-H Grass & Silage — Cattle Colony',
    nameUr: 'اے ایچ گھاس اینڈ سائیلیج — کیٹل کالونی',
    addressEn: 'Road No. 7, Cattle Colony, Near Gujar Chowk, Karachi.',
    addressUr: 'روڈ نمبر 7، کیٹل کالونی، نزد گجر چوک، کراچی۔',
    phone: '03055221857',
    phoneDisplay: '0305-5221857',
    whatsappDigits: '923055221857',
    mapsQuery: 'Road No 7 Cattle Colony Near Gujar Chowk Karachi',
    mapsUrl: 'https://maps.app.goo.gl/4yLPrym4wN28T8VN8',
    reviewUrl: 'https://g.page/r/CRGhxIbFmqIUEBM/review',
  },
  {
    id: 'branch2',
    labelEn: 'Second Branch · Super Highway',
    labelUr: 'دوسری برانچ · سپر ہائی وے',
    nameEn: 'A-H Grass & Silage — Super Highway (Memon Goth)',
    nameUr: 'اے ایچ گھاس اینڈ سائیلیج — سپر ہائی وے (میمن گوٹھ)',
    addressEn: 'Super Highway / Major Fasih, Memon Goth Highway, Near Sulangi Stop.',
    addressUr: 'سپر ہائی وے / میجر فصیح، میمن گوٹھ ہائی وے، نزد سولنگی اسٹاپ۔',
    phone: '03181199520',
    phoneDisplay: '0318-1199520',
    whatsappDigits: '923181199520',
    mapsQuery: 'Major Fasih Memon Goth Highway Near Sulangi Stop Karachi',
    mapsUrl: 'https://maps.app.goo.gl/afE3mpm3fmh2Qin47',
    reviewUrl: 'https://g.page/r/CSxlZfoqnuwyEBM/review',
  },
];

export const SEED_PRODUCTS: ProductItem[] = [
  {
    id: 'silage-bundle',
    category: 'silage',
    nameEn: 'Silage Bundle',
    nameUr: 'سائیلیج بنڈل',
    summaryEn: 'A-quality silage available — finest quality airtight silage in the best packaging at Rs. 24/kg. Available in 60 kg, 80 kg, 90 kg bundles and also in Bori.',
    summaryUr: 'ہمارے پاس اے کوالٹی اور بہترین قسم کا سائیلیج بہترین پیکیجنگ میں دستیاب ہے (24 روپے/کلو)۔ 60، 80، 90 کلو بنڈل اور بوری میں بھی دستیاب ہے۔',
    unitEn: 'Per Bundle / Bori (Rs. 24/kg)',
    unitUr: 'فی بنڈل / بوری (24 روپے/کلو)',
    weightKg: 60,
    pricePkr: 1440,
    inStock: true,
    imageKey: 'silage',
    sortOrder: 2,
    bundleSizes: [
      { weightKg: 60, labelEn: '60 kg Bundle', labelUr: '60 کلو بنڈل', pricePkr: 1440 },
      { weightKg: 80, labelEn: '80 kg Bundle', labelUr: '80 کلو بنڈل', pricePkr: 1920 },
      { weightKg: 90, labelEn: '90 kg Bundle', labelUr: '90 کلو بنڈل', pricePkr: 2160 },
      { weightKg: 1, labelEn: 'Also available in Bori', labelUr: 'بوری میں بھی دستیاب ہے', pricePkr: 24, isBori: true },
    ],
    nutrition: {
      dryMatterPct: 32,
      crudeProteinPct: 8.2,
      tdnPct: 68,
      ndfFiberPct: 45,
      moisturePct: 68,
      calciumPct: 0.28,
      phosphorusPct: 0.22,
      meMjPerKgDm: 10.6,
      dailyIntakeEn: '15–22 kg/head/day',
      dailyIntakeUr: '15 تا 22 کلو فی جانور روزانہ',
      bestForEn: 'Daily milking cows, buffaloes & commercial dairy herds',
      bestForUr: 'روزانہ دودھ دینے والی گائے، بھینسیں اور ڈیری فارمز',
    },
  },
  {
    id: 'road-grass-80kg',
    category: 'road_grass',
    nameEn: 'Rhodes Grass Hay Bundle (80kg)',
    nameUr: 'روڈس گراس بنڈل (80 کلو)',
    summaryEn: 'Sun-cured Rhodes grass (Chloris gayana) — low moisture (<12%), dust-free 80 kg bundle at Rs. 18/kg.',
    summaryUr: 'دھوپ میں خشک اور کم نمی والا معیاری روڈس گراس (Chloris gayana) — 80 کلو بنڈل (18 روپے/کلو)۔',
    unitEn: 'Per Bundle (80kg · Rs. 18/kg)',
    unitUr: 'فی بنڈل (80 کلو · 18 روپے/کلو)',
    weightKg: 80,
    pricePkr: 1440,
    inStock: true,
    imageKey: 'road_grass',
    sortOrder: 3,
    nutrition: {
      dryMatterPct: 89,
      crudeProteinPct: 8.5,
      tdnPct: 53,
      ndfFiberPct: 68,
      moisturePct: 11,
      calciumPct: 0.36,
      phosphorusPct: 0.22,
      meMjPerKgDm: 8.1,
      dailyIntakeEn: '4–8 kg/head/day',
      dailyIntakeUr: '4 تا 8 کلو فی جانور روزانہ',
      bestForEn: 'Rumen health, fiber balance, dairy cows, heifers & fattening cattle',
      bestForUr: 'ہاضمہ، ریشے کا توازن، ڈیری گائے، بھینس اور فربہ مویشی',
    },
  },
  {
    id: 'alfalfa-green-mix',
    category: 'green_grass',
    nameEn: 'Pure Maize Grass (Kuttar)',
    nameUr: 'خالص مکئی کتر',
    summaryEn: 'Pure Maize Grass (makai ki kuttar) — high-energy cut fodder packed at 36 kg mun per bag.',
    summaryUr: 'زیادہ توانائی والا خالص مکئی کتر (36 کلو من فی بیگ) جو دودھ کی پیداوار بڑھاتا ہے۔',
    unitEn: 'Per Bag / Mun (36kg)',
    unitUr: 'فی بیگ / من (36 کلو)',
    weightKg: 36,
    pricePkr: 920,
    inStock: true,
    imageKey: 'maize_grass',
    sortOrder: 1,
    nutrition: {
      dryMatterPct: 24,
      crudeProteinPct: 8.5,
      tdnPct: 64,
      ndfFiberPct: 52,
      moisturePct: 76,
      calciumPct: 0.31,
      phosphorusPct: 0.24,
      meMjPerKgDm: 9.8,
      dailyIntakeEn: '15–22 kg/head/day',
      dailyIntakeUr: '15 تا 22 کلو فی جانور روزانہ',
      bestForEn: 'Boosting daily milk fat & body energy',
      bestForUr: 'دودھ کی چکنائی اور توانائی بڑھانے کے لیے',
    },
  },
  {
    id: 'fresh-green-grass',
    category: 'green_grass',
    nameEn: 'Mix Grass',
    nameUr: 'مکس کتر',
    summaryEn: 'Mix of Napier and Maize grass (mix kuttar / Napier aur makai ki kuttar) packed at 36 kg mun per bag.',
    summaryUr: 'نیپیئر اور مکئی کتر کا مکس (36 کلو من فی بیگ)، ریشے اور توانائی سے بھرپور۔',
    unitEn: 'Per Bag / Mun (36kg)',
    unitUr: 'فی بیگ / من (36 کلو)',
    weightKg: 36,
    pricePkr: 720,
    inStock: true,
    imageKey: 'fresh_grass',
    sortOrder: 6,
    nutrition: {
      dryMatterPct: 22,
      crudeProteinPct: 9.8,
      tdnPct: 58,
      ndfFiberPct: 59,
      moisturePct: 78,
      calciumPct: 0.42,
      phosphorusPct: 0.26,
      meMjPerKgDm: 8.9,
      dailyIntakeEn: '15–25 kg/head/day',
      dailyIntakeUr: '15 تا 25 کلو فی جانور روزانہ',
      bestForEn: 'Milking buffaloes, dairy cows & growing heifers',
      bestForUr: 'دودھ دینے والی بھینسیں، گائے اور بڑھتی بچھڑیاں',
    },
  },
];

const TODAY = new Date().toISOString().slice(0, 10);

export const SEED_MANDI_RATES: MandiRateItem[] = [
  {
    id: 'mandi-green-grass',
    nameEn: 'Mix Grass Mandi Rate',
    nameUr: 'مکس کتر منڈی ریٹ',
    unitEn: 'Per Load / Mandi Rate (36kg Bag/Mun)',
    unitUr: 'فی لوڈ / منڈی ریٹ (36 کلو فی بیگ)',
    marketLocationEn: 'Cattle Colony & Memon Goth Mandi',
    marketLocationUr: 'کیٹل کالونی اور میمن گوٹھ منڈی',
    ratePkr: 12112,
    previousRatePkr: 11950,
    isFeatured: true,
    notesEn: 'Morning arrival benchmark rate for Mix Grass / mix kuttar (Napier aur makai ki kuttar, 36 kg mun per bag) updated by A-H Grass & Silage.',
    notesUr: 'صبح کی آمد کا مکس کتر (نیپیئر اور مکئی کتر کا مکس، 36 کلو من فی بیگ) کا بنیادی ریٹ۔ روزانہ اپ ڈیٹ ہوتا ہے۔',
    effectiveDate: TODAY,
    sortOrder: 1,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'mandi-road-grass',
    nameEn: 'Rhodes Grass Hay (80kg Bundle)',
    nameUr: 'روڈس گراس (80 کلو بنڈل)',
    unitEn: 'Rs. 18/kg (80kg Bundle = Rs. 1,440)',
    unitUr: '18 روپے/کلو (80 کلو بنڈل)',
    marketLocationEn: 'Cattle Colony Road No. 7',
    marketLocationUr: 'کیٹل کالونی روڈ نمبر 7',
    ratePkr: 1440,
    previousRatePkr: 1440,
    isFeatured: false,
    notesEn: 'Sun-cured Rhodes grass (Chloris gayana), <12% moisture, 80 kg bundle at Rs. 18/kg.',
    notesUr: 'دھوپ میں خشک روڈس گراس، کم نمی (<12%)، 80 کلو بنڈل (18 روپے/کلو)۔',
    effectiveDate: TODAY,
    sortOrder: 2,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'mandi-corn-silage',
    nameEn: 'Silage (Bundle / Bori)',
    nameUr: 'سائیلیج (بنڈل / بوری)',
    unitEn: 'Rs. 24/kg (60/80/90kg & Bori)',
    unitUr: '24 روپے/کلو (60/80/90 کلو اور بوری)',
    marketLocationEn: 'Karachi Direct Supply',
    marketLocationUr: 'کراچی ڈائریکٹ سپلائی',
    ratePkr: 1920,
    previousRatePkr: 1920,
    isFeatured: false,
    notesEn: 'A-quality silage in best packaging: 60 kg = Rs. 1,440 · 80 kg = Rs. 1,920 · 90 kg = Rs. 2,160 · Also available in Bori (Rs. 24/kg).',
    notesUr: 'اے کوالٹی سائیلیج بہترین پیکیجنگ میں: 60 کلو = 1,440 · 80 کلو = 1,920 · 90 کلو = 2,160 روپے · بوری میں بھی دستیاب (24 روپے/کلو)۔',
    effectiveDate: TODAY,
    sortOrder: 3,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'mandi-fresh-maund',
    nameEn: 'Mix Grass (36kg Bag)',
    nameUr: 'مکس کتر (36 کلو بیگ)',
    unitEn: 'Per Bag / Mun (36kg)',
    unitUr: 'فی بیگ / من (36 کلو)',
    marketLocationEn: 'Memon Goth Highway',
    marketLocationUr: 'میمن گوٹھ ہائی وے',
    ratePkr: 720,
    previousRatePkr: 700,
    isFeatured: false,
    notesEn: 'Morning harvested mix of Napier and Maize grass (mix kuttar / Napier aur makai ki kuttar) — 36 kg mun per bag.',
    notesUr: 'صبح کا نیپیئر اور مکئی کتر کا مکس (36 کلو من فی بیگ)۔',
    effectiveDate: TODAY,
    sortOrder: 4,
    updatedAt: new Date().toISOString(),
  },
];

export const KEY_BENEFITS = [
  {
    en: 'Higher Milk Production',
    ur: 'دودھ کی پیداوار میں اضافہ',
    detailEn: 'Energy-dense silage & fresh green fiber support steady daily milk yield.',
    detailUr: 'توانائی سے بھرپور سائیلیج اور مکس کتر (نیپیئر اور مکئی کتر کا مکس) روزانہ دودھ کی پیداوار بڑھاتا ہے۔',
  },
  {
    en: 'Better Animal Health & Immunity',
    ur: 'جانوروں کی بہتر صحت اور قوت مدافعت',
    detailEn: 'Clean, mold-free fodder keeps cattle strong and active year-round.',
    detailUr: 'صاف اور پھپھوندی سے پاک چارہ جانوروں کو سال بھر صحت مند رکھتا ہے۔',
  },
  {
    en: 'Balanced & Nutritious Fodder',
    ur: 'متوازن اور غذائیت سے بھرپور چارہ',
    detailEn: 'Consistent dry matter and protein blend in every bale and roll.',
    detailUr: 'ہر بیل اور رول میں متوازن خشک مادہ اور غذائیت کی درست مقدار۔',
  },
  {
    en: 'Improved Digestion',
    ur: 'ہاضمے میں بہتری',
    detailEn: 'Properly chopped grass length boosts rumination and nutrient absorption.',
    detailUr: 'مناسب کٹائی کی وجہ سے ہاضمہ بہتر اور خوراک مکمل جذب ہوتی ہے۔',
  },
  {
    en: 'Lower Feeding Cost',
    ur: 'چارہ کے اخراجات میں کمی',
    detailEn: 'Less wastage per trough compared with loose bulk fodder.',
    detailUr: 'کھلے چارے کے مقابلے میں کم ضیاع اور بہتر بچت۔',
  },
  {
    en: 'Better Growth & Weight Gain',
    ur: 'جانوروں کی بہتر نشونما اور وزن میں اضافہ',
    detailEn: 'Ideal roughage for dairy herds, calves, and fattening cattle.',
    detailUr: 'دودھ دینے والے جانوروں، بچھڑوں اور مویشیوں کی بہترین نشونما۔',
  },
] as const;

export interface PageSeoMeta {
  title: string;
  description: string;
  path: string;
  breadcrumb: string;
  keywords: string;
  robots?: string;
}

export const PAGE_SEO: Record<PageId, PageSeoMeta> = {
  home: {
    title: 'A-H Grass & Silage Karachi – Corn Silage Price, Maize Grass & Rhodes Grass',
    description:
      'A-quality Corn Silage (Rs. 24/kg · 60/80/90kg & Bori), Maize grass (makai ki kuttar), sun-cured Rhodes grass hay (80kg · Rs. 18/kg) & Mix kuttar in Bhains Colony (Cattle Colony) & Memon Goth Karachi.',
    path: '/',
    breadcrumb: 'Home',
    keywords:
      'A-H Grass and Silage, corn silage price in Pakistan, Bhains Colony Karachi fodder, Cattle Colony grass supplier, Corn Silage Karachi, maize silage Pakistan, Rhodes grass hay Pakistan, makai ki kuttar, mix kuttar, Memon Goth grass',
  },
  mandi: {
    title: 'Today Karachi Fodder Mandi Rate – Mix Kuttar, Corn Silage & Rhodes Grass Price',
    description:
      'Check today’s live Karachi (Bhains Colony / Cattle Colony) Mix Grass (mix kuttar) mandi rate, Corn Silage price in Pakistan (Rs. 24/kg), and Rhodes grass hay rate (Rs. 18/kg).',
    path: '/mandi-rate',
    breadcrumb: 'Mandi Rate',
    keywords:
      'Karachi fodder mandi rate today, corn silage price in Pakistan, silage rate per kg per maund Karachi, mix kuttar rate Bhains Colony, Cattle Colony mandi rate, green grass rate Karachi',
  },
  products: {
    title: 'Fodder Products, Kuttar & Nutrition – A-H Grass & Silage Karachi',
    description:
      'Browse silage bundles (60/80/90kg & Bori), Rhodes grass hay (80kg), Mix grass (mix kuttar / Napier aur makai ki kuttar), and maize grass (makai ki kuttar, 36kg/mun) with nutrition specs.',
    path: '/products',
    breadcrumb: 'Products',
    keywords:
      'corn silage bundle 60kg 80kg 90kg Bori, Rhodes grass hay 80kg, pure maize grass kuttar 36kg mun, mix grass napier maize, dairy cattle fodder nutrition',
  },
  order: {
    title: 'Order Rhodes Grass, Mix Kuttar, Makai ki Kuttar & Silage – Karachi',
    description:
      'Place farm delivery or pickup orders for Rhodes grass hay bundles, Mix grass (mix kuttar), maize grass (makai ki kuttar), and silage bundles in Karachi.',
    path: '/order',
    breadcrumb: 'Order Online',
    keywords:
      'order fodder online Karachi, dairy farm grass delivery Karachi, buy corn silage Karachi, buy Rhodes grass Cattle Colony',
  },
  bill: {
    title: 'Dairy Fodder Bill Maker & PDF Invoice – A-H Grass & Silage',
    description:
      'Create printable PDF dairy fodder bills, track balances, and share clean Urdu or English receipts directly on WhatsApp.',
    path: '/bill',
    breadcrumb: 'Bill Maker',
    keywords:
      'dairy fodder bill maker, farm invoice PDF generator, Urdu WhatsApp receipt, cattle feed billing tool Karachi',
  },
  whatsapp: {
    title: 'WhatsApp Order Center – A-H Grass & Silage Karachi',
    description:
      'Send instant fodder orders and daily rate inquiries to A-H Grass & Silage branches in Cattle Colony (03055221857) and Memon Goth (03181199520).',
    path: '/whatsapp',
    breadcrumb: 'WhatsApp Order',
    keywords:
      'A-H Grass and Silage WhatsApp, 03055221857, 03181199520, Cattle Colony grass WhatsApp order, Memon Goth fodder contact',
  },
  tools: {
    title: 'Dairy Farm Ration & Silage Calculators – A-H Grass & Silage',
    description:
      'Free herd ration planner, kg/maund/bale converter, milk profit estimator, and silage storage capacity calculator for dairy farms.',
    path: '/tools',
    breadcrumb: 'Farm Tools',
    keywords:
      'dairy ration calculator Pakistan, silage storage calculator, kg to maund fodder converter, milk profit calculator dairy farm',
  },
  about: {
    title: 'About Us & Karachi Branches – A-H Grass & Silage',
    description:
      'Learn about A-H Grass & Silage serving Karachi dairy farms from Cattle Colony Road No. 7 and Major Fasih, Memon Goth Highway.',
    path: '/about',
    breadcrumb: 'About Us',
    keywords:
      'A-H Grass and Silage branches, Cattle Colony Road 7 Gujar Chowk, Super Highway Memon Goth Sulangi Stop, Karachi dairy fodder supplier',
  },
  export: {
    title: 'Export Grass: Rhodes Grass & Corn Silage – A-H Pakistan',
    description:
      'Export grass from Pakistan: A-grade Rhodes grass hay (Chloris gayana, <12% moisture) & Corn Silage in compressed bales, 40ft container loading, EX-FARM & CNF.',
    path: '/export',
    breadcrumb: 'Export Grass',
    keywords:
      'export grass Pakistan, Rhodes grass hay export Pakistan, Chloris gayana exporter Karachi, corn silage export Pakistan, 40ft container hay loading, EX-FARM CNF Rhodes grass',
  },
  ar_export: {
    title: 'تصدير رودس جراس وسيلاج الذرة من باكستان إلى الخليج – A-H Grass & Silage',
    description:
      'تصدير علف رودس جراس (رطوبة أقل من 12%، 1,500 طن/شهر) وسيلاج الذرة درجة أولى من باكستان بحاويات 40 قدم (HQ) إلى الإمارات والسعودية وقطر وعُمان والكويت والبحرين بشروط FOB و CNF.',
    path: '/ar/export',
    breadcrumb: 'التصدير بالعربية',
    keywords:
      'تصدير رودس جراس من باكستان, تصدير سيلاج الذرة باكستان, علف رودس جراس الامارات السعودية قطر عمان, استيراد اعلاف من باكستان, بالات رودس جراس مضغوطة, حاوية 40 قدم سيلاج ذرة',
  },
  blog: {
    title: 'Silage & Dairy Fodder Guides (Blog) – A-H Grass & Silage',
    description:
      'Practical guides on how to make quality corn & grass silage, improve dairy farm returns, test dry matter & fermentation, and store silage in Karachi.',
    path: '/blog',
    breadcrumb: 'Blog',
    keywords:
      'how to make grass silage, making silage for better dairy returns, quality silage guide Pakistan, corn silage fermentation guide, dairy fodder blog Karachi',
  },
  admin: {
    title: 'Owner Admin Panel – A-H Grass & Silage',
    description: 'Manage daily mandi rates, product prices, customer orders, and bills.',
    path: '/admin',
    breadcrumb: 'Admin',
    keywords: 'admin',
    robots: 'noindex, nofollow',
  },
};

export const CUSTOM_WEIGHT_MIN_KG = 1;
export const CUSTOM_WEIGHT_MAX_KG = 10000;

export function sanitizeWholeKg(raw: string | number, min = CUSTOM_WEIGHT_MIN_KG, max = CUSTOM_WEIGHT_MAX_KG): number {
  const digits = String(raw).replace(/[^\d]/g, '');
  if (!digits) return min;
  const parsed = Number.parseInt(digits, 10);
  if (!Number.isFinite(parsed)) return min;
  return Math.min(max, Math.max(min, parsed));
}

export function clampCustomWeightKg(value: number): number {
  if (!Number.isFinite(value)) return CUSTOM_WEIGHT_MIN_KG;
  return Math.min(CUSTOM_WEIGHT_MAX_KG, Math.max(CUSTOM_WEIGHT_MIN_KG, Math.floor(value)));
}

export function getProductPerKgRate(product: ProductItem): number {
  const baseWeight = product.weightKg > 0 ? product.weightKg : 1;
  return product.pricePkr / baseWeight;
}

export function resolveCustomWeightProduct(
  product: ProductItem,
  customKg: number,
  overridePerKg?: number
): ProductItem {
  const weightKg = clampCustomWeightKg(customKg);
  const perKg =
    overridePerKg !== undefined && Number.isFinite(overridePerKg) && overridePerKg >= 0
      ? overridePerKg
      : getProductPerKgRate(product);
  const perKgDisplay = Math.round(perKg * 10) / 10;
  const pricePkr = Math.round(weightKg * perKg);

  return {
    ...product,
    id: `${product.id}-w${weightKg}kg-r${Math.round(perKg)}`,
    nameEn: `${product.nameEn} (${weightKg} kg)`,
    nameUr: `${product.nameUr} (${weightKg} کلو)`,
    unitEn: `${weightKg} kg · Rs. ${perKgDisplay}/kg`,
    unitUr: `${weightKg} کلو · ${perKgDisplay} روپے/کلو`,
    weightKg,
    pricePkr,
    bundleSizes: undefined,
  };
}

export function getBundleSizes(product: ProductItem): ProductBundleSize[] {
  if (!product.bundleSizes || product.bundleSizes.length === 0) return [];
  const baseWeight = product.weightKg > 0 ? product.weightKg : product.bundleSizes[0].weightKg;
  const perKg = product.pricePkr / baseWeight;
  return product.bundleSizes.map((size) => ({
    ...size,
    pricePkr: Math.round(size.weightKg * perKg),
  }));
}

export function resolveProductVariant(product: ProductItem, weightKg?: number): ProductItem {
  const sizes = getBundleSizes(product);
  if (sizes.length === 0) return product;
  const chosen = sizes.find((s) => s.weightKg === weightKg) || sizes[0];
  const perKg = Math.round(chosen.pricePkr / chosen.weightKg);
  if (chosen.isBori) {
    return {
      ...product,
      id: `${product.id}-bori`,
      nameEn: `${product.nameEn} (Bori)`,
      nameUr: `${product.nameUr} (بوری)`,
      unitEn: `Per kg · Also Available in Bori (Rs. ${perKg}/kg)`,
      unitUr: `فی کلو · بوری میں بھی دستیاب ہے (${perKg} روپے/کلو)`,
      weightKg: 1,
      pricePkr: perKg,
      bundleSizes: undefined,
    };
  }
  return {
    ...product,
    id: `${product.id}-${chosen.weightKg}kg`,
    nameEn: `${product.nameEn} (${chosen.weightKg}kg)`,
    nameUr: `${product.nameUr} (${chosen.weightKg} کلو)`,
    unitEn: `Per Bundle (${chosen.weightKg}kg · Rs. ${perKg}/kg)`,
    unitUr: `فی بنڈل (${chosen.weightKg} کلو · ${perKg} روپے/کلو)`,
    weightKg: chosen.weightKg,
    pricePkr: chosen.pricePkr,
    bundleSizes: undefined,
  };
}

export function formatPkr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rs. ${safe.toLocaleString('en-PK')}`;
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message)}`;
}
