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
    id: 'corn-silage-60kg',
    category: 'silage',
    nameEn: 'Corn Silage Bundle (60kg)',
    nameUr: 'مکئی سائیلیج بنڈل (60 کلو)',
    summaryEn: 'Wrapped fermented corn silage — 60 kg bundle at Rs. 24/kg for high milk yield.',
    summaryUr: 'پلاسٹک میں محفوظ مکئی کا سائیلیج — 60 کلو بنڈل (24 روپے/کلو)۔',
    unitEn: 'Per Bundle (60kg · Rs. 24/kg)',
    unitUr: 'فی بنڈل (60 کلو · 24 روپے/کلو)',
    weightKg: 60,
    pricePkr: 1440,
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
      bestForEn: 'Small to medium dairy sheds & high milk yield',
      bestForUr: 'چھوٹے اور درمیانے فارمز کے لیے زیادہ دودھ کی پیداوار',
    },
  },
  {
    id: 'corn-silage-80kg',
    category: 'silage',
    nameEn: 'Corn Silage Bundle (80kg)',
    nameUr: 'مکئی سائیلیج بنڈل (80 کلو)',
    summaryEn: 'Airtight sealed corn silage — 80 kg bundle at Rs. 24/kg with rich energy.',
    summaryUr: 'ایئرٹائٹ مکئی کا سائیلیج — 80 کلو بنڈل (24 روپے/کلو)۔',
    unitEn: 'Per Bundle (80kg · Rs. 24/kg)',
    unitUr: 'فی بنڈل (80 کلو · 24 روپے/کلو)',
    weightKg: 80,
    pricePkr: 1920,
    inStock: true,
    imageKey: 'silage',
    sortOrder: 2,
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
      bestForEn: 'Daily milking cows & buffaloes',
      bestForUr: 'روزانہ دودھ دینے والی گائے اور بھینسیں',
    },
  },
  {
    id: 'corn-silage-90kg',
    category: 'silage',
    nameEn: 'Corn Silage Bundle (90kg)',
    nameUr: 'مکئی سائیلیج بنڈل (90 کلو)',
    summaryEn: 'Heavy commercial corn silage — 90 kg bundle at Rs. 24/kg for larger herds.',
    summaryUr: 'بڑے ڈیری فارمز کے لیے مکئی کا سائیلیج — 90 کلو بنڈل (24 روپے/کلو)۔',
    unitEn: 'Per Bundle (90kg · Rs. 24/kg)',
    unitUr: 'فی بنڈل (90 کلو · 24 روپے/کلو)',
    weightKg: 90,
    pricePkr: 2160,
    inStock: true,
    imageKey: 'silage',
    sortOrder: 3,
    nutrition: {
      dryMatterPct: 33,
      crudeProteinPct: 8.2,
      tdnPct: 68,
      ndfFiberPct: 45,
      moisturePct: 67,
      calciumPct: 0.28,
      phosphorusPct: 0.22,
      meMjPerKgDm: 10.6,
      dailyIntakeEn: '15–22 kg/head/day',
      dailyIntakeUr: '15 تا 22 کلو فی جانور روزانہ',
      bestForEn: 'Large commercial dairy herds & bulk feeding',
      bestForUr: 'بڑے کمرشل ڈیری فارمز اور زیادہ مقدار کی ضرورت',
    },
  },
  {
    id: 'road-grass-80kg',
    category: 'road_grass',
    nameEn: 'Cut Road Grass Bundle (80kg)',
    nameUr: 'کٹا ہوا روڈ گراس بنڈل (80 کلو)',
    summaryEn: 'Tightly rolled fresh cut road grass — 80 kg bundle at Rs. 18/kg ready for feeding.',
    summaryUr: 'روزمرہ چارے کے لیے تازہ کٹا ہوا روڈ گراس — 80 کلو بنڈل (18 روپے/کلو)۔',
    unitEn: 'Per Bundle (80kg · Rs. 18/kg)',
    unitUr: 'فی بنڈل (80 کلو · 18 روپے/کلو)',
    weightKg: 80,
    pricePkr: 1440,
    inStock: true,
    imageKey: 'road_grass',
    sortOrder: 4,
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
    summaryEn: 'Daily harvested Napier & corn grass (makai) packed at 36 kg mun per bag.',
    summaryUr: 'روزانہ کٹی ہوئی تازہ نیپیئر گھاس (36 کلو من فی بیگ)، ریشے اور توانائی سے بھرپور۔',
    unitEn: 'Per Bag / Mun (36kg)',
    unitUr: 'فی بیگ / من (36 کلو)',
    weightKg: 36,
    pricePkr: 720,
    inStock: true,
    imageKey: 'fresh_grass',
    sortOrder: 5,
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
    id: 'alfalfa-green-mix',
    category: 'green_grass',
    nameEn: 'Corn Grass (Makai)',
    nameUr: 'مکئی گھاس',
    summaryEn: 'High-energy fresh cut corn grass (makai ghass) packed at 36 kg mun per bag.',
    summaryUr: 'زیادہ توانائی والی تازہ مکئی گھاس (36 کلو من فی بیگ) جو دودھ کی پیداوار بڑھاتی ہے۔',
    unitEn: 'Per Bag / Mun (36kg)',
    unitUr: 'فی بیگ / من (36 کلو)',
    weightKg: 36,
    pricePkr: 920,
    inStock: true,
    imageKey: 'fresh_grass',
    sortOrder: 6,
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
    id: 'mix-grass-mun',
    category: 'green_grass',
    nameEn: 'Mix Grass',
    nameUr: 'مکس گھاس',
    summaryEn: 'Balanced blend of fresh fodder grasses packed at 36 kg mun per bag.',
    summaryUr: 'روزانہ دودھ دینے والے جانوروں کے لیے تازہ مکس گھاس (36 کلو من فی بیگ)۔',
    unitEn: 'Per Bag / Mun (36kg)',
    unitUr: 'فی بیگ / من (36 کلو)',
    weightKg: 36,
    pricePkr: 750,
    inStock: true,
    imageKey: 'fresh_grass',
    sortOrder: 7,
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
];

const TODAY = new Date().toISOString().slice(0, 10);

export const SEED_MANDI_RATES: MandiRateItem[] = [
  {
    id: 'mandi-green-grass',
    nameEn: 'Napier / Corn Grass Mandi Rate',
    nameUr: 'نیپیئر گھاس منڈی ریٹ',
    unitEn: 'Per Load / Mandi Rate (36kg Bag/Mun)',
    unitUr: 'فی لوڈ / منڈی ریٹ (36 کلو فی بیگ)',
    marketLocationEn: 'Cattle Colony & Memon Goth Mandi',
    marketLocationUr: 'کیٹل کالونی اور میمن گوٹھ منڈی',
    ratePkr: 12112,
    previousRatePkr: 11950,
    isFeatured: true,
    notesEn: 'Morning arrival benchmark rate for Napier & Corn Grass (36 kg mun per bag) updated by A-H Grass & Silage.',
    notesUr: 'صبح کی آمد کا نیپیئر گھاس کا بنیادی ریٹ (36 کلو من فی بیگ)۔ روزانہ اپ ڈیٹ ہوتا ہے۔',
    effectiveDate: TODAY,
    sortOrder: 1,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'mandi-road-grass',
    nameEn: 'Cut Road Grass (80kg Bundle)',
    nameUr: 'کٹا ہوا روڈ گراس (80 کلو بنڈل)',
    unitEn: 'Rs. 18/kg (80kg Bundle = Rs. 1,440)',
    unitUr: '18 روپے/کلو (80 کلو بنڈل)',
    marketLocationEn: 'Cattle Colony Road No. 7',
    marketLocationUr: 'کیٹل کالونی روڈ نمبر 7',
    ratePkr: 1440,
    previousRatePkr: 1440,
    isFeatured: false,
    notesEn: 'Fresh cut road grass 80 kg bundle at Rs. 18 per kg.',
    notesUr: 'تازہ کٹا ہوا روڈ گراس 80 کلو بنڈل (18 روپے فی کلو)۔',
    effectiveDate: TODAY,
    sortOrder: 2,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'mandi-corn-silage',
    nameEn: 'Corn Silage Bundle (80kg)',
    nameUr: 'مکئی سائیلیج بنڈل (80 کلو)',
    unitEn: 'Rs. 24/kg (60/80/90kg Bundles)',
    unitUr: '24 روپے/کلو (60/80/90 کلو بنڈل)',
    marketLocationEn: 'Karachi Direct Supply',
    marketLocationUr: 'کراچی ڈائریکٹ سپلائی',
    ratePkr: 1920,
    previousRatePkr: 1920,
    isFeatured: false,
    notesEn: '60 kg = Rs. 1,440 · 80 kg = Rs. 1,920 · 90 kg = Rs. 2,160 (Rs. 24/kg).',
    notesUr: '60 کلو = 1,440 · 80 کلو = 1,920 · 90 کلو = 2,160 روپے (24 روپے/کلو)۔',
    effectiveDate: TODAY,
    sortOrder: 3,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'mandi-fresh-maund',
    nameEn: 'Corn Grass / Napier Grass (36kg Bag)',
    nameUr: 'نیپیئر گھاس (36 کلو بیگ)',
    unitEn: 'Per Bag / Mun (36kg)',
    unitUr: 'فی بیگ / من (36 کلو)',
    marketLocationEn: 'Memon Goth Highway',
    marketLocationUr: 'میمن گوٹھ ہائی وے',
    ratePkr: 720,
    previousRatePkr: 700,
    isFeatured: false,
    notesEn: 'Morning harvested Napier grass & corn grass (makai ghass) — 36 kg mun per bag.',
    notesUr: 'صبح کی تازہ نیپیئر گھاس (36 کلو من فی بیگ)۔',
    effectiveDate: TODAY,
    sortOrder: 4,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'mandi-mix-grass',
    nameEn: 'Mix Grass (36kg Bag)',
    nameUr: 'مکس گھاس (36 کلو بیگ)',
    unitEn: 'Per Bag / Mun (36kg)',
    unitUr: 'فی بیگ / من (36 کلو)',
    marketLocationEn: 'Cattle Colony Mandi',
    marketLocationUr: 'کیٹل کالونی منڈی',
    ratePkr: 750,
    previousRatePkr: 750,
    isFeatured: false,
    notesEn: 'Fresh daily mixed green fodder packed at 36 kg mun per bag.',
    notesUr: 'تازہ مکس چارہ 36 کلو من فی بیگ۔',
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
