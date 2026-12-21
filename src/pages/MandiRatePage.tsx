import {
  TrendingUp,
  TrendingDown,
  Minus,
  MessageCircle,
  ShoppingCart,
  Copy,
  MapPin,
} from 'lucide-react';
import {
  OFFICIAL_WHATSAPP_URL,
  formatPkr,
  type Lang,
  type MandiHistoryEntry,
  type MandiRateItem,
  type PageId,
} from '../data/catalog.ts';
import { COPY } from '../data/translations.ts';

interface MandiRatePageProps {
  lang: Lang;
  rates: MandiRateItem[];
  history: MandiHistoryEntry[];
  onNavigate: (page: PageId) => void;
  onNotify: (msg: string) => void;
}

export function MandiRatePage({
  lang,
  rates,
  history,
  onNavigate,
  onNotify,
}: MandiRatePageProps) {
  const isUr = lang === 'ur';
  const featured = rates.find((r) => r.isFeatured) || rates[0];

  const buildShareText = () => {
    const lines = [
      isUr
        ? '🌿 *آج کے کراچی منڈی ریٹس — اے ایچ گھاس اینڈ سائیلیج*'
        : '🌿 *Today’s Karachi Mandi Rates — A-H Grass & Silage*',
      'ahgrassandsilage.com/mandi-rate',
      '------------------------',
      ...rates.map((r) => {
        const name = isUr ? r.nameUr : r.nameEn;
        const unit = isUr ? r.unitUr : r.unitEn;
        return `• ${name}: *${formatPkr(r.ratePkr)}* (${unit})`;
      }),
      '------------------------',
      `Branch 1 (Cattle Colony): 03055221857`,
      `Branch 2 (Memon Goth): 03181199520`,
    ];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText());
      onNotify(COPY.copiedToast[lang]);
    } catch {
      onNotify(isUr ? 'کاپی نہیں ہو سکا' : 'Could not copy');
    }
  };

  const renderTrend = (current: number, prev: number) => {
    const diff = current - prev;
    if (diff > 0) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0e521b]">
          <TrendingUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="font-mono tabular-nums">+{diff.toLocaleString('en-PK')}</span>
          <span>{COPY.mandiTrendUp[lang]}</span>
        </span>
      );
    }
    if (diff < 0) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9a2e1f]">
          <TrendingDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="font-mono tabular-nums">{diff.toLocaleString('en-PK')}</span>
          <span>{COPY.mandiTrendDown[lang]}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4b6a51]">
        <Minus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{COPY.mandiTrendSteady[lang]}</span>
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0b3a15]">
            {COPY.mandiRateHeading[lang]}
          </h1>
          <p className="text-sm sm:text-base text-[#3b5e42] max-w-2xl">
            {COPY.mandiRateSub[lang]}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[44px] px-4 rounded-xl bg-white border border-[#cde4c0] hover:bg-[#ebf7e4] text-[#0b3a15] text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Copy className="w-4 h-4 text-[#147425]" aria-hidden="true" />
            <span>{COPY.copyReceipt[lang]}</span>
          </button>
          <a
            href={OFFICIAL_WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            onClick={() => void handleCopy()}
            className="btn-3d-green min-h-[44px] px-5 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>{COPY.sendBillWa[lang]}</span>
          </a>
        </div>
      </div>

      {/* Featured Green Grass Mandi Rate Hero */}
      {featured && (
        <section className="forest-arch-3d rounded-3xl p-6 sm:p-9 text-white grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-2.5">
            <p className="text-sm font-semibold text-[#ffe05a]">
              {isUr ? featured.marketLocationUr : featured.marketLocationEn}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              {isUr ? featured.nameUr : featured.nameEn}
            </h2>
            <p className="text-sm text-white/85 max-w-xl">
              {isUr ? featured.notesUr : featured.notesEn}
            </p>
            <p className="text-xs text-white/75 font-mono tabular-nums pt-1">
              {COPY.mandiUpdated[lang]}: {featured.effectiveDate} · {COPY.mandiPrevious[lang]}:{' '}
              {formatPkr(featured.previousRatePkr)}
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-4">
            <div className="lg:text-end">
              <p className="text-xs text-white/80">
                {isUr ? featured.unitUr : featured.unitEn}
              </p>
              <p className="text-4xl sm:text-5xl font-extrabold font-mono tabular-nums text-[#ffe05a] leading-none mt-1">
                {formatPkr(featured.ratePkr)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('order')}
              className="btn-3d-gold min-h-[48px] px-6 rounded-xl font-bold text-sm inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" aria-hidden="true" />
              <span>{COPY.ctaOrder[lang]}</span>
            </button>
          </div>
        </section>
      )}

      {/* Full Karachi Mandi Rate Board */}
      <section className="card-3d rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#ebf7e4] text-[#0b3a15]">
              <tr>
                <th className="py-3.5 px-5 text-start font-bold">
                  {isUr ? 'چارے کی قسم' : 'Fodder Item'}
                </th>
                <th className="py-3.5 px-4 text-start font-bold hidden sm:table-cell">
                  {isUr ? 'یونٹ' : 'Unit'}
                </th>
                <th className="py-3.5 px-4 text-end font-bold">
                  {isUr ? 'آج کا ریٹ' : "Today's Rate"}
                </th>
                <th className="py-3.5 px-4 text-end font-bold hidden md:table-cell">
                  {COPY.mandiPrevious[lang]}
                </th>
                <th className="py-3.5 px-5 text-end font-bold">
                  {isUr ? 'تبدیلی' : 'Change'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2f0da]">
              {rates.map((r) => (
                <tr key={r.id} className="hover:bg-[#f6fbf3] transition-colors">
                  <td className="py-4 px-5">
                    <p className="font-bold text-[#0b3a15]">
                      {isUr ? r.nameUr : r.nameEn}
                    </p>
                    <p className="text-xs text-[#4f7055] flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-[#147425] shrink-0" aria-hidden="true" />
                      <span>{isUr ? r.marketLocationUr : r.marketLocationEn}</span>
                    </p>
                    <p className="text-xs text-[#56745b] sm:hidden mt-0.5">
                      {isUr ? r.unitUr : r.unitEn}
                    </p>
                  </td>
                  <td className="py-4 px-4 text-xs text-[#3e6044] hidden sm:table-cell whitespace-nowrap">
                    {isUr ? r.unitUr : r.unitEn}
                  </td>
                  <td className="py-4 px-4 text-end font-mono tabular-nums text-base font-extrabold text-[#0b3a15] whitespace-nowrap">
                    {formatPkr(r.ratePkr)}
                  </td>
                  <td className="py-4 px-4 text-end font-mono tabular-nums text-sm text-[#4f7055] hidden md:table-cell whitespace-nowrap">
                    {formatPkr(r.previousRatePkr)}
                  </td>
                  <td className="py-4 px-5 text-end whitespace-nowrap">
                    {renderTrend(r.ratePkr, r.previousRatePkr)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Rate Update History */}
      <section className="card-3d rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-[#0b3a15]">{COPY.mandiHistory[lang]}</h2>
        </div>

        {history.length === 0 ? (
          <p className="text-sm text-[#4b6a51]">
            {isUr ? 'ابھی کوئی تاریخ موجود نہیں۔' : 'No rate history recorded yet.'}
          </p>
        ) : (
          <div className="divide-y divide-[#e2f0da]">
            {history.slice(0, 10).map((entry) => (
              <div
                key={entry.id}
                className="py-2.5 flex items-center justify-between gap-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-[#0b3a15]">{entry.itemNameEn}</p>
                  <p className="text-xs font-mono tabular-nums text-[#55745b]">
                    {entry.effectiveDate}
                  </p>
                </div>
                <p className="font-mono tabular-nums font-bold text-[#0e521b]">
                  {formatPkr(entry.ratePkr)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Karachi Dairy Ecosystem Partner Citation — Gujjar Milk Wholesalers */}
      <section className="card-3d rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#147425]">
            {isUr ? 'کراچی ڈیری منڈی پارٹنر' : 'Karachi Dairy Market Benchmark'}
          </p>
          <h2 className="text-lg font-bold text-[#0b3a15]">
            {isUr
              ? 'آج کے کراچی دودھ منڈی ریٹس — گجر ملک ہول سیلرز'
              : 'Today’s Karachi Wholesale Milk Mandi Rates — Gujjar Milk Wholesalers'}
          </h2>
          <p className="text-xs sm:text-sm text-[#436449] leading-relaxed">
            {isUr ? (
              <>
                چارے کے منڈی ریٹس کے ساتھ روزانہ کراچی کے تازہ بھینس اور گائے کے دودھ، دہی اور دیسی گھی کے ہول سیل منڈی ریٹس کے لیے کراچی کے معتبر برانڈ{' '}
                <a
                  href="https://gujjarmilkwholesalers.com/"
                  target="_blank"
                  rel="noopener"
                  className="font-bold text-[#0e521b] underline hover:text-[#147425]"
                >
                  گجر ملک ہول سیلرز (Gujjar Milk Wholesalers)
                </a>{' '}
                کی آفیشل ویب سائٹ دیکھیں۔
              </>
            ) : (
              <>
                Pair daily fodder rates with live Karachi wholesale buffalo &amp; cow milk prices, milk testing tools, and dairy mandi benchmarks from reputed Karachi wholesaler{' '}
                <a
                  href="https://gujjarmilkwholesalers.com/"
                  target="_blank"
                  rel="noopener"
                  className="font-bold text-[#0e521b] underline hover:text-[#147425]"
                >
                  Gujjar Milk Wholesalers
                </a>
                .
              </>
            )}
          </p>
        </div>
        <a
          href="https://gujjarmilkwholesalers.com/"
          target="_blank"
          rel="noopener"
          className="btn-3d-green min-h-[44px] px-5 rounded-xl text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center whitespace-nowrap self-start sm:self-auto"
        >
          {isUr ? 'دودھ منڈی ریٹ دیکھیں' : 'Check Milk Mandi Rates'}
        </a>
      </section>
    </div>
  );
}
