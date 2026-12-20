import { useMemo, useState } from 'react';
import {
  Plus,
  Minus,
  Trash2,
  Printer,
  Save,
  Copy,
  MessageCircle,
  History,
  RotateCcw,
  Building2,
  Scale,
} from 'lucide-react';
import {
  BRANCHES,
  buildWhatsAppUrl,
  formatPkr,
  getProductPerKgRate,
  sanitizeWholeKg,
  type Lang,
  type ProductItem,
} from '../data/catalog.ts';
import { COPY } from '../data/translations.ts';
import {
  bumpInvoiceNo,
  getNextInvoiceNo,
  type BillLineItem,
  type SavedBill,
} from '../lib/storage.ts';
import { BrandMark } from '../components/BrandMark.tsx';

interface BillMakerPageProps {
  lang: Lang;
  products: ProductItem[];
  items: BillLineItem[];
  onChangeItems: (next: BillLineItem[]) => void;
  savedBills: SavedBill[];
  onSaveBill: (bill: SavedBill) => Promise<void>;
  onDeleteBill: (id: string) => Promise<void>;
  onNotify: (msg: string) => void;
}

const UNITS = [
  { en: 'Kg', ur: 'کلو' },
  { en: 'Bundle', ur: 'بنڈل' },
  { en: 'Bori', ur: 'بوری' },
  { en: 'Bag (36kg)', ur: 'بیگ (36 کلو)' },
  { en: 'Maund (40kg)', ur: 'من (40 کلو)' },
  { en: 'Bale', ur: 'بیل' },
  { en: 'Trolley', ur: 'ٹرالی' },
];

function createUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `bill-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

export function BillMakerPage({
  lang,
  products,
  items,
  onChangeItems,
  savedBills,
  onSaveBill,
  onDeleteBill,
  onNotify,
}: BillMakerPageProps) {
  const isUr = lang === 'ur';

  const [billId, setBillId] = useState<string>(() => createUuid());
  const [invoiceNo, setInvoiceNo] = useState<string>(() => getNextInvoiceNo());
  const [billDate, setBillDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [branchId, setBranchId] = useState<'branch1' | 'branch2'>('branch1');

  // Optional custom business header for other business owners making their own bills
  const [useCustomBusiness, setUseCustomBusiness] = useState(false);
  const [customBusinessName, setCustomBusinessName] = useState('');
  const [customBusinessPhone, setCustomBusinessPhone] = useState('');
  const [customBusinessAddress, setCustomBusinessAddress] = useState('');

  // Per-product custom weight (whole kg >= 1) and custom price/kg in the Quick Add picker
  const [pickerWeights, setPickerWeights] = useState<Record<string, string>>({});
  const [pickerRatesPerKg, setPickerRatesPerKg] = useState<Record<string, string>>({});

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [discount, setDiscount] = useState(0);
  const [deliveryCharge, setDeliveryCharge] = useState(0);
  const [previousBalance, setPreviousBalance] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [notes, setNotes] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  const selectedBranch = BRANCHES.find((b) => b.id === branchId) || BRANCHES[0];

  const activeHeader = {
    name:
      useCustomBusiness && customBusinessName.trim()
        ? customBusinessName.trim()
        : COPY.brandName[lang],
    phone:
      useCustomBusiness && customBusinessPhone.trim()
        ? customBusinessPhone.trim()
        : selectedBranch.phone,
    address:
      useCustomBusiness && customBusinessAddress.trim()
        ? customBusinessAddress.trim()
        : isUr
          ? selectedBranch.addressUr
          : selectedBranch.addressEn,
    isCustom: useCustomBusiness && Boolean(customBusinessName.trim()),
  };

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, row) => sum + row.quantity * row.rate, 0);
    const totalWeightKg = items.reduce(
      (sum, row) => sum + (row.weightKg ? row.weightKg * row.quantity : 0),
      0
    );
    const grandTotal = Math.max(0, subtotal - discount + deliveryCharge + previousBalance);
    const balanceDue = grandTotal - paidAmount;
    return { subtotal, totalWeightKg, grandTotal, balanceDue };
  }, [items, discount, deliveryCharge, previousBalance, paidAmount]);

  const addCatalogProductWithCustom = (product: ProductItem) => {
    const defaultKg = Math.max(1, Math.round(product.weightKg || 1));
    const defaultPerKg = Math.round(getProductPerKgRate(product) * 10) / 10;

    const weightKg = sanitizeWholeKg(pickerWeights[product.id] ?? defaultKg, 1, 10000);
    const rawRateStr = pickerRatesPerKg[product.id];
    const pricePerKg =
      rawRateStr !== undefined && rawRateStr !== ''
        ? Math.max(0, Number(rawRateStr) || 0)
        : defaultPerKg;
    const unitRate = Math.round(weightKg * pricePerKg);

    const variantKey = `${product.id}-${weightKg}kg-${pricePerKg}`;
    const existing = items.find((row) => row.productId === variantKey);
    if (existing) {
      onChangeItems(
        items.map((row) =>
          row.productId === variantKey ? { ...row, quantity: row.quantity + 1 } : row
        )
      );
      return;
    }

    const baseName = isUr ? product.nameUr : product.nameEn;
    onChangeItems([
      ...items,
      {
        id: createUuid(),
        productId: variantKey,
        name: `${baseName} (${weightKg} kg)`,
        unit: isUr
          ? `${weightKg} کلو · ${pricePerKg} روپے/کلو`
          : `${weightKg} kg · Rs. ${pricePerKg}/kg`,
        quantity: 1,
        rate: unitRate,
        weightKg,
        pricePerKg,
      },
    ]);
  };

  const addCustomRow = () => {
    onChangeItems([
      ...items,
      {
        id: createUuid(),
        name: isUr ? 'کسٹم آئٹم' : 'Custom Item',
        unit: isUr ? '1 کلو · 0 روپے/کلو' : '1 kg · Rs. 0/kg',
        quantity: 1,
        rate: 0,
        weightKg: 1,
        pricePerKg: 0,
      },
    ]);
  };

  const updateRow = (id: string, patch: Partial<BillLineItem>) => {
    onChangeItems(items.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const updateRowWeightOrPerKg = (
    row: BillLineItem,
    nextWeightKg: number,
    nextPricePerKg: number
  ) => {
    const cleanKg = sanitizeWholeKg(nextWeightKg, 1, 10000);
    const cleanPerKg = Math.max(0, Number.isFinite(nextPricePerKg) ? nextPricePerKg : 0);
    const nextRate = Math.round(cleanKg * cleanPerKg);
    updateRow(row.id, {
      weightKg: cleanKg,
      pricePerKg: cleanPerKg,
      rate: nextRate,
      unit: isUr
        ? `${cleanKg} کلو · ${cleanPerKg} روپے/کلو`
        : `${cleanKg} kg · Rs. ${cleanPerKg}/kg`,
    });
  };

  const removeRow = (id: string) => {
    onChangeItems(items.filter((row) => row.id !== id));
  };

  const buildPlainTextReceipt = () => {
    const lines: string[] = [];
    lines.push(`🌿 *${activeHeader.name}*`);
    lines.push(`${activeHeader.address}`);
    lines.push(`Phone: ${activeHeader.phone}`);
    if (!activeHeader.isCustom) lines.push('ahgrassandsilage.com');
    lines.push('------------------------');
    lines.push(`${COPY.billNumber[lang]}: ${invoiceNo}`);
    lines.push(`${COPY.billDate[lang]}: ${billDate}`);
    if (customerName.trim()) lines.push(`${COPY.customerName[lang]}: ${customerName.trim()}`);
    if (customerPhone.trim()) lines.push(`${COPY.customerPhone[lang]}: ${customerPhone.trim()}`);
    if (customerAddress.trim()) lines.push(`${COPY.customerAddress[lang]}: ${customerAddress.trim()}`);
    lines.push('------------------------');
    for (const row of items) {
      lines.push(
        `• ${row.name} [${row.unit}] — ${row.quantity} × ${formatPkr(row.rate)} = ${formatPkr(row.quantity * row.rate)}`
      );
    }
    lines.push('------------------------');
    if (totals.totalWeightKg > 0) {
      lines.push(`${isUr ? 'کل وزن' : 'Total Weight'}: ${totals.totalWeightKg.toLocaleString('en-PK')} kg`);
    }
    lines.push(`${COPY.subtotal[lang]}: ${formatPkr(totals.subtotal)}`);
    if (discount > 0) lines.push(`${COPY.discount[lang]}: -${formatPkr(discount)}`);
    if (deliveryCharge > 0) lines.push(`${COPY.deliveryCharge[lang]}: +${formatPkr(deliveryCharge)}`);
    if (previousBalance > 0) lines.push(`${COPY.previousBalance[lang]}: +${formatPkr(previousBalance)}`);
    lines.push(`*${COPY.grandTotal[lang]}: ${formatPkr(totals.grandTotal)}*`);
    if (paidAmount > 0) lines.push(`${COPY.paidAmount[lang]}: ${formatPkr(paidAmount)}`);
    lines.push(`*${COPY.balanceDue[lang]}: ${formatPkr(totals.balanceDue)}*`);
    if (notes.trim()) lines.push(`\n${COPY.billNotes[lang]}: ${notes.trim()}`);
    return lines.join('\n');
  };

  const handleSave = async () => {
    const record: SavedBill = {
      id: billId,
      invoiceNo,
      billDate,
      branchId,
      customerName: customerName.trim() || (isUr ? 'نقد گاہک' : 'Walk-in Customer'),
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      items,
      subtotal: totals.subtotal,
      discount,
      deliveryCharge,
      previousBalance,
      paidAmount,
      grandTotal: totals.grandTotal,
      balanceDue: totals.balanceDue,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };
    await onSaveBill(record);
    onNotify(COPY.billSavedToast[lang]);
  };

  const handleNewBill = () => {
    setBillId(createUuid());
    setInvoiceNo(bumpInvoiceNo());
    setBillDate(new Date().toISOString().slice(0, 10));
    setCustomerName('');
    setCustomerPhone('');
    setCustomerAddress('');
    setDiscount(0);
    setDeliveryCharge(0);
    setPreviousBalance(0);
    setPaidAmount(0);
    setNotes('');
    onChangeItems([]);
  };

  const handleLoadBill = (bill: SavedBill) => {
    setBillId(bill.id);
    setInvoiceNo(bill.invoiceNo);
    setBillDate(bill.billDate);
    setBranchId(bill.branchId);
    setCustomerName(bill.customerName);
    setCustomerPhone(bill.customerPhone);
    setCustomerAddress(bill.customerAddress);
    setDiscount(bill.discount);
    setDeliveryCharge(bill.deliveryCharge);
    setPreviousBalance(bill.previousBalance);
    setPaidAmount(bill.paidAmount);
    setNotes(bill.notes);
    onChangeItems(bill.items);
    setShowHistory(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainTextReceipt());
      onNotify(COPY.copiedToast[lang]);
    } catch {
      onNotify(isUr ? 'کاپی نہیں ہو سکا' : 'Could not copy receipt');
    }
  };

  const handleSendWhatsApp = () => {
    const cleanPhone = customerPhone.replace(/[^\d]/g, '');
    const target = cleanPhone
      ? cleanPhone.startsWith('0')
        ? `92${cleanPhone.slice(1)}`
        : cleanPhone
      : selectedBranch.whatsappDigits;
    window.open(buildWhatsAppUrl(target, buildPlainTextReceipt()), '_blank', 'noreferrer');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      {/* Header */}
      <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0b3a15]">
            {COPY.billHeading[lang]}
          </h1>
          <p className="text-sm sm:text-base text-[#3b5e42] max-w-2xl">
            {isUr
              ? 'کسی بھی بزنس یا ڈیری فارم کے لیے کسٹم وزن (1 کلو سے اوپر)، کسٹم ریٹ اور اپنے کاروبار کے نام کے ساتھ PDF بل اور واٹس ایپ رسید بنائیں۔'
              : 'Free invoice builder for fodder shops & dairy businesses — customize weight (1 kg steps), set your own price per kg or item rate, add your business name, and print or share on WhatsApp.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setShowHistory((s) => !s)}
            className="min-h-[44px] px-4 rounded-xl bg-white border border-[#cde4c0] hover:bg-[#ebf7e4] text-[#0b3a15] text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <History className="w-4 h-4 text-[#147425]" aria-hidden="true" />
            <span>
              {COPY.savedBills[lang]} ({savedBills.length})
            </span>
          </button>
          <button
            type="button"
            onClick={handleNewBill}
            className="min-h-[44px] px-4 rounded-xl bg-[#ebf7e4] hover:bg-[#d8eccd] text-[#0b3a15] text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#147425]" aria-hidden="true" />
            <span>{COPY.newBill[lang]}</span>
          </button>
        </div>
      </div>

      {/* Saved bills panel */}
      {showHistory && (
        <section className="no-print card-3d rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0b3a15]">{COPY.savedBills[lang]}</h2>
            <button
              type="button"
              onClick={() => setShowHistory(false)}
              className="text-xs font-semibold text-[#147425] cursor-pointer"
            >
              {isUr ? 'بند کریں' : 'Close'}
            </button>
          </div>
          {savedBills.length === 0 ? (
            <p className="text-sm text-[#4b6a51] py-4">{COPY.noSavedBills[lang]}</p>
          ) : (
            <div className="divide-y divide-[#e2f0da]">
              {savedBills.map((bill) => (
                <div
                  key={bill.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => handleLoadBill(bill)}
                    className="text-start flex-1 cursor-pointer hover:text-[#147425]"
                  >
                    <p className="text-sm font-bold text-[#0b3a15]">
                      {bill.invoiceNo} · {bill.customerName}
                    </p>
                    <p className="text-xs text-[#4b6a51] font-mono tabular-nums">
                      {bill.billDate} · {formatPkr(bill.grandTotal)}
                      {bill.balanceDue > 0 ? ` · Due ${formatPkr(bill.balanceDue)}` : ''}
                    </p>
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleLoadBill(bill)}
                      className="min-h-[38px] px-3 rounded-lg bg-[#ebf7e4] text-[#0b3a15] text-xs font-semibold cursor-pointer"
                    >
                      {isUr ? 'کھولیں' : 'Open'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteBill(bill.id)}
                      aria-label="Delete bill"
                      className="min-h-[38px] min-w-[38px] rounded-lg bg-red-50 text-red-700 hover:bg-red-100 inline-flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Invoice Editor */}
        <div className="no-print xl:col-span-7 space-y-5">
          {/* Business Header & Customer Info */}
          <div className="card-3d rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#147425] inline-flex items-center gap-1.5">
                <Building2 className="w-4 h-4" aria-hidden="true" />
                <span>{isUr ? 'بل ہیڈر / کاروبار منتخب کریں' : 'Bill Header / Business Profile'}</span>
              </p>
              <button
                type="button"
                onClick={() => setUseCustomBusiness((v) => !v)}
                className={`h-8 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  useCustomBusiness
                    ? 'bg-[#0e521b] text-white border-[#0e521b]'
                    : 'bg-[#ebf7e4] text-[#0b3a15] border-[#cde4c0] hover:bg-[#d7ecd0]'
                }`}
              >
                {useCustomBusiness
                  ? isUr
                    ? '✓ اپنا کاروبار فعال ہے'
                    : '✓ Using My Business Name'
                  : isUr
                    ? 'اپنے کاروبار کا نام استعمال کریں'
                    : 'Use My Own Business Name'}
              </button>
            </div>

            {useCustomBusiness ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#f4faf1] border border-[#cde4c0]">
                <label className="space-y-1">
                  <span className="text-xs font-semibold text-[#35573c]">
                    {isUr ? 'آپ کے کاروبار کا نام' : 'Your Business / Shop Name'}
                  </span>
                  <input
                    type="text"
                    value={customBusinessName}
                    onChange={(e) => setCustomBusinessName(e.target.value)}
                    placeholder={isUr ? 'مثال: بسم اللہ ڈیری اینڈ چارہ' : 'e.g. Bismillah Dairy & Fodder'}
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#cde4c0] text-sm text-[#0b3a15]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-semibold text-[#35573c]">
                    {isUr ? 'آپ کا فون نمبر' : 'Your Business Phone'}
                  </span>
                  <input
                    type="tel"
                    dir="ltr"
                    value={customBusinessPhone}
                    onChange={(e) => setCustomBusinessPhone(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#cde4c0] font-mono text-sm text-[#0b3a15]"
                  />
                </label>
                <label className="sm:col-span-2 space-y-1">
                  <span className="text-xs font-semibold text-[#35573c]">
                    {isUr ? 'آپ کے کاروبار کا پتہ' : 'Your Business Address'}
                  </span>
                  <input
                    type="text"
                    value={customBusinessAddress}
                    onChange={(e) => setCustomBusinessAddress(e.target.value)}
                    placeholder={isUr ? 'دکان / فارم کا پتہ' : 'Shop / Farm Address, City'}
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#cde4c0] text-sm text-[#0b3a15]"
                  />
                </label>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {BRANCHES.map((branch) => {
                  const active = branchId === branch.id;
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      onClick={() => setBranchId(branch.id)}
                      className={`min-h-[48px] px-4 py-2.5 rounded-xl text-start border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0e521b] border-[#0e521b] text-white'
                          : 'bg-[#f6fbf3] border-[#d5ecc9] text-[#0b3a15] hover:bg-[#ebf7e4]'
                      }`}
                    >
                      <p className="text-xs opacity-85">{isUr ? branch.labelUr : branch.labelEn}</p>
                      <p className="text-sm font-bold font-mono tabular-nums" dir="ltr">
                        {branch.phone}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">{COPY.billNumber[lang]}</span>
                <input
                  type="text"
                  value={invoiceNo}
                  onChange={(e) => setInvoiceNo(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm text-[#0b3a15] focus:outline-none focus:ring-2 focus:ring-[#26942a]"
                />
              </label>

              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">{COPY.billDate[lang]}</span>
                <input
                  type="date"
                  value={billDate}
                  onChange={(e) => setBillDate(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm text-[#0b3a15] focus:outline-none focus:ring-2 focus:ring-[#26942a]"
                />
              </label>

              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">{COPY.customerName[lang]}</span>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={isUr ? 'مثال: حاجی احمد ڈیری فارم' : 'e.g. Haji Ahmed Dairy Farm'}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm text-[#0b3a15] focus:outline-none focus:ring-2 focus:ring-[#26942a]"
                />
              </label>

              <label className="space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">{COPY.customerPhone[lang]}</span>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="03XX-XXXXXXX"
                  dir="ltr"
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm text-[#0b3a15] focus:outline-none focus:ring-2 focus:ring-[#26942a]"
                />
              </label>

              <label className="sm:col-span-2 space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">{COPY.customerAddress[lang]}</span>
                <input
                  type="text"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder={isUr ? 'روڈ نمبر / باڑہ نمبر / علاقہ' : 'Road No. / Bara No. / Area'}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm text-[#0b3a15] focus:outline-none focus:ring-2 focus:ring-[#26942a]"
                />
              </label>
            </div>
          </div>

          {/* Quick Add Products with Custom Weight (1 kg steps) & Custom Price/kg */}
          <div className="card-3d rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#0b3a15] inline-flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-[#147425]" aria-hidden="true" />
                  <span>
                    {isUr
                      ? 'پروڈکٹ شامل کریں (کسٹم وزن اور کسٹم ریٹ)'
                      : 'Add Products (Custom Weight & Custom Price)'}
                  </span>
                </h2>
                <p className="text-xs text-[#4b6a51]">
                  {isUr
                    ? 'کسی بھی پروڈکٹ کا وزن (1 کلو سے شروع، بغیر اعشاریہ) اور فی کلو ریٹ اپنی مرضی سے سیٹ کر کے بل میں شامل کریں۔'
                    : 'Set any whole-kg weight (min 1 kg, no decimals) and your own Rs./kg price for any product before adding.'}
                </p>
              </div>
              <button
                type="button"
                onClick={addCustomRow}
                className="min-h-[38px] px-3.5 rounded-xl bg-[#ebf7e4] hover:bg-[#d7ecd0] border border-[#cde4c0] text-[#0b3a15] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#147425]" aria-hidden="true" />
                <span>{COPY.addCustomItem[lang]}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {products.map((p) => {
                const defaultKg = Math.max(1, Math.round(p.weightKg || 1));
                const defaultPerKg = Math.round(getProductPerKgRate(p) * 10) / 10;
                const weightStr = pickerWeights[p.id] ?? String(defaultKg);
                const weightKg = sanitizeWholeKg(weightStr, 1, 10000);
                const rateStr = pickerRatesPerKg[p.id] ?? String(defaultPerKg);
                const perKg = Math.max(0, Number(rateStr) || 0);
                const linePreview = Math.round(weightKg * perKg);

                return (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-2xl bg-[#f6fbf3] border border-[#d5ecc9] space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-[#0b3a15] leading-snug">
                        {isUr ? p.nameUr : p.nameEn}
                      </p>
                      <span className="text-xs font-extrabold font-mono tabular-nums text-[#147425] bg-white border border-[#cde4c0] px-2 py-0.5 rounded-md whitespace-nowrap">
                        {formatPkr(linePreview)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-1">
                        <span className="text-[10px] font-semibold text-[#4b6a51]">
                          {isUr ? 'وزن (کلو)' : 'Weight (kg)'}
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          dir="ltr"
                          value={weightStr}
                          onChange={(e) => {
                            const digits = e.target.value.replace(/[^\d]/g, '');
                            setPickerWeights((prev) => ({ ...prev, [p.id]: digits }));
                          }}
                          onBlur={() =>
                            setPickerWeights((prev) => ({
                              ...prev,
                              [p.id]: String(sanitizeWholeKg(weightStr, 1, 10000)),
                            }))
                          }
                          className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#cde4c0] font-mono text-xs font-bold text-[#0b3a15]"
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="text-[10px] font-semibold text-[#4b6a51]">
                          {isUr ? 'ریٹ (روپے/کلو)' : 'Price (Rs./kg)'}
                        </span>
                        <input
                          type="number"
                          min={0}
                          step="any"
                          dir="ltr"
                          value={rateStr}
                          onChange={(e) =>
                            setPickerRatesPerKg((prev) => ({ ...prev, [p.id]: e.target.value }))
                          }
                          className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#cde4c0] font-mono text-xs font-bold text-[#0b3a15]"
                        />
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={() => addCatalogProductWithCustom(p)}
                      className="btn-3d-green w-full min-h-[38px] px-3 rounded-xl text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {isUr
                          ? `بل میں شامل کریں (${weightKg} کلو)`
                          : `Add to Bill (${weightKg} kg)`}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Line items editor */}
            <div className="space-y-3 pt-2">
              {items.length === 0 ? (
                <p className="text-sm text-[#4b6a51] py-6 text-center bg-[#f6fbf3] rounded-2xl border border-dashed border-[#cde4c0]">
                  {isUr
                    ? 'اوپر سے کوئی چارہ منتخب کریں یا کسٹم آئٹم شامل کریں۔'
                    : 'Add any product above with custom weight & price, or tap Add Custom Item.'}
                </p>
              ) : (
                items.map((row) => {
                  const rowKg = row.weightKg ?? 0;
                  const rowPerKg = row.pricePerKg ?? (rowKg > 0 ? Math.round((row.rate / rowKg) * 10) / 10 : 0);
                  return (
                    <div
                      key={row.id}
                      className="p-3.5 rounded-2xl bg-[#f6fbf3] border border-[#d8eccf] space-y-3"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={row.name}
                          onChange={(e) => updateRow(row.id, { name: e.target.value })}
                          placeholder={isUr ? 'آئٹم کا نام' : 'Item Name'}
                          className="flex-1 h-10 px-3 rounded-lg bg-white border border-[#cde4c0] text-sm font-semibold text-[#0b3a15]"
                        />
                        <button
                          type="button"
                          onClick={() => removeRow(row.id)}
                          aria-label="Remove item"
                          className="min-h-[40px] min-w-[40px] rounded-lg bg-white border border-[#e3d2d2] text-red-700 hover:bg-red-50 inline-flex items-center justify-center cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      {/* Weight (kg) + Price/kg calculator strip for every line item */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-end">
                        <label className="space-y-1">
                          <span className="text-[10px] font-semibold text-[#4b6a51]">
                            {isUr ? 'وزن (کلو · مکمل عدد)' : 'Weight (kg · whole)'}
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            dir="ltr"
                            value={rowKg > 0 ? String(rowKg) : ''}
                            placeholder="kg"
                            onChange={(e) => {
                              const digits = e.target.value.replace(/[^\d]/g, '');
                              if (!digits) {
                                updateRow(row.id, { weightKg: undefined });
                                return;
                              }
                              updateRowWeightOrPerKg(row, Number.parseInt(digits, 10), rowPerKg);
                            }}
                            className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#cde4c0] font-mono text-xs font-bold text-[#0b3a15]"
                          />
                        </label>

                        <label className="space-y-1">
                          <span className="text-[10px] font-semibold text-[#4b6a51]">
                            {isUr ? 'ریٹ / کلو (Rs)' : 'Price / kg (Rs)'}
                          </span>
                          <input
                            type="number"
                            min={0}
                            step="any"
                            dir="ltr"
                            value={row.pricePerKg ?? ''}
                            placeholder="Rs/kg"
                            onChange={(e) => {
                              const val = Math.max(0, Number(e.target.value) || 0);
                              const effectiveKg = rowKg > 0 ? rowKg : 1;
                              updateRowWeightOrPerKg(row, effectiveKg, val);
                            }}
                            className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#cde4c0] font-mono text-xs font-bold text-[#0b3a15]"
                          />
                        </label>

                        <label className="space-y-1">
                          <span className="text-[10px] font-semibold text-[#4b6a51]">
                            {isUr ? 'تعداد (Qty)' : 'Quantity'}
                          </span>
                          <div className="flex items-center bg-white border border-[#cde4c0] rounded-lg overflow-hidden h-9">
                            <button
                              type="button"
                              onClick={() => updateRow(row.id, { quantity: Math.max(1, row.quantity - 1) })}
                              aria-label="Decrease quantity"
                              className="w-8 h-full flex items-center justify-center text-[#0b3a15] hover:bg-[#ebf7e4] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <input
                              type="text"
                              inputMode="numeric"
                              dir="ltr"
                              value={String(row.quantity)}
                              onChange={(e) => {
                                const digits = e.target.value.replace(/[^\d]/g, '');
                                updateRow(row.id, { quantity: Math.max(1, Number.parseInt(digits || '1', 10)) });
                              }}
                              className="w-full text-center font-mono tabular-nums text-xs font-bold text-[#0b3a15] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => updateRow(row.id, { quantity: row.quantity + 1 })}
                              aria-label="Increase quantity"
                              className="w-8 h-full flex items-center justify-center text-[#0b3a15] hover:bg-[#ebf7e4] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </div>
                        </label>

                        <label className="space-y-1">
                          <span className="text-[10px] font-semibold text-[#4b6a51]">
                            {isUr ? 'کسٹم فی آئٹم قیمت (Rs)' : 'Custom Item Rate (Rs)'}
                          </span>
                          <input
                            type="number"
                            min={0}
                            dir="ltr"
                            value={row.rate}
                            onChange={(e) =>
                              updateRow(row.id, { rate: Math.max(0, Number(e.target.value) || 0) })
                            }
                            aria-label={COPY.itemRate[lang]}
                            className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#cde4c0] font-mono tabular-nums text-xs font-bold text-[#0b3a15] text-end"
                          />
                        </label>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#e2f0da]">
                        <select
                          value={row.unit}
                          onChange={(e) => updateRow(row.id, { unit: e.target.value })}
                          className="h-8 px-2 rounded-lg bg-white border border-[#cde4c0] text-[11px] text-[#35573c]"
                        >
                          <option value={row.unit}>{row.unit}</option>
                          {UNITS.map((u) => {
                            const label = isUr ? u.ur : u.en;
                            if (label === row.unit) return null;
                            return (
                              <option key={u.en} value={label}>
                                {label}
                              </option>
                            );
                          })}
                        </select>
                        <p className="font-mono tabular-nums text-sm font-extrabold text-[#0e521b]">
                          {isUr ? 'کل: ' : 'Total: '}
                          {formatPkr(row.quantity * row.rate)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Charges & notes */}
          <div className="card-3d rounded-3xl p-5 sm:p-6 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <label className="space-y-1">
              <span className="text-xs font-semibold text-[#35573c]">{COPY.discount[lang]}</span>
              <input
                type="number"
                min={0}
                value={discount}
                onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
                className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm text-[#0b3a15]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-semibold text-[#35573c]">{COPY.deliveryCharge[lang]}</span>
              <input
                type="number"
                min={0}
                value={deliveryCharge}
                onChange={(e) => setDeliveryCharge(Math.max(0, Number(e.target.value) || 0))}
                className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm text-[#0b3a15]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-semibold text-[#35573c]">{COPY.previousBalance[lang]}</span>
              <input
                type="number"
                min={0}
                value={previousBalance}
                onChange={(e) => setPreviousBalance(Math.max(0, Number(e.target.value) || 0))}
                className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm text-[#0b3a15]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-semibold text-[#35573c]">{COPY.paidAmount[lang]}</span>
              <input
                type="number"
                min={0}
                value={paidAmount}
                onChange={(e) => setPaidAmount(Math.max(0, Number(e.target.value) || 0))}
                className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm text-[#0b3a15]"
              />
            </label>
            <label className="col-span-2 sm:col-span-4 space-y-1">
              <span className="text-xs font-semibold text-[#35573c]">{COPY.billNotes[lang]}</span>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={isUr ? 'ڈلیوری ٹائم یا ادائیگی کی تفصیل...' : 'Delivery time, vehicle number, or payment note...'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#cde4c0] text-sm text-[#0b3a15]"
              />
            </label>
          </div>
        </div>

        {/* Right: Printable Receipt Preview & Actions */}
        <div id="bill-preview-section" className="xl:col-span-5 space-y-4 xl:sticky xl:top-20 scroll-mt-20">
          <div className="print-invoice card-3d rounded-3xl overflow-hidden bg-white">
            {/* Invoice Banner */}
            <div className="forest-arch-3d p-5 sm:p-6 text-white flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                {!activeHeader.isCustom && <BrandMark size={42} className="shrink-0" />}
                <div>
                  <h2 className="text-lg font-extrabold leading-tight">{activeHeader.name}</h2>
                  <p className="text-xs text-[#ffe05a] font-mono" dir="ltr">
                    {activeHeader.isCustom ? activeHeader.phone : 'ahgrassandsilage.com'}
                  </p>
                  <p className="text-xs text-white/85 pt-0.5">{activeHeader.address}</p>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs pb-3 border-b border-[#e2f0da]">
                <div>
                  <p className="text-[#56745b]">{COPY.billNumber[lang]}</p>
                  <p className="font-mono tabular-nums font-bold text-[#0b3a15] text-sm">{invoiceNo}</p>
                </div>
                <div className="text-end">
                  <p className="text-[#56745b]">{COPY.billDate[lang]}</p>
                  <p className="font-mono tabular-nums font-semibold text-[#0b3a15] text-sm">{billDate}</p>
                </div>
                <div>
                  <p className="text-[#56745b]">{COPY.customerName[lang]}</p>
                  <p className="font-semibold text-[#0b3a15]">
                    {customerName.trim() || (isUr ? 'نقد گاہک' : 'Walk-in Customer')}
                  </p>
                </div>
                <div className="text-end">
                  <p className="text-[#56745b]">{COPY.customerPhone[lang]}</p>
                  <p className="font-mono tabular-nums text-[#0b3a15]" dir="ltr">
                    {customerPhone.trim() || activeHeader.phone}
                  </p>
                </div>
                {customerAddress.trim() && (
                  <div className="col-span-2">
                    <p className="text-[#56745b]">{COPY.customerAddress[lang]}</p>
                    <p className="text-[#0b3a15]">{customerAddress.trim()}</p>
                  </div>
                )}
              </div>

              {/* Items table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#d7eacb] text-[#4b6a51]">
                      <th className="py-2 text-start font-semibold">{COPY.itemName[lang]}</th>
                      <th className="py-2 text-center font-semibold">{COPY.itemQty[lang]}</th>
                      <th className="py-2 text-end font-semibold">{COPY.itemRate[lang]}</th>
                      <th className="py-2 text-end font-semibold">{COPY.itemTotal[lang]}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef6ea]">
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-[#68846d]">
                          {isUr ? 'ابھی کوئی آئٹم شامل نہیں' : 'No items added yet'}
                        </td>
                      </tr>
                    ) : (
                      items.map((row) => (
                        <tr key={row.id}>
                          <td className="py-2.5 pe-2">
                            <p className="font-semibold text-[#0b3a15]">{row.name}</p>
                            <p className="text-[11px] text-[#5a7960]">{row.unit}</p>
                          </td>
                          <td className="py-2.5 text-center font-mono tabular-nums text-[#0b3a15]">
                            {row.quantity}
                          </td>
                          <td className="py-2.5 text-end font-mono tabular-nums text-[#0b3a15]">
                            {row.rate.toLocaleString('en-PK')}
                          </td>
                          <td className="py-2.5 text-end font-mono tabular-nums font-bold text-[#0b3a15]">
                            {(row.quantity * row.rate).toLocaleString('en-PK')}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Totals breakdown */}
              <div className="pt-3 border-t border-[#d7eacb] space-y-2 text-sm">
                {totals.totalWeightKg > 0 && (
                  <div className="flex justify-between text-xs text-[#4b6a51]">
                    <span>{isUr ? 'کل وزن' : 'Total Weight'}</span>
                    <span className="font-mono font-bold tabular-nums">
                      {totals.totalWeightKg.toLocaleString('en-PK')} kg
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#3c5e42]">
                  <span>{COPY.subtotal[lang]}</span>
                  <span className="font-mono tabular-nums">{formatPkr(totals.subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#3c5e42]">
                    <span>{COPY.discount[lang]}</span>
                    <span className="font-mono tabular-nums">-{formatPkr(discount)}</span>
                  </div>
                )}
                {deliveryCharge > 0 && (
                  <div className="flex justify-between text-[#3c5e42]">
                    <span>{COPY.deliveryCharge[lang]}</span>
                    <span className="font-mono tabular-nums">+{formatPkr(deliveryCharge)}</span>
                  </div>
                )}
                {previousBalance > 0 && (
                  <div className="flex justify-between text-[#3c5e42]">
                    <span>{COPY.previousBalance[lang]}</span>
                    <span className="font-mono tabular-nums">+{formatPkr(previousBalance)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-[#d7eacb] text-base font-extrabold text-[#0b3a15]">
                  <span>{COPY.grandTotal[lang]}</span>
                  <span className="font-mono tabular-nums">{formatPkr(totals.grandTotal)}</span>
                </div>
                <div className="flex justify-between text-[#3c5e42]">
                  <span>{COPY.paidAmount[lang]}</span>
                  <span className="font-mono tabular-nums">{formatPkr(paidAmount)}</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-[#ebf7e4] text-[#0b3a15] font-extrabold">
                  <span>{COPY.balanceDue[lang]}</span>
                  <span className="font-mono tabular-nums">{formatPkr(totals.balanceDue)}</span>
                </div>
              </div>

              {notes.trim() && (
                <p className="text-xs text-[#4b6a51] pt-1">
                  <strong className="text-[#0b3a15]">{COPY.billNotes[lang]}:</strong> {notes}
                </p>
              )}

              <p className="text-[11px] text-center text-[#5c7861] pt-2 border-t border-[#eef6ea]">
                {activeHeader.isCustom
                  ? `${activeHeader.name} · ${activeHeader.phone}`
                  : `${COPY.slogan[lang]} · 03055221857 | 03181199520`}
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="no-print grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleSendWhatsApp}
              className="btn-3d-green col-span-2 min-h-[48px] px-5 rounded-xl text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{COPY.sendBillWa[lang]}</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="btn-3d-gold min-h-[46px] px-4 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{COPY.saveBill[lang]}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[46px] px-4 rounded-xl bg-white border border-[#cde4c0] hover:bg-[#ebf7e4] text-[#0b3a15] font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[#147425] shrink-0" aria-hidden="true" />
              <span>{COPY.printBill[lang]}</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="col-span-2 min-h-[44px] px-4 rounded-xl bg-[#ebf7e4] hover:bg-[#d8eccd] text-[#0b3a15] font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Copy className="w-4 h-4 text-[#147425] shrink-0" aria-hidden="true" />
              <span>{COPY.copyReceipt[lang]}</span>
            </button>
          </div>
        </div>
      </div>
      {/* Mobile Sticky Bill Summary & Preview Bar */}
      {items.length > 0 && (
        <div className="no-print xl:hidden fixed bottom-[68px] inset-x-3 z-30">
          <div className="forest-arch-3d rounded-2xl px-4 py-2.5 text-white shadow-2xl border border-[#77d442]/35 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] text-[#ffe05a] font-semibold truncate">
                {items.length} {isUr ? 'آئٹمز' : 'item(s)'}
                {totals.totalWeightKg > 0
                  ? ` · ${totals.totalWeightKg.toLocaleString('en-PK')} kg`
                  : ''}
              </p>
              <p className="text-base font-extrabold font-mono tabular-nums leading-tight">
                {formatPkr(totals.grandTotal)}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById('bill-preview-section')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="btn-3d-gold min-h-[40px] px-4 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer"
            >
              {isUr ? 'بل دیکھیں / بھیجیں ↓' : 'Preview / Send ↓'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
