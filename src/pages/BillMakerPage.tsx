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
} from 'lucide-react';
import {
  BRANCHES,
  buildWhatsAppUrl,
  formatPkr,
  getBundleSizes,
  resolveProductVariant,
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
  { en: 'Bale', ur: 'بیل' },
  { en: 'Roll', ur: 'رول' },
  { en: 'Maund (40kg)', ur: 'من (40 کلو)' },
  { en: 'Kg', ur: 'کلو' },
  { en: 'Bundle', ur: 'بنڈل' },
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

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, row) => sum + row.quantity * row.rate, 0);
    const grandTotal = Math.max(0, subtotal - discount + deliveryCharge + previousBalance);
    const balanceDue = grandTotal - paidAmount;
    return { subtotal, grandTotal, balanceDue };
  }, [items, discount, deliveryCharge, previousBalance, paidAmount]);

  const addCatalogProduct = (product: ProductItem) => {
    const existing = items.find((row) => row.productId === product.id);
    if (existing) {
      onChangeItems(
        items.map((row) =>
          row.productId === product.id ? { ...row, quantity: row.quantity + 1 } : row
        )
      );
    } else {
      onChangeItems([
        ...items,
        {
          id: createUuid(),
          productId: product.id,
          name: isUr ? product.nameUr : product.nameEn,
          unit: isUr ? product.unitUr : product.unitEn,
          quantity: 1,
          rate: product.pricePkr,
        },
      ]);
    }
  };

  const addCustomRow = () => {
    onChangeItems([
      ...items,
      {
        id: createUuid(),
        name: isUr ? 'کسٹم آئٹم' : 'Custom Fodder Item',
        unit: isUr ? UNITS[0].ur : UNITS[0].en,
        quantity: 1,
        rate: 0,
      },
    ]);
  };

  const updateRow = (id: string, patch: Partial<BillLineItem>) => {
    onChangeItems(items.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const removeRow = (id: string) => {
    onChangeItems(items.filter((row) => row.id !== id));
  };

  const buildPlainTextReceipt = () => {
    const lines: string[] = [];
    lines.push(isUr ? '🌿 *اے ایچ گھاس اینڈ سائیلیج*' : '🌿 *A-H Grass & Silage*');
    lines.push(`${isUr ? selectedBranch.labelUr : selectedBranch.labelEn}: ${selectedBranch.phone}`);
    lines.push(`ahgrassandsilage.com`);
    lines.push('------------------------');
    lines.push(`${COPY.billNumber[lang]}: ${invoiceNo}`);
    lines.push(`${COPY.billDate[lang]}: ${billDate}`);
    if (customerName.trim()) lines.push(`${COPY.customerName[lang]}: ${customerName.trim()}`);
    if (customerAddress.trim()) lines.push(`${COPY.customerAddress[lang]}: ${customerAddress.trim()}`);
    lines.push('------------------------');
    for (const row of items) {
      lines.push(
        `• ${row.name} — ${row.quantity} × ${formatPkr(row.rate)} = ${formatPkr(row.quantity * row.rate)}`
      );
    }
    lines.push('------------------------');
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
            {COPY.billSub[lang]}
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
          {/* Branch & Invoice metadata */}
          <div className="card-3d rounded-3xl p-5 sm:p-6 space-y-4">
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

          {/* Quick add from catalog */}
          <div className="card-3d rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#0b3a15]">{COPY.addItemCatalog[lang]}</h2>
              <button
                type="button"
                onClick={addCustomRow}
                className="min-h-[38px] px-3 rounded-lg bg-[#ebf7e4] hover:bg-[#d7ecd0] text-[#0b3a15] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{COPY.addCustomItem[lang]}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {products.flatMap((p) => {
                const sizes = getBundleSizes(p);
                const list =
                  sizes.length > 0
                    ? sizes.map((s) => resolveProductVariant(p, s.weightKg))
                    : [p];
                return list.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => addCatalogProduct(variant)}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#f4faf1] hover:bg-[#e1f2d8] border border-[#cde4c0] text-xs font-semibold text-[#0b3a15] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#147425]" aria-hidden="true" />
                    <span>{isUr ? variant.nameUr : variant.nameEn}</span>
                    <span className="font-mono tabular-nums text-[#147425]">
                      {variant.pricePkr}
                    </span>
                  </button>
                ));
              })}
            </div>

            {/* Line items */}
            <div className="space-y-3 pt-2">
              {items.length === 0 ? (
                <p className="text-sm text-[#4b6a51] py-6 text-center bg-[#f6fbf3] rounded-2xl border border-dashed border-[#cde4c0]">
                  {isUr
                    ? 'اوپر سے کوئی چارہ منتخب کریں یا نئی آئٹم شامل کریں۔'
                    : 'Tap any fodder product above or add a custom item to start your bill.'}
                </p>
              ) : (
                items.map((row) => (
                  <div
                    key={row.id}
                    className="p-3.5 rounded-2xl bg-[#f6fbf3] border border-[#d8eccf] space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={row.name}
                        onChange={(e) => updateRow(row.id, { name: e.target.value })}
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

                    <div className="grid grid-cols-12 gap-2.5 items-center">
                      {/* Quantity stepper */}
                      <div className="col-span-5 sm:col-span-4 flex items-center bg-white border border-[#cde4c0] rounded-lg overflow-hidden h-10">
                        <button
                          type="button"
                          onClick={() => updateRow(row.id, { quantity: Math.max(0.5, row.quantity - 1) })}
                          aria-label="Decrease quantity"
                          className="w-9 h-full flex items-center justify-center text-[#0b3a15] hover:bg-[#ebf7e4] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={row.quantity}
                          onChange={(e) => updateRow(row.id, { quantity: Math.max(0, Number(e.target.value) || 0) })}
                          className="w-full text-center font-mono tabular-nums text-sm font-semibold text-[#0b3a15] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => updateRow(row.id, { quantity: row.quantity + 1 })}
                          aria-label="Increase quantity"
                          className="w-9 h-full flex items-center justify-center text-[#0b3a15] hover:bg-[#ebf7e4] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      {/* Unit */}
                      <select
                        value={row.unit}
                        onChange={(e) => updateRow(row.id, { unit: e.target.value })}
                        className="col-span-3 sm:col-span-3 h-10 px-2 rounded-lg bg-white border border-[#cde4c0] text-xs text-[#0b3a15]"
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

                      {/* Rate */}
                      <input
                        type="number"
                        min={0}
                        value={row.rate}
                        onChange={(e) => updateRow(row.id, { rate: Math.max(0, Number(e.target.value) || 0) })}
                        aria-label={COPY.itemRate[lang]}
                        className="col-span-4 sm:col-span-3 h-10 px-2.5 rounded-lg bg-white border border-[#cde4c0] font-mono tabular-nums text-sm text-[#0b3a15] text-end"
                      />

                      <p className="col-span-12 sm:col-span-2 text-end font-mono tabular-nums text-sm font-bold text-[#0e521b]">
                        {formatPkr(row.quantity * row.rate)}
                      </p>
                    </div>
                  </div>
                ))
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
        <div className="xl:col-span-5 space-y-4 xl:sticky xl:top-20">
          <div className="print-invoice card-3d rounded-3xl overflow-hidden bg-white">
            {/* Invoice Banner */}
            <div className="forest-arch-3d p-5 sm:p-6 text-white flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <BrandMark size={42} className="shrink-0" />
                <div>
                  <h2 className="text-lg font-extrabold leading-tight">{COPY.brandName[lang]}</h2>
                  <p className="text-xs text-[#ffe05a]">ahgrassandsilage.com</p>
                  <p className="text-xs text-white/85 pt-0.5">
                    {isUr ? selectedBranch.addressUr : selectedBranch.addressEn}
                  </p>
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
                    {customerPhone.trim() || selectedBranch.phone}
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
                {COPY.slogan[lang]} · 03055221857 | 03181199520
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
    </div>
  );
}
