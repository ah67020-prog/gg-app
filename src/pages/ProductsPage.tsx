import { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  ShoppingCart,
  MessageCircle,
  Shield,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from 'lucide-react';
import {
  BRANCHES,
  PRODUCT_IMAGES,
  buildWhatsAppUrl,
  formatPkr,
  type Lang,
  type PageId,
  type ProductCategory,
  type ProductItem,
} from '../data/catalog.ts';
import { CATEGORY_LABELS, COPY } from '../data/translations.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import { AiNutritionPanel } from '../components/AiNutritionPanel.tsx';

interface ProductsPageProps {
  lang: Lang;
  products: ProductItem[];
  initialCategory: ProductCategory;
  onAddToOrder: (product: ProductItem) => void;
  onAddToBill: (product: ProductItem) => void;
  onNavigate: (page: PageId) => void;
}

const CATEGORIES: ProductCategory[] = ['all', 'silage', 'road_grass', 'green_grass', 'dry_fodder'];

export function ProductsPage({
  lang,
  products,
  initialCategory,
  onAddToOrder,
  onAddToBill,
  onNavigate,
}: ProductsPageProps) {
  const isUr = lang === 'ur';
  const [category, setCategory] = useState<ProductCategory>(initialCategory);
  const [search, setSearch] = useState('');
  const [expandedNutritionId, setExpandedNutritionId] = useState<string | null>(null);
  const [aiSelectedId, setAiSelectedId] = useState<string | undefined>(undefined);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.nameEn.toLowerCase().includes(q) ||
        p.nameUr.toLowerCase().includes(q) ||
        p.summaryEn.toLowerCase().includes(q) ||
        p.summaryUr.toLowerCase().includes(q)
      );
    });
  }, [products, category, search]);

  const jumpToAiCalculator = (productId: string) => {
    setAiSelectedId(productId);
    const target = document.getElementById('ai-nutrition-calculator');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0b3a15]">
            {COPY.productsHeading[lang]}
          </h1>
          <p className="text-sm sm:text-base text-[#3b5e42] max-w-2xl">
            {COPY.productsSub[lang]}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={() => jumpToAiCalculator(filtered[0]?.id || products[0]?.id || '')}
            className="btn-3d-gold min-h-[42px] px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isUr ? 'AI غذائیت کیلکولیٹر' : 'AI Nutrition Calculator'}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="min-h-[42px] px-4 rounded-xl bg-white border border-[#cde4c0] hover:bg-[#ebf7e4] text-[#0b3a15] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5 text-[#147425]" aria-hidden="true" />
            <span>{isUr ? 'ایڈمن سے ریٹ بدلیں' : 'Owner: Update Rates'}</span>
          </button>
        </div>
      </div>

      {/* Category tabs + search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0e521b] text-white shadow-sm'
                    : 'bg-white border border-[#d5ecc9] text-[#35573c] hover:bg-[#ebf7e4]'
                }`}
              >
                {CATEGORY_LABELS[cat][lang]}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search
            className="w-4 h-4 text-[#4f7256] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={COPY.searchProducts[lang]}
            className="w-full h-11 ps-10 pe-4 rounded-xl bg-white border border-[#cde4c0] text-sm text-[#0b3a15] placeholder:text-[#6c8871] focus:outline-none focus:ring-2 focus:ring-[#26942a]"
          />
        </div>
      </div>

      {/* Product grid */}
      {filtered.length === 0 ? (
        <div className="card-3d rounded-3xl p-12 text-center text-[#4b6a51]">
          {COPY.noProducts[lang]}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => {
            const name = isUr ? product.nameUr : product.nameEn;
            const summary = isUr ? product.summaryUr : product.summaryEn;
            const unit = isUr ? product.unitUr : product.unitEn;
            const nutrition = product.nutrition;
            const isExpanded = expandedNutritionId === product.id;
            const waText = isUr
              ? `السلام علیکم، مجھے "${product.nameUr}" (${formatPkr(product.pricePkr)} ${product.unitUr}) آرڈر کرنا ہے۔`
              : `Assalam-o-Alaikum, I would like to order "${product.nameEn}" (${formatPkr(product.pricePkr)} ${product.unitEn}).`;

            return (
              <article key={product.id} className="card-3d rounded-3xl overflow-hidden flex flex-col">
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#ebf7e4]">
                  <SafeImage
                    src={PRODUCT_IMAGES[product.imageKey]}
                    alt={name}
                    fallbackLabel={name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-xs text-[#4a6e51]">
                    <span>{CATEGORY_LABELS[product.category][lang]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.inStock ? COPY.inStock[lang] : COPY.outOfStock[lang]}</span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-lg font-bold text-[#0b3a15] leading-snug">{name}</h2>
                    <p className="text-xs text-[#4b6a51] leading-relaxed">{summary}</p>
                  </div>

                  {/* Compact Nutrition Summary Strip */}
                  {nutrition && (
                    <div className="rounded-2xl bg-[#f4faf1] border border-[#e0f0d8] p-3 space-y-2.5">
                      <div className="grid grid-cols-4 gap-1.5 text-center">
                        <div>
                          <p className="text-[10px] text-[#55745b]">DM</p>
                          <p className="text-xs font-extrabold font-mono tabular-nums text-[#0b3a15]">
                            {nutrition.dryMatterPct}%
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-[#55745b]">{isUr ? 'پروٹین' : 'CP'}</p>
                          <p className="text-xs font-extrabold font-mono tabular-nums text-[#0b3a15]">
                            {nutrition.crudeProteinPct}%
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-[#55745b]">TDN</p>
                          <p className="text-xs font-extrabold font-mono tabular-nums text-[#0e521b]">
                            {nutrition.tdnPct}%
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-[#55745b]">{isUr ? 'نمی' : 'Moist'}</p>
                          <p className="text-xs font-extrabold font-mono tabular-nums text-[#0b3a15]">
                            {nutrition.moisturePct}%
                          </p>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="pt-2 border-t border-[#d8eccf] space-y-2 text-[11px] text-[#35573c]">
                          <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono tabular-nums">
                            <div className="flex justify-between">
                              <span className="font-sans text-[#55745b]">NDF Fiber</span>
                              <span className="font-semibold text-[#0b3a15]">{nutrition.ndfFiberPct}%</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="font-sans text-[#55745b]">ME Energy</span>
                              <span className="font-semibold text-[#0b3a15]">{nutrition.meMjPerKgDm} MJ</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="font-sans text-[#55745b]">Calcium</span>
                              <span className="font-semibold text-[#0b3a15]">{nutrition.calciumPct}%</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="font-sans text-[#55745b]">Phosphorus</span>
                              <span className="font-semibold text-[#0b3a15]">{nutrition.phosphorusPct}%</span>
                            </div>
                          </div>
                          <p>
                            <strong className="text-[#0b3a15]">{isUr ? 'روزانہ خوراک:' : 'Daily Intake:'}</strong>{' '}
                            {isUr ? nutrition.dailyIntakeUr : nutrition.dailyIntakeEn}
                          </p>
                          <p>
                            <strong className="text-[#0b3a15]">{isUr ? 'بہترین برائے:' : 'Best For:'}</strong>{' '}
                            {isUr ? nutrition.bestForUr : nutrition.bestForEn}
                          </p>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedNutritionId(isExpanded ? null : product.id)
                          }
                          className="text-[11px] font-semibold text-[#0e521b] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>
                            {isExpanded
                              ? isUr
                                ? 'مختصر کریں'
                                : 'Hide Details'
                              : isUr
                                ? 'مکمل غذائیت'
                                : 'Nutrition Details'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => jumpToAiCalculator(product.id)}
                          className="text-[11px] font-semibold text-[#147425] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3" aria-hidden="true" />
                          <span>{isUr ? 'AI حساب' : 'AI Analyze'}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="pt-2 mt-auto border-t border-[#e1f0d9] space-y-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-xl font-extrabold font-mono tabular-nums text-[#0b3a15]">
                        {formatPkr(product.pricePkr)}
                      </p>
                      <span className="text-xs text-[#4a6e51]">{unit}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onAddToOrder(product)}
                        className="btn-3d-gold min-h-[42px] px-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <ShoppingCart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{COPY.addToOrder[lang]}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onAddToBill(product)}
                        className="btn-3d-green min-h-[42px] px-2.5 rounded-xl text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{COPY.addToBill[lang]}</span>
                      </button>
                    </div>

                    <a
                      href={buildWhatsAppUrl(BRANCHES[0].whatsappDigits, waText)}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[38px] w-full rounded-xl bg-[#ebf7e4] hover:bg-[#d7ecd0] text-[#0b3a15] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#147425]" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* AI Fodder Nutrition Calculator */}
      <AiNutritionPanel
        lang={lang}
        products={products}
        selectedProductId={aiSelectedId}
      />
    </div>
  );
}
