import { useMemo, useState } from 'react';
import {
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  MessageCircle,
  Search,
  ShoppingCart,
  Scale,
  MapPin,
  User,
} from 'lucide-react';
import {
  BRANCHES,
  PRODUCT_IMAGES,
  buildOfficialWhatsAppUrl,
  formatPkr,
  getProductPerKgRate,
  resolveCustomWeightProduct,
  sanitizeWholeKg,
  type Lang,
  type ProductItem,
} from '../data/catalog.ts';
import { COPY } from '../data/translations.ts';
import {
  createOrder,
  generateOrderNo,
  trackOrderByNo,
  type BillLineItem,
  type CustomerOrder,
  type OrderStatus,
} from '../lib/storage.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface OrderPageProps {
  lang: Lang;
  products: ProductItem[];
  cartItems: BillLineItem[];
  onChangeCart: (next: BillLineItem[]) => void;
  onNotify: (msg: string) => void;
}

const STATUS_LABELS: Record<OrderStatus, { en: string; ur: string; color: string }> = {
  pending: { en: 'Pending Confirmation', ur: 'تصدیق کا انتظار', color: 'text-[#8a5d00]' },
  confirmed: { en: 'Confirmed', ur: 'کنفرم ہو گیا', color: 'text-[#0e521b]' },
  out_for_delivery: { en: 'Out for Delivery', ur: 'ڈلیوری کے لیے روانہ', color: 'text-[#0d5868]' },
  delivered: { en: 'Delivered', ur: 'پہنچ گیا', color: 'text-[#0e521b]' },
  cancelled: { en: 'Cancelled', ur: 'منسوخ', color: 'text-[#9a2e1f]' },
};

function getPresetWeights(product: ProductItem): number[] {
  if (product.category === 'silage') return [36, 60, 80, 90, 200, 500];
  if (product.category === 'road_grass') return [40, 80, 200, 500];
  return [36, 72, 108, 200];
}

export function OrderPage({
  lang,
  products,
  cartItems,
  onChangeCart,
  onNotify,
}: OrderPageProps) {
  const isUr = lang === 'ur';
  const [mode, setMode] = useState<'order' | 'track'>('order');

  // Per-product customizable whole-kg weights (minimum 1 kg, whole numbers only)
  const [weightInputs, setWeightInputs] = useState<Record<string, string>>({});

  // Checkout state
  const [branchId, setBranchId] = useState<'branch1' | 'branch2'>('branch1');
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [preferredDate, setPreferredDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [preferredSlot, setPreferredSlot] = useState<'morning' | 'afternoon' | 'evening'>('morning');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank' | 'branch'>('cod');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<CustomerOrder | null>(null);
  const [emailNotified, setEmailNotified] = useState(false);

  // Tracking state
  const [trackQuery, setTrackQuery] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackedResult, setTrackedResult] = useState<
    Awaited<ReturnType<typeof trackOrderByNo>> | 'not_found' | null
  >(null);

  const selectedBranch = BRANCHES.find((b) => b.id === branchId) || BRANCHES[0];

  const { subtotal, totalWeightKg } = useMemo(() => {
    const sub = cartItems.reduce((sum, row) => sum + row.quantity * row.rate, 0);
    const kg = cartItems.reduce(
      (sum, row) => sum + (row.weightKg ? row.weightKg * row.quantity : 0),
      0
    );
    return { subtotal: sub, totalWeightKg: kg };
  }, [cartItems]);

  const getSelectedKg = (product: ProductItem): number => {
    const defaultKg = Math.max(1, Math.round(product.weightKg || 1));
    const raw = weightInputs[product.id];
    if (raw === undefined) return defaultKg;
    return sanitizeWholeKg(raw, 1, 10000);
  };

  const setProductKg = (productId: string, nextKg: number) => {
    const clean = sanitizeWholeKg(nextKg, 1, 10000);
    setWeightInputs((prev) => ({ ...prev, [productId]: String(clean) }));
  };

  const addWeightedProductToCart = (product: ProductItem) => {
    const chosenKg = getSelectedKg(product);
    const perKg = getProductPerKgRate(product);
    const variant = resolveCustomWeightProduct(product, chosenKg);

    const existing = cartItems.find((i) => i.productId === variant.id);
    if (existing) {
      onChangeCart(
        cartItems.map((i) =>
          i.productId === variant.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      );
    } else {
      onChangeCart([
        ...cartItems,
        {
          id: `ord-${variant.id}-${Date.now()}`,
          productId: variant.id,
          name: isUr ? variant.nameUr : variant.nameEn,
          unit: isUr ? variant.unitUr : variant.unitEn,
          quantity: 1,
          rate: variant.pricePkr,
          weightKg: chosenKg,
          pricePerKg: Math.round(perKg * 10) / 10,
        },
      ]);
    }
    onNotify(
      isUr
        ? `${variant.nameUr} کارٹ میں شامل ہو گیا`
        : `Added ${variant.nameEn} to cart`
    );
  };

  const updateQty = (id: string, qty: number) => {
    if (qty <= 0) {
      onChangeCart(cartItems.filter((i) => i.id !== id));
    } else {
      onChangeCart(cartItems.map((i) => (i.id === id ? { ...i, quantity: Math.floor(qty) } : i)));
    }
  };

  const paymentLabel = (method: 'cod' | 'bank' | 'branch') => {
    if (method === 'bank') return isUr ? 'بینک / ایزی پیسہ / جاز کیش' : 'Bank / Easypaisa / JazzCash';
    if (method === 'branch') return isUr ? 'برانچ پر ادائیگی' : 'Pay at Branch';
    return isUr ? 'کیش آن ڈلیوری' : 'Cash on Delivery';
  };

  const slotLabel = (slot: 'morning' | 'afternoon' | 'evening') => {
    if (slot === 'afternoon') return isUr ? 'دوپہر' : 'Afternoon';
    if (slot === 'evening') return isUr ? 'شام' : 'Evening';
    return isUr ? 'صبح' : 'Morning';
  };

  const notifyOwnerByEmail = async (
    order: CustomerOrder,
    source: 'online_order' | 'whatsapp_order'
  ): Promise<boolean> => {
    try {
      const branch = BRANCHES.find((b) => b.id === order.branchId) || BRANCHES[0];
      const res = await fetch('/api/order-notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...order,
          branchLabel: branch.nameEn,
          source,
        }),
      });
      if (!res.ok) return false;
      const data = (await res.json()) as { delivered?: boolean };
      return Boolean(data.delivered);
    } catch {
      return false;
    }
  };

  const buildOrderMessageText = (order: CustomerOrder) => {
    const branch = BRANCHES.find((b) => b.id === order.branchId) || BRANCHES[0];
    const orderTotalKg = order.items.reduce(
      (sum, i) => sum + (i.weightKg ? i.weightKg * i.quantity : 0),
      0
    );
    const lines = [
      isUr ? '🌿 *نیا آرڈر — اے ایچ گھاس اینڈ سائیلیج*' : '🌿 *New Order — A-H Grass & Silage*',
      `${isUr ? 'آرڈر نمبر' : 'Order No'}: *${order.orderNo}*`,
      `${isUr ? 'برانچ' : 'Branch'}: ${isUr ? branch.nameUr : branch.nameEn}`,
      `${isUr ? 'کسٹمر کا نام' : 'Customer Name'}: ${order.customerName}`,
      `${isUr ? 'فون نمبر' : 'Phone Number'}: ${order.customerPhone}`,
      `${isUr ? 'طریقہ' : 'Fulfillment'}: ${
        order.deliveryType === 'delivery'
          ? isUr
            ? 'فارم ڈلیوری'
            : 'Farm Delivery'
          : isUr
            ? 'برانچ پک اپ'
            : 'Branch Pickup'
      }`,
      order.customerAddress
        ? `${isUr ? 'ڈلیوری پتہ' : 'Delivery Address'}: ${order.customerAddress}`
        : '',
      `${isUr ? 'تاریخ اور وقت' : 'Date & Slot'}: ${order.preferredDate} (${slotLabel(order.preferredSlot)})`,
      `${isUr ? 'ادائیگی' : 'Payment'}: ${paymentLabel(order.paymentMethod)}`,
      '------------------------',
      ...order.items.map(
        (i) => `• ${i.name} [${i.unit}] × ${i.quantity} = ${formatPkr(i.quantity * i.rate)}`
      ),
      '------------------------',
      orderTotalKg > 0
        ? `${isUr ? 'کل وزن' : 'Total Weight'}: *${orderTotalKg.toLocaleString('en-PK')} kg*`
        : '',
      `*${isUr ? 'کل رقم' : 'Grand Total'}: ${formatPkr(order.totalAmount)}*`,
      order.notes ? `${isUr ? 'نوٹ' : 'Notes'}: ${order.notes}` : '',
    ].filter(Boolean);
    return lines.join('\n');
  };

  const validateAndBuildOrder = (): CustomerOrder | null => {
    setErrorMsg('');

    if (cartItems.length === 0) {
      setErrorMsg(
        isUr
          ? 'پہلے اوپر سے کم از کم ایک پروڈکٹ کارٹ میں شامل کریں۔'
          : 'Please add at least one product to your cart first.'
      );
      return null;
    }
    if (!customerName.trim()) {
      setErrorMsg(
        isUr ? 'براہ کرم اپنا یا فارم کا نام درج کریں۔' : 'Please enter your name or farm name.'
      );
      return null;
    }
    if (customerPhone.replace(/[^\d]/g, '').length < 7) {
      setErrorMsg(
        isUr
          ? 'براہ کرم درست موبائل / واٹس ایپ نمبر درج کریں۔'
          : 'Please enter a valid phone / WhatsApp number.'
      );
      return null;
    }
    if (deliveryType === 'delivery' && !customerAddress.trim()) {
      setErrorMsg(
        isUr
          ? 'براہ کرم ڈلیوری کا مکمل پتہ (روڈ / باڑہ / علاقہ) درج کریں۔'
          : 'Please enter your delivery address (Road / Bara / Karachi area).'
      );
      return null;
    }

    return {
      id:
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `ord-${Date.now()}`,
      orderNo: generateOrderNo(),
      branchId,
      deliveryType,
      preferredDate,
      preferredSlot,
      paymentMethod,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      items: cartItems,
      subtotal,
      deliveryCharge: 0,
      totalAmount: subtotal,
      notes: notes.trim(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
  };

  const finalizeOrder = async (openWhatsApp: boolean) => {
    const order = validateAndBuildOrder();
    if (!order) return;

    setSubmitting(true);

    // Open WhatsApp synchronously on user click if requested so mobile browsers never block the popup
    const waText = buildOrderMessageText(order);
    if (openWhatsApp) {
      try {
        void navigator.clipboard?.writeText(waText);
      } catch {
        // Ignore clipboard errors
      }
      window.open(buildOfficialWhatsAppUrl(waText), '_blank', 'noreferrer');
    }

    const [res, emailSent] = await Promise.all([
      createOrder(order),
      notifyOwnerByEmail(order, openWhatsApp ? 'whatsapp_order' : 'online_order'),
    ]);

    setSubmitting(false);
    setEmailNotified(emailSent);
    if (!res.ok && !openWhatsApp) {
      onNotify(
        isUr
          ? 'آرڈر محفوظ ہو گیا — واٹس ایپ پر بھی کنفرم کریں۔'
          : 'Order saved — tap WhatsApp below to send instantly.'
      );
    } else if (openWhatsApp) {
      onNotify(
        isUr
          ? 'آرڈر محفوظ ہو گیا، ای میل بھیج دی گئی اور واٹس ایپ کھل گیا!'
          : 'Order saved, email sent & WhatsApp opened!'
      );
    }

    setConfirmedOrder(order);
    onChangeCart([]);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerAddress('');
    setNotes('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await finalizeOrder(false);
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackQuery.trim()) return;
    setTrackLoading(true);
    const result = await trackOrderByNo(trackQuery);
    setTrackedResult(result || 'not_found');
    setTrackLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0b3a15]">
            {COPY.orderHeading[lang]}
          </h1>
          <p className="text-sm sm:text-base text-[#3b5e42] max-w-2xl">
            {isUr
              ? 'کسی بھی چارے کا وزن (1 کلو سے شروع، بغیر اعشاریہ) منتخب کریں، کارٹ میں شامل کریں، اپنا نام اور پتہ لکھیں اور سیدھا واٹس ایپ پر آرڈر کریں۔'
              : 'Pick any product, set your exact whole-kg weight (1 kg minimum, no decimals), add to cart, enter your name & address, and order instantly on WhatsApp.'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white border border-[#cde4c0] rounded-xl self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setMode('order');
              setConfirmedOrder(null);
            }}
            className={`min-h-[40px] px-4 rounded-lg text-sm font-semibold cursor-pointer ${
              mode === 'order' ? 'bg-[#0e521b] text-white' : 'text-[#35573c]'
            }`}
          >
            {COPY.ctaOrder[lang]}
          </button>
          <button
            type="button"
            onClick={() => setMode('track')}
            className={`min-h-[40px] px-4 rounded-lg text-sm font-semibold cursor-pointer ${
              mode === 'track' ? 'bg-[#0e521b] text-white' : 'text-[#35573c]'
            }`}
          >
            {COPY.trackOrder[lang]}
          </button>
        </div>
      </div>

      {mode === 'track' ? (
        <section className="max-w-2xl card-3d rounded-3xl p-6 sm:p-8 space-y-5">
          <h2 className="text-xl font-bold text-[#0b3a15]">
            {isUr ? 'اپنا آرڈر ٹریک کریں' : 'Check Order Status'}
          </h2>
          <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#4f7256] absolute start-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={trackQuery}
                onChange={(e) => setTrackQuery(e.target.value)}
                placeholder="ORD-2041-XX"
                dir="ltr"
                className="w-full h-12 ps-10 pe-4 rounded-xl bg-white border border-[#cde4c0] font-mono text-sm text-[#0b3a15] focus:outline-none focus:ring-2 focus:ring-[#26942a]"
              />
            </div>
            <button
              type="submit"
              disabled={trackLoading}
              className="btn-3d-green min-h-[48px] px-6 rounded-xl text-white text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              {trackLoading ? '...' : COPY.trackOrder[lang]}
            </button>
          </form>

          {trackedResult === 'not_found' && (
            <p className="text-sm text-[#9a2e1f] font-medium">
              {isUr
                ? 'اس نمبر کا کوئی آرڈر نہیں ملا۔ براہ کرم درست آرڈر نمبر درج کریں۔'
                : 'No order found with that number. Double-check the order number from your confirmation.'}
            </p>
          )}

          {trackedResult && trackedResult !== 'not_found' && (
            <div className="p-5 rounded-2xl bg-[#f4faf1] border border-[#cde4c0] space-y-3">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono font-extrabold text-[#0b3a15]">{trackedResult.orderNo}</p>
                <p className={`text-sm font-bold ${STATUS_LABELS[trackedResult.status].color}`}>
                  {isUr
                    ? STATUS_LABELS[trackedResult.status].ur
                    : STATUS_LABELS[trackedResult.status].en}
                </p>
              </div>
              <p className="text-xs text-[#4b6a51] font-mono tabular-nums">
                {trackedResult.preferredDate} · {trackedResult.preferredSlot} ·{' '}
                {trackedResult.deliveryType === 'delivery'
                  ? isUr
                    ? 'فارم ڈلیوری'
                    : 'Delivery'
                  : isUr
                    ? 'پک اپ'
                    : 'Pickup'}
              </p>
              <div className="divide-y divide-[#dfeed7] text-sm pt-1">
                {trackedResult.items.map((item, idx) => (
                  <div key={`${item.name}-${idx}`} className="py-1.5 flex justify-between">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-mono tabular-nums font-semibold">
                      {formatPkr(item.quantity * item.rate)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-[#cde4c0] flex justify-between font-extrabold text-[#0b3a15]">
                <span>{COPY.grandTotal[lang]}</span>
                <span className="font-mono tabular-nums">
                  {formatPkr(trackedResult.totalAmount)}
                </span>
              </div>
            </div>
          )}
        </section>
      ) : confirmedOrder ? (
        <section className="max-w-2xl mx-auto card-3d rounded-3xl p-7 sm:p-10 text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-[#ebf7e4] text-[#147425] mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0b3a15]">
              {COPY.orderConfirmed[lang]}
            </h2>
            <p className="text-sm text-[#436449]">
              {isUr
                ? 'آپ کا آرڈر نمبر محفوظ کر لیں۔ ہماری ٹیم جلد رابطہ کرے گی۔'
                : 'Save your order number to track status anytime. Our branch will confirm loading shortly.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#f4faf1] border border-[#cde4c0] inline-block">
            <p className="text-xs text-[#4b6a51]">{isUr ? 'آرڈر نمبر' : 'Order Number'}</p>
            <p className="text-2xl font-extrabold font-mono text-[#0b3a15]" dir="ltr">
              {confirmedOrder.orderNo}
            </p>
          </div>

          <div className="text-sm text-[#35573c] space-y-1">
            <p className="font-bold text-[#0b3a15]">
              {formatPkr(confirmedOrder.totalAmount)} · {confirmedOrder.preferredDate}
            </p>
            <p>
              {confirmedOrder.customerName} ({confirmedOrder.customerPhone})
            </p>
            {confirmedOrder.customerAddress && (
              <p className="text-xs text-[#4b6a51]">{confirmedOrder.customerAddress}</p>
            )}
            {emailNotified && (
              <p className="text-xs font-semibold text-[#147425] pt-1">
                {isUr
                  ? '✓ آرڈر کی مکمل ای میل اطلاع ہماری ٹیم کو بھیج دی گئی ہے'
                  : '✓ Order notification email automatically sent to A-H Grass & Silage'}
              </p>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <a
              href={buildOfficialWhatsAppUrl(buildOrderMessageText(confirmedOrder))}
              target="_blank"
              rel="noreferrer"
              className="btn-3d-green min-h-[48px] px-6 rounded-xl text-white text-sm font-bold inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>{isUr ? 'واٹس ایپ پر دوبارہ بھیجیں' : 'Send Order on WhatsApp'}</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setTrackQuery(confirmedOrder.orderNo);
                setConfirmedOrder(null);
                setMode('track');
              }}
              className="min-h-[48px] px-5 rounded-xl bg-[#ebf7e4] text-[#0b3a15] text-sm font-semibold cursor-pointer"
            >
              {COPY.trackOrder[lang]}
            </button>
          </div>
        </section>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Step 1 — Visual Product & Custom Weight Picker + Cart */}
          <div className="lg:col-span-7 space-y-5">
            <div className="card-3d rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-[#0b3a15] inline-flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-[#0e521b] text-[#ffe05a] text-xs font-mono font-bold inline-flex items-center justify-center">
                    1
                  </span>
                  <span>
                    {isUr ? 'چارہ اور وزن منتخب کریں (کم از کم 1 کلو)' : 'Choose Fodder & Any Weight (1 kg+)'}
                  </span>
                </h2>
                <span className="text-[11px] font-semibold text-[#147425] bg-[#ebf7e4] px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isUr ? '1 کلو مکمل عدد' : '1 kg whole steps'}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {products.map((p) => {
                  const chosenKg = getSelectedKg(p);
                  const rawInput = weightInputs[p.id] ?? String(chosenKg);
                  const perKg = getProductPerKgRate(p);
                  const perKgDisplay = Math.round(perKg * 10) / 10;
                  const calculatedPrice = Math.round(chosenKg * perKg);
                  const presets = getPresetWeights(p);

                  return (
                    <div
                      key={p.id}
                      className="rounded-2xl bg-[#f6fbf3] border border-[#d5ecc9] overflow-hidden flex flex-col"
                    >
                      <div className="flex items-center gap-3 p-3.5 pb-2.5">
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#ebf7e4] shrink-0">
                          <SafeImage
                            src={PRODUCT_IMAGES[p.imageKey]}
                            alt={isUr ? p.nameUr : p.nameEn}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-extrabold text-[#0b3a15] leading-snug">
                            {isUr ? p.nameUr : p.nameEn}
                          </p>
                          <p className="text-xs font-bold text-[#147425] font-mono tabular-nums pt-0.5">
                            Rs. {perKgDisplay} / kg
                          </p>
                        </div>
                      </div>

                      <div className="px-3.5 pb-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                        {/* Whole-kg weight stepper (min 1 kg, no decimals) */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-[#35573c]">
                            <span>{isUr ? 'وزن درج کریں (کلو)' : 'Select Weight (kg)'}</span>
                            <span className="font-mono text-[#0e521b] font-bold">
                              {chosenKg} kg × Rs. {perKgDisplay}
                            </span>
                          </div>

                          <div className="flex items-center bg-white border border-[#cde4c0] rounded-xl overflow-hidden h-10">
                            <button
                              type="button"
                              onClick={() => setProductKg(p.id, Math.max(1, chosenKg - 1))}
                              aria-label="Decrease weight by 1 kg"
                              className="w-10 h-full flex items-center justify-center text-[#0b3a15] hover:bg-[#ebf7e4] cursor-pointer"
                            >
                              <Minus className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <input
                              type="text"
                              inputMode="numeric"
                              dir="ltr"
                              aria-label={isUr ? 'وزن کلو میں' : 'Weight in kg'}
                              value={rawInput}
                              onChange={(e) => {
                                const digits = e.target.value.replace(/[^\d]/g, '');
                                setWeightInputs((prev) => ({ ...prev, [p.id]: digits }));
                              }}
                              onBlur={() => setProductKg(p.id, chosenKg)}
                              className="w-full text-center font-mono tabular-nums text-sm font-extrabold text-[#0b3a15] focus:outline-none"
                            />
                            <span className="pe-2 text-xs font-bold text-[#4b6a51]">kg</span>
                            <button
                              type="button"
                              onClick={() => setProductKg(p.id, chosenKg + 1)}
                              aria-label="Increase weight by 1 kg"
                              className="w-10 h-full flex items-center justify-center text-[#0b3a15] hover:bg-[#ebf7e4] cursor-pointer"
                            >
                              <Plus className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>

                          {/* Quick preset kg buttons */}
                          <div className="flex flex-wrap gap-1">
                            {presets.map((kg) => (
                              <button
                                key={kg}
                                type="button"
                                onClick={() => setProductKg(p.id, kg)}
                                className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold border cursor-pointer transition-colors ${
                                  chosenKg === kg
                                    ? 'bg-[#0e521b] text-white border-[#0e521b]'
                                    : 'bg-white text-[#0b3a15] border-[#cde4c0] hover:bg-[#ebf7e4]'
                                }`}
                              >
                                {kg}kg
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[#e0f0d8] flex items-center justify-between gap-2">
                          <div>
                            <p className="text-[10px] text-[#55745b]">
                              {isUr ? 'اندازاً قیمت' : 'Price'}
                            </p>
                            <p className="text-base font-extrabold font-mono tabular-nums text-[#0b3a15]">
                              {formatPkr(calculatedPrice)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => addWeightedProductToCart(p)}
                            className="btn-3d-gold min-h-[40px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>{isUr ? 'کارٹ میں شامل کریں' : 'Add to Cart'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Order Cart */}
            <div className="card-3d rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#0b3a15] inline-flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-[#147425]" aria-hidden="true" />
                  <span>{isUr ? 'آپ کا آرڈر کارٹ' : 'Your Order Cart'}</span>
                </h2>
                <span className="text-xs font-mono font-bold tabular-nums text-[#147425] bg-[#ebf7e4] px-2.5 py-1 rounded-lg">
                  {cartItems.length} {isUr ? 'آئٹمز' : 'items'}
                  {totalWeightKg > 0 ? ` · ${totalWeightKg.toLocaleString('en-PK')} kg` : ''}
                </span>
              </div>

              {cartItems.length === 0 ? (
                <p className="text-sm text-[#4b6a51] py-6 text-center bg-[#f6fbf3] rounded-2xl border border-dashed border-[#cde4c0]">
                  {isUr
                    ? 'اوپر سے کسی بھی چارے کا وزن منتخب کر کے "کارٹ میں شامل کریں" پر کلک کریں۔'
                    : 'Choose a weight for any product above and tap "Add to Cart".'}
                </p>
              ) : (
                <div className="divide-y divide-[#e2f0da]">
                  {cartItems.map((row) => (
                    <div
                      key={row.id}
                      className="py-3 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#0b3a15]">{row.name}</p>
                        <p className="text-xs text-[#4b6a51] font-mono tabular-nums">
                          {formatPkr(row.rate)} · {row.unit}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center bg-white border border-[#cde4c0] rounded-lg h-9">
                          <button
                            type="button"
                            onClick={() => updateQty(row.id, row.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="w-8 h-full flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-9 text-center font-mono tabular-nums text-sm font-bold">
                            {row.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(row.id, row.quantity + 1)}
                            aria-label="Increase quantity"
                            className="w-8 h-full flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <p className="w-24 text-end font-mono tabular-nums text-sm font-extrabold text-[#0e521b]">
                          {formatPkr(row.quantity * row.rate)}
                        </p>
                        <button
                          type="button"
                          onClick={() => updateQty(row.id, 0)}
                          aria-label="Remove item"
                          className="w-9 h-9 rounded-lg text-red-700 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Step 2 — Customer Name, Phone, Address & Order Buttons */}
          <div
            id="order-checkout-form"
            className="lg:col-span-5 card-3d rounded-3xl p-5 sm:p-6 space-y-4 lg:sticky lg:top-20 scroll-mt-20"
          >
            <h2 className="text-lg font-extrabold text-[#0b3a15] inline-flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-[#0e521b] text-[#ffe05a] text-xs font-mono font-bold inline-flex items-center justify-center">
                2
              </span>
              <span>{isUr ? 'اپنا نام، فون اور پتہ درج کریں' : 'Your Name, Phone & Address'}</span>
            </h2>

            <div className="grid grid-cols-2 gap-2.5">
              {BRANCHES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBranchId(b.id)}
                  className={`min-h-[46px] p-2.5 rounded-xl border text-start cursor-pointer ${
                    branchId === b.id
                      ? 'bg-[#0e521b] border-[#0e521b] text-white'
                      : 'bg-[#f6fbf3] border-[#d5ecc9] text-[#0b3a15]'
                  }`}
                >
                  <p className="text-[11px] opacity-85">{isUr ? b.labelUr : b.labelEn}</p>
                  <p className="text-xs font-mono font-bold" dir="ltr">
                    {b.phone}
                  </p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDeliveryType('delivery')}
                className={`min-h-[42px] rounded-xl text-xs font-bold cursor-pointer ${
                  deliveryType === 'delivery'
                    ? 'bg-[#147425] text-white'
                    : 'bg-[#ebf7e4] text-[#0b3a15]'
                }`}
              >
                {COPY.waDelivery[lang]}
              </button>
              <button
                type="button"
                onClick={() => setDeliveryType('pickup')}
                className={`min-h-[42px] rounded-xl text-xs font-bold cursor-pointer ${
                  deliveryType === 'pickup'
                    ? 'bg-[#147425] text-white'
                    : 'bg-[#ebf7e4] text-[#0b3a15]'
                }`}
              >
                {COPY.waPickup[lang]}
              </button>
            </div>

            <div className="space-y-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#35573c] inline-flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-[#147425]" aria-hidden="true" />
                  <span>{COPY.customerName[lang]} *</span>
                </span>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={isUr ? 'اپنا نام یا ڈیری فارم کا نام' : 'Your Name or Dairy Farm Name'}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm focus:outline-none focus:ring-2 focus:ring-[#26942a]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {COPY.customerPhone[lang]} *
                </span>
                <input
                  type="tel"
                  required
                  dir="ltr"
                  placeholder="03XX-XXXXXXX"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#26942a]"
                />
              </label>

              {deliveryType === 'delivery' && (
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#35573c] inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#147425]" aria-hidden="true" />
                    <span>{COPY.customerAddress[lang]} *</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder={
                      isUr ? 'روڈ نمبر / باڑہ نمبر / علاقہ (کراچی)' : 'Road No. / Bara No. / Karachi Area'
                    }
                    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm focus:outline-none focus:ring-2 focus:ring-[#26942a]"
                  />
                </label>
              )}

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#35573c]">{COPY.billDate[lang]}</span>
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#35573c]">
                    {isUr ? 'وقت' : 'Time Slot'}
                  </span>
                  <select
                    value={preferredSlot}
                    onChange={(e) =>
                      setPreferredSlot(e.target.value as 'morning' | 'afternoon' | 'evening')
                    }
                    className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] text-sm"
                  >
                    <option value="morning">{isUr ? 'صبح' : 'Morning'}</option>
                    <option value="afternoon">{isUr ? 'دوپہر' : 'Afternoon'}</option>
                    <option value="evening">{isUr ? 'شام' : 'Evening'}</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'ادائیگی کا طریقہ' : 'Payment Method'}
                </span>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as 'cod' | 'bank' | 'branch')}
                  className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] text-sm"
                >
                  <option value="cod">{isUr ? 'کیش آن ڈلیوری' : 'Cash on Delivery'}</option>
                  <option value="bank">{isUr ? 'بینک / ایزی پیسہ / جاز کیش' : 'Bank / Easypaisa / JazzCash'}</option>
                  <option value="branch">{isUr ? 'برانچ پر ادائیگی' : 'Pay at Branch'}</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">{COPY.billNotes[lang]}</span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={isUr ? 'کوئی خاص ہدایت (اختیاری)' : 'Any special instructions (optional)'}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#cde4c0] text-sm"
                />
              </label>
            </div>

            {errorMsg && (
              <p className="text-xs font-bold text-[#9a2e1f] bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {errorMsg}
              </p>
            )}

            <div className="pt-3 border-t border-[#e2f0da] space-y-1.5">
              {totalWeightKg > 0 && (
                <div className="flex justify-between text-xs font-semibold text-[#4b6a51]">
                  <span>{isUr ? 'کل وزن' : 'Total Weight'}</span>
                  <span className="font-mono tabular-nums font-bold">
                    {totalWeightKg.toLocaleString('en-PK')} kg
                  </span>
                </div>
              )}
              <div className="flex justify-between text-lg font-extrabold text-[#0b3a15]">
                <span>{COPY.grandTotal[lang]}</span>
                <span className="font-mono tabular-nums">{formatPkr(subtotal)}</span>
              </div>
              <p className="text-[11px] text-[#56745b]">
                {isUr
                  ? `آرڈر کرتے ہی مکمل تفصیل ہمارے واٹس ایپ اور ای میل پر موصول ہو جائے گی۔`
                  : `Ordering sends all details instantly to our WhatsApp & email.`}
              </p>
            </div>

            {/* Primary CTA: Order on WhatsApp (saves order + auto-emails + opens WhatsApp with full details) */}
            <button
              type="button"
              disabled={submitting}
              onClick={() => void finalizeOrder(true)}
              className="btn-3d-green w-full min-h-[50px] px-5 rounded-xl text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>
                {submitting
                  ? '...'
                  : isUr
                    ? 'واٹس ایپ پر آرڈر کریں (مکمل تفصیل + ای میل)'
                    : 'Order on WhatsApp (Sends Details + Email)'}
              </span>
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="btn-3d-gold w-full min-h-[46px] px-5 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-60"
            >
              {submitting ? '...' : COPY.placeOrder[lang]}
            </button>
          </div>
        </form>
      )}

      {/* Mobile Sticky Cart & Quick Checkout Bar */}
      {mode === 'order' && !confirmedOrder && cartItems.length > 0 && (
        <div className="no-print lg:hidden fixed bottom-[68px] inset-x-3 z-30">
          <div className="forest-arch-3d rounded-2xl px-4 py-2.5 text-white shadow-2xl border border-[#77d442]/35 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] text-[#ffe05a] font-semibold truncate">
                {cartItems.length} {isUr ? 'آئٹمز' : 'item(s)'}
                {totalWeightKg > 0 ? ` · ${totalWeightKg.toLocaleString('en-PK')} kg` : ''}
              </p>
              <p className="text-base font-extrabold font-mono tabular-nums leading-tight">
                {formatPkr(subtotal)}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById('order-checkout-form')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="btn-3d-gold min-h-[40px] px-4 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer"
            >
              {isUr ? 'آرڈر مکمل کریں ↓' : 'Checkout ↓'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
