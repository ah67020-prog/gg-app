import { MapPin, Phone, MessageCircle, Globe, ShieldCheck, Truck, Sprout } from 'lucide-react';
import { ASSET_PATHS, BRANCHES, KEY_BENEFITS, buildWhatsAppUrl, type Lang } from '../data/catalog.ts';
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
      descEn: 'A-quality silage available in the best airtight packaging to preserve nutrients with minimal waste.',
      descUr: 'ہمارے پاس اے کوالٹی اور بہترین قسم کا سائیلیج بہترین پیکیجنگ میں دستیاب ہے تاکہ غذائیت محفوظ رہے اور چارہ ضائع نہ ہو۔',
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
              href={buildWhatsAppUrl(
                BRANCHES[0].whatsappDigits,
                isUr
                  ? 'السلام علیکم، اے ایچ گھاس اینڈ سائیلیج سے رابطہ کرنا چاہتا ہوں۔'
                  : 'Assalam-o-Alaikum, I would like to connect with A-H Grass & Silage.'
              )}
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
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branch.mapsQuery)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] px-4 rounded-xl bg-[#ebf7e4] hover:bg-[#d8eccd] text-[#0b3a15] text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#147425]" aria-hidden="true" />
                  <span>{COPY.ctaDirections[lang]}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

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
