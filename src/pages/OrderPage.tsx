import { useMemo, useState } from 'react';
import {
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  MessageCircle,
  Search,
  ShoppingCart,
} from 'lucide-react';
import {
  BRANCHES,
  CUSTOM_WEIGHT_MAX_KG,
  CUSTOM_WEIGHT_MIN_KG,
  OFFICIAL_WHATSAPP_URL,
  buildOfficialWhatsAppUrl,
  clampCustomWeightKg,
  formatPkr,
  getBundleSizes,
  resolveCustomWeightProduct,
  resolveProductVariant,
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

export function OrderPage({
  lang,
  products,
  cartItems,
  onChangeCart,
  onNotify,
}: OrderPageProps) {
  const isUr = lang === 'ur';
  const [mode, setMode] = useState<'order' | 'track'>('order');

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

  // Tracking state
  const [trackQuery, setTrackQuery] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackedResult, setTrackedResult] = useState<Awaited<ReturnType<typeof trackOrderByNo>> | 'not_found' | null>(null);
  const [selectedBundleWeights, setSelectedBundleWeights] = useState<Record<string, number>>({});
  const [customWeightMode, setCustomWeightMode] = useState<Record<string, boolean>>({});
  const [customWeightInput, setCustomWeightInput] = useState<Record<string, string>>({});
  const [emailNotified, setEmailNotified] = useState(false);

  const selectedBranch = BRANCHES.find((b) => b.id === branchId) || BRANCHES[0];

  const subtotal = useMemo(
    () => cartItems.reduce((sum, row) => sum + row.quantity * row.rate, 0),
    [cartItems]
  );

  const addProduct = (product: ProductItem) => {
    const existing = cartItems.find((i) => i.productId === product.id);
    if (existing) {
      onChangeCart(
        cartItems.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      );
    } else {
      onChangeCart([
        ...cartItems,
        {
          id: `ord-${product.id}-${Date.now()}`,
          productId: product.id,
          name: isUr ? product.nameUr : product.nameEn,
          unit: isUr ? product.unitUr : product.unitEn,
          quantity: 1,
          rate: product.pricePkr,
        },
      ]);
    }
  };

  const updateQty = (id: string, qty: number) => {
    if (qty <= 0) {
      onChangeCart(cartItems.filter((i) => i.id !== id));
    } else {
      onChangeCart(cartItems.map((i) => (i.id === id ? { ...i, quantity: qty } : i)));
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
    payload: {
      orderNo: string;
      branchId: 'branch1' | 'branch2';
      deliveryType: 'delivery' | 'pickup';
      preferredDate: string;
      preferredSlot: 'morning' | 'afternoon' | 'evening';
      paymentMethod: 'cod' | 'bank' | 'branch';
      customerName: string;
      customerPhone: string;
      customerAddress: string;
      items: BillLineItem[];
      totalAmount: number;
      notes: string;
      source: 'online_order' | 'whatsapp_order';
    }
  ): Promise<boolean> => {
    try {
      const branch = BRANCHES.find((b) => b.id === payload.branchId) || BRANCHES[0];
      const res = await fetch('/api/order-notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          branchLabel: branch.nameEn,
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
    const lines = [
      isUr ? '🌿 *نیا آن لائن آرڈر — اے ایچ گھاس اینڈ سائیلیج*' : '🌿 *New Online Order — A-H Grass & Silage*',
      `${isUr ? 'آرڈر نمبر' : 'Order No'}: *${order.orderNo}*`,
      `${isUr ? 'برانچ' : 'Branch'}: ${isUr ? branch.nameUr : branch.nameEn}`,
      `${isUr ? 'نام' : 'Customer Name'}: ${order.customerName}`,
      `${isUr ? 'فون نمبر' : 'Customer Phone'}: ${order.customerPhone}`,
      `${isUr ? 'طریقہ' : 'Fulfillment'}: ${order.deliveryType === 'delivery' ? (isUr ? 'فارم ڈلیوری' : 'Farm Delivery') : (isUr ? 'برانچ پک اپ' : 'Branch Pickup')}`,
      order.customerAddress ? `${isUr ? 'پتہ' : 'Delivery Address'}: ${order.customerAddress}` : '',
      `${isUr ? 'تاریخ اور وقت' : 'Date & Slot'}: ${order.preferredDate} (${slotLabel(order.preferredSlot)})`,
      `${isUr ? 'ادائیگی' : 'Payment'}: ${paymentLabel(order.paymentMethod)}`,
      '------------------------',
      ...order.items.map(
        (i) => `• ${i.name} [${i.unit}] × ${i.quantity} = ${formatPkr(i.quantity * i.rate)}`
      ),
      '------------------------',
      `*${isUr ? 'کل رقم' : 'Grand Total'}: ${formatPkr(order.totalAmount)}*`,
      order.notes ? `${isUr ? 'نوٹ' : 'Notes'}: ${order.notes}` : '',
    ].filter(Boolean);
    return lines.join('\n');
  };

  const buildCartWhatsAppText = () => {
    const lines = [
      isUr ? '🌿 *واٹس ایپ آرڈر — اے ایچ گھاس اینڈ سائیلیج*' : '🌿 *WhatsApp Order — A-H Grass & Silage*',
      `${isUr ? 'برانچ' : 'Branch'}: ${isUr ? selectedBranch.nameUr : selectedBranch.nameEn}`,
      customerName.trim() ? `${isUr ? 'نام' : 'Customer Name'}: ${customerName.trim()}` : '',
      customerPhone.trim() ? `${isUr ? 'فون نمبر' : 'Customer Phone'}: ${customerPhone.trim()}` : '',
      `${isUr ? 'طریقہ' : 'Fulfillment'}: ${deliveryType === 'delivery' ? (isUr ? 'فارم ڈلیوری' : 'Farm Delivery') : (isUr ? 'برانچ پک اپ' : 'Branch Pickup')}`,
      customerAddress.trim() ? `${isUr ? 'پتہ' : 'Delivery Address'}: ${customerAddress.trim()}` : '',
      `${isUr ? 'تاریخ اور وقت' : 'Date & Slot'}: ${preferredDate} (${slotLabel(preferredSlot)})`,
      `${isUr ? 'ادائیگی' : 'Payment'}: ${paymentLabel(paymentMethod)}`,
      '------------------------',
      ...cartItems.map(
        (i) => `• ${i.name} [${i.unit}] × ${i.quantity} = ${formatPkr(i.quantity * i.rate)}`
      ),
      '------------------------',
      `*${isUr ? 'کل رقم' : 'Grand Total'}: ${formatPkr(subtotal)}*`,
      notes.trim() ? `${isUr ? 'نوٹ' : 'Notes'}: ${notes.trim()}` : '',
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleWhatsAppCartClick = () => {
    const text = buildCartWhatsAppText();
    copyForOfficialWhatsApp(text);
    if (cartItems.length > 0) {
      void notifyOwnerByEmail({
        orderNo: generateOrderNo(),
        branchId,
        deliveryType,
        preferredDate,
        preferredSlot,
        paymentMethod,
        customerName: customerName.trim() || 'WhatsApp Customer',
        customerPhone: customerPhone.trim() || 'Sent via WhatsApp',
        customerAddress: customerAddress.trim(),
        items: cartItems,
        totalAmount: subtotal,
        notes: notes.trim(),
        source: 'whatsapp_order',
      });
    }
  };

  const copyForOfficialWhatsApp = (text: string) => {
    try {
      void navigator.clipboard?.writeText(text);
    } catch {
      // Ignore clipboard restrictions
    }
    onNotify(
      isUr
        ? 'آرڈر تفصیل کاپی ہو گئی — آفیشل واٹس ایپ کھل رہا ہے'
        : 'Order copied — opening official WhatsApp'
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (cartItems.length === 0) {
      setErrorMsg(isUr ? 'کم از کم ایک پروڈکٹ منتخب کریں۔' : 'Please add at least one fodder item.');
      return;
    }
    if (!customerName.trim()) {
      setErrorMsg(isUr ? 'براہ کرم اپنا نام لکھیں۔' : 'Please enter your name or farm name.');
      return;
    }
    if (customerPhone.replace(/[^\d]/g, '').length < 7) {
      setErrorMsg(isUr ? 'درست موبائل نمبر درج کریں۔' : 'Please enter a valid phone / WhatsApp number.');
      return;
    }

    setSubmitting(true);
    const order: CustomerOrder = {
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

    const [res, emailSent] = await Promise.all([
      createOrder(order),
      notifyOwnerByEmail({
        ...order,
        source: 'online_order',
      }),
    ]);
    setSubmitting(false);
    setEmailNotified(emailSent);
    if (!res.ok) {
      onNotify(
        isUr
          ? 'آرڈر محفوظ ہو گیا — واٹس ایپ پر بھی کنفرم کریں۔'
          : 'Order saved — tap WhatsApp below to send instantly.'
      );
    }
    setConfirmedOrder(order);
    onChangeCart([]);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerAddress('');
    setNotes('');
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
            {COPY.orderSub[lang]}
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
            <p>{confirmedOrder.customerName} ({confirmedOrder.customerPhone})</p>
            {emailNotified && (
              <p className="text-xs font-semibold text-[#147425]">
                {isUr
                  ? '✓ آرڈر کی ای میل اطلاع ہماری ٹیم کو بھیج دی گئی ہے'
                  : '✓ Order notification email sent to A-H Grass & Silage'}
              </p>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <a
              href={buildOfficialWhatsAppUrl(buildOrderMessageText(confirmedOrder))}
              target="_blank"
              rel="noreferrer"
              onClick={() => copyForOfficialWhatsApp(buildOrderMessageText(confirmedOrder))}
              className="btn-3d-green min-h-[48px] px-6 rounded-xl text-white text-sm font-bold inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>{isUr ? 'واٹس ایپ پر کنفرم کریں' : 'Confirm Order on WhatsApp'}</span>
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
          {/* Left: Product picker + Cart */}
          <div className="lg:col-span-7 space-y-5">
            <div className="card-3d rounded-3xl p-5 sm:p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#0b3a15]">
                {isUr ? '1. چارہ منتخب کریں' : '1. Choose Fodder Items'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {products.map((p) => {
                  const bundleSizes = getBundleSizes(p);
                  const isCustomWeight = Boolean(customWeightMode[p.id]);
                  const rawCustomKg = customWeightInput[p.id] ?? String(Math.max(CUSTOM_WEIGHT_MIN_KG, p.weightKg));
                  const parsedCustomKg = clampCustomWeightKg(Number(rawCustomKg) || CUSTOM_WEIGHT_MIN_KG);
                  const selectedWeight =
                    bundleSizes.length > 0
                      ? isCustomWeight
                        ? -1
                        : selectedBundleWeights[p.id] ?? bundleSizes[0].weightKg
                      : p.weightKg;
                  const activeVariant = isCustomWeight
                    ? resolveCustomWeightProduct(p, parsedCustomKg)
                    : bundleSizes.length > 0
                      ? resolveProductVariant(p, selectedWeight)
                      : p;
                  return (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-2xl bg-[#f6fbf3] border border-[#d5ecc9] space-y-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => addProduct(activeVariant)}
                        className="w-full text-start flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0b3a15] truncate">
                            {isUr ? p.nameUr : p.nameEn}
                          </p>
                          <p className="text-xs text-[#4b6a51]">
                            {formatPkr(activeVariant.pricePkr)} · {isUr ? activeVariant.unitUr : activeVariant.unitEn}
                          </p>
                        </div>
                        <span className="w-9 h-9 rounded-xl bg-[#147425] hover:bg-[#0e521b] text-white flex items-center justify-center shrink-0 transition-colors">
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </span>
                      </button>

                      {bundleSizes.length > 0 ? (
                        <div className="space-y-2">
                          <select
                            aria-label={isUr ? 'بنڈل سائز یا کسٹم وزن' : 'Bundle Size or Custom Weight'}
                            value={selectedWeight}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              if (val === -1) {
                                setCustomWeightMode((prev) => ({ ...prev, [p.id]: true }));
                                setCustomWeightInput((prev) => ({
                                  ...prev,
                                  [p.id]: prev[p.id] || '100',
                                }));
                              } else {
                                setCustomWeightMode((prev) => ({ ...prev, [p.id]: false }));
                                setSelectedBundleWeights((prev) => ({ ...prev, [p.id]: val }));
                              }
                            }}
                            className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#cde4c0] text-xs font-semibold text-[#0b3a15] cursor-pointer"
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
                                ? `کسٹم وزن (${CUSTOM_WEIGHT_MIN_KG}–${CUSTOM_WEIGHT_MAX_KG} کلو)`
                                : `Custom Weight (${CUSTOM_WEIGHT_MIN_KG}–${CUSTOM_WEIGHT_MAX_KG} kg)`}
                            </option>
                          </select>

                          {isCustomWeight && (
                            <div className="rounded-lg bg-white border border-[#cde4c0] p-2 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-[#35573c]">
                                  {isUr ? 'کسٹم وزن (36–1000 کلو)' : 'Custom kg (36–1000)'}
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
                                        [p.id]: e.target.value,
                                      }))
                                    }
                                    onBlur={() =>
                                      setCustomWeightInput((prev) => ({
                                        ...prev,
                                        [p.id]: String(parsedCustomKg),
                                      }))
                                    }
                                    className="w-20 h-8 px-2 rounded-md border border-[#cde4c0] font-mono text-xs font-bold text-[#0b3a15] text-center"
                                  />
                                  <span className="text-[11px] font-bold text-[#35573c]">kg</span>
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {[50, 100, 200, 500].map((preset) => (
                                  <button
                                    key={preset}
                                    type="button"
                                    onClick={() =>
                                      setCustomWeightInput((prev) => ({
                                        ...prev,
                                        [p.id]: String(preset),
                                      }))
                                    }
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border cursor-pointer ${
                                      parsedCustomKg === preset
                                        ? 'bg-[#0e521b] text-white border-[#0e521b]'
                                        : 'bg-[#f4faf1] text-[#0b3a15] border-[#cde4c0]'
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
                        <div className="space-y-1.5">
                          <div className="grid grid-cols-2 gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                setCustomWeightMode((prev) => ({ ...prev, [p.id]: false }))
                              }
                              className={`h-7 rounded-md text-[10px] font-semibold border cursor-pointer ${
                                !isCustomWeight
                                  ? 'bg-[#0e521b] text-white border-[#0e521b]'
                                  : 'bg-white text-[#35573c] border-[#cde4c0]'
                              }`}
                            >
                              {isUr ? `معیاری (${p.weightKg} کلو)` : `Std (${p.weightKg} kg)`}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCustomWeightMode((prev) => ({ ...prev, [p.id]: true }));
                                setCustomWeightInput((prev) => ({
                                  ...prev,
                                  [p.id]: prev[p.id] || String(Math.max(CUSTOM_WEIGHT_MIN_KG, p.weightKg)),
                                }));
                              }}
                              className={`h-7 rounded-md text-[10px] font-semibold border cursor-pointer ${
                                isCustomWeight
                                  ? 'bg-[#0e521b] text-white border-[#0e521b]'
                                  : 'bg-white text-[#35573c] border-[#cde4c0]'
                              }`}
                            >
                              {isUr ? 'کسٹم وزن' : 'Custom kg'}
                            </button>
                          </div>
                          {isCustomWeight && (
                            <div className="flex items-center justify-between gap-2 bg-white border border-[#cde4c0] rounded-lg px-2 py-1.5">
                              <span className="text-[10px] font-semibold text-[#35573c]">
                                {isUr ? '36–1000 کلو' : '36–1000 kg'}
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
                                      [p.id]: e.target.value,
                                    }))
                                  }
                                  onBlur={() =>
                                    setCustomWeightInput((prev) => ({
                                      ...prev,
                                      [p.id]: String(parsedCustomKg),
                                    }))
                                  }
                                  className="w-20 h-7 px-1.5 rounded border border-[#cde4c0] font-mono text-xs font-bold text-[#0b3a15] text-center"
                                />
                                <span className="text-[10px] font-bold text-[#35573c]">kg</span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card-3d rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#0b3a15] inline-flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-[#147425]" aria-hidden="true" />
                  <span>{isUr ? 'آپ کا آرڈر کارٹ' : 'Order Cart'}</span>
                </h2>
                <span className="text-xs font-mono tabular-nums text-[#4b6a51]">
                  {cartItems.length} {isUr ? 'آئٹمز' : 'items'}
                </span>
              </div>

              {cartItems.length === 0 ? (
                <p className="text-sm text-[#4b6a51] py-6 text-center">
                  {isUr
                    ? 'اوپر سے کوئی پروڈکٹ شامل کریں۔'
                    : 'Tap any product above to add it to your order.'}
                </p>
              ) : (
                <div className="space-y-4">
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
                          <p className="w-24 text-end font-mono tabular-nums text-sm font-bold text-[#0e521b]">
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

                  <a
                    href={buildOfficialWhatsAppUrl(buildCartWhatsAppText())}
                    target="_blank"
                    rel="noreferrer"
                    onClick={handleWhatsAppCartClick}
                    className="btn-3d-green w-full min-h-[46px] px-5 rounded-xl text-white text-sm font-bold inline-flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {isUr
                        ? 'کارٹ سیدھا آفیشل واٹس ایپ پر آرڈر کریں'
                        : 'Order Cart Directly on Official WhatsApp'}
                    </span>
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Right: Customer details & submit */}
          <div className="lg:col-span-5 card-3d rounded-3xl p-5 sm:p-6 space-y-4 lg:sticky lg:top-20">
            <h2 className="text-lg font-bold text-[#0b3a15]">
              {isUr ? '2. ڈلیوری اور رابطہ تفصیل' : '2. Delivery & Contact Details'}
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
                className={`min-h-[42px] rounded-xl text-xs font-semibold cursor-pointer ${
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
                className={`min-h-[42px] rounded-xl text-xs font-semibold cursor-pointer ${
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
                <span className="text-xs font-semibold text-[#35573c]">
                  {COPY.customerName[lang]} *
                </span>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm"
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
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] font-mono text-sm"
                />
              </label>

              {deliveryType === 'delivery' && (
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#35573c]">
                    {COPY.customerAddress[lang]}
                  </span>
                  <input
                    type="text"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder={isUr ? 'روڈ نمبر / باڑہ / علاقہ' : 'Road No. / Bara No. / Karachi Area'}
                    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm"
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
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#cde4c0] text-sm"
                />
              </label>
            </div>

            {errorMsg && (
              <p className="text-xs font-semibold text-[#9a2e1f]">{errorMsg}</p>
            )}

            <div className="pt-3 border-t border-[#e2f0da] space-y-1">
              <div className="flex justify-between text-base font-extrabold text-[#0b3a15]">
                <span>{COPY.grandTotal[lang]}</span>
                <span className="font-mono tabular-nums">{formatPkr(subtotal)}</span>
              </div>
              <p className="text-[11px] text-[#56745b]">
                {isUr
                  ? `کرایہ / ڈلیوری چارجز ${selectedBranch.labelUr} سے فون پر کنفرم کیے جائیں گے۔`
                  : `Final transport charges confirmed by ${selectedBranch.labelEn}.`}
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-3d-gold w-full min-h-[48px] px-5 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-60"
            >
              {submitting ? '...' : COPY.placeOrder[lang]}
            </button>

            <a
              href={
                cartItems.length > 0
                  ? buildOfficialWhatsAppUrl(buildCartWhatsAppText())
                  : OFFICIAL_WHATSAPP_URL
              }
              target="_blank"
              rel="noreferrer"
              onClick={() => {
                if (cartItems.length > 0) {
                  handleWhatsAppCartClick();
                }
              }}
              className="btn-3d-green w-full min-h-[46px] px-5 rounded-xl text-white font-bold text-sm inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{COPY.ctaWhatsApp[lang]}</span>
            </a>
          </div>
        </form>
      )}
    </div>
  );
}
