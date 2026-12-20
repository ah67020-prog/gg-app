import { useEffect, useState } from 'react';
import { Sparkles, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { Lang, ProductItem } from '../data/catalog.ts';

interface AiNutritionResult {
  productName: string;
  dryMatterPct: number;
  crudeProteinPct: number;
  tdnEnergyPct: number;
  ndfFiberPct: number;
  moisturePct: number;
  calciumPct: number;
  phosphorusPct: number;
  meMjPerKgDm: number;
  totalDryMatterKg: number;
  totalProteinKg: number;
  recommendedDailyKgPerAnimal: number;
  estimatedDaysForHerd: number;
  summary: string;
  bestFor: string;
  feedingTips: string[];
}

interface AiNutritionPanelProps {
  lang: Lang;
  products: ProductItem[];
  selectedProductId?: string;
}

export function AiNutritionPanel({
  lang,
  products,
  selectedProductId,
}: AiNutritionPanelProps) {
  const isUr = lang === 'ur';
  const [productId, setProductId] = useState(selectedProductId || products[0]?.id || '');
  const [weightKg, setWeightKg] = useState(40);
  const [animalType, setAnimalType] = useState<'buffalo' | 'cow' | 'heifer' | 'bull'>('buffalo');
  const [animalCount, setAnimalCount] = useState(10);
  const [milkYieldLiters, setMilkYieldLiters] = useState(12);
  const [moistureHint, setMoistureHint] = useState<'fresh' | 'wet' | 'dry'>('fresh');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AiNutritionResult | null>(null);

  useEffect(() => {
    if (selectedProductId) {
      setProductId(selectedProductId);
      const found = products.find((p) => p.id === selectedProductId);
      if (found) {
        setWeightKg(found.weightKg || 40);
        setMoistureHint(found.category === 'dry_fodder' ? 'dry' : 'fresh');
      }
    }
  }, [selectedProductId, products]);

  const activeProduct = products.find((p) => p.id === productId) || products[0];

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProduct) return;

    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/nutrition', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: isUr ? activeProduct.nameUr : activeProduct.nameEn,
          fodderType: activeProduct.category,
          weightKg,
          animalType,
          animalCount,
          milkYieldLiters,
          moistureHint,
          lang,
        }),
      });
      const payload = (await res.json()) as {
        ok?: boolean;
        data?: AiNutritionResult;
        error?: string;
      };
      if (!res.ok || !payload.ok || !payload.data) {
        setResult(null);
        setError(
          payload.error ||
            (isUr
              ? 'ابھی غذائیت کا حساب نہیں ہو سکا۔'
              : 'Could not calculate nutrition right now.')
        );
        return;
      }
      setResult(payload.data);
    } catch {
      setResult(null);
      setError(
        isUr
          ? 'سرور سے رابطہ نہیں ہو سکا۔ دوبارہ کوشش کریں۔'
          : 'Unable to reach the nutrition server. Please check your connection.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="ai-nutrition-calculator"
      className="card-3d rounded-3xl p-5 sm:p-8 space-y-6"
    >
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#147425]">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>{isUr ? 'AI غذائیت کیلکولیٹر' : 'AI Fodder Nutrition Calculator'}</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0b3a15]">
          {isUr
            ? 'اپنے جانوروں اور وزن کے مطابق غذائیت معلوم کریں'
            : 'Calculate Nutrition for Your Exact Lot & Herd'}
        </h2>
        <p className="text-sm text-[#436449] max-w-2xl">
          {isUr
            ? 'پروڈکٹ، وزن اور جانوروں کی تعداد درج کریں — پروٹین، توانائی (TDN)، خشک مادہ اور روزانہ خوراک کا مشورہ فوری حاصل کریں۔'
            : 'Enter your fodder product, lot weight, and herd details to compute dry matter, crude protein, energy (TDN), and daily feeding advice.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleCalculate} className="lg:col-span-5 space-y-4">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#35573c]">
              {isUr ? 'پروڈکٹ منتخب کریں' : 'Select Fodder Product'}
            </span>
            <select
              value={productId}
              onChange={(e) => {
                const nextId = e.target.value;
                setProductId(nextId);
                const found = products.find((p) => p.id === nextId);
                if (found) {
                  setWeightKg(found.weightKg || 40);
                  setMoistureHint(found.category === 'dry_fodder' ? 'dry' : 'fresh');
                }
              }}
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm text-[#0b3a15]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {isUr ? p.nameUr : p.nameEn} ({isUr ? p.unitUr : p.unitEn})
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-xs font-semibold text-[#35573c]">
                {isUr ? 'کل وزن (کلو)' : 'Lot Weight (kg)'}
              </span>
              <input
                type="number"
                min={1}
                max={50000}
                value={weightKg}
                onChange={(e) => setWeightKg(Math.max(1, Number(e.target.value) || 1))}
                className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm"
              />
            </label>

            <label className="space-y-1">
              <span className="text-xs font-semibold text-[#35573c]">
                {isUr ? 'نمی کی حالت' : 'Moisture State'}
              </span>
              <select
                value={moistureHint}
                onChange={(e) => setMoistureHint(e.target.value as 'fresh' | 'wet' | 'dry')}
                className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] text-sm"
              >
                <option value="fresh">{isUr ? 'تازہ / نارمل' : 'Fresh / Normal'}</option>
                <option value="wet">{isUr ? 'زیادہ نمی والا' : 'High Moisture'}</option>
                <option value="dry">{isUr ? 'خشک' : 'Sun-Dry / Hay'}</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="space-y-1">
              <span className="text-xs font-semibold text-[#35573c]">
                {isUr ? 'جانور کی قسم' : 'Animal'}
              </span>
              <select
                value={animalType}
                onChange={(e) =>
                  setAnimalType(e.target.value as 'buffalo' | 'cow' | 'heifer' | 'bull')
                }
                className="w-full h-11 px-2.5 rounded-xl bg-white border border-[#cde4c0] text-sm"
              >
                <option value="buffalo">{isUr ? 'بھینس' : 'Buffalo'}</option>
                <option value="cow">{isUr ? 'گائے' : 'Cow'}</option>
                <option value="heifer">{isUr ? 'بچھڑی' : 'Heifer'}</option>
                <option value="bull">{isUr ? 'سانڈ / کٹا' : 'Bull'}</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-xs font-semibold text-[#35573c]">
                {isUr ? 'تعداد' : 'Count'}
              </span>
              <input
                type="number"
                min={1}
                max={1000}
                value={animalCount}
                onChange={(e) => setAnimalCount(Math.max(1, Number(e.target.value) || 1))}
                className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm"
              />
            </label>

            <label className="space-y-1">
              <span className="text-xs font-semibold text-[#35573c]">
                {isUr ? 'دودھ (لیٹر)' : 'Milk (L/d)'}
              </span>
              <input
                type="number"
                min={0}
                max={80}
                step="any"
                value={milkYieldLiters}
                onChange={(e) => setMilkYieldLiters(Math.max(0, Number(e.target.value) || 0))}
                className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-3d-gold w-full min-h-[48px] px-5 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {loading
                ? isUr
                  ? 'حساب لگایا جا رہا ہے...'
                  : 'Calculating Nutrition...'
                : isUr
                  ? 'AI سے غذائیت نکالیں'
                  : 'Calculate with AI'}
            </span>
          </button>

          {error && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2 leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
        </form>

        <div className="lg:col-span-7">
          {!result ? (
            <div className="rounded-3xl bg-[#f4faf1] border border-dashed border-[#bde0ad] p-8 sm:p-10 text-center space-y-2">
              <Sparkles className="w-7 h-7 text-[#147425] mx-auto" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#0b3a15]">
                {isUr
                  ? 'AI تجزیہ دیکھنے کے لیے بٹن دبائیں'
                  : 'Ready to analyze your fodder lot'}
              </p>
              <p className="text-xs text-[#4b6a51] max-w-md mx-auto">
                {isUr
                  ? 'خشک مادہ، پروٹین، توانائی، کیلشیم، فاسفورس اور روزانہ فی جانور مقدار یہاں دکھائی جائے گی۔'
                  : 'Shows Dry Matter, Crude Protein, TDN Energy, Fiber, Minerals, and herd feeding days calculated by AI.'}
              </p>
            </div>
          ) : (
            <div className="rounded-3xl bg-[#f4faf1] border border-[#cde4c0] p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[#147425]">{result.bestFor}</p>
                  <h3 className="text-lg font-extrabold text-[#0b3a15]">{result.productName}</h3>
                </div>
                <span className="text-xs font-mono tabular-nums text-[#35573c]">
                  {weightKg.toLocaleString('en-PK')} kg
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: isUr ? 'خشک مادہ (DM)' : 'Dry Matter', val: `${result.dryMatterPct.toFixed(1)}%` },
                  { label: isUr ? 'پروٹین (CP)' : 'Crude Protein', val: `${result.crudeProteinPct.toFixed(1)}%` },
                  { label: isUr ? 'توانائی (TDN)' : 'TDN Energy', val: `${result.tdnEnergyPct.toFixed(1)}%` },
                  { label: isUr ? 'نمی' : 'Moisture', val: `${result.moisturePct.toFixed(1)}%` },
                  { label: isUr ? 'ریشہ (NDF)' : 'NDF Fiber', val: `${result.ndfFiberPct.toFixed(1)}%` },
                  { label: isUr ? 'توانائی (ME)' : 'ME (MJ/kg DM)', val: result.meMjPerKgDm.toFixed(1) },
                  { label: isUr ? 'کیلشیم (Ca)' : 'Calcium', val: `${result.calciumPct.toFixed(2)}%` },
                  { label: isUr ? 'فاسفورس (P)' : 'Phosphorus', val: `${result.phosphorusPct.toFixed(2)}%` },
                ].map((metric) => (
                  <div key={metric.label} className="bg-white rounded-2xl p-3 border border-[#e0f0d8]">
                    <p className="text-[11px] text-[#4b6a51]">{metric.label}</p>
                    <p className="text-lg font-extrabold font-mono tabular-nums text-[#0b3a15] mt-0.5">
                      {metric.val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl forest-arch-3d text-white p-3.5">
                  <p className="text-[11px] text-[#ffe05a]">
                    {isUr ? 'کل خشک مادہ' : 'Total Dry Matter'}
                  </p>
                  <p className="text-xl font-extrabold font-mono tabular-nums">
                    {result.totalDryMatterKg.toFixed(1)} kg
                  </p>
                </div>
                <div className="rounded-2xl bg-[#ebf7e4] border border-[#cde4c0] p-3.5">
                  <p className="text-[11px] text-[#35573c]">
                    {isUr ? 'کل پروٹین وزن' : 'Total Crude Protein'}
                  </p>
                  <p className="text-xl font-extrabold font-mono tabular-nums text-[#0b3a15]">
                    {result.totalProteinKg.toFixed(2)} kg
                  </p>
                </div>
                <div className="rounded-2xl bg-[#ebf7e4] border border-[#cde4c0] p-3.5">
                  <p className="text-[11px] text-[#35573c]">
                    {isUr ? 'فی جانور / دن' : 'Daily Intake / Head'}
                  </p>
                  <p className="text-xl font-extrabold font-mono tabular-nums text-[#0b3a15]">
                    {result.recommendedDailyKgPerAnimal.toFixed(0)} kg
                  </p>
                  <p className="text-[11px] text-[#147425] font-mono tabular-nums">
                    ~{result.estimatedDaysForHerd.toFixed(1)} {isUr ? 'دن کافی' : 'days for herd'}
                  </p>
                </div>
              </div>

              <p className="text-sm text-[#2d4e34] leading-relaxed">{result.summary}</p>

              {result.feedingTips?.length > 0 && (
                <ul className="space-y-1.5">
                  {result.feedingTips.map((tip, i) => (
                    <li key={i} className="text-xs text-[#35573c] flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#147425] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
