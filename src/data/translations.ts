import type { Lang, PageId, ProductCategory } from './catalog.ts';

export const NAV_LABELS: Record<PageId, Record<Lang, string>> = {
  home: { en: 'Home', ur: 'ہوم' },
  mandi: { en: 'Mandi Rate', ur: 'منڈی ریٹ' },
  products: { en: 'Products', ur: 'پروڈکٹس' },
  order: { en: 'Order', ur: 'آرڈر' },
  bill: { en: 'Bill Maker', ur: 'بل میکر' },
  whatsapp: { en: 'WhatsApp', ur: 'واٹس ایپ' },
  tools: { en: 'Tools', ur: 'ٹولز' },
  about: { en: 'About', ur: 'ہمارے بارے میں' },
  export: { en: 'Export', ur: 'ایکسپورٹ' },
  ar_export: { en: 'العربية Export', ur: 'عربی ایکسپورٹ' },
  blog: { en: 'Blog', ur: 'بلاگ' },
  admin: { en: 'Admin', ur: 'ایڈمن' },
};

export const CATEGORY_LABELS: Record<ProductCategory, Record<Lang, string>> = {
  all: { en: 'All Fodder', ur: 'تمام چارہ' },
  silage: { en: 'Silage', ur: 'سائیلیج' },
  road_grass: { en: 'Rhodes Grass', ur: 'روڈس گراس' },
  green_grass: { en: 'Maize & Mix Grass', ur: 'مکئی اور مکس کتر' },
  dry_fodder: { en: 'Dry Fodder', ur: 'خشک چارہ' },
};

export const COPY = {
  brandName: { en: 'A-H Grass & Silage', ur: 'اے ایچ گھاس اینڈ سائیلیج' },
  brandShort: { en: 'A-H', ur: 'اے ایچ' },
  brandSubtitle: { en: 'Grass & Silage', ur: 'گھاس اینڈ سائیلیج' },
  slogan: {
    en: 'Better Fodder, Healthier Animals, Higher Production',
    ur: 'بہتر چارہ اور صحتمند جانور، زیادہ پیداوار',
  },
  heroTitle: {
    en: 'Maize Grass, Corn Silage with Premium Packaging, and Rhodes Grass in Karachi',
    ur: 'کراچی میں مکئی کتر، پریمیم پیکیجنگ کے ساتھ کارن سائیلیج اور روڈس گراس',
  },
  heroSubtitle: {
    en: 'Pure Maize grass (makai ki kuttar, 36kg/mun), A-quality Corn Silage with premium airtight packaging (60/80/90kg bundles & Bori), sun-cured Rhodes grass hay (80kg bundles), and Mix grass (mix kuttar) delivered across Cattle Colony and Super Highway (Memon Goth).',
    ur: 'کیٹل کالونی اور سپر ہائی وے (میمن گوٹھ) کے ڈیری فارمز کے لیے خالص مکئی کتر (36 کلو فی بیگ)، پریمیم ہوا بند پیکیجنگ کے ساتھ اے کوالٹی کارن سائیلیج (60/80/90 کلو بنڈل اور بوری)، روڈس گراس (80 کلو بنڈل) اور مکس کتر۔',
  },
  ctaOrder: { en: 'Order Online', ur: 'آن لائن آرڈر' },
  ctaBill: { en: 'Create Bill', ur: 'بل بنائیں' },
  ctaWhatsApp: { en: 'Order on WhatsApp', ur: 'واٹس ایپ آرڈر' },
  ctaExploreProducts: { en: 'Browse Products', ur: 'پروڈکٹس دیکھیں' },
  ctaCallNow: { en: 'Call Now', ur: 'کال کریں' },
  ctaDirections: { en: 'Directions', ur: 'لوکیشن' },

  mandiRateHeading: { en: 'Mix Grass Mandi Rate', ur: 'مکس کتر منڈی ریٹ' },
  mandiRateSub: {
    en: 'Daily Karachi market benchmark rates for Mix grass (mix of Napier and Maize grass), maize grass, Rhodes grass (Rs. 18/kg), and silage (Rs. 24/kg) updated directly by our owners.',
    ur: 'کراچی کیٹل کالونی اور میمن گوٹھ منڈی کے روزانہ مکس کتر (نیپیئر اور مکئی کتر کا مکس)، مکئی کتر، روڈس گراس (18 روپے/کلو) اور سائیلیج (24 روپے/کلو) ریٹس۔',
  },
  mandiViewAll: { en: 'Full Mandi Board', ur: 'مکمل منڈی ریٹس' },
  mandiUpdated: { en: 'Effective Date', ur: 'تاریخ' },
  mandiPrevious: { en: 'Previous', ur: 'سابقہ ریٹ' },
  mandiTrendUp: { en: 'Up', ur: 'اضافہ' },
  mandiTrendDown: { en: 'Down', ur: 'کمی' },
  mandiTrendSteady: { en: 'Steady', ur: 'برقرار' },
  mandiHistory: { en: 'Recent Rate Updates', ur: 'حالیہ ریٹ تاریخ' },

  flagshipHeading: { en: 'Our Core Fodder Range', ur: 'ہماری خاص مصنوعات' },
  flagshipSub: {
    en: 'Selected daily for clean aroma, consistent moisture, and strong milk yield.',
    ur: 'روزانہ تازہ کٹائی، بہترین خوشبو اور زیادہ دودھ کی پیداوار کے لیے۔',
  },
  flagshipRoadTitle: { en: 'Rhodes Grass', ur: 'روڈس گراس' },
  flagshipRoadDesc: { en: 'Sun-Cured Low Moisture Hay (<12%)', ur: 'کم نمی والا بہترین روڈس گراس' },
  flagshipSilageTitle: { en: 'Silage', ur: 'سائیلیج' },
  flagshipSilageDesc: {
    en: 'A-Quality Silage · Bundles & Bori',
    ur: 'اے کوالٹی سائلیج، بہترین پیکیجنگ اور بوری میں بھی دستیاب',
  },
  flagshipGrassTitle: { en: 'Maize Grass', ur: 'مکئی کتر' },
  flagshipGrassDesc: { en: 'Pure Maize Grass (Kuttar)', ur: 'خالص مکئی کتر' },

  benefitsHeading: { en: 'Key Benefits', ur: 'اہم فوائد' },
  benefitsSub: {
    en: 'Built around daily cattle nutrition and farm economics across Karachi.',
    ur: 'کراچی کے ڈیری فارمز اور جانوروں کی صحت و بچت کے لیے۔',
  },

  branchesHeading: { en: 'Our Two Branches', ur: 'ہماری دونوں برانچز' },
  branchesSub: {
    en: 'Pickup and trolley/vehicle loading available at both locations.',
    ur: 'دونوں برانچز سے سامان لوڈنگ اور سپلائی کی سہولت دستیاب ہے۔',
  },

  productsHeading: { en: 'Products & Daily Rates', ur: 'پروڈکٹس اور روزانہ ریٹس' },
  productsSub: {
    en: 'Add fodder straight to your online order or Bill Maker invoice.',
    ur: 'چارہ سیدھا آن لائن آرڈر یا بل میکر میں شامل کریں۔',
  },
  addToOrder: { en: 'Add to Cart', ur: 'کارٹ میں شامل' },
  addToBill: { en: 'Add to Bill', ur: 'بل میں شامل' },
  inStock: { en: 'Available Today', ur: 'آج دستیاب ہے' },
  outOfStock: { en: 'Ask Availability', ur: 'دستیابی پوچھیں' },
  searchProducts: { en: 'Search fodder (silage, rhodes, kuttar)...', ur: 'چارہ یا کتر تلاش کریں...' },
  noProducts: { en: 'No products match this filter.', ur: 'کوئی پروڈکٹ نہیں ملا۔' },

  orderHeading: { en: 'Online Order System', ur: 'آن لائن آرڈر سسٹم' },
  orderSub: {
    en: 'Order Rhodes grass hay bundles (80kg), Mix grass (mix kuttar — Napier aur makai ki kuttar, 36kg/mun), maize grass (makai ki kuttar), or silage (60/80/90kg bundles & Bori) and track your order number.',
    ur: 'روڈس گراس بنڈل (80 کلو)، مکس کتر (نیپیئر اور مکئی کتر کا مکس، 36 کلو فی بیگ)، مکئی کتر یا سائلیج بنڈل اور بوری آن لائن آرڈر کریں اور اپنا آرڈر نمبر ٹریک کریں۔',
  },
  placeOrder: { en: 'Place Order', ur: 'آرڈر کنفرم کریں' },
  trackOrder: { en: 'Track Order', ur: 'آرڈر ٹریک کریں' },
  orderConfirmed: { en: 'Order Received!', ur: 'آرڈر موصول ہو گیا!' },
  addedToOrderToast: { en: 'Added to Order Cart', ur: 'آرڈر کارٹ میں شامل ہو گیا' },

  billHeading: { en: 'Bill Maker', ur: 'بل میکر' },
  billSub: {
    en: 'Create clean receipts, print PDFs, save bill history, and send totals directly on WhatsApp.',
    ur: 'صاف رسید بنائیں، پرنٹ کریں، محفوظ کریں اور سیدھا واٹس ایپ پر بھیجیں۔',
  },
  billBranch: { en: 'Branch', ur: 'برانچ' },
  billNumber: { en: 'Invoice No.', ur: 'بل نمبر' },
  billDate: { en: 'Date', ur: 'تاریخ' },
  customerName: { en: 'Customer / Farm Name', ur: 'گاہک / فارم کا نام' },
  customerPhone: { en: 'Phone / WhatsApp', ur: 'فون / واٹس ایپ' },
  customerAddress: { en: 'Delivery Address / Bara No.', ur: 'پتہ / باڑہ نمبر' },
  addItemCatalog: { en: 'Quick Add from Catalog', ur: 'پروڈکٹ شامل کریں' },
  addCustomItem: { en: 'Add Custom Item', ur: 'نئی آئٹم شامل کریں' },
  itemName: { en: 'Item', ur: 'آئٹم' },
  itemQty: { en: 'Qty', ur: 'تعداد' },
  itemUnit: { en: 'Unit', ur: 'یونٹ' },
  itemRate: { en: 'Rate (Rs.)', ur: 'ریٹ' },
  itemTotal: { en: 'Amount', ur: 'رقم' },
  subtotal: { en: 'Subtotal', ur: 'ٹوٹل رقم' },
  discount: { en: 'Discount (Rs.)', ur: 'رعایت' },
  deliveryCharge: { en: 'Transport / Delivery', ur: 'کرایہ / ڈلیوری' },
  previousBalance: { en: 'Previous Balance', ur: 'سابقہ بقایا' },
  grandTotal: { en: 'Grand Total', ur: 'کل رقم' },
  paidAmount: { en: 'Paid / Advance', ur: 'وصول رقم' },
  balanceDue: { en: 'Balance Due', ur: 'بقایا رقم' },
  billNotes: { en: 'Notes', ur: 'نوٹ' },
  saveBill: { en: 'Save Bill', ur: 'بل محفوظ کریں' },
  printBill: { en: 'Print / PDF', ur: 'پرنٹ / پی ڈی ایف' },
  copyReceipt: { en: 'Copy Text', ur: 'کاپی کریں' },
  sendBillWa: { en: 'Send on WhatsApp', ur: 'واٹس ایپ پر بھیجیں' },
  newBill: { en: 'New Bill', ur: 'نیا بل' },
  savedBills: { en: 'Saved Bills', ur: 'محفوظ بل' },
  noSavedBills: { en: 'No saved bills yet. Save your first receipt above.', ur: 'ابھی کوئی محفوظ بل نہیں ہے۔' },
  billSavedToast: { en: 'Bill saved successfully', ur: 'بل محفوظ ہو گیا ہے' },
  copiedToast: { en: 'Copied to clipboard', ur: 'کاپی ہو گیا ہے' },
  addedToBillToast: { en: 'Added to Bill Maker', ur: 'بل میکر میں شامل ہو گیا' },

  waHeading: { en: 'WhatsApp Order Center', ur: 'واٹس ایپ آرڈر سینٹر' },
  waSub: {
    en: 'Send fodder orders, ask daily rates, or message either Karachi branch in one tap.',
    ur: 'ایک کلک میں چارے کا آرڈر دیں، روزانہ ریٹ پوچھیں یا برانچ سے رابطہ کریں۔',
  },
  waSelectBranch: { en: 'Choose Branch Line', ur: 'برانچ نمبر منتخب کریں' },
  waQuickOrder: { en: 'Quick Order Builder', ur: 'فوری آرڈر فارم' },
  waTemplates: { en: 'Ready Message Templates', ur: 'تیار میسج ٹیمپلیٹس' },
  waPreview: { en: 'Message Preview', ur: 'میسج کا پیش منظر' },
  waDeliveryType: { en: 'Order Type', ur: 'آرڈر کی قسم' },
  waDelivery: { en: 'Farm Delivery', ur: 'فارم ڈلیوری' },
  waPickup: { en: 'Branch Pickup', ur: 'برانچ پک اپ' },

  toolsHeading: { en: 'Dairy Farm Tools', ur: 'ڈیری فارم ٹولز' },
  toolsSub: {
    en: 'Simple calculators to plan daily fodder rations, convert weights, estimate profit, and size silage storage.',
    ur: 'روزانہ چارے کا حساب، وزن کی تبدیلی، منافع کا اندازہ اور سائیلیج اسٹوریج کیلکولیٹر۔',
  },

  aboutHeading: { en: 'About A-H Grass & Silage', ur: 'اے ایچ گھاس اینڈ سائیلیج کا تعارف' },
  aboutSub: {
    en: 'Trusted daily fodder and silage supply serving dairy farms across Karachi.',
    ur: 'کراچی بھر کے ڈیری فارمز کے لیے قابل اعتماد روزانہ چارہ اور سائیلیج سپلائی۔',
  },
  aboutStory1: {
    en: 'A-H Grass & Silage specializes in sun-cured Rhodes grass (Chloris gayana), A-quality silage (60/80/90kg bundles & Bori), and morning Mix grass (mix kuttar — Napier aur makai ki kuttar, 36kg/mun) & Maize grass (makai ki kuttar). Every load is selected for moisture balance, aroma, and easy digestion so dairy animals stay healthy and milk output stays consistent.',
    ur: 'اے ایچ گھاس اینڈ سائیلیج کم نمی والے معیاری روڈس گراس (Chloris gayana)، اے کوالٹی سائلیج (بنڈل اور بوری) اور صبح کا مکس کتر (نیپیئر اور مکئی کتر کا مکس) و مکئی کتر کی سپلائی کرتا ہے۔ ہر لوڈ جانوروں کی صحت اور مستقل دودھ کی پیداوار کو مدنظر رکھ کر تیار کیا جاتا ہے۔',
  },
  aboutStory2: {
    en: 'Operating from two strategic Karachi branches — Road No. 7 Cattle Colony near Gujar Chowk and Major Fasih on Memon Goth Highway near Sulangi Stop — we support both small cattle sheds and large commercial dairy farms with timely loading and transparent billing.',
    ur: 'کراچی کی دو اہم برانچز — روڈ نمبر 7 کیٹل کالونی نزد گجر چوک اور میجر فصیح میمن گوٹھ ہائی وے نزد سولنگی اسٹاپ — سے ہم چھوٹے اور بڑے تمام ڈیری فارمز کو بروقت سپلائی اور صاف بلنگ فراہم کرتے ہیں۔',
  },
  originalPosterTitle: { en: 'Official Rate & Info Banner', ur: 'آفیشل برانچ اور معلومات بینر' },
  adminHeading: { en: 'Owner Admin Panel', ur: 'مالک ایڈمن پینل' },
  adminSub: {
    en: 'Sign in with your saved Owner ID and password to update daily Mix Grass Mandi Rates, product prices, and customer orders.',
    ur: 'منڈی ریٹس، پروڈکٹ قیمتیں اور آن لائن آرڈرز اپ ڈیٹ کرنے کے لیے اپنے ایڈمن آئی ڈی اور پاس ورڈ سے سائن ان کریں۔',
  },
  footerRights: { en: 'All rights reserved.', ur: 'تمام حقوق محفوظ ہیں۔' },
} as const;
