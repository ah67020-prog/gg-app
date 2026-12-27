import {
  MapPin,
  Phone,
  MessageCircle,
  Globe,
  ShieldCheck,
  Truck,
  Sprout,
  CheckCircle2,
  ClipboardList,
  Package,
  Clock,
  Star,
} from 'lucide-react';
import {
  ASSET_PATHS,
  BRANCHES,
  KEY_BENEFITS,
  OFFICIAL_WHATSAPP_URL,
  getBranchMapsUrl,
  type Lang,
} from '../data/catalog.ts';
import { COPY } from '../data/translations.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface AboutPageProps {
  lang: Lang;
}

export function AboutPage({ lang }: AboutPageProps) {
  const isUr = lang === 'ur';

  const pillars = [
    {
      icon: Sprout,
      titleEn: 'Fresh Morning Selection',
      titleUr: 'صبح سویرے تازہ انتخاب',
      descEn: 'Low-moisture Rhodes grass hay and green fodder sorted daily for clean aroma and safe storage.',
      descUr: 'کم نمی والا روڈس گراس اور تازہ چارہ روزانہ صاف خوشبو اور تازگی کے ساتھ تیار ہوتا ہے۔',
    },
    {
      icon: ShieldCheck,
      titleEn: 'Sealed Silage Quality',
      titleUr: 'محفوظ سائیلیج معیار',
      descEn: 'A-quality silage available in the best airtight packaging (60/80/90 kg bundles and also in Bori) to preserve nutrients with minimal waste.',
      descUr: 'ہمارے پاس اے کوالٹی اور بہترین قسم کا سائلیج بہترین پیکیجنگ (60، 80، 90 کلو بنڈل اور بوری) میں دستیاب ہے تاکہ غذائیت محفوظ رہے اور چارہ ضائع نہ ہو۔',
    },
    {
      icon: Truck,
      titleEn: 'Two Karachi Branches',
      titleUr: 'کراچی میں دو برانچز',
      descEn: 'Quick pickup and transport loading from Cattle Colony and Memon Goth Highway.',
      descUr: 'کیٹل کالونی اور میمن گوٹھ ہائی وے سے تیز لوڈنگ اور سپلائی کی سہولت۔',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0b3a15]">
              {COPY.aboutHeading[lang]}
            </h1>
            <p className="text-base text-[#147425] font-semibold">
              {COPY.slogan[lang]}
            </p>
          </div>

          <p className="text-[15px] sm:text-base text-[#2f4f35] leading-relaxed">
            {COPY.aboutStory1[lang]}
          </p>
          <p className="text-[15px] sm:text-base text-[#2f4f35] leading-relaxed">
            {COPY.aboutStory2[lang]}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="https://ahgrassandsilage.com"
              target="_blank"
              rel="noreferrer"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#cde4c0] text-[#0b3a15] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#ebf7e4] transition-colors"
            >
              <Globe className="w-4 h-4 text-[#147425]" aria-hidden="true" />
              <span>ahgrassandsilage.com</span>
            </a>
            <a
              href={OFFICIAL_WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="btn-3d-green min-h-[44px] px-5 py-2 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>{COPY.ctaWhatsApp[lang]}</span>
            </a>
          </div>
        </div>

        {/* Original reference brand poster */}
        <div className="lg:col-span-5">
          <div className="card-3d rounded-3xl overflow-hidden">
            <SafeImage
              src={ASSET_PATHS.originalPoster}
              alt="A-H Grass and Silage official banner with Karachi branch addresses and contact numbers"
              fallbackLabel={COPY.brandName[lang]}
              className="w-full h-auto object-cover"
            />
            <div className="p-4 text-center">
              <p className="text-xs font-semibold text-[#3b5e42]">
                {COPY.originalPosterTitle[lang]}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quality pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {pillars.map(({ icon: Icon, titleEn, titleUr, descEn, descUr }) => (
          <div key={titleEn} className="card-3d rounded-3xl p-6 space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-[#ebf7e4] text-[#147425] flex items-center justify-center">
              <Icon className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-bold text-[#0b3a15]">
              {isUr ? titleUr : titleEn}
            </h2>
            <p className="text-sm text-[#436449] leading-relaxed">
              {isUr ? descUr : descEn}
            </p>
          </div>
        ))}
      </div>

      {/* What We Do & What We Sell */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* What We Do */}
        <div className="lg:col-span-5 card-3d rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#ebf7e4] text-[#147425] flex items-center justify-center shrink-0">
              <ClipboardList className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#147425]">
                {isUr ? 'ہم کیا کرتے ہیں' : 'What We Do'}
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0b3a15]">
                {isUr ? 'ہماری سروسز اور کام' : 'Complete Dairy Fodder Supply'}
              </h2>
            </div>
          </div>

          <ul className="space-y-3 text-sm text-[#2f4f35] leading-relaxed">
            {[
              {
                en: 'Daily fresh fodder supply for small dairy sheds and large commercial farms across Karachi.',
                ur: 'کراچی بھر کے چھوٹے اور بڑے ڈیری فارمز کے لیے روزانہ تازہ چارے اور سائیلیج کی سپلائی۔',
              },
              {
                en: 'Fixed, transparent weight packing (36 kg mun bags, 60/80/90 kg bundles, Bori & custom bales).',
                ur: 'درست وزن کے ساتھ صاف پیکنگ (36 کلو من فی بیگ، 60/80/90 کلو بنڈل، بوری اور کسٹم بیلز)۔',
              },
              {
                en: 'Daily updated Karachi Mandi Rates published online with instant WhatsApp confirmation.',
                ur: 'کراچی منڈی کے روزانہ تازہ ریٹس آن لائن اور واٹس ایپ پر فوری تصدیق۔',
              },
              {
                en: 'Trolley/vehicle loading, pickup & farm delivery from Cattle Colony and Memon Goth.',
                ur: 'کیٹل کالونی اور میمن گوٹھ دونوں برانچز سے پک اپ، گاڑی لوڈنگ اور فارم ڈلیوری۔',
              },
              {
                en: 'Digital online ordering, order tracking, printable PDF bills, and dairy ration tools.',
                ur: 'آن لائن آرڈر، ٹریکنگ، پرنٹ شدہ PDF بل میکر اور ڈیری راشن کیلکولیٹر سہولت۔',
              },
              {
                en: 'Regular monthly contract supply & bulk orders (EX-FARM and CNF terms for Rhodes grass).',
                ur: 'باقاعدہ ماہانہ فارم سپلائی اور بلک آرڈرز (روڈس گراس کے لیے EX-FARM اور CNF شرائط)۔',
              },
            ].map((item) => (
              <li key={item.en} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#147425] shrink-0 mt-1" aria-hidden="true" />
                <span>{isUr ? item.ur : item.en}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* What We Sell */}
        <div className="lg:col-span-7 card-3d rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#ebf7e4] text-[#147425] flex items-center justify-center shrink-0">
              <Package className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#147425]">
                {isUr ? 'ہم کیا بیچتے ہیں' : 'What We Sell'}
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0b3a15]">
                {isUr ? 'ہماری تمام مصنوعات اور پیکنگ' : 'Our Fodder Products & Rates'}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                titleEn: 'A-Quality Silage',
                titleUr: 'اے کوالٹی سائیلیج',
                rateEn: 'Rs. 24 / kg',
                rateUr: '24 روپے / کلو',
                descEn: 'Finest quality airtight silage in the best packaging — 60 kg (Rs. 1,440), 80 kg (Rs. 1,920), 90 kg (Rs. 2,160) bundles & also available in Bori.',
                descUr: 'بہترین قسم کا سائیلیج بہترین پیکیجنگ میں — 60 کلو (1,440)، 80 کلو (1,920)، 90 کلو (2,160 روپے) بنڈل اور بوری میں بھی دستیاب۔',
              },
              {
                titleEn: 'Rhodes Grass Hay (Chloris gayana)',
                titleUr: 'روڈس گراس (Chloris gayana)',
                rateEn: 'Rs. 18 / kg',
                rateUr: '18 روپے / کلو',
                descEn: 'Sun-cured low-moisture (<12%) hay in 80 kg bundles (Rs. 1,440). Custom bales 20–500 kg, 1,500 MT/month capacity.',
                descUr: 'دھوپ میں خشک، کم نمی (<12%) والا 80 کلو بنڈل (1,440 روپے)۔ ڈیمانڈ پر 20 تا 500 کلو بیل دستیاب۔',
              },
              {
                titleEn: 'Mix Grass',
                titleUr: 'مکس کتر',
                rateEn: '36 kg Mun / Bag',
                rateUr: '36 کلو من / بیگ',
                descEn: 'Daily mix of Napier and Maize grass (mix kuttar / Napier aur makai ki kuttar) packed at 36 kg mun per bag for steady milk yield.',
                descUr: 'صبح کا نیپیئر اور مکئی کتر کا مکس (36 کلو من فی بیگ)، ریشے اور توانائی سے بھرپور۔',
              },
              {
                titleEn: 'Pure Maize Grass (Kuttar)',
                titleUr: 'خالص مکئی کتر',
                rateEn: '36 kg Mun / Bag',
                rateUr: '36 کلو من / بیگ',
                descEn: 'Pure Maize Grass (makai ki kuttar) packed at 36 kg mun per bag to support milk fat and energy.',
                descUr: 'زیادہ توانائی والا خالص مکئی کتر (36 کلو من فی بیگ) دودھ کی چکنائی اور پیداوار کے لیے۔',
              },
              {
                titleEn: 'Daily Karachi Mandi Supply',
                titleUr: 'روزانہ منڈی سپلائی',
                rateEn: 'Live Daily Rates',
                rateUr: 'روزانہ تازہ ریٹ',
                descEn: 'Direct farm-to-bara supply serving Cattle Colony, Landhi, Malir, Memon Goth & Gadap Town.',
                descUr: 'کیٹل کالونی، لانڈھی، ملیر، میمن گوٹھ اور گڈاپ ٹاؤن میں روزانہ تیز سپلائی۔',
              },
            ].map((item) => (
              <div
                key={item.titleEn}
                className="rounded-2xl bg-[#f4faf1] border border-[#d8eccf] p-4 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#0b3a15] leading-snug">
                    {isUr ? item.titleUr : item.titleEn}
                  </h3>
                  <span className="text-[11px] font-bold font-mono tabular-nums text-[#147425] bg-white border border-[#cde4c0] px-2 py-0.5 rounded-lg whitespace-nowrap shrink-0">
                    {isUr ? item.rateUr : item.rateEn}
                  </span>
                </div>
                <p className="text-xs text-[#4b6a51] leading-relaxed">
                  {isUr ? item.descUr : item.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Both branch cards */}
      <div className="space-y-5">
        <h2 className="text-2xl font-bold text-[#0b3a15]">{COPY.branchesHeading[lang]}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {BRANCHES.map((branch) => (
            <div key={branch.id} className="card-3d rounded-3xl p-6 space-y-3.5">
              <p className="text-xs font-semibold text-[#147425]">
                {isUr ? branch.labelUr : branch.labelEn}
              </p>
              <h3 className="text-lg font-bold text-[#0b3a15]">
                {isUr ? branch.nameUr : branch.nameEn}
              </h3>
              <p className="text-sm text-[#395b40] flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#147425] shrink-0 mt-1" aria-hidden="true" />
                <span>{isUr ? branch.addressUr : branch.addressEn}</span>
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={`tel:${branch.phone}`}
                  className="btn-3d-green min-h-[44px] px-4 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2 font-mono tabular-nums"
                  dir="ltr"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>{branch.phone}</span>
                </a>
                <a
                  href={getBranchMapsUrl(branch)}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] px-4 rounded-xl bg-[#ebf7e4] hover:bg-[#d8eccd] text-[#0b3a15] text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#147425]" aria-hidden="true" />
                  <span>{COPY.ctaDirections[lang]}</span>
                </a>
                {branch.reviewUrl && (
                  <a
                    href={branch.reviewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[44px] px-4 rounded-xl bg-[#fff8dc] border border-[#f2d06b] hover:bg-[#ffefad] text-[#5c4300] text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Star className="w-4 h-4 text-[#d99b00] fill-[#f5b400] shrink-0" aria-hidden="true" />
                    <span>{isUr ? 'گوگل ریویو دیں' : 'Review on Google'}</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Service Areas, Export Reach & Business Hours (GBP / Local SEO Alignment) */}
      <section className="card-3d rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#147425]">
              {isUr ? 'بزنس پروفائل اور سروس ایریاز' : 'Verified Business Profile & Service Areas'}
            </p>
            <h2 className="text-2xl font-bold text-[#0b3a15]">
              {isUr
                ? 'کراچی ڈلیوری ایریاز، ایکسپورٹ ممالک اور اوقات کار'
                : 'Karachi Supply Zones, Export Destinations & Hours'}
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#ebf7e4] border border-[#cde4c0] text-xs font-bold text-[#0b3a15] self-start sm:self-auto">
            <Clock className="w-4 h-4 text-[#147425] shrink-0" aria-hidden="true" />
            <span>
              {isUr ? 'روزانہ صبح 6:00 تا رات 9:00 بجے' : 'Open Daily · 6:00 AM – 9:00 PM PKT'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-[#f4faf1] border border-[#d8eccf] p-5 space-y-2.5">
            <h3 className="text-sm font-bold text-[#0b3a15]">
              {isUr ? 'کراچی لوکل ڈلیوری اور پک اپ ایریاز' : 'Karachi Local Delivery & Pickup Zones'}
            </h3>
            <p className="text-xs text-[#436449] leading-relaxed">
              {isUr
                ? 'کیٹل کالونی (لانڈھی)، میمن گوٹھ، سپر ہائی وے، ملیر، گڈاپ ٹاؤن، بن قاسم، شاہ لطیف ٹاؤن اور کورنگی کے تمام ڈیری فارمز کے لیے روزانہ تازہ چارہ، مکس کتر، مکئی کتر، روڈس گراس اور کارن سائیلیج کی سپلائی۔'
                : 'Daily fresh fodder, Mix Grass (kuttar), Pure Maize Grass (makai ki kuttar), Rhodes Grass hay, and Corn Silage supply across Cattle Colony (Landhi), Memon Goth, Super Highway, Malir, Gadap Town, Bin Qasim, Shah Latif Town, and Korangi.'}
            </p>
          </div>

          <div className="rounded-2xl bg-[#f4faf1] border border-[#d8eccf] p-5 space-y-2.5">
            <h3 className="text-sm font-bold text-[#0b3a15]">
              {isUr ? 'بین الاقوامی ایکسپورٹ (EX-FARM اور CNF)' : 'International Export Markets (EX-FARM & CNF)'}
            </h3>
            <p className="text-xs text-[#436449] leading-relaxed">
              {isUr
                ? 'کراچی پورٹ اور پورٹ قاسم کے ذریعے متحدہ عرب امارات (UAE)، سعودی عرب، قطر، عمان، بحرین اور کویت کے لیے 40 فٹ کنٹینر میں روڈس گراس (نمی 12% سے کم) اور کارن سائیلیج کی برآمد۔'
                : 'Containerized 40ft shipments of sun-cured Rhodes Grass Hay (<12% moisture, 1,500 MT/month) and Corn Silage via Karachi Port & Port Qasim to UAE, Saudi Arabia, Qatar, Oman, Bahrain, and Kuwait.'}
            </p>
          </div>
        </div>
      </section>

      {/* Trusted Karachi Dairy Ecosystem Partner */}
      <section className="card-3d rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#147425]">
            {isUr ? 'کراچی ڈیری اور فارم ایکو سسٹم پارٹنر' : 'Karachi Dairy & Farm Ecosystem Partner'}
          </p>
          <h2 className="text-2xl font-bold text-[#0b3a15]">
            {isUr ? 'معتبر ڈیری پارٹنرز' : 'Reputed Industry Partners'}
          </h2>
        </div>

        <div className="rounded-2xl bg-[#f4faf1] border border-[#d8eccf] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h3 className="text-base font-extrabold text-[#0b3a15]">
              <a
                href="https://gujjarmilkwholesalers.com/"
                target="_blank"
                rel="noopener"
                className="hover:text-[#147425] underline decoration-[#147425]/40 underline-offset-2"
              >
                {isUr ? 'گجر ملک ہول سیلرز (Gujjar Milk Wholesalers)' : 'Gujjar Milk Wholesalers — Karachi'}
              </a>
            </h3>
            <p className="text-xs sm:text-sm text-[#436449] leading-relaxed">
              {isUr
                ? 'نیو کراچی ٹاؤن (سیکٹر 5-E) سے تعلق رکھنے والا کراچی کا معتبر ہول سیل ڈیری برانڈ، جو روزانہ تازہ بھینس اور گائے کے دودھ، دہی، ملائی اور دیسی گھی کے منڈی ریٹس اور ملک ٹیسٹ ٹولز فراہم کرتا ہے۔'
                : 'A reputed Karachi wholesale milk and dairy supplier (Sector 5-E, New Karachi Town) trusted across the city for daily Karachi fresh buffalo & cow milk mandi rates, dahi, malai, desi ghee, and digital milk testing & mandi billing tools.'}
            </p>
          </div>
          <a
            href="https://gujjarmilkwholesalers.com/"
            target="_blank"
            rel="noopener"
            className="min-h-[44px] px-4 rounded-xl bg-white border border-[#cde4c0] hover:bg-[#ebf7e4] text-[#0b3a15] text-xs sm:text-sm font-bold inline-flex items-center justify-center whitespace-nowrap self-start sm:self-auto"
          >
            <span>gujjarmilkwholesalers.com</span>
          </a>
        </div>
      </section>

      {/* Benefits summary */}
      <div className="card-3d rounded-3xl p-6 sm:p-8 space-y-5">
        <h2 className="text-2xl font-bold text-[#0b3a15]">{COPY.benefitsHeading[lang]}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {KEY_BENEFITS.map((b) => (
            <div key={b.en} className="space-y-1">
              <p className="text-sm font-bold text-[#0b3a15]">{isUr ? b.ur : b.en}</p>
              <p className="text-xs text-[#4b6a51] leading-relaxed">{isUr ? b.detailUr : b.detailEn}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
