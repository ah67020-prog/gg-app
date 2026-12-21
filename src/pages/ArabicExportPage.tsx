import { useEffect, useState, type MouseEvent } from 'react';
import {
  CheckCircle2,
  Droplets,
  Gauge,
  Globe,
  HelpCircle,
  Leaf,
  Map,
  MessageCircle,
  Package,
  Phone,
  Send,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {
  ASSET_PATHS,
  BRANCHES,
  OFFICIAL_WHATSAPP_URL,
  buildOfficialWhatsAppUrl,
  type PageId,
} from '../data/catalog.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface ArabicExportPageProps {
  onNavigate: (page: PageId) => void;
}

const AR_EXPORT_SCHEMA_ID = 'ah-ar-export-jsonld';

export function ArabicExportPage({ onNavigate }: ArabicExportPageProps) {
  const [rfqName, setRfqName] = useState('');
  const [rfqCompany, setRfqCompany] = useState('');
  const [rfqPort, setRfqPort] = useState('');
  const [rfqProduct, setRfqProduct] = useState<string>('تصدير رودس جراس (HS 1214.90)');
  const [rfqContainers, setRfqContainers] = useState('1 × حاوية 40 قدم مرتفعة (HQ)');
  const [rfqTerms, setRfqTerms] = useState<'CNF' | 'FOB Karachi' | 'CIF' | 'EX-FARM'>('CNF');
  const [rfqContact, setRfqContact] = useState('');
  const [rfqNotes, setRfqNotes] = useState('');
  const [rfqSubmitted, setRfqSubmitted] = useState(false);

  // Enforce lang="ar" and dir="rtl" + Arabic Schema.org Product & FAQPage JSON-LD
  useEffect(() => {
    const prevLang = document.documentElement.lang;
    const prevDir = document.documentElement.dir;
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';

    const existing = document.getElementById(AR_EXPORT_SCHEMA_ID);
    if (existing) existing.remove();

    const script = document.createElement('script');
    script.id = AR_EXPORT_SCHEMA_ID;
    script.type = 'application/ld+json';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          name: 'تصدير رودس جراس من باكستان (Chloris gayana · HS 1214.90)',
          inLanguage: 'ar',
          description:
            'علف رودس جراس باكستاني مجفف بالشمس بنسبة رطوبة أقل من 12% وخالٍ من الغبار والشوائب، بقدرة توريد 1,500 طن شهرياً في بالات مضغوطة (20–500 كجم) وشحن بحاويات 40 قدم مرتفعة إلى الإمارات والسعودية وقطر وعُمان والكويت والبحرين.',
          image: 'https://ahgrassandsilage.com/src/assets/images/product_road_grass_1797787816242.jpg',
          brand: { '@type': 'Brand', name: 'A-H Grass & Silage (AH Export Grass)' },
          offers: {
            '@type': 'Offer',
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
            url: 'https://ahgrassandsilage.com/ar/export',
          },
        },
        {
          '@type': 'Product',
          name: 'تصدير سيلاج الذرة من باكستان (HS 2308)',
          inLanguage: 'ar',
          description:
            'سيلاج ذرة درجة أولى (A-Quality) مخمّر بتغليف محكم مقاوم للأشعة فوق البنفسجية (68% TDN، 10.6 MJ/kg DM) في بالات جامبو 750–850 كجم وربطات 60/80/90 كجم، شحن حاويات 40 قدم مرتفعة (22–24 طن) بشروط FOB كراتشي و CNF و EX-FARM.',
          image: 'https://ahgrassandsilage.com/src/assets/images/product_silage_bales_1797787817749.jpg',
          brand: { '@type': 'Brand', name: 'A-H Grass & Silage (AH Export Grass)' },
          offers: {
            '@type': 'Offer',
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
            url: 'https://ahgrassandsilage.com/ar/export',
          },
        },
        {
          '@type': 'FAQPage',
          inLanguage: 'ar',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'ما هي كمية رودس جراس وسيلاج الذرة في حاوية 40 قدم مرتفعة (HQ) من باكستان؟',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'يتم تحميل حاوية 40 قدم مرتفعة (HQ) بكمية تتراوح بين 06 إلى 18 طن متري من بالات رودس جراس المضغوطة (حسب وزن البالة من 20 إلى 500 كجم)، و22 إلى 24 طن متري من بالات سيلاج الذرة المغلفة بإحكام (750–850 كجم).',
              },
            },
            {
              '@type': 'Question',
              name: 'ما هي الموانئ الخليجية التي تشحنون إليها من ميناء كراتشي؟',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'نشحن مباشرة من ميناء كراتشي وميناء قاسم إلى الإمارات (ميناء جبل علي، دبي، أبوظبي، الشارقة)، السعودية (الدمام، جدة)، قطر (ميناء حمد)، سلطنة عُمان (صحار، صلالة)، الكويت (الشويخ) والبحرين بشروط FOB و CNF و CIF.',
              },
            },
            {
              '@type': 'Question',
              name: 'هل توفرون شهادة الصحة النباتية وفحص مختبر SGS؟',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'نعم، نوفر كافة وثائق التصدير المطلوبة بما في ذلك شهادة الصحة النباتية من إدارة وقاية النبات الباكستانية (DPP)، شهادة التبخير ISPM-15، شهادة المنشأ، وتقرير فحص مختبر SGS عند الطلب.',
              },
            },
          ],
        },
      ],
    });
    document.head.appendChild(script);

    return () => {
      script.remove();
      document.documentElement.lang = prevLang || 'en';
      document.documentElement.dir = prevDir || 'ltr';
    };
  }, []);

  const handleNav = (e: MouseEvent<HTMLAnchorElement>, page: PageId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(page);
  };

  const handleRfqSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rfqName.trim() || !rfqContact.trim()) return;

    const waLines = [
      '🌍 *طلب عرض سعر تصدير (RFQ) — A-H Grass & Silage*',
      `الاسم: ${rfqName.trim()}`,
      rfqCompany.trim() ? `الشركة / الدولة: ${rfqCompany.trim()}` : '',
      `التواصل (واتساب / بريد): ${rfqContact.trim()}`,
      `المنتج: ${rfqProduct}`,
      `الكمية: ${rfqContainers}`,
      `شروط الشحن: ${rfqTerms}`,
      rfqPort.trim() ? `ميناء الوصول: ${rfqPort.trim()}` : '',
      rfqNotes.trim() ? `ملاحظات: ${rfqNotes.trim()}` : '',
    ].filter(Boolean);

    window.open(buildOfficialWhatsAppUrl(waLines.join('\n')), '_blank', 'noreferrer');

    try {
      await fetch('/api/order-notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNo: `AR-RFQ-${Date.now().toString().slice(-6)}`,
          branchId: 'branch2',
          branchLabel: 'AH Export Grass — Arabic GCC Export Desk',
          deliveryType: 'delivery',
          customerName: `${rfqName.trim()}${rfqCompany.trim() ? ` (${rfqCompany.trim()})` : ''}`,
          customerPhone: rfqContact.trim(),
          customerAddress: rfqPort.trim() || 'GCC Arabic Export Inquiry',
          paymentMethod: rfqTerms,
          items: [
            {
              name: `${rfqProduct} — ${rfqContainers}`,
              unit: `${rfqTerms} · Arabic RFQ`,
              quantity: 1,
              rate: 0,
            },
          ],
          totalAmount: 0,
          notes: rfqNotes.trim(),
          source: 'whatsapp_order',
        }),
      });
    } catch {
      // Non-blocking
    }
    setRfqSubmitted(true);
  };

  const specs = [
    {
      icon: Droplets,
      title: 'رطوبة أقل من 12%',
      desc: 'رودس جراس مجفف طبيعياً بالشمس وخالٍ من العفن والغبار للشحن البحري الآمن.',
    },
    {
      icon: Gauge,
      title: 'قدرة توريد 1,500 طن/شهرياً',
      desc: 'إنتاج مستمر طوال العام من أكثر من 1,300 فدان في البنجاب والسند.',
    },
    {
      icon: Package,
      title: 'بالات مضغوطة مخصصة',
      desc: 'رودس جراس (20–500 كجم) وسيلاج ذرة بالات جامبو (750–850 كجم) وربطات 60/80/90 كجم.',
    },
    {
      icon: Truck,
      title: 'حاويات 40 قدم مرتفعة (HQ)',
      desc: 'شحن مباشر من ميناء كراتشي وميناء قاسم إلى جميع موانئ دول الخليج.',
    },
    {
      icon: ShieldCheck,
      title: 'شهادات التصدير و SGS',
      desc: 'شهادة الصحة النباتية (DPP)، التبخير ISPM-15، شهادة المنشأ وفحص مختبر SGS.',
    },
    {
      icon: Globe,
      title: 'شروط مرنة FOB / CNF / CIF',
      desc: 'عروض أسعار EX-FARM و FOB كراتشي و CNF مع قبول الاعتماد المستندي L/C والتحويل T/T.',
    },
  ];

  const faqs = [
    {
      q: 'كم طن يتم تحميله في حاوية 40 قدم مرتفعة (HQ)؟',
      a: 'لرودس جراس: من 06 إلى 18 طن متري حسب ضغط وحجم البالة (20–500 كجم). لسيلاج الذرة: من 22 إلى 24 طن متري في بالات جامبو مغلفة (750–850 كجم).',
    },
    {
      q: 'إلى أي دول خليجية تشحنون الأعلاف من باكستان؟',
      a: 'نشحن بانتظام إلى الإمارات (دبي جبل علي، أبوظبي، الشارقة)، المملكة العربية السعودية (الدمام، جدة، الرياض)، قطر (ميناء حمد)، سلطنة عُمان (صحار، صلالة)، الكويت والبحرين.',
    },
    {
      q: 'ما هي القيمة الغذائية لسيلاج الذرة ورودس جراس لديكم؟',
      a: 'سيلاج الذرة: مادة جافة 32%، طاقة TDN 68%، طاقة استقلابية 10.6 MJ/kg DM، بروتين 8.2%، درجة حموضة pH 3.8–4.2. رودس جراس: مادة جافة 89%، رطوبة أقل من 12%، بروتين 8.5%، ألياف NDF 68%.',
    },
    {
      q: 'كيف يمكنني طلب عرض سعر (CNF أو FOB كراتشي)؟',
      a: 'املأ نموذج طلب عرض السعر أدناه أو تواصل معنا مباشرة عبر واتساب على الرقم +923055221857 مع تحديد المنتج، وزن البالة، عدد الحاويات، وميناء الوصول.',
    },
  ];

  return (
    <div dir="rtl" lang="ar" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10">
      {/* Arabic GCC Export Hero */}
      <section className="forest-arch-3d rounded-3xl p-6 sm:p-10 text-white space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-bold text-[#ffe05a] inline-flex items-center gap-1.5">
            <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>مصدر معتمد من باكستان إلى دول الخليج العربي · ميناء كراتشي وميناء قاسم</span>
          </p>
          <a
            href="/export"
            onClick={(e) => handleNav(e, 'export')}
            className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold text-white transition-colors"
          >
            English / اردو Export
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-tight">
              تصدير رودس جراس وسيلاج الذرة من باكستان إلى دول الخليج
            </h1>
            <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-2xl">
              شركة <strong>A-H Grass &amp; Silage (AH Export Grass)</strong> توفر علف رودس جراس الباكستاني المجفف بالشمس (Chloris gayana — رطوبة أقل من 12%) وسيلاج الذرة درجة أولى (A-Quality) بتغليف محكم متعدد الطبقات للشحن بالحاويات 40 قدم (HQ) إلى الإمارات، السعودية، قطر، عُمان، الكويت والبحرين بشروط <strong>EX-FARM و FOB كراتشي و CNF</strong>.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#ar-rfq"
                className="btn-3d-gold min-h-[46px] px-5 rounded-xl text-sm font-bold inline-flex items-center gap-2"
              >
                <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>اطلب عرض سعر للتصدير الآن</span>
              </a>
              <a
                href={OFFICIAL_WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="btn-3d-green min-h-[46px] px-5 rounded-xl text-white text-sm font-bold inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>تواصل عبر واتساب (+92-305-5221857)</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            {[
              { value: '1,500 طن', label: 'القدرة الشهرية' },
              { value: '< 12%', label: 'رطوبة رودس جراس' },
              { value: '22–24 طن', label: 'سيلاج / حاوية 40ft' },
              { value: '1,300+ فدان', label: 'مساحات زراعية' },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-2xl bg-white/10 border border-white/15 p-4 text-center space-y-1"
              >
                <p className="text-xl sm:text-2xl font-extrabold font-mono text-[#ffe05a]" dir="ltr">
                  {s.value}
                </p>
                <p className="text-xs text-white/85 font-semibold">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Two Export Product Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <article className="card-3d rounded-3xl overflow-hidden flex flex-col">
          <div className="aspect-[16/10] bg-[#ebf7e4] overflow-hidden">
            <SafeImage
              src={ASSET_PATHS.roadGrass}
              alt="بالات رودس جراس باكستاني للتصدير إلى الخليج"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 space-y-3 flex-1">
            <p className="text-xs font-bold text-[#147425]">HS Code: 1214.90 · Chloris gayana</p>
            <h2 className="text-2xl font-extrabold text-[#0b3a15]">
              تصدير علف رودس جراس (Rhodes Grass Hay)
            </h2>
            <p className="text-sm text-[#2f4f35] leading-relaxed">
              رودس جراس أخضر ناعم مجفف طبيعياً بالشمس من مزارع البنجاب (900+ فدان) وميربور خاص (400+ فدان). مثالي لأبقار الحليب، الإبل، الخيول، والأغنام.
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-[#2f4f35]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#147425] shrink-0 mt-0.5" aria-hidden="true" />
                <span>نسبة الرطوبة أقل من 12% · المادة الجافة 89% · البروتين 8.5% · خالٍ من الشوائب</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#147425] shrink-0 mt-0.5" aria-hidden="true" />
                <span>بالات مضغوطة مخصصة: 20–40 كجم، 130–140 كجم، أو بالات كبيرة 500 كجم</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#147425] shrink-0 mt-0.5" aria-hidden="true" />
                <span>تحميل حاوية 40 قدم مرتفعة (HQ): من 06 إلى 18 طن متري</span>
              </li>
            </ul>
          </div>
        </article>

        <article className="card-3d rounded-3xl overflow-hidden flex flex-col">
          <div className="aspect-[16/10] bg-[#ebf7e4] overflow-hidden">
            <SafeImage
              src={ASSET_PATHS.silage}
              alt="بالات سيلاج الذرة للتصدير من باكستان"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 space-y-3 flex-1">
            <p className="text-xs font-bold text-[#147425]">HS Code: 2308.00 / 2308.90 · A-Quality</p>
            <h2 className="text-2xl font-extrabold text-[#0b3a15]">
              تصدير سيلاج الذرة (Corn Silage Export)
            </h2>
            <p className="text-sm text-[#2f4f35] leading-relaxed">
              سيلاج ذرة كامل النبتة محصود في المرحلة المثالية للحبوب (Milk-line) ومغلف بإحكام بطبقات مقاومة للأشعة فوق البنفسجية لضمان تخمير نظيف بدون عفن.
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-[#2f4f35]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#147425] shrink-0 mt-0.5" aria-hidden="true" />
                <span>المادة الجافة 32% · الطاقة TDN 68% · الطاقة 10.6 MJ/kg DM · pH 3.8–4.2</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#147425] shrink-0 mt-0.5" aria-hidden="true" />
                <span>بالات جامبو للتصدير (750–850 كجم) أو ربطات 60 / 80 / 90 كجم</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#147425] shrink-0 mt-0.5" aria-hidden="true" />
                <span>الحد الأدنى للطلب (MOQ): حاوية 40 قدم مرتفعة (22–24 طن) · صلاحية 24–36 شهراً</span>
              </li>
            </ul>
          </div>
        </article>
      </section>

      {/* 6 Export Pillars */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {specs.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="card-3d rounded-2xl p-5 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#ebf7e4] text-[#147425] flex items-center justify-center">
              <Icon className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-[#0b3a15]">{title}</h3>
            <p className="text-xs sm:text-sm text-[#436449] leading-relaxed">{desc}</p>
          </div>
        ))}
      </section>

      {/* Commercial Table */}
      <section className="card-3d rounded-3xl p-6 sm:p-8 space-y-4">
        <h2 className="text-2xl font-extrabold text-[#0b3a15]">
          المواصفات التجارية والشحن لدول مجلس التعاون الخليجي
        </h2>
        <div className="overflow-x-auto scroll-touch">
          <table className="w-full text-sm border-collapse min-w-[540px]">
            <thead>
              <tr className="border-b-2 border-[#cde4c0] text-[#0b3a15]">
                <th className="py-3 px-4 text-start font-bold">البند</th>
                <th className="py-3 px-4 text-start font-bold">رودس جراس (Rhodes Grass)</th>
                <th className="py-3 px-4 text-start font-bold">سيلاج الذرة (Corn Silage)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4f0dc] text-[#2f4f35]">
              <tr>
                <td className="py-3 px-4 font-bold text-[#0b3a15]">الرمز الجمركي (HS Code)</td>
                <td className="py-3 px-4 font-mono" dir="ltr">1214.90</td>
                <td className="py-3 px-4 font-mono" dir="ltr">2308.00 / 2308.90</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-[#0b3a15]">الحمولة (حاوية 40 قدم HQ)</td>
                <td className="py-3 px-4">06 إلى 18 طن متري</td>
                <td className="py-3 px-4">22 إلى 24 طن متري</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-[#0b3a15]">التغليف والوزن</td>
                <td className="py-3 px-4">بالات مضغوطة 20 – 500 كجم</td>
                <td className="py-3 px-4">بالات جامبو 750–850 كجم وربطات 60/80/90 كجم</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-[#0b3a15]">شروط الشحن والدفع</td>
                <td className="py-3 px-4">EX-FARM · FOB كراتشي · CNF / CIF (L/C و T/T)</td>
                <td className="py-3 px-4">EX-FARM · FOB كراتشي · CNF / CIF (L/C و T/T)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-[#0b3a15]">الوثائق والشهادات</td>
                <td className="py-3 px-4" colSpan={2}>
                  شهادة الصحة النباتية (DPP) · التبخير ISPM-15 · فحص مختبر SGS (اختياري) · شهادة المنشأ · بوليصة الشحن
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-[#0b3a15]">الموانئ المخدومة</td>
                <td className="py-3 px-4" colSpan={2}>
                  ميناء كراتشي / ميناء قاسم ← جبل علي (دبي)، أبوظبي، الدمام، جدة، ميناء حمد (قطر)، صحار وصلالة (عُمان)، الكويت، البحرين
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Arabic RFQ Form */}
      <section id="ar-rfq" className="card-3d rounded-3xl p-6 sm:p-8 space-y-5 scroll-mt-24">
        <div className="space-y-1">
          <p className="text-xs font-bold text-[#147425]">طلب عرض سعر مباشر للتصدير (RFQ)</p>
          <h2 className="text-2xl font-extrabold text-[#0b3a15]">
            احصل على سعر حاوية 40 قدم (FOB كراتشي / CNF)
          </h2>
        </div>

        <form onSubmit={handleRfqSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <label className="space-y-1">
            <span className="text-xs font-semibold text-[#35573c]">الاسم الكامل *</span>
            <input
              type="text"
              required
              value={rfqName}
              onChange={(e) => setRfqName(e.target.value)}
              placeholder="اسم المشتري أو مدير المشتريات"
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-semibold text-[#35573c]">اسم الشركة والدولة</span>
            <input
              type="text"
              value={rfqCompany}
              onChange={(e) => setRfqCompany(e.target.value)}
              placeholder="مثال: مزارع النور، الإمارات"
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-semibold text-[#35573c]">رقم الواتساب أو البريد الإلكتروني *</span>
            <input
              type="text"
              required
              dir="ltr"
              value={rfqContact}
              onChange={(e) => setRfqContact(e.target.value)}
              placeholder="+971 / +966 / email"
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-semibold text-[#35573c]">المنتج المطلوب</span>
            <select
              value={rfqProduct}
              onChange={(e) => setRfqProduct(e.target.value)}
              className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] text-sm"
            >
              <option value="تصدير رودس جراس (HS 1214.90)">تصدير رودس جراس (HS 1214.90)</option>
              <option value="تصدير سيلاج الذرة (HS 2308)">تصدير سيلاج الذرة (HS 2308)</option>
              <option value="رودس جراس وسيلاج الذرة معاً">رودس جراس وسيلاج الذرة معاً</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-xs font-semibold text-[#35573c]">عدد الحاويات / الكمية</span>
            <input
              type="text"
              value={rfqContainers}
              onChange={(e) => setRfqContainers(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-semibold text-[#35573c]">شروط الشحن</span>
            <select
              value={rfqTerms}
              onChange={(e) => setRfqTerms(e.target.value as 'CNF' | 'FOB Karachi' | 'CIF' | 'EX-FARM')}
              className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] text-sm"
            >
              <option value="CNF">CNF (شامل الشحن لميناء الوصول)</option>
              <option value="FOB Karachi">FOB كراتشي / ميناء قاسم</option>
              <option value="CIF">CIF (شامل الشحن والتأمين)</option>
              <option value="EX-FARM">EX-FARM باكستان</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-xs font-semibold text-[#35573c]">ميناء الوصول</span>
            <input
              type="text"
              value={rfqPort}
              onChange={(e) => setRfqPort(e.target.value)}
              placeholder="مثال: جبل علي / الدمام / ميناء حمد"
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm"
            />
          </label>
          <label className="sm:col-span-2 space-y-1">
            <span className="text-xs font-semibold text-[#35573c]">ملاحظات إضافية (وزن البالة / فحص SGS)</span>
            <input
              type="text"
              value={rfqNotes}
              onChange={(e) => setRfqNotes(e.target.value)}
              placeholder="مثال: بالات 500 كجم، فحص SGS، عقد شهري..."
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm"
            />
          </label>

          <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              className="btn-3d-green min-h-[48px] px-6 rounded-xl text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>إرسال طلب عرض السعر (واتساب + بريد)</span>
            </button>
            {rfqSubmitted && (
              <span className="text-xs font-bold text-[#147425]">
                ✓ تم إرسال طلبك بنجاح إلى فريق التصدير وفتح واتساب
              </span>
            )}
          </div>
        </form>
      </section>

      {/* Arabic FAQ */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-6 h-6 text-[#147425]" aria-hidden="true" />
          <h2 className="text-2xl font-extrabold text-[#0b3a15]">الأسئلة الشائعة حول الاستيراد من باكستان</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {faqs.map((f) => (
            <article key={f.q} className="card-3d rounded-2xl p-5 space-y-2">
              <h3 className="text-sm sm:text-base font-bold text-[#0b3a15]">{f.q}</h3>
              <p className="text-xs sm:text-sm text-[#436449] leading-relaxed">{f.a}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Direct Export Contact */}
      <section className="forest-arch-3d rounded-3xl p-6 sm:p-8 text-white text-center space-y-4">
        <h2 className="text-2xl font-extrabold text-[#ffe05a]">
          تواصل مباشرة مع قسم التصدير — كراتشي، باكستان
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {BRANCHES.map((b) => (
            <a
              key={b.id}
              href={`tel:+${b.whatsappDigits}`}
              className="btn-3d-gold min-h-[44px] px-5 rounded-xl text-sm font-bold inline-flex items-center gap-2 font-mono"
              dir="ltr"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>+{b.whatsappDigits}</span>
            </a>
          ))}
          <a
            href={OFFICIAL_WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className="btn-3d-green min-h-[44px] px-5 rounded-xl text-white text-sm font-bold inline-flex items-center gap-2"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>واتساب التصدير المباشر</span>
          </a>
        </div>
      </section>
    </div>
  );
}
