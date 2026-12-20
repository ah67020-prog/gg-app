import { useState } from 'react';
import { Calculator, Scale, TrendingUp, Warehouse, FileText, Sparkles } from 'lucide-react';
import { formatPkr, type Lang, type ProductItem } from '../data/catalog.ts';
import { COPY } from '../data/translations.ts';
import type { BillLineItem } from '../lib/storage.ts';
import { AiNutritionPanel } from '../components/AiNutritionPanel.tsx';

interface ToolsPageProps {
  lang: Lang;
  products: ProductItem[];
  onSendRationToBill: (items: BillLineItem[]) => void;
}

type ToolTab = 'ration' | 'nutrition' | 'converter' | 'profit' | 'storage';

export function ToolsPage({ lang, products, onSendRationToBill }: ToolsPageProps) {
  const isUr = lang === 'ur';
  const [tab, setTab] = useState<ToolTab>('ration');

  // Ration calculator state
  const [herdSize, setHerdSize] = useState(15);
  const [silagePerHead, setSilagePerHead] = useState(18);
  const [greenPerHead, setGreenPerHead] = useState(15);
  const [roadPerHead, setRoadPerHead] = useState(6);
  const [days, setDays] = useState(30);

  // Weight converter state
  const [kgInput, setKgInput] = useState(400);
  const [baleWeight, setBaleWeight] = useState(50);

  // Profit calculator state
  const [milkCows, setMilkCows] = useState(10);
  const [litersPerCow, setLitersPerCow] = useState(14);
  const [milkPrice, setMilkPrice] = useState(210);
  const [feedCostPerCow, setFeedCostPerCow] = useState(1150);

  // Storage estimator state
  const [pitLength, setPitLength] = useState(30);
  const [pitWidth, setPitWidth] = useState(12);
  const [pitHeight, setPitHeight] = useState(6);
  const [storageHerd, setStorageHerd] = useState(20);
  const [dailySilagePerAnimal, setDailySilagePerAnimal] = useState(20);

  const silageProduct = products.find((p) => p.category === 'silage') || products[0];
  const greenProduct = products.find((p) => p.category === 'green_grass') || products[0];
  const roadProduct = products.find((p) => p.category === 'road_grass') || products[0];

  const totalSilageKg = herdSize * silagePerHead * days;
  const totalGreenKg = herdSize * greenPerHead * days;
  const totalRoadKg = herdSize * roadPerHead * days;

  const silageUnits = Math.ceil(totalSilageKg / (silageProduct?.weightKg || 50));
  const greenUnits = Math.ceil(totalGreenKg / (greenProduct?.weightKg || 36));
  const roadUnits = Math.ceil(totalRoadKg / (roadProduct?.weightKg || 40));
  const estRationCost =
    silageUnits * (silageProduct?.pricePkr || 1200) +
    greenUnits * (greenProduct?.pricePkr || 720) +
    roadUnits * (roadProduct?.pricePkr || 720);

  const handleSendRation = () => {
    const draft: BillLineItem[] = [];
    if (silageProduct && silageUnits > 0) {
      draft.push({
        id: `ration-silage-${Date.now()}`,
        productId: silageProduct.id,
        name: isUr ? silageProduct.nameUr : silageProduct.nameEn,
        unit: isUr ? silageProduct.unitUr : silageProduct.unitEn,
        quantity: silageUnits,
        rate: silageProduct.pricePkr,
      });
    }
    if (roadProduct && roadUnits > 0) {
      draft.push({
        id: `ration-road-${Date.now() + 1}`,
        productId: roadProduct.id,
        name: isUr ? roadProduct.nameUr : roadProduct.nameEn,
        unit: isUr ? roadProduct.unitUr : roadProduct.unitEn,
        quantity: roadUnits,
        rate: roadProduct.pricePkr,
      });
    }
    if (greenProduct && greenUnits > 0) {
      draft.push({
        id: `ration-green-${Date.now() + 2}`,
        productId: greenProduct.id,
        name: isUr ? greenProduct.nameUr : greenProduct.nameEn,
        unit: isUr ? greenProduct.unitUr : greenProduct.unitEn,
        quantity: greenUnits,
        rate: greenProduct.pricePkr,
      });
    }
    onSendRationToBill(draft);
  };

  // Storage math: packed corn silage ~20 kg / cubic foot (~700 kg/m³)
  const volumeCuFt = pitLength * pitWidth * pitHeight;
  const capacityKg = volumeCuFt * 20;
  const capacityTons = capacityKg / 1000;
  const capacityBales50 = Math.round(capacityKg / 50);
  const dailyDemandKg = Math.max(1, storageHerd * dailySilagePerAnimal);
  const daysCovered = Math.floor(capacityKg / dailyDemandKg);

  // Profit math
  const dailyMilkRevenue = milkCows * litersPerCow * milkPrice;
  const dailyFeedCost = milkCows * feedCostPerCow;
  const dailyMargin = dailyMilkRevenue - dailyFeedCost;

  const tabs: Array<{ id: ToolTab; icon: typeof Calculator; en: string; ur: string }> = [
    { id: 'ration', icon: Calculator, en: 'Ration Planner', ur: 'راشن کیلکولیٹر' },
    { id: 'nutrition', icon: Sparkles, en: 'AI Nutrition', ur: 'AI غذائیت' },
    { id: 'converter', icon: Scale, en: 'Weight Converter', ur: 'وزن کنورٹر' },
    { id: 'profit', icon: TrendingUp, en: 'Milk Profit', ur: 'منافع اندازہ' },
    { id: 'storage', icon: Warehouse, en: 'Silage Storage', ur: 'سائیلیج اسٹوریج' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="space-y-1.5">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0b3a15]">
          {COPY.toolsHeading[lang]}
        </h1>
        <p className="text-sm sm:text-base text-[#3b5e42] max-w-2xl">
          {COPY.toolsSub[lang]}
        </p>
      </div>

      {/* Tool switcher */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {tabs.map(({ id, icon: Icon, en, ur }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#0e521b] text-white shadow-sm'
                  : 'bg-white border border-[#cde4c0] text-[#35573c] hover:bg-[#ebf7e4]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isUr ? ur : en}</span>
            </button>
          );
        })}
      </div>

      {/* 1. Ration Planner */}
      {tab === 'ration' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 card-3d rounded-3xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-[#0b3a15]">
              {isUr ? 'جانوروں کے روزانہ چارے کا حساب' : 'Daily Herd Fodder Planner'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'جانوروں کی تعداد' : 'Total Animals'}
                </span>
                <input
                  type="number"
                  min={1}
                  value={herdSize}
                  onChange={(e) => setHerdSize(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'کل دن' : 'Duration (Days)'}
                </span>
                <input
                  type="number"
                  min={1}
                  value={days}
                  onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'سائیلیج فی جانور (کلو/دن)' : 'Silage / Animal (kg/day)'}
                </span>
                <input
                  type="number"
                  min={0}
                  value={silagePerHead}
                  onChange={(e) => setSilagePerHead(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'نیپیئر گھاس فی جانور (کلو/دن)' : 'Napier / Corn Grass / Animal (kg/day)'}
                </span>
                <input
                  type="number"
                  min={0}
                  value={greenPerHead}
                  onChange={(e) => setGreenPerHead(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm"
                />
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'روڈ گراس فی جانور (کلو/دن)' : 'Road Grass / Animal (kg/day)'}
                </span>
                <input
                  type="number"
                  min={0}
                  value={roadPerHead}
                  onChange={(e) => setRoadPerHead(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm"
                />
              </label>
            </div>
          </div>

          <div className="lg:col-span-6 card-3d rounded-3xl p-6 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-[#0b3a15]">
                {isUr ? `${days} دن کی ضرورت` : `${days}-Day Supply Summary`}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-[#f4faf1] border border-[#d8eccf]">
                  <p className="text-xs text-[#4b6a51]">{isUr ? 'سائیلیج' : 'Silage'}</p>
                  <p className="text-2xl font-extrabold font-mono tabular-nums text-[#0b3a15] mt-1">
                    {silageUnits}
                  </p>
                  <p className="text-xs text-[#147425] font-mono tabular-nums">
                    {totalSilageKg.toLocaleString('en-PK')} kg
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-[#f4faf1] border border-[#d8eccf]">
                  <p className="text-xs text-[#4b6a51]">{isUr ? 'روڈ گراس' : 'Road Grass'}</p>
                  <p className="text-2xl font-extrabold font-mono tabular-nums text-[#0b3a15] mt-1">
                    {roadUnits}
                  </p>
                  <p className="text-xs text-[#147425] font-mono tabular-nums">
                    {totalRoadKg.toLocaleString('en-PK')} kg
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-[#f4faf1] border border-[#d8eccf]">
                  <p className="text-xs text-[#4b6a51]">{isUr ? 'نیپیئر گھاس' : 'Napier / Corn Grass'}</p>
                  <p className="text-2xl font-extrabold font-mono tabular-nums text-[#0b3a15] mt-1">
                    {greenUnits}
                  </p>
                  <p className="text-xs text-[#147425] font-mono tabular-nums">
                    {totalGreenKg.toLocaleString('en-PK')} kg
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl forest-arch-3d text-white flex items-center justify-between gap-4">
                <span className="text-sm font-semibold">{isUr ? 'اندازاً کل لاگت' : 'Estimated Total Cost'}</span>
                <span className="text-2xl font-extrabold font-mono tabular-nums text-[#ffe05a]">
                  {formatPkr(estRationCost)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSendRation}
              className="btn-3d-gold min-h-[48px] px-5 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>{isUr ? 'اس حساب سے بل بنائیں' : 'Send This Plan to Bill Maker'}</span>
            </button>
          </div>
        </div>
      )}

      {/* 1.5. AI Nutrition Calculator */}
      {tab === 'nutrition' && (
        <AiNutritionPanel lang={lang} products={products} />
      )}

      {/* 2. Weight & Bale Converter */}
      {tab === 'converter' && (
        <div className="card-3d rounded-3xl p-6 sm:p-8 space-y-6 max-w-3xl">
            <h2 className="text-xl font-bold text-[#0b3a15]">
              {isUr ? 'وزن اور من / بیل کنورٹر' : 'Kg / Mun (36kg) / Ton / Bale Converter'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'وزن (کلو گرام)' : 'Weight (Kilograms)'}
                </span>
                <input
                  type="number"
                  min={0}
                  value={kgInput}
                  onChange={(e) => setKgInput(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full h-12 px-4 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-base"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'ایک بیل / من کا وزن (کلو)' : 'Standard Unit / Bale Weight (kg)'}
                </span>
                <select
                  value={baleWeight}
                  onChange={(e) => setBaleWeight(Number(e.target.value))}
                  className="w-full h-12 px-4 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-base"
                >
                  <option value={36}>36 kg (Corn / Mix Grass Mun)</option>
                  <option value={40}>40 kg</option>
                  <option value={45}>45 kg</option>
                  <option value={50}>50 kg (Silage Bale)</option>
                  <option value={60}>60 kg</option>
                  <option value={100}>100 kg</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-[#f4faf1] border border-[#d8eccf]">
                <p className="text-xs text-[#4b6a51]">{isUr ? 'من (36 کلو)' : 'Mun (36 kg)'}</p>
                <p className="text-2xl font-extrabold font-mono tabular-nums text-[#0b3a15] mt-1">
                  {(kgInput / 36).toFixed(2)}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-[#f4faf1] border border-[#d8eccf]">
                <p className="text-xs text-[#4b6a51]">{isUr ? 'میٹرک ٹن' : 'Metric Tons'}</p>
                <p className="text-2xl font-extrabold font-mono tabular-nums text-[#0b3a15] mt-1">
                  {(kgInput / 1000).toFixed(3)}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-[#ebf7e4] border border-[#cde4c0]">
                <p className="text-xs text-[#4b6a51]">{isUr ? `بیل (${baleWeight} کلو)` : `Units (${baleWeight} kg)`}</p>
                <p className="text-2xl font-extrabold font-mono tabular-nums text-[#0e521b] mt-1">
                  {(kgInput / baleWeight).toFixed(1)}
                </p>
              </div>
            </div>
        </div>
      )}

      {/* 3. Feed Cost vs Milk Profit */}
      {tab === 'profit' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 card-3d rounded-3xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-[#0b3a15]">
              {isUr ? 'خوراک بمقابلہ دودھ منافع' : 'Feed Cost vs Milk Revenue'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'دودھ دینے والے جانور' : 'Milking Animals'}
                </span>
                <input
                  type="number"
                  min={1}
                  value={milkCows}
                  onChange={(e) => setMilkCows(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'اوسط دودھ فی جانور (لیٹر)' : 'Avg Milk / Animal (L/day)'}
                </span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={litersPerCow}
                  onChange={(e) => setLitersPerCow(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'دودھ کی قیمت (روپے/لیٹر)' : 'Milk Rate (Rs./Liter)'}
                </span>
                <input
                  type="number"
                  min={0}
                  value={milkPrice}
                  onChange={(e) => setMilkPrice(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'خوراک خرچ فی جانور (روپے/دن)' : 'Daily Feed Cost / Animal'}
                </span>
                <input
                  type="number"
                  min={0}
                  value={feedCostPerCow}
                  onChange={(e) => setFeedCostPerCow(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm"
                />
              </label>
            </div>
          </div>

          <div className="lg:col-span-6 card-3d rounded-3xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-[#0b3a15]">
              {isUr ? 'آمدنی اور بچت کا اندازہ' : 'Estimated Margins'}
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between p-4 rounded-2xl bg-[#f4faf1]">
                <span>{isUr ? 'روزانہ دودھ کی آمدنی' : 'Daily Milk Revenue'}</span>
                <span className="font-mono tabular-nums font-bold text-[#0b3a15]">
                  {formatPkr(dailyMilkRevenue)}
                </span>
              </div>
              <div className="flex justify-between p-4 rounded-2xl bg-[#f4faf1]">
                <span>{isUr ? 'روزانہ چارے کا خرچ' : 'Daily Feed Cost'}</span>
                <span className="font-mono tabular-nums font-bold text-[#0b3a15]">
                  {formatPkr(dailyFeedCost)}
                </span>
              </div>
              <div className="flex justify-between p-4 rounded-2xl bg-[#ebf7e4] border border-[#cde4c0] text-base font-extrabold text-[#0b3a15]">
                <span>{isUr ? 'روزانہ خالص بچت' : 'Daily Margin Over Feed'}</span>
                <span className="font-mono tabular-nums">
                  {formatPkr(dailyMargin)}
                </span>
              </div>
              <div className="flex justify-between p-5 rounded-2xl forest-arch-3d text-white text-base font-extrabold">
                <span>{isUr ? 'ماہانہ (30 دن) بچت' : 'Monthly (30 Days) Margin'}</span>
                <span className="font-mono tabular-nums text-[#ffe05a]">
                  {formatPkr(dailyMargin * 30)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. Silage Storage Estimator */}
      {tab === 'storage' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 card-3d rounded-3xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-[#0b3a15]">
              {isUr ? 'سائیلیج اسٹوریج / بنکر اندازہ' : 'Silage Bunker Capacity Estimator'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'لمبائی (فٹ)' : 'Length (ft)'}
                </span>
                <input
                  type="number"
                  min={1}
                  value={pitLength}
                  onChange={(e) => setPitLength(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'چوڑائی (فٹ)' : 'Width (ft)'}
                </span>
                <input
                  type="number"
                  min={1}
                  value={pitWidth}
                  onChange={(e) => setPitWidth(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'اونچائی (فٹ)' : 'Height (ft)'}
                </span>
                <input
                  type="number"
                  min={1}
                  value={pitHeight}
                  onChange={(e) => setPitHeight(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm"
                />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'جانوروں کی تعداد' : 'Herd Size'}
                </span>
                <input
                  type="number"
                  min={1}
                  value={storageHerd}
                  onChange={(e) => setStorageHerd(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'سائیلیج فی جانور (کلو/دن)' : 'Silage / Animal (kg/day)'}
                </span>
                <input
                  type="number"
                  min={1}
                  value={dailySilagePerAnimal}
                  onChange={(e) => setDailySilagePerAnimal(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm"
                />
              </label>
            </div>
          </div>

          <div className="lg:col-span-6 card-3d rounded-3xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-[#0b3a15]">
              {isUr ? 'گنجائش کا خلاصہ' : 'Estimated Storage Output'}
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#f4faf1] border border-[#d8eccf]">
                <p className="text-xs text-[#4b6a51]">{isUr ? 'کل حجم' : 'Volume'}</p>
                <p className="text-xl font-extrabold font-mono tabular-nums text-[#0b3a15] mt-1">
                  {volumeCuFt.toLocaleString('en-PK')} ft³
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#f4faf1] border border-[#d8eccf]">
                <p className="text-xs text-[#4b6a51]">{isUr ? 'کل وزن' : 'Capacity (Tons)'}</p>
                <p className="text-xl font-extrabold font-mono tabular-nums text-[#0b3a15] mt-1">
                  {capacityTons.toFixed(1)} t
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#f4faf1] border border-[#d8eccf]">
                <p className="text-xs text-[#4b6a51]">{isUr ? '50 کلو بیلز' : '50kg Bales Equiv.'}</p>
                <p className="text-xl font-extrabold font-mono tabular-nums text-[#0b3a15] mt-1">
                  {capacityBales50.toLocaleString('en-PK')}
                </p>
              </div>
              <div className="p-4 rounded-2xl forest-arch-3d text-white">
                <p className="text-xs text-[#ffe05a]">{isUr ? 'تخمینی دن' : 'Feeding Days'}</p>
                <p className="text-2xl font-extrabold font-mono tabular-nums mt-1">
                  {daysCovered}
                </p>
              </div>
            </div>
            <p className="text-xs text-[#4b6a51]">
              {isUr
                ? 'اندازہ 20 کلو فی کیوبک فٹ دبی ہوئی مکئی سائیلیج کثافت کی بنیاد پر ہے۔'
                : 'Based on standard packed corn silage density (~20 kg per cubic foot).'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
