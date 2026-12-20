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
  Leaf,
  Droplets,
  Gauge,
  Map,
  Package,
  Truck,
  Globe,
} from 'lucide-react';
import {
  buildOfficialWhatsAppUrl,
  CUSTOM_WEIGHT_MAX_KG,
  CUSTOM_WEIGHT_MIN_KG,
  PRODUCT_IMAGES,
  clampCustomWeightKg,
  formatPkr,
  getBundleSizes,
  resolveCustomWeightProduct,
  resolveProductVariant,
  type Lang,
  type PageId,
  type ProductCategory,
  type ProductItem,
} from '../data/catalog.ts';
import type { BillLineItem } from '../lib/storage.ts';
import { CATEGORY_LABELS, COPY } from '../data/translations.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import { AiNutritionPanel } from '../components/AiNutritionPanel.tsx';

interface ProductsPageProps {
  lang: Lang;
  products: ProductItem[];
  initialCategory: ProductCategory;
  cartItems: BillLineItem[];
  onAddToOrder: (product: ProductItem) => void;
  onAddToBill: (product: ProductItem) => void;
  onNavigate: (page: PageId) => void;
  onNotify: (msg: string) => void;
}

const CATEGORIES: ProductCategory[] = ['all', 'silage', 'road_grass', 'green_grass'];

export function ProductsPage({
  lang,
  products,
  initialCategory,
  cartItems,
  onAddToOrder,
  onAddToBill,
  onNavigate,
  onNotify,
}: ProductsPageProps) {
  const isUr = lang === 'ur';
  const [category, setCategory] = useState<ProductCategory>(initialCategory);
  const [search, setSearch] = useState('');
  const [expandedNutritionId, setExpandedNutritionId] = useState<string | null>(null);
  const [aiSelectedId, setAiSelectedId] = useState<string | undefined>(undefined);
  const [selectedBundleWeights, setSelectedBundleWeights] = useState<Record<string, number>>({});
  const [customWeightMode, setCustomWeightMode] = useState<Record<string, boolean>>({});
  const [customWeightInput, setCustomWeightInput] = useState<Record<string, string>>({});

  const cartTotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity * item.rate, 0),
    [cartItems]
  );
  const cartQty = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const copyOrderForWhatsApp = (text: string) => {
    try {
      void navigator.clipboard?.writeText(text);
    } catch {
      // Ignore clipboard restrictions
    }
    onNotify(
      isUr
        ? 'آرڈر کاپی ہو گیا — آفیشل واٹس ایپ کھل رہا ہے'
        : 'Order copied — opening official WhatsApp'
    );
  };

  const buildCartOrderText = (extraProduct?: ProductItem) => {
    const combined = [...cartItems];
    if (extraProduct) {
      const idx = combined.findIndex((row) => row.productId === extraProduct.id);
      if (idx >= 0) {
        combined[idx] = { ...combined[idx], quantity: combined[idx].quantity + 1 };
      } else {
        combined.push({
          id: `temp-${extraProduct.id}`,
          productId: extraProduct.id,
          name: isUr ? extraProduct.nameUr : extraProduct.nameEn,
          unit: isUr ? extraProduct.unitUr : extraProduct.unitEn,
          quantity: 1,
          rate: extraProduct.pricePkr,
        });
      }
    }
    const total = combined.reduce((sum, row) => sum + row.quantity * row.rate, 0);
    return [
      isUr ? '🌿 *واٹس ایپ آرڈر — اے ایچ گھاس اینڈ سائیلیج*' : '🌿 *WhatsApp Order — A-H Grass & Silage*',
      ...combined.map((i) => `• ${i.name} × ${i.quantity} = ${formatPkr(i.quantity * i.rate)}`),
      `*${isUr ? 'کل رقم' : 'Total'}: ${formatPkr(total)}*`,
    ].join('\n');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        if (category !== 'all' && p.category !== category) return false;
        if (!q) return true;
        return (
          p.nameEn.toLowerCase().includes(q) ||
          p.nameUr.toLowerCase().includes(q) ||
          p.summaryEn.toLowerCase().includes(q) ||
          p.summaryUr.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.category === 'green_grass' && b.category === 'green_grass') {
          const priority = (id: string) =>
            id === 'alfalfa-green-mix' ? 0 : id === 'fresh-green-grass' ? 1 : 2;
          const diff = priority(a.id) - priority(b.id);
          if (diff !== 0) return diff;
        }
        return (a.sortOrder ?? 99) - (b.sortOrder ?? 99);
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

      {/* Direct Cart & Official WhatsApp Order Strip */}
      {cartItems.length > 0 && (
        <div className="forest-arch-3d rounded-2xl p-4 sm:p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[#ffe05a]">
              {isUr ? `کارٹ میں ${cartQty} آئٹمز شامل ہیں` : `${cartQty} item(s) in your Order Cart`}
            </p>
            <p className="text-lg font-extrabold font-mono tabular-nums">
              {COPY.grandTotal[lang]}: {formatPkr(cartTotal)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('order')}
              className="min-h-[42px] px-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" aria-hidden="true" />
              <span>{isUr ? 'کارٹ دیکھیں' : 'View Cart'}</span>
            </button>
            <a
              href={buildOfficialWhatsAppUrl(buildCartOrderText())}
              target="_blank"
              rel="noreferrer"
              onClick={() => copyOrderForWhatsApp(buildCartOrderText())}
              className="btn-3d-gold min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isUr ? 'کارٹ واٹس ایپ پر آرڈر کریں' : 'Order Cart on WhatsApp'}</span>
            </a>
          </div>
        </div>
      )}

      {/* Product grid */}
      {filtered.length === 0 ? (
        <div className="card-3d rounded-3xl p-12 text-center text-[#4b6a51]">
          {COPY.noProducts[lang]}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => {
            const bundleSizes = getBundleSizes(product);
            const isCustomWeight = Boolean(customWeightMode[product.id]);
            const rawCustomKg = customWeightInput[product.id] ?? String(Math.max(CUSTOM_WEIGHT_MIN_KG, product.weightKg));
            const parsedCustomKg = clampCustomWeightKg(Number(rawCustomKg) || CUSTOM_WEIGHT_MIN_KG);
            const selectedWeight =
              bundleSizes.length > 0
                ? isCustomWeight
                  ? -1
                  : selectedBundleWeights[product.id] ?? bundleSizes[0].weightKg
                : product.weightKg;
            const activeVariant = isCustomWeight
              ? resolveCustomWeightProduct(product, parsedCustomKg)
              : bundleSizes.length > 0
                ? resolveProductVariant(product, selectedWeight)
                : product;
            const name = isUr ? product.nameUr : product.nameEn;
            const summary = isUr ? product.summaryUr : product.summaryEn;
            const unit = isUr ? activeVariant.unitUr : activeVariant.unitEn;
            const nutrition = product.nutrition;
            const isExpanded = expandedNutritionId === product.id;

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

                  {/* Bundle Size / Custom Weight Selector (36 kg – 1,000 kg) */}
                  {bundleSizes.length > 0 ? (
                    <div className="space-y-2">
                      <label className="block space-y-1">
                        <span className="text-[11px] font-semibold text-[#35573c]">
                          {isUr ? 'بنڈل سائز یا کسٹم وزن منتخب کریں' : 'Bundle Size / Custom Weight'}
                        </span>
                        <select
                          value={selectedWeight}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            if (val === -1) {
                              setCustomWeightMode((prev) => ({ ...prev, [product.id]: true }));
                              setCustomWeightInput((prev) => ({
                                ...prev,
                                [product.id]: prev[product.id] || '100',
                              }));
                            } else {
                              setCustomWeightMode((prev) => ({ ...prev, [product.id]: false }));
                              setSelectedBundleWeights((prev) => ({ ...prev, [product.id]: val }));
                            }
                          }}
                          className="w-full h-10 px-3 rounded-xl bg-white border border-[#cde4c0] text-sm font-semibold text-[#0b3a15] focus:outline-none focus:ring-2 focus:ring-[#26942a] cursor-pointer"
                        >
                          {bundleSizes.map((size) => (
                            <option key={size.weightKg} value={size.weightKg}>
                              {isUr ? size.labelUr : size.labelEn} —{' '}
                              {size.isBori
                                ? `${formatPkr(size.pricePkr)}/kg`
                                : formatPkr(size.pricePkr)}
                            </option>
                          ))}
                          <option value={-1}>
                            {isUr
                              ? `کسٹم وزن (${CUSTOM_WEIGHT_MIN_KG} تا ${CUSTOM_WEIGHT_MAX_KG} کلو)`
                              : `Custom Weight (${CUSTOM_WEIGHT_MIN_KG}–${CUSTOM_WEIGHT_MAX_KG} kg)`}
                          </option>
                        </select>
                      </label>

                      {isCustomWeight && (
                        <div className="rounded-xl bg-[#f4faf1] border border-[#cde4c0] p-3 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-[#35573c]">
                              {isUr
                                ? `اپنا وزن درج کریں (${CUSTOM_WEIGHT_MIN_KG}–${CUSTOM_WEIGHT_MAX_KG} کلو)`
                                : `Enter Weight (${CUSTOM_WEIGHT_MIN_KG}–${CUSTOM_WEIGHT_MAX_KG} kg)`}
                            </span>
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                min={CUSTOM_WEIGHT_MIN_KG}
                                max={CUSTOM_WEIGHT_MAX_KG}
                                step={1}
                                dir="ltr"
                                value={rawCustomKg}
                                onChange={(e) =>
                                  setCustomWeightInput((prev) => ({
                                    ...prev,
                                    [product.id]: e.target.value,
                                  }))
                                }
                                onBlur={() =>
                                  setCustomWeightInput((prev) => ({
                                    ...prev,
                                    [product.id]: String(parsedCustomKg),
                                  }))
                                }
                                className="w-24 h-9 px-2.5 rounded-lg bg-white border border-[#cde4c0] font-mono text-sm font-bold text-[#0b3a15] text-center focus:outline-none focus:ring-2 focus:ring-[#26942a]"
                              />
                              <span className="text-xs font-bold text-[#35573c]">kg</span>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {[50, 100, 200, 500].map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() =>
                                  setCustomWeightInput((prev) => ({
                                    ...prev,
                                    [product.id]: String(preset),
                                  }))
                                }
                                className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold border cursor-pointer ${
                                  parsedCustomKg === preset
                                    ? 'bg-[#0e521b] text-white border-[#0e521b]'
                                    : 'bg-white text-[#0b3a15] border-[#cde4c0] hover:bg-[#ebf7e4]'
                                }`}
                              >
                                {preset}kg
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setCustomWeightMode((prev) => ({ ...prev, [product.id]: false }))
                          }
                          className={`h-8 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                            !isCustomWeight
                              ? 'bg-[#0e521b] text-white border-[#0e521b]'
                              : 'bg-white text-[#35573c] border-[#cde4c0]'
                          }`}
                        >
                          {isUr ? `معیاری (${product.weightKg} کلو)` : `Standard (${product.weightKg} kg)`}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCustomWeightMode((prev) => ({ ...prev, [product.id]: true }));
                            setCustomWeightInput((prev) => ({
                              ...prev,
                              [product.id]: prev[product.id] || String(Math.max(CUSTOM_WEIGHT_MIN_KG, product.weightKg)),
                            }));
                          }}
                          className={`h-8 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                            isCustomWeight
                              ? 'bg-[#0e521b] text-white border-[#0e521b]'
                              : 'bg-white text-[#35573c] border-[#cde4c0]'
                          }`}
                        >
                          {isUr ? 'کسٹم وزن (36–1000)' : 'Custom kg (36–1000)'}
                        </button>
                      </div>
                      {isCustomWeight && (
                        <div className="rounded-xl bg-[#f4faf1] border border-[#cde4c0] p-2.5 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[#35573c]">
                            {isUr ? 'وزن (36–1000 کلو)' : 'Weight (36–1000 kg)'}
                          </span>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min={CUSTOM_WEIGHT_MIN_KG}
                              max={CUSTOM_WEIGHT_MAX_KG}
                              step={1}
                              dir="ltr"
                              value={rawCustomKg}
                              onChange={(e) =>
                                setCustomWeightInput((prev) => ({
                                  ...prev,
                                  [product.id]: e.target.value,
                                }))
                              }
                              onBlur={() =>
                                setCustomWeightInput((prev) => ({
                                  ...prev,
                                  [product.id]: String(parsedCustomKg),
                                }))
                              }
                              className="w-24 h-8 px-2 rounded-lg bg-white border border-[#cde4c0] font-mono text-xs font-bold text-[#0b3a15] text-center"
                            />
                            <span className="text-xs font-bold text-[#35573c]">kg</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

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
                        {formatPkr(activeVariant.pricePkr)}
                      </p>
                      <span className="text-xs text-[#4a6e51]">{unit}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onAddToOrder(activeVariant)}
                        className="btn-3d-gold min-h-[42px] px-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <ShoppingCart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{COPY.addToOrder[lang]}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onAddToBill(activeVariant)}
                        className="btn-3d-green min-h-[42px] px-2.5 rounded-xl text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{COPY.addToBill[lang]}</span>
                      </button>
                    </div>

                    <a
                      href={buildOfficialWhatsAppUrl(buildCartOrderText(activeVariant))}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => {
                        onAddToOrder(activeVariant);
                        copyOrderForWhatsApp(buildCartOrderText(activeVariant));
                      }}
                      className="min-h-[40px] w-full rounded-xl bg-[#ebf7e4] hover:bg-[#d7ecd0] border border-[#cde4c0] text-[#0b3a15] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#147425] shrink-0" aria-hidden="true" />
                      <span>
                        {isUr ? 'کارٹ میں شامل اور واٹس ایپ آرڈر' : 'Add to Cart & Order on WhatsApp'}
                      </span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Silage Quality & Packing Details — shown under All Fodder & Silage */}
      {(category === 'all' || category === 'silage') && (
        <section className="card-3d rounded-3xl p-5 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#147425]">
              {isUr ? 'اے کوالٹی سائلیج · پیکیجنگ تفصیلات' : 'A-Quality Silage · Packing Details'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0b3a15]">
              {isUr ? 'بہترین سائلیج اور پیکیجنگ دستیاب ہے' : 'Silage Quality, Bundles & Bori Availability'}
            </h2>
            <p className="text-sm text-[#436449] max-w-2xl">
              {isUr
                ? 'ہمارے پاس اے کوالٹی اور بہترین قسم کا سائلیج بہترین پیکیجنگ میں دستیاب ہے۔ 60 کلو، 80 کلو، 90 کلو بنڈل اور بوری میں بھی دستیاب ہے۔'
                : 'A-quality, finest-grade silage in the best airtight packaging at Rs. 24/kg — available in 60 kg, 80 kg, and 90 kg bundles, and also available in Bori.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: Sparkles,
                title: isUr ? 'اے کوالٹی سائلیج' : 'A-Quality Silage Available',
                detail: isUr
                  ? 'بہترین قسم کا تازہ اور غذائیت سے بھرپور سائلیج'
                  : 'Finest quality feed for high daily milk yield',
              },
              {
                icon: Shield,
                title: isUr ? 'بہترین پیکیجنگ' : 'Best Airtight Packaging',
                detail: isUr
                  ? 'نمی اور پھپھوندی سے مکمل محفوظ پیکنگ'
                  : 'Clean sealed wrapping that keeps feed fresh',
              },
              {
                icon: Package,
                title: isUr ? '60، 80 اور 90 کلو بنڈل' : '60, 80 & 90 kg Bundles',
                detail: isUr
                  ? '60 کلو: 1,440 · 80 کلو: 1,920 · 90 کلو: 2,160 روپے'
                  : 'Rs. 1,440 · Rs. 1,920 · Rs. 2,160 (Rs. 24/kg)',
              },
              {
                icon: Truck,
                title: isUr ? 'بوری میں بھی دستیاب ہے' : 'Also Available in Bori',
                detail: isUr
                  ? 'آسان ڈلیوری اور روزانہ استعمال کے لیے بوری پیکنگ (24 روپے/کلو)'
                  : 'Convenient Bori packing on demand at Rs. 24/kg',
              },
            ].map(({ icon: Icon, title, detail }) => (
              <div
                key={title}
                className="rounded-2xl bg-[#f4faf1] border border-[#d8eccf] p-4 space-y-2"
              >
                <div className="w-9 h-9 rounded-xl bg-white border border-[#cde4c0] text-[#147425] flex items-center justify-center">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="text-sm font-bold text-[#0b3a15] leading-snug">{title}</h3>
                <p className="text-xs text-[#4b6a51] leading-relaxed">{detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Rhodes Grass (Chloris gayana) Specifications — shown under All Fodder & Rhodes Grass */}
      {(category === 'all' || category === 'road_grass') && (
        <section className="card-3d rounded-3xl p-5 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#147425]">
                {isUr ? 'Chloris gayana · کوالٹی تفصیلات' : 'Chloris gayana · Supply Specifications'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0b3a15]">
                {isUr ? 'روڈس گراس کی خصوصیات اور سپلائی' : 'Rhodes Grass Quality & Export-Grade Supply'}
              </h2>
              <p className="text-sm text-[#436449] max-w-2xl">
                {isUr
                  ? 'کراچی میں روزانہ 80 کلو بنڈل (18 روپے/کلو) اور فارم ڈیمانڈ کے مطابق 20 کلو سے 500 کلو بیل دستیاب۔'
                  : 'Available locally in 80 kg bundles (Rs. 18/kg) and custom compressed bales from 20 kg up to 500 kg on demand.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: Leaf,
                title: isUr ? 'تازہ، سبز اور نرم روڈس گراس' : 'Fresh, Green & Soft Grass',
                detail: isUr ? 'ہضم کرنے میں آسان، بہترین رنگ اور خوشبو' : 'Clean, palatable texture for cattle & dairy herds',
              },
              {
                icon: Droplets,
                title: isUr ? 'نمی 12% سے کم' : 'Moisture Less Than 12%',
                detail: isUr ? 'پھپھوندی سے پاک اور محفوظ ذخیرہ' : 'Safe long-term storage without mold growth',
              },
              {
                icon: Gauge,
                title: isUr ? '1,500 ٹن ماہانہ صلاحیت' : '1,500 MT / Month Capability',
                detail: isUr ? 'سال بھر مسلسل بلک سپلائی' : 'Consistent commercial & farm-scale supply',
              },
              {
                icon: Map,
                title: isUr ? '900+ ایکڑ سنٹرل پنجاب' : 'Over 900 Acres Central Punjab',
                detail: isUr ? 'وسیع رقبے پر معیاری کاشت' : 'Cultivated across prime irrigated farmland',
              },
              {
                icon: Map,
                title: isUr ? '400+ ایکڑ میرپور خاص' : 'Over 400 Acres Mirpur Khas',
                detail: isUr ? 'سندھ سے کراچی تیز ترین ترسیل' : 'Direct Sindh harvest for fast Karachi supply',
              },
              {
                icon: Package,
                title: isUr ? 'ڈیمانڈ کے مطابق پیکنگ' : 'Custom Packing Weights',
                detail: isUr ? '20 کلو سے 500 کلو بیل (اسٹینڈرڈ 80 کلو)' : '20 kg to 500 kg bales (standard 80 kg local bundle)',
              },
              {
                icon: Truck,
                title: isUr ? '6 تا 18 ٹن فی کنٹینر' : '06 MT to 18 MT / 40ft Container',
                detail: isUr ? 'ہائی ڈینسٹی کمپریسڈ لوڈنگ' : 'High-density baled loading for bulk transport',
              },
              {
                icon: Globe,
                title: isUr ? 'ایکس فارم اور CNF سپلائی' : 'EX-FARM & CNF Supply',
                detail: isUr ? 'مقامی ڈلیوری اور برآمدی شرائط' : 'Flexible delivery terms for farms & trade buyers',
              },
            ].map(({ icon: Icon, title, detail }) => (
              <div
                key={title}
                className="rounded-2xl bg-[#f4faf1] border border-[#d8eccf] p-4 space-y-2"
              >
                <div className="w-9 h-9 rounded-xl bg-white border border-[#cde4c0] text-[#147425] flex items-center justify-center">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="text-sm font-bold text-[#0b3a15] leading-snug">{title}</h3>
                <p className="text-xs text-[#4b6a51] leading-relaxed">{detail}</p>
              </div>
            ))}
          </div>
        </section>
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
