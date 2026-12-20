import { ASSET_PATHS } from './catalog.ts';

export interface BlogSection {
  headingEn: string;
  headingUr: string;
  paragraphsEn: string[];
  paragraphsUr: string[];
  bulletsEn?: string[];
  bulletsUr?: string[];
}

export interface BlogArticle {
  slug: string;
  publishedDate: string;
  readTimeEn: string;
  readTimeUr: string;
  categoryEn: string;
  categoryUr: string;
  image: string;
  imageAlt: string;
  titleEn: string;
  titleUr: string;
  metaDescription: string;
  keywords: string;
  excerptEn: string;
  excerptUr: string;
  keyTakeawaysEn: string[];
  keyTakeawaysUr: string[];
  metricsTable: Array<{
    metricEn: string;
    metricUr: string;
    targetEn: string;
    targetUr: string;
    whyEn: string;
    whyUr: string;
  }>;
  sections: BlogSection[];
}

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: 'making-silage-for-better-dairy-returns',
    publishedDate: '2026-12-21',
    readTimeEn: '6 min read',
    readTimeUr: '6 منٹ مطالعہ',
    categoryEn: 'Dairy Economics & Yield',
    categoryUr: 'ڈیری منافع اور پیداوار',
    image: ASSET_PATHS.silage,
    imageAlt: 'A-quality airtight wrapped Corn Silage bundles for high-return dairy farming in Karachi',
    titleEn: 'Making Quality Silage for Better Dairy Farm Returns in Pakistan',
    titleUr: 'زیادہ ڈیری منافع کے لیے معیاری سائیلیج بنانے اور منتخب کرنے کا طریقہ',
    metaDescription:
      'Learn how high-energy corn & grass silage cuts concentrate feed cost, increases daily milk yield, and protects dairy farm profit in Karachi and Pakistan.',
    keywords:
      'making silage for better returns, corn silage dairy profit Pakistan, milk yield silage Karachi, silage vs loose fodder cost, A-H Grass and Silage',
    excerptEn:
      'Feed accounts for over 60% of dairy farm expenses. Discover how cutting at the right maturity, targeting 30–35% dry matter, and using airtight packaging turn silage into higher milk yield and lower wanda bills.',
    excerptUr:
      'ڈیری فارم کے 60% سے زائد اخراجات چارے اور خوراک پر آتے ہیں۔ جانیے کہ درست وقت پر کٹائی، 30 تا 35% خشک مادہ اور ہوا بند پیکیجنگ سے دودھ کی پیداوار کیسے بڑھتی ہے اور ونڈے کا خرچ کم ہوتا ہے۔',
    keyTakeawaysEn: [
      'Every 1 MJ/kg DM increase in silage metabolizable energy (ME) can lift daily milk production by 1.2–1.8 liters per cow or reduce concentrate (wanda) cost.',
      'Harvesting maize at 30–35% Dry Matter (milk-line stage) delivers peak starch (TDN 68%) and clean lactic fermentation.',
      'Airtight multi-layer packaging eliminates top-layer mold, saving 10–18% in invisible dry-matter losses common in open pits.',
    ],
    keyTakeawaysUr: [
      'سائیلیج کی توانائی (ME) میں ہر 1 MJ/kg DM اضافے سے فی گائے روزانہ 1.2 تا 1.8 لیٹر دودھ بڑھتا ہے یا ونڈے کی بچت ہوتی ہے۔',
      '30 تا 35% خشک مادہ (دودھیا دانہ مرحلہ) پر مکئی کی کٹائی سے زیادہ نشاستہ (TDN 68%) اور بہترین خمیر ملتا ہے۔',
      'ہوا بند پیکیجنگ اوپری تہہ کی پھپھوندی ختم کرتی ہے اور کھلے گڑھوں کے مقابلے میں 10 تا 18% چارے کا ضیاع بچاتی ہے۔',
    ],
    metricsTable: [
      {
        metricEn: 'Dry Matter (DM)',
        metricUr: 'خشک مادہ (DM)',
        targetEn: '30% – 35%',
        targetUr: '30% – 35%',
        whyEn: 'Prevents nutrient runoff and supports fast compaction.',
        whyUr: 'غذائی اجزاء کو بہنے سے روکتا ہے اور دباؤ آسان بناتا ہے۔',
      },
      {
        metricEn: 'Metabolizable Energy (ME)',
        metricUr: 'توانائی (ME)',
        targetEn: '10.4 – 11.0 MJ/kg DM',
        targetUr: '10.4 – 11.0 MJ/kg DM',
        whyEn: 'Directly drives daily milk liters and body condition.',
        whyUr: 'روزانہ دودھ کی مقدار اور جانور کی صحت بڑھاتا ہے۔',
      },
      {
        metricEn: 'TDN Energy',
        metricUr: 'کل غذائیت (TDN)',
        targetEn: '65% – 70%',
        targetUr: '65% – 70%',
        whyEn: 'Lowers expensive concentrate (wanda) dependency.',
        whyUr: 'مہنگے ونڈے پر انحصار کم کرتا ہے۔',
      },
      {
        metricEn: 'Target pH',
        metricUr: 'درست پی ایچ (pH)',
        targetEn: '3.8 – 4.2',
        targetUr: '3.8 – 4.2',
        whyEn: 'Locks in sweet aroma and stops spoilage bacteria.',
        whyUr: 'میٹھی خوشبو محفوظ رکھتا ہے اور پھپھوندی روکتا ہے۔',
      },
    ],
    sections: [
      {
        headingEn: 'Why Silage Quality Directly Controls Dairy Farm Profit',
        headingUr: 'معیاری سائیلیج ڈیری فارم کے منافع پر کیسے اثر انداز ہوتا ہے؟',
        paragraphsEn: [
          'Across Karachi dairy farms in Cattle Colony, Landhi, Malir, and Memon Goth, feed is the single largest daily operating expense. When fodder quality fluctuates with seasonal green-grass shortages, milking cows and buffaloes drop yield quickly—and farmers try to compensate by adding costly concentrate (wanda).',
          'High-digestibility Corn Silage solves both problems: it locks peak-harvest energy into every kilogram so your herd receives the same consistent nutrition 12 months a year, reducing feed waste in the trough and stabilizing daily milk fat and yield.',
        ],
        paragraphsUr: [
          'کراچی کے کیٹل کالونی، لانڈھی، ملیر اور میمن گوٹھ کے ڈیری فارمز میں چارہ سب سے بڑا روزانہ خرچ ہے۔ جب موسمی تبدیلی کے باعث ہرے چارے کا معیار گرتا ہے تو دودھ کی پیداوار کم ہو جاتی ہے اور فارمرز کو مہنگا ونڈا بڑھانا پڑتا ہے۔',
          'اے کوالٹی کارن سائیلیج دونوں مسائل حل کرتا ہے: یہ فصل کی بہترین توانائی کو سال کے 12 مہینے محفوظ رکھتا ہے، کھرلی میں ضیاع کم کرتا ہے اور روزانہ دودھ اور چکنائی کو مستحکم رکھتا ہے۔',
        ],
      },
      {
        headingEn: 'Cut Timing & Moisture: The Foundation of Better Returns',
        headingUr: 'کٹائی کا صحیح وقت اور نمی: زیادہ منافع کی بنیاد',
        paragraphsEn: [
          'Cutting too early (below 25% dry matter) produces wet, sour silage that loses valuable sugars through effluent runoff. Cutting too late (above 40% dry matter) creates woody stems that are hard to compact, trapping oxygen and causing mold.',
          'At A-H Grass & Silage, our A-quality Corn Silage is harvested at ~32% dry matter (68% moisture) delivering 68% TDN and 10.6 MJ/kg DM—the exact sweet spot for Pakistani milking herds.',
        ],
        paragraphsUr: [
          'بہت جلدی کٹائی (25% سے کم خشک مادہ) سے گیلا اور کھٹا سائیلیج بنتا ہے جس میں غذائی رس ضائع ہو جاتا ہے۔ بہت دیر سے کٹائی (40% سے زیادہ خشک مادہ) میں ڈنٹھل سخت ہو جاتے ہیں اور ہوا پھنسنے سے پھپھوندی لگتی ہے۔',
          'اے ایچ گھاس اینڈ سائیلیج کا اے کوالٹی کارن سائیلیج تقریباً 32% خشک مادہ (68% نمی) پر تیار ہوتا ہے جو 68% TDN اور 10.6 MJ/kg DM توانائی دیتا ہے۔',
        ],
        bulletsEn: [
          'Check cob kernel milk-line (half to two-thirds down the grain) before harvesting maize.',
          'Pair 15–22 kg/day of Corn Silage with 4–6 kg/day of Sun-Cured Rhodes Grass Hay for ideal rumen fiber.',
          'Use sealed 60 kg, 80 kg, 90 kg bundles or custom weights (36–1,000 kg) so each opening is consumed fresh with zero spoilage.',
        ],
        bulletsUr: [
          'مکئی کی کٹائی سے پہلے دانے کی دودھیا لکیر (آدھے سے دو تہائی) چیک کریں۔',
          'بہترین ہاضمے کے لیے روزانہ 15 تا 22 کلو کارن سائیلیج کے ساتھ 4 تا 6 کلو خشک روڈس گراس شامل کریں۔',
          'سیل بند 60، 80، 90 کلو بنڈل یا کسٹم وزن (36 تا 1,000 کلو) استعمال کریں تاکہ ہر پیکنگ تازہ ختم ہو اور ضائع نہ ہو۔',
        ],
      },
    ],
  },
  {
    slug: 'how-is-silage-made-step-by-step',
    publishedDate: '2026-12-21',
    readTimeEn: '7 min read',
    readTimeUr: '7 منٹ مطالعہ',
    categoryEn: 'Silage Production Process',
    categoryUr: 'سائیلیج بنانے کا مکمل طریقہ',
    image: ASSET_PATHS.maizeGrass,
    imageAlt: 'Freshly chopped green Maize Grass (makai ki kuttar) and sunlit maize field ready for silage making',
    titleEn: 'How Is Corn & Grass Silage Made? Complete Step-by-Step Guide',
    titleUr: 'کارن اور گراس سائیلیج کیسے بنایا جاتا ہے؟ مکمل مرحلہ وار گائیڈ',
    metaDescription:
      'Step-by-step guide to making clean, mold-free corn and grass silage: harvesting, wilting, precision chopping, airtight compaction, sealing, and anaerobic fermentation.',
    keywords:
      'how is grass silage made, how corn silage is made step by step, silage fermentation process, silage chop length, anaerobic sealing silage Pakistan',
    excerptEn:
      'From selecting peak-sugar maize or grass crops to precision chopping, oxygen-free compaction, and airtight UV sealing—here is how high-grade silage is produced from field to dairy trough.',
    excerptUr:
      'بہترین فصل کے انتخاب سے لے کر باریک کٹائی، ہوا نکال کر دبانے، ایئر ٹائٹ پیکیجنگ اور خمیر کے مکمل عمل تک—معیاری سائیلیج بنانے کا آسان اور مکمل طریقہ۔',
    keyTakeawaysEn: [
      'Silage preservation works by excluding oxygen (anaerobic conditions) so natural lactic acid bacteria convert plant sugars into lactic acid, dropping pH to ~4.0.',
      'Precision chop length (12–20 mm for maize, 25–40 mm for grass) allows tight compaction while keeping enough effective fiber for healthy cow rumination.',
      'Once sealed, fermentation completes in 21–35 days; keeping bales airtight protects feed quality for 12+ months.',
    ],
    keyTakeawaysUr: [
      'سائیلیج کو محفوظ رکھنے کا اصول آکسیجن کو مکمل باہر نکالنا ہے تاکہ قدرتی لیکٹک ایسڈ بیکٹیریا فصل کی مٹھاس کو لیکٹک ایسڈ میں بدل کر پی ایچ ~4.0 کر دیں۔',
      'درست کٹائی (مکئی کے لیے 12 تا 20 ملی میٹر) دباؤ کو مضبوط بناتی ہے اور گائے بھینسوں کی جگالی کے لیے ریشہ برقرار رکھتی ہے۔',
      'سیل کرنے کے بعد 21 تا 35 دن میں خمیر مکمل ہو جاتا ہے اور ہوا بند پیکنگ میں 12 ماہ سے زیادہ محفوظ رہتا ہے۔',
    ],
    metricsTable: [
      {
        metricEn: 'Step 1 · Harvest Stage',
        metricUr: 'مرحلہ 1 · کٹائی',
        targetEn: '30–35% DM (Clean cut)',
        targetUr: '30–35% خشک مادہ',
        whyEn: 'Avoids soil contamination and maximizes natural sugars.',
        whyUr: 'مٹی شامل ہونے سے بچاتا ہے اور قدرتی شکر زیادہ رکھتا ہے۔',
      },
      {
        metricEn: 'Step 2 · Precision Chop',
        metricUr: 'مرحلہ 2 · باریک کٹائی',
        targetEn: '12–20 mm uniform chop',
        targetUr: '12–20 ملی میٹر یکساں کٹائی',
        whyEn: 'Allows high-density packing and easy cattle intake.',
        whyUr: 'مضبوط دباؤ اور جانوروں کے کھانے میں آسانی دیتا ہے۔',
      },
      {
        metricEn: 'Step 3 · Compaction & Sealing',
        metricUr: 'مرحلہ 3 · دباؤ اور سیلنگ',
        targetEn: 'Zero trapped air · UV wrap',
        targetUr: 'ہوا سے پاک · UV پیکیجنگ',
        whyEn: 'Oxygen causes heating, yeast growth, and white/black mold.',
        whyUr: 'ہوا رہ جانے سے گرمی، خمیر خرابی اور پھپھوندی پیدا ہوتی ہے۔',
      },
      {
        metricEn: 'Step 4 · Fermentation',
        metricUr: 'مرحلہ 4 · خمیر کا عمل',
        targetEn: '21–35 days sealed',
        targetUr: '21 تا 35 دن بند رکھیں',
        whyEn: 'Stabilizes pH (3.8–4.2) for year-round sweet aroma.',
        whyUr: 'پی ایچ مستحکم کر کے سال بھر میٹھی خوشبو محفوظ رکھتا ہے۔',
      },
    ],
    sections: [
      {
        headingEn: 'Step 1: Growing & Harvesting Clean Forage',
        headingUr: 'مرحلہ 1: صاف اور صحت مند فصل کی کٹائی',
        paragraphsEn: [
          'Great silage starts in the field. Whether making Corn Silage from high-grain maize or Grass Silage from lush green forage, keep cutter blades high enough (at least 10–15 cm above ground) so soil and clostridial bacteria never enter the fodder.',
          'For grass silage, a short sun-wilt (12–24 hours) raises dry matter into the ideal 30–35% window. For maize silage, the crop is normally harvested directly at the milk-line stage when grain starch and moisture are naturally balanced.',
        ],
        paragraphsUr: [
          'بہترین سائیلیج کھیت سے شروع ہوتا ہے۔ کٹائی کے دوران مشین کا بلیڈ زمین سے کم از کم 10 تا 15 سینٹی میٹر اوپر رکھیں تاکہ مٹی اور نقصان دہ بیکٹیریا چارے میں شامل نہ ہوں۔',
          'گراس سائیلیج کے لیے 12 تا 24 گھنٹے ہلکی دھوپ لگوانے سے خشک مادہ 30 تا 35% تک پہنچ جاتا ہے، جبکہ مکئی سائیلیج سیدھا دودھیا دانہ مرحلے پر کاٹا جاتا ہے۔',
        ],
      },
      {
        headingEn: 'Step 2: Precision Chopping & Kernel Processing',
        headingUr: 'مرحلہ 2: یکساں کٹائی اور دانہ کریکنگ',
        paragraphsEn: [
          'Chopping forage uniformly into 12–20 mm pieces releases plant sugars for rapid fermentation and lets the feed pack tightly without air pockets. In Corn Silage, cracking every maize kernel ensures dairy cattle digest the starch instead of passing whole grains in manure.',
        ],
        paragraphsUr: [
          'چارے کو 12 تا 20 ملی میٹر یکساں ٹکڑوں میں کاٹنے سے قدرتی شکر باہر آتی ہے اور دباؤ کے دوران ہوا باقی نہیں رہتی۔ مکئی کے ہر دانے کا ٹوٹنا ضروری ہے تاکہ جانور مکمل نشاستہ ہضم کر سکیں۔',
        ],
      },
      {
        headingEn: 'Step 3: Rapid Compaction, Airtight Wrapping & Fermentation',
        headingUr: 'مرحلہ 3: مضبوط دباؤ، ہوا بند پیکنگ اور خمیر',
        paragraphsEn: [
          'Oxygen is the #1 enemy of silage. Immediately after chopping, the fodder is compressed densely into UV-protected airtight bundles (60 kg, 80 kg, 90 kg, Bori, or jumbo export bales) or heavy-rolled bunkers.',
          'Once oxygen is gone, natural lactic acid bacteria multiply and ferment plant sugars into lactic acid. Within 3 to 5 weeks, pH drops to 3.8–4.2—pickling the fodder naturally with a clean, sweet, fruity smell and locking in peak energy.',
        ],
        paragraphsUr: [
          'آکسیجن سائیلیج کی سب سے بڑی دشمن ہے۔ کٹائی کے فوراً بعد چارے کو مضبوطی سے دبا کر UV پروٹیکٹڈ ایئر ٹائٹ بنڈلز (60، 80، 90 کلو، بوری یا جمبو بیلز) میں سیل کر دیا جاتا ہے۔',
          'ہوا ختم ہوتے ہی قدرتی لیکٹک ایسڈ بیکٹیریا 3 سے 5 ہفتوں میں پی ایچ کو 3.8 تا 4.2 پر لا کر چارے کو قدرتی طور پر محفوظ کر دیتے ہیں، جس سے میٹھی خوشبو اور بھرپور توانائی برقرار رہتی ہے۔',
        ],
      },
    ],
  },
  {
    slug: 'quality-silage-nutrition-and-storage-guide',
    publishedDate: '2026-12-21',
    readTimeEn: '5 min read',
    readTimeUr: '5 منٹ مطالعہ',
    categoryEn: 'Quality & Feeding Guide',
    categoryUr: 'معیار اور خوراک کی گائیڈ',
    image: ASSET_PATHS.roadGrass,
    imageAlt: 'Sun-cured Rhodes Grass Hay bales paired with A-quality Corn Silage for balanced dairy nutrition',
    titleEn: 'Quality Silage Guide: How to Inspect Color, Smell, Nutrition & Storage',
    titleUr: 'معیاری سائیلیج کی پہچان: رنگ، خوشبو، غذائیت اور محفوظ ذخیرہ کی مکمل گائیڈ',
    metaDescription:
      'How to check silage quality before feeding dairy cattle: ideal olive-green color, sweet aroma, zero mold, nutrition benchmarks, and pairing with Rhodes grass hay.',
    keywords:
      'quality grass silage guide, how to check silage quality, mold free corn silage Karachi, silage storage tips Pakistan, Rhodes grass and silage ration',
    excerptEn:
      'Not all silage is equal. Use this practical farm checklist to judge color, aroma, texture, and nutrition—plus how to store bundles in Karachi heat and balance rations with Rhodes Grass Hay.',
    excerptUr:
      'ہر سائیلیج ایک جیسا نہیں ہوتا۔ اس عملی فارم چیک لسٹ سے سائیلیج کے رنگ، خوشبو، نمی اور غذائیت کی پہچان کریں اور کراچی کی گرمی میں محفوظ ذخیرے کا طریقہ جانیں۔',
    keyTakeawaysEn: [
      'Top-grade silage has an olive-green to golden-yellow color, a clean sweet/mildly acidic aroma, and cool temperature to the touch.',
      'Reject dark brown/black, slimy, hot, or ammonia-smelling silage—these signs indicate overheating or oxygen leakage that hurts milk yield and animal immunity.',
      'Store sealed bundles on dry, shaded ground off direct soil moisture, and repair any accidental plastic puncture immediately with UV silage tape.',
    ],
    keyTakeawaysUr: [
      'اے کوالٹی سائیلیج کا رنگ سبز یا سنہری زرد، خوشبو میٹھی اور ہلکی ترش، اور چھونے میں ٹھنڈا ہوتا ہے۔',
      'کالے، گہرے بھورے، گرم، چپچپے یا بدبودار سائیلیج سے پرہیز کریں—یہ ہوا داخل ہونے اور پھپھوندی کی علامت ہے جو دودھ اور صحت کو نقصان پہنچاتی ہے۔',
      'سیل بند بنڈلز کو خشک اور سایہ دار جگہ پر رکھیں اور پلاسٹک میں کسی بھی سوراخ کو فوراً ٹیپ سے بند کریں۔',
    ],
    metricsTable: [
      {
        metricEn: 'Color Check',
        metricUr: 'رنگ کی پہچان',
        targetEn: 'Olive-green / Golden-yellow',
        targetUr: 'سبز / سنہری زرد',
        whyEn: 'Dark brown or black indicates overheating (Maillard damage).',
        whyUr: 'گہرا بھورا یا کالا رنگ زیادہ گرمی اور خرابی کی نشانی ہے۔',
      },
      {
        metricEn: 'Aroma Check',
        metricUr: 'خوشبو کی پہچان',
        targetEn: 'Clean, sweet, mildly tangy',
        targetUr: 'صاف، میٹھی اور ہلکی ترش',
        whyEn: 'Rancid butter or ammonia smell signals poor fermentation.',
        whyUr: 'بدبو یا تیزابی بو خراب خمیر کی علامت ہے۔',
      },
      {
        metricEn: 'Texture & Temperature',
        metricUr: 'ساخت اور درجہ حرارت',
        targetEn: 'Firm, cool, non-slimy',
        targetUr: 'مضبوط، ٹھنڈا، غیر چپچپا',
        whyEn: 'Warm silage means aerobic spoilage has started.',
        whyUr: 'گرم سائیلیج کا مطلب ہے کہ ہوا لگنے سے خرابی شروع ہو گئی ہے۔',
      },
      {
        metricEn: 'Balanced Daily Ration',
        metricUr: 'متوازن روزانہ خوراک',
        targetEn: '15–22 kg Silage + 4–8 kg Rhodes Hay',
        targetUr: '15–22 کلو سائیلیج + 4–8 کلو روڈس گراس',
        whyEn: 'Combines high starch energy with long-stem rumen fiber.',
        whyUr: 'زیادہ توانائی کے ساتھ ہاضمے کے لیے ضروری ریشہ پورا کرتا ہے۔',
      },
    ],
    sections: [
      {
        headingEn: 'The 60-Second Farm Quality Test',
        headingUr: '60 سیکنڈ میں معیاری سائیلیج کی پہچان',
        paragraphsEn: [
          'Before feeding any new bale or bori, grab a handful from inside the pack and squeeze it tightly for 10 seconds:',
        ],
        paragraphsUr: [
          'کوئی بھی نیا بنڈل یا بوری کھولنے کے بعد مٹھی بھر سائیلیج لے کر 10 سیکنڈ دبا کر چیک کریں:',
        ],
        bulletsEn: [
          'If free water drips out, moisture is too high (>75%)—watch for sourness.',
          'If the ball slowly springs apart and feels cool with a pleasant sweet smell, moisture (~65–70%) and fermentation are ideal.',
          'Check for white/blue mold patches; discard any visibly moldy pockets before placing in the trough.',
        ],
        bulletsUr: [
          'اگر ہاتھ سے پانی ٹپکے تو نمی زیادہ ہے (75% سے زائد)۔',
          'اگر مٹھی کھولنے پر چارہ آہستہ کھل جائے، ٹھنڈا ہو اور میٹھی خوشبو دے تو نمی (65 تا 70%) اور معیار بہترین ہے۔',
          'سفید یا نیلی پھپھوندی والا حصہ کبھی جانوروں کو نہ کھلائیں۔',
        ],
      },
      {
        headingEn: 'Smart Storage Tips for Karachi’s Warm Climate',
        headingUr: 'کراچی کی گرمی میں سائیلیج محفوظ رکھنے کے اصول',
        paragraphsEn: [
          'Karachi’s coastal sun and humidity can degrade poorly wrapped silage. Always stack sealed bundles on pallets, bricks, or dry concrete under shade, away from rodents and sharp metal edges.',
          'Once a 60 kg, 80 kg, or 90 kg bundle is opened, feed it within 24–48 hours so secondary aerobic fermentation never starts. Need exact daily quantities for your herd? Order custom weights (36 kg to 1,000 kg) directly on ahgrassandsilage.com/order.',
        ],
        paragraphsUr: [
          'کراچی کی دھوپ اور نمی میں کمزور پیکنگ جلدی خراب ہو سکتی ہے۔ بنڈلز کو ہمیشہ سایہ دار اور خشک جگہ پر لکڑی یا پکے فرش پر رکھیں اور چوہوں یا نوکیلی چیزوں سے بچائیں۔',
          'کھولا ہوا 60، 80 یا 90 کلو بنڈل 24 تا 48 گھنٹے میں استعمال کر لیں۔ اپنے فارم کی درست ضرورت کے مطابق آپ ahgrassandsilage.com/order پر 36 کلو سے 1,000 کلو تک کسٹم وزن بھی آرڈر کر سکتے ہیں۔',
        ],
      },
    ],
  },
];

export function getBlogBySlug(slug: string): BlogArticle | undefined {
  return BLOG_ARTICLES.find((a) => a.slug === slug);
}
