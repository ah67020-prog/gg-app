import { useMemo, useState } from 'react';
import { MessageCircle, Phone, Copy, Send, MapPin } from 'lucide-react';
import {
  BRANCHES,
  OFFICIAL_WHATSAPP_URL,
  buildOfficialWhatsAppUrl,
  getBranchMapsUrl,
  formatPkr,
  getBundleSizes,
  resolveProductVariant,
  type Lang,
  type ProductItem,
} from '../data/catalog.ts';
import { COPY } from '../data/translations.ts';

interface WhatsAppPageProps {
  lang: Lang;
  products: ProductItem[];
  onNotify: (msg: string) => void;
}

export function WhatsAppPage({ lang, products, onNotify }: WhatsAppPageProps) {
  const isUr = lang === 'ur';
  const [branchId, setBranchId] = useState<'branch1' | 'branch2'>('branch1');
  const [productId, setProductId] = useState<string>(products[0]?.id || 'silage-bundle');
  const [selectedBundleWeight, setSelectedBundleWeight] = useState<number>(60);
  const [quantity, setQuantity] = useState<number>(20);
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [customerName, setCustomerName] = useState('');
  const [location, setLocation] = useState('');
  const [extraNote, setExtraNote] = useState('');

  const branch = BRANCHES.find((b) => b.id === branchId) || BRANCHES[0];
  const baseProduct = products.find((p) => p.id === productId) || products[0];
  const bundleSizes = baseProduct ? getBundleSizes(baseProduct) : [];
  const activeWeight =
    bundleSizes.length > 0 && bundleSizes.some((s) => s.weightKg === selectedBundleWeight)
      ? selectedBundleWeight
      : bundleSizes[0]?.weightKg;
  const product = baseProduct
    ? bundleSizes.length > 0
      ? resolveProductVariant(baseProduct, activeWeight)
      : baseProduct
    : undefined;

  const generatedMessage = useMemo(() => {
    const productName = product ? (isUr ? product.nameUr : product.nameEn) : '';
    const unit = product ? (isUr ? product.unitUr : product.unitEn) : '';
    const estimated = product ? formatPkr(product.pricePkr * quantity) : '';
    if (isUr) {
      return [
        `السلام علیکم اے ایچ گھاس اینڈ سائیلیج (${branch.labelUr})،`,
        `مجھے آرڈر دینا ہے:`,
        `• پروڈکٹ: ${productName}`,
        `• مقدار: ${quantity} (${unit})`,
        `• اندازاً رقم: ${estimated}`,
        `• طریقہ: ${deliveryType === 'delivery' ? 'فارم ڈلیوری' : 'برانچ پک اپ'}`,
        customerName.trim() ? `• نام: ${customerName.trim()}` : '',
        location.trim() ? `• لوکیشن / باڑہ: ${location.trim()}` : '',
        extraNote.trim() ? `• نوٹ: ${extraNote.trim()}` : '',
        `\nبراہ کرم تازہ ریٹ اور ڈلیوری ٹائم کنفرم کر دیں۔ شکریہ!`,
      ]
        .filter(Boolean)
        .join('\n');
    }
    return [
      `Assalam-o-Alaikum A-H Grass & Silage (${branch.labelEn}),`,
      `I would like to place an order:`,
      `• Product: ${productName}`,
      `• Quantity: ${quantity} (${unit})`,
      `• Est. Total: ${estimated}`,
      `• Option: ${deliveryType === 'delivery' ? 'Farm Delivery' : 'Branch Pickup'}`,
      customerName.trim() ? `• Name: ${customerName.trim()}` : '',
      location.trim() ? `• Farm / Location: ${location.trim()}` : '',
      extraNote.trim() ? `• Note: ${extraNote.trim()}` : '',
      `\nPlease confirm today's rate and loading time. (ahgrassandsilage.com)`,
    ]
      .filter(Boolean)
      .join('\n');
  }, [branch, product, quantity, deliveryType, customerName, location, extraNote, isUr]);

  const templates = [
    {
      titleEn: "Ask Today's Rates",
      titleUr: 'آج کے ریٹ پوچھیں',
      msgEn: 'Assalam-o-Alaikum, please share today’s rates for Rhodes Grass (80kg), Silage Bundles (60/80/90kg & Bori), and Mix Grass (Napier & Maize mix).',
      msgUr: 'السلام علیکم، براہ کرم آج کے روڈس گراس (80 کلو)، سائیلیج بنڈلز/بوری اور مکس کتر (نیپیئر اور مکئی کتر کا مکس) کے ریٹس بھیج دیں۔',
    },
    {
      titleEn: 'Bulk Dairy Farm Supply',
      titleUr: 'بڑا فارم سپلائی آرڈر',
      msgEn: 'Assalam-o-Alaikum, we need regular monthly fodder & silage supply for our dairy farm in Karachi. Please share bulk pricing.',
      msgUr: 'السلام علیکم، ہمیں اپنے ڈیری فارم کے لیے ماہانہ چارے اور سائیلیج کی سپلائی چاہیے۔ براہ کرم بلک ریٹ بتا دیں۔',
    },
    {
      titleEn: 'Confirm Loading Time',
      titleUr: 'لوڈنگ ٹائم کنفرم کریں',
      msgEn: 'Assalam-o-Alaikum, please confirm pickup/loading timing for today at your branch.',
      msgUr: 'السلام علیکم، براہ کرم آج کی برانچ لوڈنگ اور ڈلیوری کا وقت کنفرم کر دیں۔',
    },
    {
      titleEn: 'Share Payment Receipt',
      titleUr: 'ادائیگی کی تصدیق',
      msgEn: 'Assalam-o-Alaikum, I have sent the payment for my bill. Please confirm receipt and share the invoice.',
      msgUr: 'السلام علیکم، میں نے اپنے بل کی ادائیگی کر دی ہے۔ براہ کرم تصدیق کر دیں۔',
    },
  ];

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(COPY.copiedToast[lang]);
    } catch {
      onNotify(isUr ? 'کاپی نہیں ہو سکا' : 'Could not copy');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <div className="space-y-1.5">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0b3a15]">
          {COPY.waHeading[lang]}
        </h1>
        <p className="text-sm sm:text-base text-[#3b5e42] max-w-2xl">
          {COPY.waSub[lang]}
        </p>
      </div>

      {/* Official WhatsApp Business Banner */}
      <div className="forest-arch-3d rounded-3xl p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#ffe05a]">
            {isUr ? 'آفیشل واٹس ایپ بزنس' : 'Official WhatsApp Business'}
          </p>
          <h2 className="text-xl font-extrabold">
            {isUr ? 'اے ایچ گھاس اینڈ سائیلیج — آفیشل واٹس ایپ' : 'A-H Grass & Silage — Official WhatsApp'}
          </h2>
          <p className="text-xs sm:text-sm text-white/85" dir="ltr">
            {OFFICIAL_WHATSAPP_URL}
          </p>
        </div>
        <a
          href={OFFICIAL_WHATSAPP_URL}
          target="_blank"
          rel="noreferrer"
          className="btn-3d-gold min-h-[46px] px-5 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{isUr ? 'آفیشل واٹس ایپ کھولیں' : 'Open Official WhatsApp'}</span>
        </a>
      </div>

      {/* Direct branch cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {BRANCHES.map((b) => {
          const active = branchId === b.id;
          return (
            <div
              key={b.id}
              onClick={() => setBranchId(b.id)}
              className={`card-3d rounded-3xl p-5 sm:p-6 cursor-pointer transition-all ${
                active ? 'ring-2 ring-[#147425]' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#147425]">
                    {isUr ? b.labelUr : b.labelEn}
                  </p>
                  <p className="text-xl font-extrabold font-mono tabular-nums text-[#0b3a15]" dir="ltr">
                    {b.phone}
                  </p>
                  <p className="text-xs text-[#4b6a51] flex items-start gap-1.5 pt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#147425] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{isUr ? b.addressUr : b.addressEn}</span>
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-lg text-xs font-semibold shrink-0 ${
                    active ? 'bg-[#0e521b] text-white' : 'bg-[#ebf7e4] text-[#0e521b]'
                  }`}
                >
                  {active ? (isUr ? 'منتخب' : 'Selected') : (isUr ? 'منتخب کریں' : 'Select')}
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-4">
                <a
                  href={OFFICIAL_WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="btn-3d-green min-h-[42px] px-4 rounded-xl text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={`tel:${b.phone}`}
                  onClick={(e) => e.stopPropagation()}
                  className="min-h-[42px] px-4 rounded-xl bg-[#ebf7e4] hover:bg-[#d7ecd0] text-[#0b3a15] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
                >
                  <Phone className="w-4 h-4 text-[#147425]" aria-hidden="true" />
                  <span>{COPY.ctaCallNow[lang]}</span>
                </a>
                <a
                  href={getBranchMapsUrl(b)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="min-h-[42px] px-4 rounded-xl border border-[#cde4c0] hover:bg-[#f4faf1] text-[#0b3a15] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
                >
                  <MapPin className="w-4 h-4 text-[#147425]" aria-hidden="true" />
                  <span>{COPY.ctaDirections[lang]}</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Order Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 card-3d rounded-3xl p-5 sm:p-6 space-y-4">
          <h2 className="text-xl font-bold text-[#0b3a15]">{COPY.waQuickOrder[lang]}</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="sm:col-span-2 space-y-1">
              <span className="text-xs font-semibold text-[#35573c]">
                {isUr ? 'پروڈکٹ منتخب کریں' : 'Select Product'}
              </span>
              <select
                value={productId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setProductId(nextId);
                  const nextProduct = products.find((p) => p.id === nextId);
                  const sizes = nextProduct ? getBundleSizes(nextProduct) : [];
                  if (sizes.length > 0) setSelectedBundleWeight(sizes[0].weightKg);
                }}
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm text-[#0b3a15]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {isUr ? p.nameUr : p.nameEn} — {formatPkr(p.pricePkr)} ({isUr ? p.unitUr : p.unitEn})
                  </option>
                ))}
              </select>
            </label>

            {bundleSizes.length > 0 && (
              <label className="sm:col-span-2 space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'بنڈل سائز منتخب کریں' : 'Bundle Size'}
                </span>
                <select
                  value={activeWeight}
                  onChange={(e) => setSelectedBundleWeight(Number(e.target.value))}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm font-semibold text-[#0b3a15]"
                >
                  {bundleSizes.map((size) => (
                    <option key={size.weightKg} value={size.weightKg}>
                      {isUr ? size.labelUr : size.labelEn} —{' '}
                      {size.isBori
                        ? `${formatPkr(size.pricePkr)}/kg`
                        : formatPkr(size.pricePkr)}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="space-y-1">
              <span className="text-xs font-semibold text-[#35573c]">{COPY.itemQty[lang]}</span>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm text-[#0b3a15]"
              />
            </label>

            <div className="space-y-1">
              <span className="text-xs font-semibold text-[#35573c]">{COPY.waDeliveryType[lang]}</span>
              <div className="grid grid-cols-2 gap-2 h-11">
                <button
                  type="button"
                  onClick={() => setDeliveryType('delivery')}
                  className={`rounded-xl text-xs font-semibold cursor-pointer ${
                    deliveryType === 'delivery'
                      ? 'bg-[#0e521b] text-white'
                      : 'bg-[#ebf7e4] text-[#0b3a15]'
                  }`}
                >
                  {COPY.waDelivery[lang]}
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryType('pickup')}
                  className={`rounded-xl text-xs font-semibold cursor-pointer ${
                    deliveryType === 'pickup'
                      ? 'bg-[#0e521b] text-white'
                      : 'bg-[#ebf7e4] text-[#0b3a15]'
                  }`}
                >
                  {COPY.waPickup[lang]}
                </button>
              </div>
            </div>

            <label className="space-y-1">
              <span className="text-xs font-semibold text-[#35573c]">{COPY.customerName[lang]}</span>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={isUr ? 'آپ کا نام' : 'Your name'}
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm text-[#0b3a15]"
              />
            </label>

            <label className="space-y-1">
              <span className="text-xs font-semibold text-[#35573c]">{COPY.customerAddress[lang]}</span>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={isUr ? 'باڑہ نمبر / علاقہ' : 'Bara No. / Area'}
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm text-[#0b3a15]"
              />
            </label>

            <label className="sm:col-span-2 space-y-1">
              <span className="text-xs font-semibold text-[#35573c]">{COPY.billNotes[lang]}</span>
              <textarea
                rows={2}
                value={extraNote}
                onChange={(e) => setExtraNote(e.target.value)}
                placeholder={isUr ? 'اضافی ہدایت...' : 'Preferred time or special instructions...'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#cde4c0] text-sm text-[#0b3a15]"
              />
            </label>
          </div>
        </div>

        {/* Live preview */}
        <div className="lg:col-span-5 card-3d rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0b3a15]">{COPY.waPreview[lang]}</h2>
            <span className="text-xs font-mono tabular-nums text-[#147425]" dir="ltr">
              {branch.phone}
            </span>
          </div>

          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#0f2e15] bg-[#ebf7e4] border border-[#cde4c0] rounded-2xl p-4">
            {generatedMessage}
          </pre>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={buildOfficialWhatsAppUrl(generatedMessage)}
              target="_blank"
              rel="noreferrer"
              className="btn-3d-green col-span-2 min-h-[48px] px-5 rounded-xl text-white font-bold text-sm inline-flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{COPY.sendBillWa[lang]}</span>
            </a>
            <button
              type="button"
              onClick={() => handleCopy(generatedMessage)}
              className="col-span-2 min-h-[44px] px-4 rounded-xl bg-[#ebf7e4] hover:bg-[#d8eccd] text-[#0b3a15] font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Copy className="w-4 h-4 text-[#147425]" aria-hidden="true" />
              <span>{COPY.copyReceipt[lang]}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Templates */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-[#0b3a15]">{COPY.waTemplates[lang]}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates.map((tpl) => {
            const body = isUr ? tpl.msgUr : tpl.msgEn;
            return (
              <div key={tpl.titleEn} className="card-3d rounded-2xl p-5 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-[#0b3a15]">
                    {isUr ? tpl.titleUr : tpl.titleEn}
                  </h3>
                  <p className="text-sm text-[#3f5f45] leading-relaxed">{body}</p>
                </div>
                <div className="flex items-center gap-2.5 pt-1">
                  <a
                    href={buildOfficialWhatsAppUrl(body)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-3d-green min-h-[40px] px-4 rounded-xl text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isUr ? 'بھیجیں' : 'Send'}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(body)}
                    className="min-h-[40px] px-3.5 rounded-xl bg-[#ebf7e4] hover:bg-[#d8eccd] text-[#0b3a15] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-[#147425]" aria-hidden="true" />
                    <span>{COPY.copyReceipt[lang]}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
