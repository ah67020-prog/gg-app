export type Lang = 'en' | 'ur';
export type PageId = 'home' | 'products' | 'bill' | 'whatsapp' | 'tools' | 'about';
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
    summaryEn: 'Wrapped fermented corn silage with balanced energy and high milk yield.',
    summaryUr: 'پلاسٹک میں محفوظ مکئی کا سائیلیج جو دودھ کی پیداوار بڑھاتا ہے۔',
    unitEn: 'Per Bale (50kg)',
    unitUr: 'فی بیل (50 کلو)',
    weightKg: 50,
    pricePkr: 1450,
    inStock: true,
    imageKey: 'silage',
    sortOrder: 1,
  },
  {
    id: 'road-grass-roll',
    category: 'road_grass',
    nameEn: 'Cut Road Grass Roll',
    nameUr: 'کٹا ہوا روڈ گراس رول',
    summaryEn: 'Tightly rolled fresh cut road grass fodder ready for daily herd feeding.',
    summaryUr: 'روزمرہ چارے کے لیے مضبوطی سے بندھا تازہ کٹا ہوا روڈ گراس۔',
    unitEn: 'Per Roll (40kg)',
    unitUr: 'فی رول (40 کلو)',
    weightKg: 40,
    pricePkr: 880,
    inStock: true,
    imageKey: 'road_grass',
    sortOrder: 2,
  },
  {
    id: 'fresh-green-grass',
    category: 'green_grass',
    nameEn: 'Fresh Green Grass',
    nameUr: 'تازہ ہری گھاس',
    summaryEn: 'Daily harvested green Rhodes & Napier fodder rich in fiber and moisture.',
    summaryUr: 'روزانہ کٹی ہوئی تازہ ہری گھاس، ریشے اور غذائیت سے بھرپور۔',
    unitEn: 'Per Maund (40kg)',
    unitUr: 'فی من (40 کلو)',
    weightKg: 40,
    pricePkr: 720,
    inStock: true,
    imageKey: 'fresh_grass',
    sortOrder: 3,
  },
  {
    id: 'mini-silage-bundle',
    category: 'silage',
    nameEn: 'Wrapped Mini Silage',
    nameUr: 'چھوٹا سائیلیج بیل',
    summaryEn: 'Easy-to-handle sealed silage bundle suited for small sheds and zero spoilage.',
    summaryUr: 'چھوٹے فارمز کے لیے آسان اور محفوظ سائیلیج بنڈل۔',
    unitEn: 'Per Bale (40kg)',
    unitUr: 'فی بیل (40 کلو)',
    weightKg: 40,
    pricePkr: 1180,
    inStock: true,
    imageKey: 'silage',
    sortOrder: 4,
  },
  {
    id: 'dry-road-grass',
    category: 'dry_fodder',
    nameEn: 'Sun-Cured Road Grass',
    nameUr: 'خشک روڈ گراس',
    summaryEn: 'Clean dried road grass hay with strong aroma for balanced rumination.',
    summaryUr: 'صاف خشک روڈ گراس جو ہاضمے اور متوازن خوراک کے لیے بہترین ہے۔',
    unitEn: 'Per Roll (35kg)',
    unitUr: 'فی رول (35 کلو)',
    weightKg: 35,
    pricePkr: 950,
    inStock: true,
    imageKey: 'road_grass',
    sortOrder: 5,
  },
  {
    id: 'alfalfa-green-mix',
    category: 'green_grass',
    nameEn: 'Green Fodder Mix',
    nameUr: 'ہرا چارہ مکس',
    summaryEn: 'High-protein seasonal green fodder mix cut fresh every morning.',
    summaryUr: 'صبح سویرے کٹا ہوا زیادہ پروٹین والا موسمی ہرا چارہ۔',
    unitEn: 'Per Maund (40kg)',
    unitUr: 'فی من (40 کلو)',
    weightKg: 40,
    pricePkr: 920,
    inStock: true,
    imageKey: 'fresh_grass',
    sortOrder: 6,
  },
];

export const KEY_BENEFITS = [
  {
    en: 'Higher Milk Production',
    ur: 'دودھ کی پیداوار میں اضافہ',
    detailEn: 'Energy-dense silage & fresh green fiber support steady daily milk yield.',
    detailUr: 'توانائی سے بھرپور سائیلیج اور ہری گھاس روزانہ دودھ کی پیداوار بڑھاتی ہے۔',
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

export function formatPkr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rs. ${safe.toLocaleString('en-PK')}`;
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message)}`;
}
