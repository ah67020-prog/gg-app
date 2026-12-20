import {
  FileText,
  MessageCircle,
  Phone,
  MapPin,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Info,
  TrendingUp,
  TrendingDown,
  ShoppingCart,
} from 'lucide-react';
import {
  ASSET_PATHS,
  BRANCHES,
  KEY_BENEFITS,
  buildWhatsAppUrl,
  formatPkr,
  type Lang,
  type MandiRateItem,
  type PageId,
  type ProductCategory,
} from '../data/catalog.ts';
import { COPY } from '../data/translations.ts';
import { Grass3DBackdrop } from '../components/Grass3DBackdrop.tsx';
import { InteractiveMilkCan } from '../components/InteractiveMilkCan.tsx';
import { SafeImage } from '../components/SafeImage.tsx';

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

  const flagship = [
    {
      key: 'road_grass' as const,
      title: COPY.flagshipRoadTitle[lang],
      subtitle: COPY.flagshipRoadDesc[lang],
      image: ASSET_PATHS.roadGrass,
      alt: 'Sun-cured Rhodes grass hay fodder bundles on lush green meadow',
      noteEn: 'Fresh cut · Clean twine rolls · Daily farm supply',
      noteUr: 'تازہ کٹائی · مضبوط رولز · روزانہ سپلائی',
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
      key: 'green_grass' as const,
      title: COPY.flagshipGrassTitle[lang],
      subtitle: COPY.flagshipGrassDesc[lang],
      image: ASSET_PATHS.freshGrass,
      alt: 'Tall fresh vibrant green fodder grass with morning dew',
      noteEn: 'Morning harvest · Tender green leaf · Rich fiber',
      noteUr: 'صبح کی کٹائی · نرم ہرا چارہ · بہترین ریشہ',
    },
  ];

  return (
    <div className="space-y-12 sm:space-y-18">
      {/* Lush 3D Pasture Hero */}
      <section className="relative overflow-hidden bg-[#0a3613] text-white min-h-[520px] sm:min-h-[590px] flex items-center">
        <SafeImage
          src={ASSET_PATHS.heroPasture}
          alt="Holstein dairy cow grazing in a vibrant emerald green grass pasture"
          loading="eager"
          fallbackLabel={COPY.brandName[lang]}
          className={`pasture-breeze absolute inset-0 w-full h-full object-cover object-[76%_68%] sm:object-[74%_68%] brightness-[1.06] contrast-[1.05] saturate-[1.08] ${
            isUr ? '-scale-x-100' : ''
          }`}
        />
        <div
          className={`absolute inset-0 ${
            isUr
              ? 'bg-gradient-to-l from-[#06210c]/88 via-[#093212]/52 via-42% to-transparent to-72%'
              : 'bg-gradient-to-r from-[#06210c]/88 via-[#093212]/52 via-42% to-transparent to-72%'
          }`}
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-12 pb-32 sm:pt-16 sm:pb-36 lg:pb-40">
          <div className="max-w-2xl space-y-5">
            <p className="text-sm font-semibold text-[#ffe05a]">
              {COPY.brandName[lang]} · Karachi · ahgrassandsilage.com
            </p>
            <h1 className="text-[clamp(2rem,5vw,3.6rem)] font-extrabold leading-[1.12] tracking-tight text-white">
              {COPY.heroTitle[lang]}
            </h1>
            <p className="text-[15px] sm:text-lg text-white/90 leading-relaxed max-w-xl">
              {COPY.heroSubtitle[lang]}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('order')}
                className="btn-3d-gold min-h-[48px] px-6 py-3 rounded-xl font-bold text-sm sm:text-base inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{COPY.ctaOrder[lang]}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('bill')}
                className="btn-3d-green min-h-[48px] px-5 py-3 rounded-xl font-bold text-sm sm:text-base text-white inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{COPY.ctaBill[lang]}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('whatsapp')}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-white/14 hover:bg-white/24 backdrop-blur-sm border border-white/25 text-white font-semibold text-sm inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{COPY.ctaWhatsApp[lang]}</span>
              </button>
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
              <button
                type="button"
                onClick={() => onNavigate('mandi')}
                className="btn-3d-gold min-h-[44px] px-5 rounded-xl font-bold text-sm inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span>{COPY.mandiViewAll[lang]}</span>
                <ArrowIcon className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('order')}
                className="min-h-[44px] px-4 rounded-xl bg-white/14 hover:bg-white/24 border border-white/25 text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                {COPY.ctaOrder[lang]}
              </button>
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
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="text-sm font-semibold text-[#147425] hover:text-[#0b3a15] inline-flex items-center gap-1 self-start sm:self-auto whitespace-nowrap cursor-pointer"
          >
            <span>{COPY.ctaExploreProducts[lang]}</span>
            <ArrowIcon className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
          {flagship.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onNavigate('products', item.key)}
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
            </button>
          ))}
        </div>
      </section>

      {/* Key Benefits + Interactive 3D Milk Splash */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="card-3d rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 relative bg-gradient-to-br from-[#0e521b] via-[#1c852c] to-[#46b52e] min-h-[340px] lg:min-h-full">
            <InteractiveMilkCan lang={lang} />
          </div>

          <div className="lg:col-span-7 p-6 sm:p-9 lg:p-11 flex flex-col justify-center gap-6">
            <div className="space-y-1.5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0b3a15]">
                {COPY.benefitsHeading[lang]}
              </h2>
              <p className="text-sm sm:text-base text-[#3b5e42]">{COPY.benefitsSub[lang]}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {KEY_BENEFITS.map((benefit) => (
                <div
                  key={benefit.en}
                  className="p-4 rounded-2xl bg-[#f4faf1] border border-[#dcecd4] flex items-start gap-3"
                >
                  <CheckCircle2
                    className="w-5 h-5 text-[#147425] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-bold text-[#0b3a15]">
                      {isUr ? benefit.ur : benefit.en}
                    </h3>
                    <p className="text-xs text-[#4b6a51] leading-relaxed">
                      {isUr ? benefit.detailUr : benefit.detailEn}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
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
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="text-sm font-semibold text-[#147425] hover:text-[#0b3a15] inline-flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap cursor-pointer"
          >
            <Info className="w-4 h-4" aria-hidden="true" />
            <span>{isUr ? 'ہمارے بارے میں' : 'About & Poster'}</span>
          </button>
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
                  href={buildWhatsAppUrl(
                    branch.whatsappDigits,
                    isUr
                      ? `السلام علیکم، ${branch.labelUr} سے چارے کے آرڈر اور ریٹ کی معلومات درکار ہیں۔`
                      : `Assalam-o-Alaikum, I need fodder rates and order details from ${branch.labelEn}.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#ebf7e4] hover:bg-[#d8eccd] text-[#0b3a15] text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#147425] shrink-0" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branch.mapsQuery)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-[#cde4c0] hover:bg-[#f4faf1] text-[#0b3a15] text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#147425]" aria-hidden="true" />
                  <span>{COPY.ctaDirections[lang]}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
