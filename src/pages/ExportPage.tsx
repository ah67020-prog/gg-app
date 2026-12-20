import { useEffect } from 'react';
import {
  Droplets,
  Gauge,
  Globe,
  Leaf,
  Map,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Sprout,
  Truck,
  CheckCircle2,
  FileText,
  HelpCircle,
} from 'lucide-react';
import {
  ASSET_PATHS,
  BRANCHES,
  OFFICIAL_WHATSAPP_URL,
  formatPkr,
  type Lang,
  type PageId,
} from '../data/catalog.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface ExportPageProps {
  lang: Lang;
  onNavigate: (page: PageId) => void;
}

const EXPORT_SCHEMA_ID = 'ah-export-page-jsonld';

export function ExportPage({ lang, onNavigate }: ExportPageProps) {
  const isUr = lang === 'ur';

  // Inject dynamic Schema.org Product + FAQPage structured data for Export Grass ranking
  useEffect(() => {
    const existing = document.getElementById(EXPORT_SCHEMA_ID);
    if (existing) existing.remove();

    const script = document.createElement('script');
    script.id = EXPORT_SCHEMA_ID;
    script.type = 'application/ld+json';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          name: 'Export-Grade Rhodes Grass Hay (Chloris gayana)',
          description:
            'Sun-cured export grass from Pakistan with less than 12% moisture, 8.5% crude protein, 1,500 MT/month supply capacity, 20 kg to 500 kg custom compressed bales, 40ft container loading (06–18 MT), EX-FARM & CNF terms.',
          image: 'https://ahgrassandsilage.com/assets/aistudio/image_8a951ee1.png',
          brand: { '@type': 'Brand', name: 'A-H Grass & Silage' },
          category: 'Export Grass / Livestock Hay',
          offers: {
            '@type': 'Offer',
            priceCurrency: 'PKR',
            price: '1440',
            priceValidUntil: '2027-12-31',
            availability: 'https://schema.org/InStock',
            url: 'https://ahgrassandsilage.com/export',
            description: '80 kg standard bundle at Rs. 18/kg; custom 20–500 kg export bales available.',
          },
        },
        {
          '@type': 'Product',
          name: 'Export-Grade Corn Silage',
          description:
            'A-quality fermented Corn Silage in airtight UV-protected packaging (60 kg, 80 kg, 90 kg bundles, Bori & jumbo export bales). High energy (TDN 68%, ME 10.6 MJ/kg DM) for dairy cattle export and commercial farms.',
          image: 'https://ahgrassandsilage.com/assets/aistudio/image_8a951ee1.png',
          brand: { '@type': 'Brand', name: 'A-H Grass & Silage' },
          category: 'Export Silage / Corn Silage',
          offers: {
            '@type': 'Offer',
            priceCurrency: 'PKR',
            price: '1920',
            priceValidUntil: '2027-12-31',
            availability: 'https://schema.org/InStock',
            url: 'https://ahgrassandsilage.com/export',
            description: 'Rs. 24/kg in 60 kg, 80 kg, 90 kg airtight bundles and also available in Bori.',
          },
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Do you supply export grass (Rhodes Grass Hay) in 40ft containers from Pakistan?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. A-H Grass & Silage supplies sun-cured Rhodes Grass hay (Chloris gayana) with less than 12% moisture and 1,500 MT/month capability. We load 06 MT to 18 MT per 40ft container in custom 20 kg to 500 kg compressed bales on EX-FARM and CNF terms.',
              },
            },
            {
              '@type': 'Question',
              name: 'What are the moisture and nutrition levels of your export Rhodes Grass?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Our Rhodes Grass hay maintains less than 12% moisture (~11%), 89% dry matter, 8.5% crude protein, 53% TDN, 68% NDF fiber, 8.1 MJ/kg DM metabolizable energy, 0.36% calcium, and 0.22% phosphorus.',
              },
            },
            {
              '@type': 'Question',
              name: 'Is Corn Silage available for bulk and export orders?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. Our A-quality Corn Silage is sealed in airtight, durable UV-protected packaging at Rs. 24/kg (60 kg, 80 kg, 90 kg bundles, Bori, and custom bulk orders) delivering 68% TDN and 10.6 MJ/kg DM energy.',
              },
            },
          ],
        },
      ],
    });
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, []);

  const rhodesSpecs = [
    {
      icon: Leaf,
      title: isUr ? 'تازہ، سبز اور نرم روڈس گراس' : 'Fresh, Green & Soft Grass',
      detail: isUr
        ? 'ہضم کرنے میں آسان، بہترین قدرتی رنگ اور صاف خوشبو'
        : 'Clean, dust-free, highly palatable texture for dairy, beef, camel & equine herds',
    },
    {
      icon: Droplets,
      title: isUr ? 'نمی 12% سے کم' : 'Moisture Less Than 12%',
      detail: isUr
        ? 'پھپھوندی سے پاک اور طویل عرصے کے محفوظ ذخیرے کے لیے موزوں'
        : 'Sun-cured for safe container shipping and long-term mold-free storage',
    },
    {
      icon: Gauge,
      title: isUr ? '1,500 ٹن ماہانہ صلاحیت' : '1,500 MT / Month Capability',
      detail: isUr
        ? 'سال بھر مسلسل کمرشل اور ایکسپورٹ سپلائی'
        : 'Reliable year-round supply capacity for bulk buyers and importers',
    },
    {
      icon: Map,
      title: isUr ? '900+ ایکڑ سنٹرل پنجاب' : 'Over 900 Acres Central Punjab',
      detail: isUr
        ? 'وسیع آبپاشی والے زرعی رقبے پر معیاری کاشت'
        : 'Cultivated on prime irrigated farmland with uniform cutting standards',
    },
    {
      icon: Map,
      title: isUr ? '400+ ایکڑ میرپور خاص' : 'Over 400 Acres Mirpur Khas',
      detail: isUr
        ? 'سندھ سے کراچی بندرگاہ اور فارمز تک تیز ترین ترسیل'
        : 'Direct Sindh harvest offering rapid Karachi port and farm dispatch',
    },
    {
      icon: Package,
      title: isUr ? '20 تا 500 کلو کسٹم بیلز' : 'Custom Bales (20 kg – 500 kg)',
      detail: isUr
        ? 'مقامی 80 کلو بنڈل (18 روپے/کلو) اور ایکسپورٹ کے لیے کسٹم وزن'
        : 'Standard 80 kg local bundle (Rs. 18/kg) or custom high-density export bales',
    },
    {
      icon: Truck,
      title: isUr ? '06 تا 18 ٹن فی 40 فٹ کنٹینر' : '06 MT to 18 MT / 40ft Container',
      detail: isUr
        ? 'ہائی ڈینسٹی کمپریسڈ لوڈنگ تاکہ فریٹ کی بچت ہو'
        : 'Optimized high-density bale loading for cost-effective sea freight',
    },
    {
      icon: Globe,
      title: isUr ? 'EX-FARM اور CNF شرائط' : 'EX-FARM & CNF Delivery Terms',
      detail: isUr
        ? 'مقامی ڈلیوری اور بین الاقوامی ایکسپورٹ بائرز کے لیے لچکدار شرائط'
        : 'Flexible trade pricing and dispatch options for global buyers',
    },
  ];

  const rhodesNutrition = [
    { labelEn: 'Dry Matter (DM)', labelUr: 'خشک مادہ (DM)', value: '89%' },
    { labelEn: 'Moisture', labelUr: 'نمی (Moisture)', value: '11% (<12%)' },
    { labelEn: 'Crude Protein (CP)', labelUr: 'کروڈ پروٹین (CP)', value: '8.5%' },
    { labelEn: 'TDN Energy', labelUr: 'کل غذائیت (TDN)', value: '53%' },
    { labelEn: 'NDF Fiber', labelUr: 'ریشہ (NDF)', value: '68%' },
    { labelEn: 'Metabolizable Energy', labelUr: 'توانائی (ME)', value: '8.1 MJ/kg DM' },
    { labelEn: 'Calcium (Ca)', labelUr: 'کیلشیم (Ca)', value: '0.36%' },
    { labelEn: 'Phosphorus (P)', labelUr: 'فاسفورس (P)', value: '0.22%' },
  ];

  const rhodesBenefits = [
    {
      en: 'Ideal long-stem fiber keeps rumen healthy and improves feed digestion.',
      ur: 'بہترین ریشہ جانوروں کے ہاضمے کو درست رکھتا ہے اور خوراک مکمل جذب ہوتی ہے۔',
    },
    {
      en: 'Low moisture (<12%) prevents heat buildup, mold, and spoilage during transit.',
      ur: 'کم نمی (<12%) کی وجہ سے شپنگ اور ذخیرے کے دوران پھپھوندی نہیں لگتی۔',
    },
    {
      en: 'Clean, green, soft hay preferred by high-yield dairy cows, buffaloes, camels, sheep & horses.',
      ur: 'دودھ دینے والی گائے، بھینسوں، اونٹ، بکریوں اور گھوڑوں کے لیے بہترین اور پسندیدہ چارہ۔',
    },
    {
      en: 'Consistent Bale Weight & Compression saves storage space and container shipping cost.',
      ur: 'یکساں وزن اور کمپریسڈ پیکنگ سے گودام کی جگہ اور کنٹینر کرایے میں بچت ہوتی ہے۔',
    },
    {
      en: 'Year-round dependable supply backed by 1,300+ cultivated acres in Punjab & Sindh.',
      ur: 'پنجاب اور سندھ میں 1,300 ایکڑ سے زائد کاشت سے سال بھر بلا تعطل سپلائی۔',
    },
  ];

  const cornSilageSpecs = [
    {
      icon: Sparkles,
      title: isUr ? 'اے کوالٹی کارن سائیلیج' : 'A-Quality Corn Silage',
      detail: isUr
        ? 'بہترین قسم کا خمیر شدہ کارن سائیلیج، میٹھی خوشبو اور زیادہ غذائیت'
        : 'Finest-grade fermented Corn Silage with clean sweet aroma and zero spoilage',
    },
    {
      icon: ShieldCheck,
      title: isUr ? 'بہترین ایئر ٹائٹ پیکیجنگ' : 'Best Airtight Packaging',
      detail: isUr
        ? 'ہوا بند اور مضبوط پیکنگ تاکہ تمام غذائی اجزاء محفوظ رہیں'
        : 'Heavy-duty UV-protected airtight wrapping prevents oxygen and mold entry',
    },
    {
      icon: Gauge,
      title: isUr ? 'زیادہ توانائی اور نشاستہ' : 'High Energy & Starch (TDN 68%)',
      detail: isUr
        ? 'روزانہ دودھ کی پیداوار اور چکنائی بڑھانے میں معاون'
        : 'Boosts daily milk production, butterfat percentage, and body condition',
    },
    {
      icon: Package,
      title: isUr ? 'بنڈلز اور بوری میں دستیاب' : '60 / 80 / 90 kg Bundles & Bori',
      detail: isUr
        ? '24 روپے/کلو: 60 کلو (1,440)، 80 کلو (1,920)، 90 کلو (2,160) اور بوری'
        : 'Rs. 24/kg: 60 kg (Rs. 1,440), 80 kg (Rs. 1,920), 90 kg (Rs. 2,160) & Bori',
    },
    {
      icon: Droplets,
      title: isUr ? 'متوازن نمی اور طویل محفوظگی' : 'Balanced Fermentation Moisture',
      detail: isUr
        ? 'درست نمی (68%) اور پی ایچ توازن سے بہترین ہاضمہ'
        : 'Optimal 32% dry matter keeps silage juicy, palatable, and nutrient-dense',
    },
    {
      icon: Sprout,
      title: isUr ? 'کم ضیاع، زیادہ بچت' : 'Minimal Waste & Easy Handling',
      detail: isUr
        ? 'پیکنگ کی وجہ سے ہر بنڈل اور بوری مکمل استعمال ہوتی ہے'
        : 'Uniformly chopped and sealed portions cut trough wastage and labor time',
    },
    {
      icon: Truck,
      title: isUr ? 'بلک اور کنٹینر سپلائی' : 'Bulk & Export Loading Ready',
      detail: isUr
        ? 'کراچی کے دونوں مراکز اور ایکسپورٹ بائرز کے لیے تیز لوڈنگ'
        : 'Palletized or wrapped jumbo loads prepared directly for trade & farms',
    },
    {
      icon: Globe,
      title: isUr ? 'EX-FARM اور CNF شرائط' : 'EX-FARM & CNF Trade Terms',
      detail: isUr
        ? 'مقامی ڈیری فارمز اور برآمدی معاہدوں کے لیے مناسب ریٹس'
        : 'Competitive commercial pricing with flexible dispatch schedules',
    },
  ];

  const cornSilageNutrition = [
    { labelEn: 'Dry Matter (DM)', labelUr: 'خشک مادہ (DM)', value: '32%' },
    { labelEn: 'Moisture', labelUr: 'نمی (Moisture)', value: '68%' },
    { labelEn: 'Crude Protein (CP)', labelUr: 'کروڈ پروٹین (CP)', value: '8.2%' },
    { labelEn: 'TDN Energy', labelUr: 'کل غذائیت (TDN)', value: '68%' },
    { labelEn: 'NDF Fiber', labelUr: 'ریشہ (NDF)', value: '45%' },
    { labelEn: 'Metabolizable Energy', labelUr: 'توانائی (ME)', value: '10.6 MJ/kg DM' },
    { labelEn: 'Calcium (Ca)', labelUr: 'کیلشیم (Ca)', value: '0.28%' },
    { labelEn: 'Phosphorus (P)', labelUr: 'فاسفورس (P)', value: '0.22%' },
  ];

  const cornSilageBenefits = [
    {
      en: 'High digestible energy (ME 10.6 MJ/kg DM) increases milk yield and lowers concentrate feed cost.',
      ur: 'زیادہ توانائی (ME 10.6 MJ/kg DM) دودھ کی پیداوار بڑھاتی ہے اور ونڈے کا خرچ کم کرتی ہے۔',
    },
    {
      en: 'Airtight multi-layer wrapping locks in fermentation aroma and prevents fungal or mycotoxin growth.',
      ur: 'ہوا بند ملٹی لیئر پیکیجنگ خوشبو اور غذائیت کو محفوظ رکھ کر پھپھوندی سے بچاتی ہے۔',
    },
    {
      en: 'Consistent quality 12 months a year — eliminates seasonal green fodder shortages.',
      ur: 'سال کے 12 مہینے یکساں معیار، موسمی چارے کی کمی سے مکمل نجات۔',
    },
    {
      en: 'Ready-to-feed precision chop saves daily chopping labor on large dairy farms.',
      ur: 'تیار شدہ باریک کٹائی سے بڑے فارمز پر روزانہ محنت اور وقت کی بچت۔',
    },
    {
      en: 'Available in 60 kg, 80 kg, 90 kg sealed bundles, Bori, and custom export bulk packing.',
      ur: '60، 80، 90 کلو سیل بند بنڈلز، بوری اور ایکسپورٹ بلک پیکنگ میں دستیاب۔',
    },
  ];

  const faqs = [
    {
      qEn: 'How much export grass (Rhodes Grass Hay) fits in a 40ft container?',
      qUr: 'ایک 40 فٹ کنٹینر میں کتنا روڈس گراس لوڈ ہو سکتا ہے؟',
      aEn: 'Depending on bale compression and buyer specifications (20 kg to 500 kg bales), we load between 06 MT and 18 MT per 40ft container under EX-FARM or CNF terms.',
      aUr: 'بیل کے سائز (20 تا 500 کلو) اور کمپریشن کے مطابق ایک 40 فٹ کنٹینر میں 06 سے 18 میٹرک ٹن روڈس گراس لوڈ کیا جاتا ہے۔',
    },
    {
      qEn: 'What makes A-H Grass & Silage Rhodes Grass export-ready?',
      qUr: 'آپ کا روڈس گراس ایکسپورٹ کے لیے کیوں بہترین ہے؟',
      aEn: 'Our Chloris gayana hay is harvested across 900+ acres in Central Punjab and 400+ acres in Mirpur Khas, sun-cured to below 12% moisture, kept soft and green, and backed by 1,500 MT/month supply capacity.',
      aUr: 'ہمارا روڈس گراس سنٹرل پنجاب (900+ ایکڑ) اور میرپور خاص (400+ ایکڑ) سے حاصل ہوتا ہے، دھوپ میں خشک ہو کر 12% سے کم نمی رکھتا ہے اور 1,500 ٹن ماہانہ صلاحیت موجود ہے۔',
    },
    {
      qEn: 'What packaging options are available for Corn Silage?',
      qUr: 'کارن سائیلیج کن کن پیکنگ سائز میں دستیاب ہے؟',
      aEn: 'Our A-quality Corn Silage is priced at Rs. 24/kg locally and comes in 60 kg (Rs. 1,440), 80 kg (Rs. 1,920), and 90 kg (Rs. 2,160) airtight bundles, also available in Bori, plus bulk export contracts.',
      aUr: 'اے کوالٹی کارن سائیلیج 24 روپے/کلو پر 60 کلو (1,440)، 80 کلو (1,920)، 90 کلو (2,160 روپے) بنڈلز، بوری اور ایکسپورٹ بلک آرڈرز میں دستیاب ہے۔',
    },
    {
      qEn: 'How can buyers request an Export Quote (EX-FARM or CNF)?',
      qUr: 'ایکسپورٹ ریٹ (EX-FARM یا CNF) کیسے حاصل کریں؟',
      aEn: 'Message us directly on our official WhatsApp or call 03055221857 / 03181199520 with your target product (Rhodes Grass or Corn Silage), bale size, container quantity, and destination port.',
      aUr: 'ہمارے آفیشل واٹس ایپ پر میسج کریں یا 03055221857 / 03181199520 پر مطلوبہ پروڈکٹ (روڈس گراس یا کارن سائیلیج)، بیل سائز، کنٹینر تعداد اور بندرگاہ کی تفصیل بھیجیں۔',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10">
      {/* Export Hero */}
      <section className="forest-arch-3d rounded-3xl p-6 sm:p-10 text-white relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#ffe05a] inline-flex items-center gap-1.5">
              <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {isUr
                  ? 'پاکستان سے ایکسپورٹ گراس اور کارن سائیلیج سپلائر'
                  : 'Pakistan Export Grass & Corn Silage Supplier · EX-FARM & CNF'}
              </span>
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-tight tracking-tight">
              {isUr
                ? 'ایکسپورٹ روڈس گراس اور کارن سائیلیج'
                : 'Export Rhodes Grass Hay & Corn Silage from Pakistan'}
            </h1>

            <p className="text-sm sm:text-base text-white/90 max-w-2xl leading-relaxed">
              {isUr
                ? 'اے ایچ گھاس اینڈ سائیلیج (کراچی) 1,300+ ایکڑ سے تیار کردہ ایکسپورٹ کوالٹی روڈس گراس (Chloris gayana) اور اے کوالٹی کارن سائیلیج (Corn Silage) مقامی ڈیری فارمز اور بین الاقوامی کنٹینر شپمنٹس (EX-FARM / CNF) کے لیے فراہم کرتا ہے۔'
                : 'A-H Grass & Silage supplies export-grade Rhodes Grass Hay (Chloris gayana) from 1,300+ cultivated acres and airtight A-quality Corn Silage for global container shipments (EX-FARM & CNF) and Karachi dairy farms.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#rhodes-grass-export"
                className="btn-3d-gold min-h-[46px] px-5 rounded-xl text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Sprout className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{isUr ? 'روڈس گراس تفصیلات' : 'Rhodes Grass Export'}</span>
              </a>
              <a
                href="#corn-silage-export"
                className="min-h-[46px] px-5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-bold text-sm inline-flex items-center gap-2 whitespace-nowrap transition-colors"
              >
                <Package className="w-4 h-4 text-[#ffe05a] shrink-0" aria-hidden="true" />
                <span>{isUr ? 'کارن سائیلیج تفصیلات' : 'Corn Silage Export'}</span>
              </a>
              <a
                href={OFFICIAL_WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="btn-3d-green min-h-[46px] px-5 rounded-xl text-white font-bold text-sm inline-flex items-center gap-2 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{isUr ? 'ایکسپورٹ ریٹ پوچھیں' : 'Request Export Quote'}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            {[
              { value: '1,500 MT', labelEn: 'Monthly Capacity', labelUr: 'ماہانہ صلاحیت' },
              { value: '< 12%', labelEn: 'Hay Moisture', labelUr: 'روڈس گراس نمی' },
              { value: '1,300+', labelEn: 'Cultivated Acres', labelUr: 'کاشت شدہ ایکڑ' },
              { value: '06–18 MT', labelEn: 'Per 40ft Container', labelUr: 'فی 40 فٹ کنٹینر' },
            ].map((stat) => (
              <div
                key={stat.value}
                className="rounded-2xl bg-white/10 border border-white/15 p-4 text-center space-y-1"
              >
                <p className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-[#ffe05a]" dir="ltr">
                  {stat.value}
                </p>
                <p className="text-xs text-white/85 font-medium">
                  {isUr ? stat.labelUr : stat.labelEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 1: Export Rhodes Grass Hay (Chloris gayana) */}
      <section id="rhodes-grass-export" className="scroll-mt-24 space-y-6">
        <div className="card-3d rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 relative bg-[#ebf7e4] min-h-[260px]">
            <SafeImage
              src={ASSET_PATHS.roadGrass}
              alt="Export-grade sun-cured Rhodes Grass hay bundles (Chloris gayana) from Pakistan"
              fallbackLabel="Rhodes Grass Export"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#147425]">
                {isUr ? 'Chloris gayana · ایکسپورٹ گراس' : 'Chloris gayana · Export-Grade Hay'}
              </p>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0b3a15]">
                  {isUr ? 'ایکسپورٹ روڈس گراس' : 'Rhodes Grass Hay Export'}
                </h2>
                <span className="text-lg font-extrabold font-mono tabular-nums text-[#147425]">
                  {formatPkr(1440)}{' '}
                  <span className="text-xs font-semibold text-[#4b6a51]">
                    ({isUr ? '80 کلو · 18 روپے/کلو' : '80 kg · Rs. 18/kg'})
                  </span>
                </span>
              </div>
              <p className="text-sm sm:text-[15px] text-[#2f4f35] leading-relaxed">
                {isUr
                  ? 'ہمارا سن کیورڈ روڈس گراس (Chloris gayana) سنٹرل پنجاب (900+ ایکڑ) اور میرپور خاص (400+ ایکڑ) سے منتخب کیا جاتا ہے۔ کم نمی (<12%)، نرم اور ہرے رنگ کا یہ چارہ گائے، بھینسوں، اونٹ، بھیڑ بکریوں اور گھوڑوں کے لیے ایکسپورٹ معیار کے مطابق کمپریسڈ بیلز (20 سے 500 کلو) میں تیار ہوتا ہے۔'
                  : 'Our sun-cured Rhodes Grass (Chloris gayana) is cultivated across over 900 acres in Central Punjab and 400+ acres in Mirpur Khas. Compressed into clean 20 kg – 500 kg export bales with less than 12% moisture, it delivers dependable export grass quality for Gulf, Middle East, and global livestock markets as well as Karachi dairy farms.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={OFFICIAL_WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="btn-3d-green min-h-[44px] px-5 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>{isUr ? 'روڈس گراس ایکسپورٹ کوٹیشن' : 'Get Rhodes Grass Export Quote'}</span>
              </a>
              <button
                type="button"
                onClick={() => onNavigate('order')}
                className="min-h-[44px] px-4 rounded-xl bg-[#ebf7e4] hover:bg-[#d8eccd] text-[#0b3a15] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <ShoppingCart className="w-4 h-4 text-[#147425]" aria-hidden="true" />
                <span>{isUr ? 'آن لائن آرڈر کریں' : 'Order Local Bundles'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 8 Export Grass Specifications */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {rhodesSpecs.map(({ icon: Icon, title, detail }) => (
            <div key={title} className="card-3d rounded-2xl p-4 sm:p-5 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#ebf7e4] border border-[#cde4c0] text-[#147425] flex items-center justify-center">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold text-[#0b3a15] leading-snug">{title}</h3>
              <p className="text-xs text-[#4b6a51] leading-relaxed">{detail}</p>
            </div>
          ))}
        </div>

        {/* Rhodes Grass Benefits + Nutrition Profile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 card-3d rounded-3xl p-6 space-y-4">
            <h3 className="text-xl font-bold text-[#0b3a15]">
              {isUr ? 'روڈس گراس کے اہم فوائد' : 'Key Benefits of Export Rhodes Grass Hay'}
            </h3>
            <ul className="space-y-3 text-sm text-[#2f4f35] leading-relaxed">
              {rhodesBenefits.map((b) => (
                <li key={b.en} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#147425] shrink-0 mt-1" aria-hidden="true" />
                  <span>{isUr ? b.ur : b.en}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 card-3d rounded-3xl p-6 space-y-4">
            <h3 className="text-xl font-bold text-[#0b3a15]">
              {isUr ? 'روڈس گراس غذائی تفصیل' : 'Rhodes Grass Nutrition Analysis (DM Basis)'}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {rhodesNutrition.map((row) => (
                <div
                  key={row.labelEn}
                  className="rounded-xl bg-[#f4faf1] border border-[#d8eccf] px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <span className="text-xs font-medium text-[#3b5e42]">
                    {isUr ? row.labelUr : row.labelEn}
                  </span>
                  <span className="text-sm font-extrabold font-mono tabular-nums text-[#0b3a15]" dir="ltr">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#4b6a51]">
              {isUr
                ? 'تجویز کردہ خوراک: 4 تا 8 کلو فی جانور روزانہ (خشک چارے اور ریشے کے توازن کے لیے)۔'
                : 'Recommended feeding intake: 4–8 kg/head/day as clean roughage & fiber source.'}
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Export Corn Silage */}
      <section id="corn-silage-export" className="scroll-mt-24 space-y-6">
        <div className="card-3d rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 relative bg-[#ebf7e4] min-h-[260px] lg:order-2">
            <SafeImage
              src={ASSET_PATHS.silage}
              alt="A-quality airtight wrapped Corn Silage export bales and bundles"
              fallbackLabel="Corn Silage Export"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5 lg:order-1">
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#147425]">
                {isUr ? 'اے کوالٹی · کارن سائیلیج' : 'A-Quality · Export-Grade Corn Silage'}
              </p>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0b3a15]">
                  {isUr ? 'کارن سائیلیج (Corn Silage)' : 'Corn Silage Export & Supply'}
                </h2>
                <span className="text-lg font-extrabold font-mono tabular-nums text-[#147425]">
                  {formatPkr(24)}{' '}
                  <span className="text-xs font-semibold text-[#4b6a51]">
                    ({isUr ? 'فی کلو · بنڈل اور بوری' : 'per kg · Bundles & Bori'})
                  </span>
                </span>
              </div>
              <p className="text-sm sm:text-[15px] text-[#2f4f35] leading-relaxed">
                {isUr
                  ? 'ہمارے پاس اے کوالٹی اور بہترین قسم کا کارن سائیلیج (Corn Silage) بہترین ہوا بند پیکیجنگ میں دستیاب ہے۔ 60 کلو (1,440 روپے)، 80 کلو (1,920 روپے)، 90 کلو (2,160 روپے) بنڈل، بوری اور ایکسپورٹ کے لیے بلک پیکنگ میں سال بھر دستیاب۔'
                  : 'Our A-quality Corn Silage is fermented under airtight anaerobic sealing in heavy-duty UV-protected packaging to preserve starch, energy, and sweet aroma. Available in 60 kg (Rs. 1,440), 80 kg (Rs. 1,920), 90 kg (Rs. 2,160) bundles, also available in Bori, and prepared in bulk export loads.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={OFFICIAL_WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="btn-3d-green min-h-[44px] px-5 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>{isUr ? 'کارن سائیلیج ایکسپورٹ کوٹیشن' : 'Get Corn Silage Export Quote'}</span>
              </a>
              <button
                type="button"
                onClick={() => onNavigate('bill')}
                className="min-h-[44px] px-4 rounded-xl bg-[#ebf7e4] hover:bg-[#d8eccd] text-[#0b3a15] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <FileText className="w-4 h-4 text-[#147425]" aria-hidden="true" />
                <span>{isUr ? 'بل بنائیں' : 'Create Invoice'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 8 Corn Silage Specifications */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cornSilageSpecs.map(({ icon: Icon, title, detail }) => (
            <div key={title} className="card-3d rounded-2xl p-4 sm:p-5 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#ebf7e4] border border-[#cde4c0] text-[#147425] flex items-center justify-center">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold text-[#0b3a15] leading-snug">{title}</h3>
              <p className="text-xs text-[#4b6a51] leading-relaxed">{detail}</p>
            </div>
          ))}
        </div>

        {/* Corn Silage Benefits + Nutrition Profile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 card-3d rounded-3xl p-6 space-y-4">
            <h3 className="text-xl font-bold text-[#0b3a15]">
              {isUr ? 'کارن سائیلیج کے اہم فوائد' : 'Key Benefits of Export-Grade Corn Silage'}
            </h3>
            <ul className="space-y-3 text-sm text-[#2f4f35] leading-relaxed">
              {cornSilageBenefits.map((b) => (
                <li key={b.en} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#147425] shrink-0 mt-1" aria-hidden="true" />
                  <span>{isUr ? b.ur : b.en}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 card-3d rounded-3xl p-6 space-y-4">
            <h3 className="text-xl font-bold text-[#0b3a15]">
              {isUr ? 'کارن سائیلیج غذائی تفصیل' : 'Corn Silage Nutrition Analysis (DM Basis)'}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {cornSilageNutrition.map((row) => (
                <div
                  key={row.labelEn}
                  className="rounded-xl bg-[#f4faf1] border border-[#d8eccf] px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <span className="text-xs font-medium text-[#3b5e42]">
                    {isUr ? row.labelUr : row.labelEn}
                  </span>
                  <span className="text-sm font-extrabold font-mono tabular-nums text-[#0b3a15]" dir="ltr">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#4b6a51]">
              {isUr
                ? 'تجویز کردہ خوراک: 15 تا 22 کلو فی جانور روزانہ (دودھ دینے والی گائے اور بھینسوں کے لیے)۔'
                : 'Recommended feeding intake: 15–22 kg/head/day for milking cows & buffaloes.'}
            </p>
          </div>
        </div>
      </section>

      {/* Side-by-Side Comparison Table */}
      <section className="card-3d rounded-3xl p-6 sm:p-8 space-y-5">
        <h2 className="text-2xl font-extrabold text-[#0b3a15]">
          {isUr
            ? 'روڈس گراس بمقابلہ کارن سائیلیج — فوری موازنہ'
            : 'Rhodes Grass Hay vs Corn Silage — Export Comparison'}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[560px]">
            <thead>
              <tr className="border-b-2 border-[#cde4c0] text-[#0b3a15]">
                <th className="py-3 px-4 text-start font-bold">
                  {isUr ? 'خصوصیت' : 'Specification'}
                </th>
                <th className="py-3 px-4 text-start font-bold">
                  {isUr ? 'روڈس گراس (Chloris gayana)' : 'Rhodes Grass Hay (Chloris gayana)'}
                </th>
                <th className="py-3 px-4 text-start font-bold">
                  {isUr ? 'کارن سائیلیج (Corn Silage)' : 'Corn Silage'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4f0dc] text-[#2f4f35]">
              {[
                {
                  spec: isUr ? 'ریٹ (مقامی)' : 'Local Rate',
                  rhodes: isUr ? '18 روپے/کلو (80 کلو = 1,440)' : 'Rs. 18/kg (80 kg = Rs. 1,440)',
                  silage: isUr ? '24 روپے/کلو (بنڈل / بوری)' : 'Rs. 24/kg (Bundles & Bori)',
                },
                {
                  spec: isUr ? 'نمی / خشک مادہ' : 'Moisture / Dry Matter',
                  rhodes: '11% Moisture (<12%) · 89% DM',
                  silage: '68% Moisture · 32% DM',
                },
                {
                  spec: isUr ? 'پروٹین / توانائی' : 'CP / TDN / ME',
                  rhodes: '8.5% CP · 53% TDN · 8.1 MJ',
                  silage: '8.2% CP · 68% TDN · 10.6 MJ',
                },
                {
                  spec: isUr ? 'پیکنگ سائز' : 'Packing Options',
                  rhodes: isUr ? '80 کلو بنڈل / 20–500 کلو کسٹم بیل' : '80 kg bundle / 20–500 kg custom bales',
                  silage: isUr ? '60/80/90 کلو بنڈل، بوری اور بلک' : '60/80/90 kg bundles, Bori & bulk export',
                },
                {
                  spec: isUr ? 'اہم استعمال' : 'Primary Benefit',
                  rhodes: isUr ? 'ریشہ، ہاضمہ اور طویل ذخیرہ' : 'Long-stem fiber, rumen health & dry transit',
                  silage: isUr ? 'زیادہ توانائی اور دودھ میں اضافہ' : 'High energy & starch for top milk yield',
                },
                {
                  spec: isUr ? 'تجارتی شرائط' : 'Trade Terms',
                  rhodes: 'EX-FARM & CNF (06–18 MT / 40ft)',
                  silage: 'EX-FARM & CNF (Bulk Supply)',
                },
              ].map((row) => (
                <tr key={row.spec}>
                  <td className="py-3 px-4 font-semibold text-[#0b3a15]">{row.spec}</td>
                  <td className="py-3 px-4">{row.rhodes}</td>
                  <td className="py-3 px-4">{row.silage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Export Documentation, Lab Analysis & Port Dispatch */}
      <section className="card-3d rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#147425]">
            {isUr ? 'ایکسپورٹ دستاویزات اور کوالٹی کنٹرول' : 'Export Compliance, Lab Testing & Port Dispatch'}
          </p>
          <h2 className="text-2xl font-extrabold text-[#0b3a15]">
            {isUr
              ? 'سرٹیفکیٹس، لیب ٹیسٹنگ اور کراچی پورٹ لوڈنگ'
              : 'Quality Certificates, Lab Analysis & Karachi Port Loading'}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              titleEn: 'Phytosanitary & Fumigation',
              titleUr: 'فائیٹوسینیٹری اور فیومیگیشن',
              descEn:
                'Export shipments prepared to meet Gulf and international plant quarantine & pest-free clearance standards.',
              descUr: 'خلیجی اور بین الاقوامی قرنطینہ معیار کے مطابق صاف اور محفوظ ایکسپورٹ شپمنٹ۔',
            },
            {
              titleEn: 'Certificate of Origin & Analysis',
              titleUr: 'سرٹیفکیٹ آف اوریجن اور لیب رپورٹ',
              descEn:
                'Full batch nutrition documentation covering Dry Matter, Moisture (<12% hay), Crude Protein, NDF/ADF fiber, and pH.',
              descUr: 'خشک مادہ، نمی، پروٹین، NDF/ADF ریشہ اور پی ایچ کی مکمل تفصیلات۔',
            },
            {
              titleEn: 'Karachi Port & Port Qasim',
              titleUr: 'کراچی پورٹ اور پورٹ قاسم ڈسپیچ',
              descEn:
                'Direct container stuffing and rapid dispatch from our Sindh & Punjab supply network under EX-FARM and CNF terms.',
              descUr: 'پنجاب اور سندھ سے براہ راست 40 فٹ کنٹینر لوڈنگ (EX-FARM اور CNF)۔',
            },
            {
              titleEn: 'Dairy, Beef & Equine Grade',
              titleUr: 'ڈیری، گوشت اور گھوڑوں کے لیے موزوں',
              descEn:
                'Clean, mold-free Rhodes Grass Hay and hybrid milk-line Corn Silage suitable for dairy cows, beef fattening, camels & horses.',
              descUr: 'گائے، بھینس، فربہ مویشی، اونٹ اور گھوڑوں کے لیے پھپھوندی سے پاک معیاری چارہ۔',
            },
          ].map((doc) => (
            <div
              key={doc.titleEn}
              className="rounded-2xl bg-[#f4faf1] border border-[#d8eccf] p-4 space-y-1.5"
            >
              <h3 className="text-sm font-bold text-[#0b3a15]">
                {isUr ? doc.titleUr : doc.titleEn}
              </h3>
              <p className="text-xs text-[#4b6a51] leading-relaxed">
                {isUr ? doc.descUr : doc.descEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SEO Export FAQ */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="w-6 h-6 text-[#147425]" aria-hidden="true" />
          <h2 className="text-2xl font-extrabold text-[#0b3a15]">
            {isUr ? 'ایکسپورٹ سے متعلق عام سوالات' : 'Export Grass & Corn Silage FAQ'}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {faqs.map((faq) => (
            <div key={faq.qEn} className="card-3d rounded-2xl p-5 space-y-2">
              <h3 className="text-sm sm:text-base font-bold text-[#0b3a15]">
                {isUr ? faq.qUr : faq.qEn}
              </h3>
              <p className="text-xs sm:text-sm text-[#436449] leading-relaxed">
                {isUr ? faq.aUr : faq.aEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Export Inquiry Contact Band */}
      <section className="forest-arch-3d rounded-3xl p-6 sm:p-10 text-white text-center space-y-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#ffe05a]">
          {isUr
            ? 'ایکسپورٹ آرڈر یا کنٹینر ریٹ کے لیے رابطہ کریں'
            : 'Ready to Order Export Grass or Corn Silage?'}
        </h2>
        <p className="text-sm sm:text-base text-white/90 max-w-2xl mx-auto">
          {isUr
            ? 'EX-FARM اور CNF ریٹس، بیل وزن اور لوڈنگ شیڈول کے لیے براہ راست ہماری کراچی برانچز پر کال یا واٹس ایپ کریں۔'
            : 'Contact either Karachi branch directly for EX-FARM / CNF quotations, sample availability, bale weights, and loading schedules.'}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {BRANCHES.map((b) => (
            <div key={b.id} className="flex flex-wrap items-center gap-2">
              <a
                href={`tel:${b.phone}`}
                className="btn-3d-gold min-h-[44px] px-4 rounded-xl text-sm font-bold inline-flex items-center gap-2 font-mono tabular-nums"
                dir="ltr"
              >
                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{b.phone}</span>
              </a>
              <a
                href={OFFICIAL_WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="min-h-[44px] px-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#ffe05a]" aria-hidden="true" />
                <span>{isUr ? b.labelUr : b.labelEn}</span>
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
