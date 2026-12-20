import { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  MessageCircle,
  PencilLine,
  Check,
} from 'lucide-react';
import {
  BRANCHES,
  PRODUCT_IMAGES,
  buildWhatsAppUrl,
  formatPkr,
  type Lang,
  type ProductCategory,
  type ProductItem,
} from '../data/catalog.ts';
import { CATEGORY_LABELS, COPY } from '../data/translations.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface ProductsPageProps {
  lang: Lang;
  products: ProductItem[];
  initialCategory: ProductCategory;
  onUpdateProducts: (next: ProductItem[]) => void;
  onAddToBill: (product: ProductItem) => void;
}

const CATEGORIES: ProductCategory[] = ['all', 'silage', 'road_grass', 'green_grass', 'dry_fodder'];

export function ProductsPage({
  lang,
  products,
  initialCategory,
  onUpdateProducts,
  onAddToBill,
}: ProductsPageProps) {
  const isUr = lang === 'ur';
  const [category, setCategory] = useState<ProductCategory>(initialCategory);
  const [search, setSearch] = useState('');
  const [editingRates, setEditingRates] = useState(false);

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

  const handlePriceChange = (id: string, value: string) => {
    const num = Math.max(0, Number(value) || 0);
    onUpdateProducts(
      products.map((p) => (p.id === id ? { ...p, pricePkr: num } : p))
    );
  };

  const handleStockToggle = (id: string) => {
    onUpdateProducts(
      products.map((p) => (p.id === id ? { ...p, inStock: !p.inStock } : p))
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0b3a15]">
            {COPY.productsHeading[lang]}
          </h1>
          <p className="text-sm sm:text-base text-[#3b5e42] max-w-2xl">
            {COPY.productsSub[lang]}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditingRates((prev) => !prev)}
          className={`min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 self-start md:self-auto whitespace-nowrap cursor-pointer transition-colors ${
            editingRates
              ? 'btn-3d-green text-white'
              : 'bg-white border border-[#cde4c0] text-[#0b3a15] hover:bg-[#ebf7e4]'
          }`}
        >
          {editingRates ? (
            <>
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{COPY.doneEditing[lang]}</span>
            </>
          ) : (
            <>
              <PencilLine className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{COPY.editRates[lang]}</span>
            </>
          )}
        </button>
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

                  <div className="pt-2 mt-auto border-t border-[#e1f0d9] space-y-3">
                    {editingRates ? (
                      <div className="flex items-center justify-between gap-3">
                        <label className="flex-1 flex items-center gap-2 text-xs font-medium text-[#35573c]">
                          <span>Rs.</span>
                          <input
                            type="number"
                            min={0}
                            value={product.pricePkr}
                            onChange={(e) => handlePriceChange(product.id, e.target.value)}
                            className="w-24 h-10 px-2.5 rounded-lg border border-[#bdd9ad] bg-white font-mono tabular-nums text-sm text-[#0b3a15] focus:outline-none focus:ring-2 focus:ring-[#26942a]"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handleStockToggle(product.id)}
                          className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                            product.inStock
                              ? 'bg-[#ebf7e4] text-[#0e521b]'
                              : 'bg-neutral-100 text-neutral-700'
                          }`}
                        >
                          {product.inStock ? (isUr ? 'دستیاب' : 'In Stock') : (isUr ? 'ختم' : 'Paused')}
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-xl font-extrabold font-mono tabular-nums text-[#0b3a15]">
                          {formatPkr(product.pricePkr)}
                        </p>
                        <span className="text-xs text-[#4a6e51]">{unit}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => onAddToBill(product)}
                        className="btn-3d-green min-h-[44px] px-3 rounded-xl text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{COPY.addToBill[lang]}</span>
                      </button>

                      <a
                        href={buildWhatsAppUrl(BRANCHES[0].whatsappDigits, waText)}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-[44px] px-3 rounded-xl bg-[#ebf7e4] hover:bg-[#d7ecd0] text-[#0b3a15] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                      >
                        <MessageCircle className="w-4 h-4 text-[#147425] shrink-0" aria-hidden="true" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
