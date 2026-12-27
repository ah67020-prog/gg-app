import { Suspense, lazy, type MouseEvent } from 'react';
import {
  FileText,
  MessageCircle,
  Phone,
  MapPin,
  ArrowRight,
  ArrowLeft,
  Info,
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  HelpCircle,
  Star,
} from 'lucide-react';
import {
  ASSET_PATHS,
  BRANCHES,
  OFFICIAL_WHATSAPP_URL,
  PAGE_SEO,
  getBranchMapsUrl,
  formatPkr,
  type Lang,
  type MandiRateItem,
  type PageId,
  type ProductCategory,
} from '../data/catalog.ts';
import { COPY } from '../data/translations.ts';
import { Grass3DBackdrop } from '../components/Grass3DBackdrop.tsx';
import { SafeImage } from '../components/SafeImage.tsx';

// Lazy-load Three.js 3D Export showcase so it never blocks initial homepage FCP/LCP
const ExportProcess3D = lazy(() =>
  import('../components/ExportProcess3D.tsx').then((m) => ({ default: m.ExportProcess3D }))
);

interface HomePageProps {
  lang: Lang;
  mandiRates: MandiRateItem[];
  onNavigate: (page: PageId, category?: ProductCategory) => void;
}

export function HomePage({ lang, mandiRates, onNavigate }: HomePageProps) {
  const isUr = lang === 'ur';
  const ArrowIcon = isUr ? ArrowLeft : ArrowRight;
  const featuredMandi = mandiRates.find((r) => r.isFeatured) || mandiRates[0];
  const mandiDiff = featuredMandi ? featuredMandi.ratePkr - featuredMandi.previousRatePkr : 0;

  const handleLinkNav = (
    event: MouseEvent<HTMLAnchorElement>,
    target: PageId,
    category?: ProductCategory
  ) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(target, category);
  };

  const homeFaqs = [
    {
      qEn: 'Where can I buy Rhodes grass, Mix grass (kuttar), Maize grass (makai ki kuttar), and silage in Karachi?',
      qUr: 'کراچی میں روڈس گراس، مکس کتر، مکئی کتر اور سائیلیج کہاں سے خریدیں؟',
      aEn: 'A-H Grass & Silage supplies sun-cured Rhodes grass hay (80 kg bundle, Rs. 18/kg), Mix grass (Napier & Maize kuttar, 36 kg mun/bag), Pure Maize grass (makai ki kuttar), and A-quality Corn Silage (60/80/90 kg bundles & Bori, Rs. 24/kg) from Cattle Colony Road No. 7 (03055221857) and Super Highway / Major Fasih Memon Goth Highway (03181199520).',
      aUr: 'اے ایچ گھاس اینڈ سائیلیج کیٹل کالونی روڈ نمبر 7 (03055221857) اور سپر ہائی وے / میجر فصیح میمن گوٹھ ہائی وے (03181199520) سے روڈس گراس (80 کلو بنڈل، 18 روپے/کلو)، مکس کتر، خالص مکئی کتر (36 کلو من فی بیگ) اور اے کوالٹی سائیلیج (60/80/90 کلو بنڈل اور بوری، 24 روپے/کلو) فراہم کرتا ہے۔',
    },
    {
      qEn: "How do I check today's Mix Grass (kuttar) mandi rate in Karachi?",
      qUr: 'کراچی میں آج کا مکس کتر منڈی ریٹ کیسے چیک کریں؟',
      aEn: 'Visit our live Mandi Rate page at ahgrassandsilage.com/mandi-rate to see the daily morning Mix Grass (mix kuttar) benchmark rate, Rhodes grass hay price, and silage bundle rates in PKR.',
      aUr: 'روزانہ صبح کا تازہ مکس کتر منڈی ریٹ، روڈس گراس اور سائیلیج ریٹ جاننے کے لیے ahgrassandsilage.com/mandi-rate دیکھیں یا واٹس ایپ پر میسج کریں۔',
    },
    {
      qEn: 'Can I order fodder online or get a printed dairy farm bill?',
      qUr: 'کیا آن لائن چارہ آرڈر اور ڈیری فارم بل بنایا جا سکتا ہے؟',
      aEn: 'Yes. Place farm delivery or branch pickup orders on ahgrassandsilage.com/order, and use our free Bill Maker at ahgrassandsilage.com/bill for printable PDF invoices and WhatsApp receipts.',
      aUr: 'جی ہاں۔ آپ ahgrassandsilage.com/order سے آن لائن آرڈر کر سکتے ہیں اور ahgrassandsilage.com/bill پر مفت PDF بل اور واٹس ایپ رسید بنا سکتے ہیں۔',
    },
    {
      qEn: "What is today's corn silage price in Pakistan and Karachi (per kg, per bundle & per ton)?",
      qUr: 'آج کراچی اور پاکستان میں کارن سائیلیج کا ریٹ (فی کلو، بنڈل اور ٹن) کیا ہے؟',
      aEn: 'At A-H Grass & Silage (Bhains Colony / Cattle Colony & Super Highway Memon Goth), A-quality airtight Corn Silage is Rs. 24/kg: 60 kg = Rs. 1,440, 80 kg = Rs. 1,920, 90 kg = Rs. 2,160, plus Bori and custom weights (1 kg+). Bulk 40ft HQ export rates (FOB Karachi / CNF) are quoted on request.',
      aUr: 'اے ایچ گھاس اینڈ سائیلیج (بھینس کالونی / کیٹل کالونی اور سپر ہائی وے میمن گوٹھ) پر اے کوالٹی ایئر ٹائٹ کارن سائیلیج 24 روپے/کلو ہے: 60 کلو = 1,440، 80 کلو = 1,920، 90 کلو = 2,160 روپے، بوری اور 1 کلو سے اوپر کسٹم وزن بھی دستیاب ہے۔',
    },
    {
      qEn: 'Does A-H Grass & Silage export Rhodes Grass hay and Corn Silage from Pakistan?',
      qUr: 'کیا اے ایچ گھاس اینڈ سائیلیج پاکستان سے روڈس گراس اور کارن سائیلیج ایکسپورٹ کرتا ہے؟',
      aEn: 'Yes. We export sun-cured Rhodes Grass hay (Chloris gayana, <12% moisture, 1,500 MT/month capacity, 06–18 MT per 40ft container) and A-quality Corn Silage on EX-FARM and CNF terms. See ahgrassandsilage.com/export.',
      aUr: 'جی ہاں۔ ہم 12% سے کم نمی والا روڈس گراس (1,500 ٹن ماہانہ صلاحیت، 06 تا 18 ٹن فی 40 فٹ کنٹینر) اور اے کوالٹی کارن سائیلیج EX-FARM اور CNF شرائط پر ایکسپورٹ کرتے ہیں۔ تفصیلات ahgrassandsilage.com/export پر دیکھیں۔',
    },
  ];

  const flagship = [
    {
      key: 'green_grass' as const,
      title: COPY.flagshipGrassTitle[lang],
      subtitle: COPY.flagshipGrassDesc[lang],
      image: ASSET_PATHS.maizeGrass,
      alt: 'Pure Maize Grass (Kuttar) lush green maize field',
      noteEn: 'Morning harvest · Pure makai ki kuttar · High energy',
      noteUr: 'صبح کی کٹائی · خالص مکئی کتر · بھرپور توانائی',
    },
    {
      key: 'silage' as const,
      title: COPY.flagshipSilageTitle[lang],
      subtitle: COPY.flagshipSilageDesc[lang],
      image: ASSET_PATHS.silage,
      alt: 'Wrapped silage bales with nutritious golden-green feed',
      noteEn: 'A-quality silage · Best packaging · Bundles & Bori available',
      noteUr: 'اے کوالٹی سائلیج · بہترین پیکیجنگ · بنڈل اور بوری میں دستیاب',
    },
    {
      key: 'road_grass' as const,
      title: COPY.flagshipRoadTitle[lang],
      subtitle: COPY.flagshipRoadDesc[lang],
      image: ASSET_PATHS.roadGrass,
      alt: 'Sun-cured Rhodes grass hay fodder bundles on lush green meadow',
      noteEn: 'Fresh cut · Clean twine rolls · Daily farm supply',
      noteUr: 'تازہ کٹائی · مضبوط رولز · روزانہ سپلائی',
    },
  ];

  return (
    <div className="space-y-12 sm:space-y-18">
      {/* Lush 3D Pasture Hero */}
      <section className="relative overflow-hidden bg-[#0a3613] text-white min-h-[430px] sm:min-h-[560px] flex items-center">
        <SafeImage
          src={ASSET_PATHS.heroPasture}
          alt="Holstein dairy cow grazing in a vibrant emerald green grass pasture"
          loading="eager"
          fetchPriority="high"
          fallbackLabel={COPY.brandName[lang]}
          className={`pasture-breeze absolute inset-0 w-full h-full object-cover object-[76%_68%] sm:object-[74%_68%] brightness-[1.06] contrast-[1.05] saturate-[1.08] ${
            isUr ? '-scale-x-100' : ''
          }`}
        />
        <div
          className={`absolute inset-0 bg-gradient-to-b from-[#06210c]/80 via-[#072a0f]/58 to-[#06210c]/40 ${
            isUr
              ? 'sm:bg-gradient-to-l sm:from-[#06210c]/88 sm:via-[#093212]/58 sm:via-50% sm:to-[#06210c]/20'
              : 'sm:bg-gradient-to-r sm:from-[#06210c]/88 sm:via-[#093212]/58 sm:via-50% sm:to-[#06210c]/20'
          }`}
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-8 pb-32 sm:pt-16 sm:pb-44 lg:pb-48">
          <div className="max-w-3xl space-y-4 sm:space-y-5">
            <p className="text-xs sm:text-sm font-semibold text-[#ffe05a] drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
              {COPY.brandName[lang]} · Karachi · ahgrassandsilage.com
            </p>
            <h1 className="text-balance text-[clamp(1.6rem,4.5vw,3.1rem)] font-extrabold leading-[1.15] tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)]">
              {COPY.heroTitle[lang]}
            </h1>
            <p className="text-sm sm:text-lg text-white/95 leading-relaxed max-w-2xl drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]">
              {COPY.heroSubtitle[lang]}
            </p>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-2">
              <a
                href={OFFICIAL_WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="btn-3d-gold min-h-[48px] px-4 sm:px-6 py-3 rounded-xl font-bold text-xs sm:text-base inline-flex items-center justify-center whitespace-nowrap cursor-pointer"
              >
                <span>{COPY.ctaWhatsApp[lang]}</span>
              </a>

              <a
                href={PAGE_SEO.bill.path}
                onClick={(e) => handleLinkNav(e, 'bill')}
                className="btn-3d-green min-h-[48px] px-4 sm:px-5 py-3 rounded-xl font-bold text-xs sm:text-base text-white inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{COPY.ctaBill[lang]}</span>
              </a>
            </div>
          </div>
        </div>

        <Grass3DBackdrop />
      </section>

      {/* Prominent Daily Green Grass Mandi Rate Board */}
      {featuredMandi && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 sm:-mt-6 relative z-30">
          <div className="forest-arch-3d rounded-3xl p-5 sm:p-7 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#ffe05a]">
                {isUr ? featuredMandi.marketLocationUr : featuredMandi.marketLocationEn} ·{' '}
                {featuredMandi.effectiveDate}
              </p>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 className="text-lg sm:text-2xl font-bold text-white">
                  {isUr ? 'آج کا مکس کتر منڈی ریٹ =' : 'Mandi Rate Mix Grass ='}
                </h2>
                <span className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-[#ffe05a]">
                  {formatPkr(featuredMandi.ratePkr)}
                </span>
              </div>
              <p className="text-xs text-white/80 inline-flex items-center gap-2">
                <span>{isUr ? featuredMandi.unitUr : featuredMandi.unitEn}</span>
                <span aria-hidden="true">·</span>
                {mandiDiff > 0 ? (
                  <span className="inline-flex items-center gap-1 text-[#b7ff7f] font-semibold">
                    <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                    +{mandiDiff.toLocaleString('en-PK')} {COPY.mandiTrendUp[lang]}
                  </span>
                ) : mandiDiff < 0 ? (
                  <span className="inline-flex items-center gap-1 text-[#ffd0c2] font-semibold">
                    <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                    {mandiDiff.toLocaleString('en-PK')} {COPY.mandiTrendDown[lang]}
                  </span>
                ) : (
                  <span>{COPY.mandiTrendSteady[lang]}</span>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={PAGE_SEO.mandi.path}
                onClick={(e) => handleLinkNav(e, 'mandi')}
                className="btn-3d-gold min-h-[44px] px-5 rounded-xl font-bold text-sm inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span>{COPY.mandiViewAll[lang]}</span>
                <ArrowIcon className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={PAGE_SEO.order.path}
                onClick={(e) => handleLinkNav(e, 'order')}
                className="min-h-[44px] px-4 rounded-xl bg-white/14 hover:bg-white/24 border border-white/25 text-white text-sm font-semibold inline-flex items-center whitespace-nowrap cursor-pointer"
              >
                {COPY.ctaOrder[lang]}
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Core 3D Product Showcase (Road Grass, Silage, Green Grass) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0b3a15]">
              {COPY.flagshipHeading[lang]}
            </h2>
            <p className="text-sm sm:text-base text-[#3b5e42]">{COPY.flagshipSub[lang]}</p>
          </div>
          <a
            href={PAGE_SEO.products.path}
            onClick={(e) => handleLinkNav(e, 'products')}
            className="text-sm font-semibold text-[#147425] hover:text-[#0b3a15] inline-flex items-center gap-1 self-start sm:self-auto whitespace-nowrap cursor-pointer"
          >
            <span>{COPY.ctaExploreProducts[lang]}</span>
            <ArrowIcon className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
          {flagship.map((item) => (
            <a
              key={item.key}
              href={PAGE_SEO.products.path}
              onClick={(e) => handleLinkNav(e, 'products', item.key)}
              className="card-3d rounded-3xl overflow-hidden text-start flex flex-col cursor-pointer group"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ebf7e4]">
                <SafeImage
                  src={item.image}
                  alt={item.alt}
                  fallbackLabel={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>
              <div className="p-5 sm:p-6 flex-1 flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-xl font-bold text-[#0b3a15]">{item.title}</h3>
                  <ArrowIcon
                    className="w-4 h-4 text-[#147425] shrink-0 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                    aria-hidden="true"
                  />
                </div>
                <p className="text-sm font-semibold text-[#147425]">{item.subtitle}</p>
                <p className="text-xs text-[#4b6a51] pt-1">
                  {isUr ? item.noteUr : item.noteEn}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Interactive 3D Three.js Easy Export Process Showcase (lazy-loaded) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="card-3d rounded-3xl p-8 text-center text-sm font-semibold text-[#3b5e42] min-h-[320px] flex items-center justify-center">
              {isUr ? '3D ایکسپورٹ ویو لوڈ ہو رہا ہے...' : 'Loading interactive 3D Export showcase...'}
            </div>
          }
        >
          <ExportProcess3D lang={lang} onNavigate={(p) => onNavigate(p)} />
        </Suspense>
      </section>

      {/* Slogan Arch Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="forest-arch-3d rounded-3xl px-6 py-9 sm:px-10 sm:py-11 text-center text-white space-y-3">
          <h2 className="text-xl sm:text-3xl font-extrabold text-[#ffe05a] leading-snug">
            {COPY.slogan[lang]}
          </h2>
          <p className="text-sm sm:text-base text-white/90 max-w-2xl mx-auto">
            {isUr
              ? 'Better Fodder, Healthier Animals, Higher Production'
              : 'بہتر چارہ اور صحتمند جانور، زیادہ پیداوار'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <a
              href="tel:03055221857"
              className="btn-3d-gold min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 font-mono tabular-nums"
              dir="ltr"
            >
              <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>03055221857</span>
            </a>
            <a
              href="tel:03181199520"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-sm font-bold inline-flex items-center gap-2 font-mono tabular-nums transition-colors"
              dir="ltr"
            >
              <Phone className="w-4 h-4 text-[#ffe05a] shrink-0" aria-hidden="true" />
              <span>03181199520</span>
            </a>
          </div>
        </div>
      </section>

      {/* Two Karachi Branches */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0b3a15]">
              {COPY.branchesHeading[lang]}
            </h2>
            <p className="text-sm sm:text-base text-[#3b5e42]">{COPY.branchesSub[lang]}</p>
          </div>
          <a
            href={PAGE_SEO.about.path}
            onClick={(e) => handleLinkNav(e, 'about')}
            className="text-sm font-semibold text-[#147425] hover:text-[#0b3a15] inline-flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap cursor-pointer"
          >
            <Info className="w-4 h-4" aria-hidden="true" />
            <span>{isUr ? 'ہمارے بارے میں' : 'About & Poster'}</span>
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {BRANCHES.map((branch) => (
            <div key={branch.id} className="card-3d rounded-3xl p-6 sm:p-7 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#147425]">
                  {isUr ? branch.labelUr : branch.labelEn}
                </p>
                <h3 className="text-xl font-bold text-[#0b3a15]">
                  {isUr ? branch.nameUr : branch.nameEn}
                </h3>
              </div>

              <p className="text-sm text-[#395b40] flex items-start gap-2.5 leading-relaxed">
                <MapPin className="w-4 h-4 text-[#147425] shrink-0 mt-1" aria-hidden="true" />
                <span>{isUr ? branch.addressUr : branch.addressEn}</span>
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={`tel:${branch.phone}`}
                  className="btn-3d-green min-h-[44px] px-4 py-2 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2 font-mono tabular-nums"
                  dir="ltr"
                >
                  <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{branch.phone}</span>
                </a>
                <a
                  href={OFFICIAL_WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#ebf7e4] hover:bg-[#d8eccd] text-[#0b3a15] text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#147425] shrink-0" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={getBranchMapsUrl(branch)}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-[#cde4c0] hover:bg-[#f4faf1] text-[#0b3a15] text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#147425]" aria-hidden="true" />
                  <span>{COPY.ctaDirections[lang]}</span>
                </a>
                {branch.reviewUrl && (
                  <a
                    href={branch.reviewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#fff8dc] border border-[#f2d06b] hover:bg-[#ffefad] text-[#5c4300] text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Star className="w-4 h-4 text-[#d99b00] fill-[#f5b400] shrink-0" aria-hidden="true" />
                    <span>{isUr ? 'گوگل ریویو دیں' : 'Review on Google'}</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SEO & GEO: Livestock Use-Cases, Lab-Grade Quality Assurance & Blog Links */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#147425]">
            {isUr ? 'معیار، لیب ٹیسٹنگ اور جانوروں کی خوراک' : 'Quality Assurance & Livestock Nutrition'}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0b3a15]">
            {isUr
              ? 'ڈیری گائے، بھینسوں، فربہ مویشیوں اور ایکسپورٹ کے لیے معیاری چارہ'
              : 'Built for Dairy Farms, Beef Fattening & Export Standards'}
          </h2>
          <p className="text-sm sm:text-base text-[#3b5e42] max-w-3xl">
            {isUr
              ? 'دودھیا دانے کے مرحلے پر کاٹی گئی ہائبرڈ مکئی، ہوا بند UV پیکیجنگ (pH 3.8–4.2) اور 12% سے کم نمی والا روڈس گراس — کراچی کے تمام فارمز اور ایکسپورٹ معیار کے مطابق۔'
              : 'Whole-crop hybrid maize harvested at the milk-line stage, sealed in multi-layer UV-protected anaerobic packaging (pH 3.8–4.2, mold-free), alongside sun-cured under-12% moisture Rhodes Grass Hay.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              titleEn: 'Dairy Cows & Buffaloes',
              titleUr: 'دودھ دینے والی گائے اور بھینسیں',
              descEn:
                'High-energy Corn Silage (68% TDN, 10.6 MJ/kg DM) and Pure Maize Kuttar boost daily milk liters, butterfat, and lower expensive wanda cost.',
              descUr:
                'زیادہ توانائی والا کارن سائیلیج (68% TDN) اور خالص مکئی کتر روزانہ دودھ اور چکنائی بڑھاتا ہے اور ونڈے کا خرچ کم کرتا ہے۔',
            },
            {
              titleEn: 'Beef & Qurbani Cattle Fattening',
              titleUr: 'گوشت اور قربانی کے مویشی (فربہ کرنا)',
              descEn:
                'Clean digestible starch and balanced Mix Grass (Napier + Maize) support rapid daily weight gain, healthy rumen digestion, and strong muscle growth.',
              descUr:
                'صاف ہضم ہونے والی توانائی اور مکس کتر سے جانوروں کا وزن تیزی سے بڑھتا ہے اور ہاضمہ درست رہتا ہے۔',
            },
            {
              titleEn: 'Camels, Horses, Sheep & Goats',
              titleUr: 'اونٹ، گھوڑے، بھیڑ اور بکریاں',
              descEn:
                'Dust-free, soft green sun-cured Rhodes Grass Hay (Chloris gayana, 89% DM, <12% moisture) delivers safe long-stem fiber year-round.',
              descUr:
                'مٹی سے پاک، نرم اور ہرا سن کیورڈ روڈس گراس (12% سے کم نمی) سال بھر بہترین ریشہ فراہم کرتا ہے۔',
            },
            {
              titleEn: 'Lab-Grade Quality & Export Ready',
              titleUr: 'لیب معیار اور ایکسپورٹ دستاویزات',
              descEn:
                'Monitored for Dry Matter, Crude Protein, NDF/ADF fiber, and pH 3.8–4.2, with Phytosanitary, Certificate of Origin & Analysis support for export.',
              descUr:
                'خشک مادہ، پروٹین، NDF/ADF ریشہ اور پی ایچ معیار کی جانچ، اور ایکسپورٹ کے لیے فائیٹوسینیٹری اور سرٹیفکیٹ آف اوریجن سہولت۔',
            },
          ].map((card) => (
            <div key={card.titleEn} className="card-3d rounded-2xl p-5 space-y-2">
              <h3 className="text-base font-bold text-[#0b3a15]">
                {isUr ? card.titleUr : card.titleEn}
              </h3>
              <p className="text-xs sm:text-sm text-[#436449] leading-relaxed">
                {isUr ? card.descUr : card.descEn}
              </p>
            </div>
          ))}
        </div>

        {/* Internal links to Silage Blog Guides for SEO & GEO */}
        <div className="rounded-2xl bg-[#ebf7e4] border border-[#cde4c0] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-[#0b3a15]">
              {isUr
                ? 'سائیلیج بنانے، معیار چیک کرنے اور منافع بڑھانے کی مکمل گائیڈز پڑھیں'
                : 'Read Our Silage & Dairy Fodder Guides (English & Urdu)'}
            </p>
            <p className="text-xs text-[#436449]">
              {isUr
                ? 'سائیلیج بنانے کا مرحلہ وار طریقہ، خشک مادہ ٹیسٹ اور کراچی میں محفوظ ذخیرہ۔'
                : 'Step-by-step silage making, dry matter & pH targets, and dairy return calculators.'}
            </p>
          </div>
          <a
            href={PAGE_SEO.blog.path}
            onClick={(e) => handleLinkNav(e, 'blog')}
            className="btn-3d-green min-h-[42px] px-4 rounded-xl text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
          >
            <span>{isUr ? 'بلاگ گائیڈز دیکھیں' : 'Explore Silage Guides'}</span>
            <ArrowIcon className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* SEO & GEO FAQ Section (matches FAQPage Schema.org structured data) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="w-6 h-6 text-[#147425]" aria-hidden="true" />
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0b3a15]">
            {isUr ? 'عام سوالات (کراچی چارہ و سائیلیج)' : 'Frequently Asked Questions'}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {homeFaqs.map((faq) => (
            <article key={faq.qEn} className="card-3d rounded-2xl p-5 space-y-2">
              <h3 className="text-sm sm:text-base font-bold text-[#0b3a15]">
                {isUr ? faq.qUr : faq.qEn}
              </h3>
              <p className="text-xs sm:text-sm text-[#436449] leading-relaxed">
                {isUr ? faq.aUr : faq.aEn}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
