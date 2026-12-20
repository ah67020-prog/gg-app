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
  imageKey: 'silage' | 'road_grass' | 'fresh_grass';
  sortOrder: number;
  nutrition?: ProductNutrition;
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
  freshGrass: '/src/assets/images/product_fresh_grass_1797787818280.jpg',
  milkCan: '/src/assets/images/benefits_milk_can_1797787818390.jpg',
  originalPoster: '/assets/aistudio/image_8a951ee1.png',
} as const;

export const PRODUCT_IMAGES: Record<ProductItem['imageKey'], string> = {
  silage: ASSET_PATHS.silage,
  road_grass: ASSET_PATHS.roadGrass,
  fresh_grass: ASSET_PATHS.freshGrass,
};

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
  },
  {
    id: 'branch2',
    labelEn: 'Second Branch',
    labelUr: 'دوسری برانچ',
    nameEn: 'A-H Grass & Silage — Memon Goth',
    nameUr: 'اے ایچ گھاس اینڈ سائیلیج — میمن گوٹھ',
    addressEn: 'Major Fasih, Memon Goth Highway, Near Sulangi Stop.',
    addressUr: 'میجر فصیح، میمن گوٹھ ہائی وے، نزد سولنگی اسٹاپ۔',
    phone: '03181199520',
    phoneDisplay: '0318-1199520',
    whatsappDigits: '923181199520',
    mapsQuery: 'Major Fasih Memon Goth Highway Near Sulangi Stop Karachi',
  },
];

export const SEED_PRODUCTS: ProductItem[] = [
  {
    id: 'corn-silage-bale',
    category: 'silage',
    nameEn: 'Corn Silage Bale',
    nameUr: 'مکئی سائیلیج بیل',
    summaryEn: 'Wrapped fermented corn silage at Rs. 24/kg with balanced energy and high milk yield.',
    summaryUr: 'پلاسٹک میں محفوظ مکئی کا سائیلیج (24 روپے/کلو) جو دودھ کی پیداوار بڑھاتا ہے۔',
    unitEn: 'Per Bale (50kg · Rs. 24/kg)',
    unitUr: 'فی بیل (50 کلو · 24 روپے/کلو)',
    weightKg: 50,
    pricePkr: 1200,
    inStock: true,
    imageKey: 'silage',
    sortOrder: 1,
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
      bestForEn: 'High-yielding dairy cows & buffaloes',
      bestForUr: 'زیادہ دودھ دینے والی گائے اور بھینسیں',
    },
  },
  {
    id: 'road-grass-roll',
    category: 'road_grass',
    nameEn: 'Cut Road Grass Roll',
    nameUr: 'کٹا ہوا روڈ گراس رول',
    summaryEn: 'Tightly rolled fresh cut road grass at Rs. 18/kg ready for daily herd feeding.',
    summaryUr: 'روزمرہ چارے کے لیے تازہ کٹا ہوا روڈ گراس (18 روپے/کلو)۔',
    unitEn: 'Per Roll (40kg · Rs. 18/kg)',
    unitUr: 'فی رول (40 کلو · 18 روپے/کلو)',
    weightKg: 40,
    pricePkr: 720,
    inStock: true,
    imageKey: 'road_grass',
    sortOrder: 2,
    nutrition: {
      dryMatterPct: 30,
      crudeProteinPct: 7.6,
      tdnPct: 54,
      ndfFiberPct: 62,
      moisturePct: 70,
      calciumPct: 0.36,
      phosphorusPct: 0.20,
      meMjPerKgDm: 8.4,
      dailyIntakeEn: '8–14 kg/head/day',
      dailyIntakeUr: '8 تا 14 کلو فی جانور روزانہ',
      bestForEn: 'Daily rumination fiber & maintenance herds',
      bestForUr: 'روزانہ ہاضمے کے ریشے اور متوازن خوراک',
    },
  },
  {
    id: 'fresh-green-grass',
    category: 'green_grass',
    nameEn: 'Napier Grass / Corn Grass',
    nameUr: 'نیپیئر گھاس',
    summaryEn: 'Daily harvested Napier & corn grass (makai) fodder — 36 kg per maund (mun).',
    summaryUr: 'روزانہ کٹی ہوئی تازہ نیپیئر گھاس (36 کلو فی من)، ریشے اور توانائی سے بھرپور۔',
    unitEn: 'Per Mun (36kg)',
    unitUr: 'فی من (36 کلو)',
    weightKg: 36,
    pricePkr: 720,
    inStock: true,
    imageKey: 'fresh_grass',
    sortOrder: 3,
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
  {
    id: 'mix-grass-mun',
    category: 'green_grass',
    nameEn: 'Mix Grass (36kg/Mun)',
    nameUr: 'مکس گھاس (36 کلو/من)',
    summaryEn: 'Balanced blend of fresh fodder grasses packed at 36 kg per maund (mun) for daily milking.',
    summaryUr: 'روزانہ دودھ دینے والے جانوروں کے لیے تازہ مکس گھاس (36 کلو فی من)۔',
    unitEn: 'Per Mun (36kg)',
    unitUr: 'فی من (36 کلو)',
    weightKg: 36,
    pricePkr: 750,
    inStock: true,
    imageKey: 'fresh_grass',
    sortOrder: 4,
    nutrition: {
      dryMatterPct: 23,
      crudeProteinPct: 9.1,
      tdnPct: 61,
      ndfFiberPct: 56,
      moisturePct: 77,
      calciumPct: 0.38,
      phosphorusPct: 0.25,
      meMjPerKgDm: 9.4,
      dailyIntakeEn: '15–24 kg/head/day',
      dailyIntakeUr: '15 تا 24 کلو فی جانور روزانہ',
      bestForEn: 'Balanced daily fiber & protein for dairy herds',
      bestForUr: 'ڈیری فارمز کے لیے متوازن ریشہ اور پروٹین',
    },
  },
  {
    id: 'alfalfa-green-mix',
    category: 'green_grass',
    nameEn: 'Corn Grass (Makai)',
    nameUr: 'مکئی گھاس',
    summaryEn: 'High-energy fresh cut corn grass (makai ghass) at 36 kg per maund (mun).',
    summaryUr: 'زیادہ توانائی والی تازہ مکئی گھاس (36 کلو فی من) جو دودھ کی پیداوار بڑھاتی ہے۔',
    unitEn: 'Per Mun (36kg)',
    unitUr: 'فی من (36 کلو)',
    weightKg: 36,
    pricePkr: 920,
    inStock: true,
    imageKey: 'fresh_grass',
    sortOrder: 5,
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
    id: 'mini-silage-bundle',
    category: 'silage',
    nameEn: 'Wrapped Mini Silage',
    nameUr: 'چھوٹا سائیلیج بیل',
    summaryEn: 'Easy-to-handle sealed silage bundle at Rs. 24/kg suited for small sheds.',
    summaryUr: 'چھوٹے فارمز کے لیے محفوظ سائیلیج بنڈل (24 روپے/کلو)۔',
    unitEn: 'Per Bale (40kg · Rs. 24/kg)',
    unitUr: 'فی بیل (40 کلو · 24 روپے/کلو)',
    weightKg: 40,
    pricePkr: 960,
    inStock: true,
    imageKey: 'silage',
    sortOrder: 6,
    nutrition: {
      dryMatterPct: 33,
      crudeProteinPct: 8.0,
      tdnPct: 67,
      ndfFiberPct: 46,
      moisturePct: 67,
      calciumPct: 0.27,
      phosphorusPct: 0.21,
      meMjPerKgDm: 10.4,
      dailyIntakeEn: '12–18 kg/head/day',
      dailyIntakeUr: '12 تا 18 کلو فی جانور روزانہ',
      bestForEn: 'Small dairy sheds & zero-spoilage feeding',
      bestForUr: 'چھوٹے باڑے اور کم ضیاع والی خوراک',
    },
  },
  {
    id: 'dry-road-grass',
    category: 'dry_fodder',
    nameEn: 'Sun-Cured Road Grass',
    nameUr: 'خشک روڈ گراس',
    summaryEn: 'Clean dried road grass hay at Rs. 18/kg with strong aroma for balanced rumination.',
    summaryUr: 'صاف خشک روڈ گراس (18 روپے/کلو) جو ہاضمے کے لیے بہترین ہے۔',
    unitEn: 'Per Roll (35kg · Rs. 18/kg)',
    unitUr: 'فی رول (35 کلو · 18 روپے/کلو)',
    weightKg: 35,
    pricePkr: 630,
    inStock: true,
    imageKey: 'road_grass',
    sortOrder: 7,
    nutrition: {
      dryMatterPct: 86,
      crudeProteinPct: 6.8,
      tdnPct: 52,
      ndfFiberPct: 66,
      moisturePct: 14,
      calciumPct: 0.44,
      phosphorusPct: 0.18,
      meMjPerKgDm: 7.9,
      dailyIntakeEn: '3–6 kg/head/day',
      dailyIntakeUr: '3 تا 6 کلو فی جانور روزانہ',
      bestForEn: 'Dry fiber balance, calves & fattening cattle',
      bestForUr: 'خشک ریشہ، بچھڑوں اور فربہ مویشیوں کے لیے',
    },
  },
];

const TODAY = new Date().toISOString().slice(0, 10);

export const SEED_MANDI_RATES: MandiRateItem[] = [
  {
    id: 'mandi-green-grass',
    nameEn: 'Napier / Corn Grass Mandi Rate',
    nameUr: 'نیپیئر گھاس منڈی ریٹ',
    unitEn: 'Per Load / Mandi Rate (36kg/Mun)',
    unitUr: 'فی لوڈ / منڈی ریٹ (36 کلو/من)',
    marketLocationEn: 'Cattle Colony & Memon Goth Mandi',
    marketLocationUr: 'کیٹل کالونی اور میمن گوٹھ منڈی',
    ratePkr: 12112,
    previousRatePkr: 11950,
    isFeatured: true,
    notesEn: 'Morning arrival benchmark rate for Napier & Corn Grass (36 kg/mun) updated by A-H Grass & Silage.',
    notesUr: 'صبح کی آمد کا نیپیئر گھاس کا بنیادی ریٹ (36 کلو فی من)۔ روزانہ اپ ڈیٹ ہوتا ہے۔',
    effectiveDate: TODAY,
    sortOrder: 1,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'mandi-road-grass',
    nameEn: 'Cut Road Grass',
    nameUr: 'کٹا ہوا روڈ گراس',
    unitEn: 'Rs. 18/kg (40kg Roll = Rs. 720)',
    unitUr: '18 روپے/کلو (40 کلو رول)',
    marketLocationEn: 'Cattle Colony Road No. 7',
    marketLocationUr: 'کیٹل کالونی روڈ نمبر 7',
    ratePkr: 720,
    previousRatePkr: 720,
    isFeatured: false,
    notesEn: 'Fresh cut road grass twine rolls at Rs. 18 per kg.',
    notesUr: 'تازہ کٹا ہوا صاف روڈ گراس 18 روپے فی کلو۔',
    effectiveDate: TODAY,
    sortOrder: 2,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'mandi-corn-silage',
    nameEn: 'Corn Silage Bale',
    nameUr: 'مکئی سائیلیج بیل',
    unitEn: 'Rs. 24/kg (50kg Bale = Rs. 1,200)',
    unitUr: '24 روپے/کلو (50 کلو بیل)',
    marketLocationEn: 'Karachi Direct Supply',
    marketLocationUr: 'کراچی ڈائریکٹ سپلائی',
    ratePkr: 1200,
    previousRatePkr: 1200,
    isFeatured: false,
    notesEn: 'High energy airtight wrapped bale at Rs. 24 per kg.',
    notesUr: 'ایئرٹائٹ پیکنگ میں بہترین سائیلیج 24 روپے فی کلو۔',
    effectiveDate: TODAY,
    sortOrder: 3,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'mandi-fresh-maund',
    nameEn: 'Corn Grass / Napier Grass (36kg Mun)',
    nameUr: 'نیپیئر گھاس (36 کلو من)',
    unitEn: 'Per Mun (36kg)',
    unitUr: 'فی من (36 کلو)',
    marketLocationEn: 'Memon Goth Highway',
    marketLocationUr: 'میمن گوٹھ ہائی وے',
    ratePkr: 720,
    previousRatePkr: 700,
    isFeatured: false,
    notesEn: 'Morning harvested Napier grass & corn grass (makai ghass) — 36 kg per mun.',
    notesUr: 'صبح کی تازہ نیپیئر گھاس (36 کلو فی من)۔',
    effectiveDate: TODAY,
    sortOrder: 4,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'mandi-mix-grass',
    nameEn: 'Mix Grass (36kg Mun)',
    nameUr: 'مکس گھاس (36 کلو من)',
    unitEn: 'Per Mun (36kg)',
    unitUr: 'فی من (36 کلو)',
    marketLocationEn: 'Cattle Colony Mandi',
    marketLocationUr: 'کیٹل کالونی منڈی',
    ratePkr: 750,
    previousRatePkr: 750,
    isFeatured: false,
    notesEn: 'Fresh daily mixed green fodder packed at 36 kg per mun.',
    notesUr: 'تازہ مکس چارہ 36 کلو فی من۔',
    effectiveDate: TODAY,
    sortOrder: 5,
    updatedAt: new Date().toISOString(),
  },
];

export const KEY_BENEFITS = [
  {
    en: 'Higher Milk Production',
    ur: 'دودھ کی پیداوار میں اضافہ',
    detailEn: 'Energy-dense silage & fresh green fiber support steady daily milk yield.',
    detailUr: 'توانائی سے بھرپور سائیلیج اور نیپیئر گھاس روزانہ دودھ کی پیداوار بڑھاتی ہے۔',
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

export const PAGE_SEO: Record<PageId, { title: string; description: string; path: string }> = {
  home: {
    title: 'A-H Grass & Silage Karachi – Napier, Corn Grass & Silage',
    description:
      'Fresh Napier grass (نیپیئر گھاس), corn grass (مکئی گھاس), silage bales, cut road grass & daily Karachi mandi rates in Cattle Colony and Memon Goth.',
    path: '/',
  },
  mandi: {
    title: 'Napier & Corn Grass Mandi Rate Karachi – A-H Grass & Silage',
    description:
      'Check today’s live Napier grass & corn grass (makai ghass) mandi rate, road grass roll price, and corn silage bale rates in Karachi.',
    path: '/mandi-rate',
  },
  products: {
    title: 'Fodder Products & Daily Rates – A-H Grass & Silage Karachi',
    description:
      'Browse corn silage bales, Napier grass, corn grass (makai ghass), cut road grass rolls, and dry hay rates in PKR.',
    path: '/products',
  },
  order: {
    title: 'Order Napier, Corn Grass & Silage Online – Karachi Delivery',
    description:
      'Place farm delivery or branch pickup orders for Napier grass, corn grass (makai ghass), road grass, and corn silage in Karachi.',
    path: '/order',
  },
  bill: {
    title: 'Dairy Fodder Bill Maker & PDF Invoice – A-H Grass & Silage',
    description:
      'Create printable PDF dairy fodder bills, track balances, and share clean Urdu or English receipts directly on WhatsApp.',
    path: '/bill',
  },
  whatsapp: {
    title: 'WhatsApp Order Center – A-H Grass & Silage Karachi',
    description:
      'Send instant fodder orders and daily rate inquiries to A-H Grass & Silage branches in Cattle Colony (03055221857) and Memon Goth (03181199520).',
    path: '/whatsapp',
  },
  tools: {
    title: 'Dairy Farm Ration & Silage Calculators – A-H Grass & Silage',
    description:
      'Free herd ration planner, kg/maund/bale converter, milk profit estimator, and silage storage capacity calculator for dairy farms.',
    path: '/tools',
  },
  about: {
    title: 'About Us & Karachi Branches – A-H Grass & Silage',
    description:
      'Learn about A-H Grass & Silage serving Karachi dairy farms from Cattle Colony Road No. 7 and Major Fasih, Memon Goth Highway.',
    path: '/about',
  },
  admin: {
    title: 'Owner Admin Panel – A-H Grass & Silage',
    description: 'Manage daily mandi rates, product prices, customer orders, and bills.',
    path: '/admin',
  },
};

export function formatPkr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rs. ${safe.toLocaleString('en-PK')}`;
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message)}`;
}
