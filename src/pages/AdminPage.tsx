import { useCallback, useEffect, useState } from 'react';
import {
  Lock,
  LogOut,
  Save,
  RefreshCw,
  MessageCircle,
  FileText,
  Trash2,
  ShieldCheck,
} from 'lucide-react';
import {
  BRANCHES,
  buildWhatsAppUrl,
  formatPkr,
  type Lang,
  type MandiRateItem,
  type ProductItem,
} from '../data/catalog.ts';
import { COPY } from '../data/translations.ts';
import {
  saveMandiRateLocal,
  saveProductLocal,
  updateOrderStatusLocal,
  type BillLineItem,
  type CustomerOrder,
  type OrderStatus,
  type SavedBill,
} from '../lib/storage.ts';

interface AdminPageProps {
  lang: Lang;
  products: ProductItem[];
  mandiRates: MandiRateItem[];
  savedBills: SavedBill[];
  onRefreshData: () => Promise<void>;
  onDeleteBill: (id: string) => Promise<void>;
  onConvertOrderToBill: (order: CustomerOrder) => void;
  onNotify: (msg: string) => void;
}

type AdminTab = 'mandi' | 'products' | 'orders' | 'bills';

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

function mapOrderRow(row: Record<string, unknown>): CustomerOrder {
  return {
    id: String(row.id),
    orderNo: String(row.order_no),
    branchId: row.branch_id === 'branch2' ? 'branch2' : 'branch1',
    deliveryType: row.delivery_type === 'pickup' ? 'pickup' : 'delivery',
    preferredDate: String(row.preferred_date),
    preferredSlot: (row.preferred_slot || 'morning') as CustomerOrder['preferredSlot'],
    paymentMethod: (row.payment_method || 'cod') as CustomerOrder['paymentMethod'],
    customerName: String(row.customer_name || ''),
    customerPhone: String(row.customer_phone || ''),
    customerAddress: String(row.customer_address || ''),
    items: Array.isArray(row.items) ? (row.items as BillLineItem[]) : [],
    subtotal: Number(row.subtotal) || 0,
    deliveryCharge: Number(row.delivery_charge) || 0,
    totalAmount: Number(row.total_amount) || 0,
    notes: String(row.notes || ''),
    status: (row.status || 'pending') as OrderStatus,
    createdAt: String(row.created_at),
  };
}

export function AdminPage({
  lang,
  products,
  mandiRates,
  savedBills,
  onRefreshData,
  onDeleteBill,
  onConvertOrderToBill,
  onNotify,
}: AdminPageProps) {
  const isUr = lang === 'ur';

  // Bearer session token stays strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminId, setAdminId] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<{
    configured: boolean;
    claimed: boolean;
    supabaseServiceConnected: boolean;
  } | null>(null);

  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [tab, setTab] = useState<AdminTab>('mandi');
  const [draftMandi, setDraftMandi] = useState<MandiRateItem[]>(mandiRates);
  const [draftProducts, setDraftProducts] = useState<ProductItem[]>(products);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    setDraftMandi(mandiRates);
  }, [mandiRates]);

  useEffect(() => {
    setDraftProducts(products);
  }, [products]);

  useEffect(() => {
    void fetch('/api/admin/auth')
      .then((res) => res.json())
      .then((data) => {
        setAuthStatus({
          configured: Boolean(data.configured),
          claimed: Boolean(data.claimed),
          supabaseServiceConnected: Boolean(data.supabaseServiceConnected),
        });
      })
      .catch(() => {
        setAuthStatus({
          configured: false,
          claimed: false,
          supabaseServiceConnected: false,
        });
      });
  }, []);

  const fetchOrders = useCallback(async (token: string) => {
    try {
      const res = await fetch('/api/admin/data?resource=orders', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setAdminToken(null);
        setAdminId(null);
        return;
      }
      const payload = (await res.json()) as {
        ok?: boolean;
        supabaseSynced?: boolean;
        data?: Record<string, unknown>[];
      };
      if (payload.ok && payload.supabaseSynced && Array.isArray(payload.data)) {
        setOrders(payload.data.map(mapOrderRow));
      } else {
        // Preview local fallback when server-side Supabase service role key isn't configured yet
        try {
          const raw = localStorage.getItem('ah_grass_orders_v1');
          setOrders(raw ? (JSON.parse(raw) as CustomerOrder[]) : []);
        } catch {
          setOrders([]);
        }
      }
    } catch {
      setOrders([]);
    }
  }, []);

  useEffect(() => {
    if (adminToken) {
      void fetchOrders(adminToken);
    }
  }, [adminToken, fetchOrders]);

  const needsSetup = authStatus !== null && !authStatus.configured && !authStatus.claimed;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (needsSetup && password !== confirmPassword) {
      setAuthError(isUr ? 'پاس ورڈ ایک جیسے نہیں ہیں۔' : 'Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: needsSetup ? 'setup' : 'login',
          id: loginId.trim(),
          password,
        }),
      });
      const payload = (await res.json()) as {
        ok?: boolean;
        token?: string;
        adminId?: string;
        error?: string;
        code?: string;
      };
      if (!res.ok || !payload.ok || !payload.token) {
        setAuthError(payload.error || (isUr ? 'لاگ ان ناکام ہو گیا۔' : 'Sign-in failed.'));
        return;
      }
      setAdminToken(payload.token);
      setAdminId(payload.adminId || loginId.trim());
      setPassword('');
      setConfirmPassword('');
      setAuthStatus((prev) => (prev ? { ...prev, claimed: true } : prev));
      onNotify(
        isUr ? 'ایڈمن پینل میں خوش آمدید' : 'Signed in to Owner Admin Panel'
      );
    } catch {
      setAuthError(
        isUr ? 'سرور سے رابطہ نہیں ہو سکا۔' : 'Unable to reach admin auth server.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = () => {
    setAdminToken(null);
    setAdminId(null);
    setOrders([]);
  };

  const handleSaveMandiRow = async (row: MandiRateItem) => {
    if (!adminToken) return;
    setSavingId(row.id);
    try {
      const res = await fetch('/api/admin/data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ action: 'upsert_mandi_rate', rate: row }),
      });
      if (res.status === 401) {
        handleSignOut();
        return;
      }
      const payload = (await res.json()) as { ok?: boolean; error?: string; supabaseSynced?: boolean };
      if (!res.ok || !payload.ok) {
        onNotify(payload.error || 'Could not update rate');
        return;
      }
      saveMandiRateLocal(row);
      await onRefreshData();
      onNotify(
        isUr
          ? `${row.nameUr} اپ ڈیٹ ہو گیا: ${formatPkr(row.ratePkr)}`
          : `Updated ${row.nameEn}: ${formatPkr(row.ratePkr)}${
              payload.supabaseSynced ? '' : ' (saved locally)'
            }`
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveProductRow = async (row: ProductItem) => {
    if (!adminToken) return;
    setSavingId(row.id);
    try {
      const res = await fetch('/api/admin/data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ action: 'upsert_product', product: row }),
      });
      if (res.status === 401) {
        handleSignOut();
        return;
      }
      const payload = (await res.json()) as { ok?: boolean; error?: string; supabaseSynced?: boolean };
      if (!res.ok || !payload.ok) {
        onNotify(payload.error || 'Could not update product');
        return;
      }
      saveProductLocal(row);
      await onRefreshData();
      onNotify(
        isUr
          ? `${row.nameUr} محفوظ ہو گیا`
          : `Saved ${row.nameEn}: ${formatPkr(row.pricePkr)}`
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    if (!adminToken) return;
    const res = await fetch('/api/admin/data', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ action: 'update_order_status', orderId, status }),
    });
    if (res.status === 401) {
      handleSignOut();
      return;
    }
    const payload = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !payload.ok) {
      onNotify(payload.error || 'Status update failed');
      return;
    }
    updateOrderStatusLocal(orderId, status);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    onNotify(isUr ? 'آرڈر اسٹیٹس اپ ڈیٹ ہو گیا' : `Order marked ${status.replace(/_/g, ' ')}`);
  };

  const handleDeleteBillProtected = async (billId: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/data?billId=${encodeURIComponent(billId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.status === 401) {
      handleSignOut();
      return;
    }
    await onDeleteBill(billId);
  };

  if (authStatus === null) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center text-[#3b5e42]">
        {isUr ? 'لوڈ ہو رہا ہے...' : 'Checking admin status...'}
      </div>
    );
  }

  if (!adminToken) {
    return (
      <div className="max-w-lg mx-auto px-4 py-10 sm:py-16 space-y-6">
        <div className="card-3d rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#ebf7e4] text-[#147425] mx-auto flex items-center justify-center">
              {needsSetup ? (
                <ShieldCheck className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Lock className="w-6 h-6" aria-hidden="true" />
              )}
            </div>
            <h1 className="text-2xl font-extrabold text-[#0b3a15]">
              {needsSetup
                ? isUr
                  ? 'ایڈمن سیٹ اپ (پہلی بار)'
                  : 'First-Time Admin Setup'
                : COPY.adminHeading[lang]}
            </h1>
            <p className="text-sm text-[#436449]">
              {needsSetup
                ? isUr
                  ? 'پریویو کے لیے اپنا ایڈمن آئی ڈی اور پاس ورڈ سیٹ کریں۔ Vercel پر ADMIN_ID اور ADMIN_PASSWORD شامل کرنے پر وہ خود لاگو ہوں گے۔'
                  : 'Claim a temporary preview Admin ID & password now. When you add ADMIN_ID and ADMIN_PASSWORD in Vercel, they automatically take over.'
                : COPY.adminSub[lang]}
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#35573c]">
                {isUr ? 'ایڈمن آئی ڈی' : 'Admin ID'}
              </span>
              <input
                type="text"
                required
                dir="ltr"
                autoComplete="username"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="admin"
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#35573c]">
                {isUr ? 'پاس ورڈ' : 'Password'}
              </span>
              <input
                type="password"
                required
                dir="ltr"
                autoComplete={needsSetup ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm"
              />
            </label>

            {needsSetup && (
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#35573c]">
                  {isUr ? 'پاس ورڈ کی تصدیق' : 'Confirm Password'}
                </span>
                <input
                  type="password"
                  required
                  dir="ltr"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#cde4c0] text-sm"
                />
              </label>
            )}

            {authError && (
              <p className="text-xs font-semibold text-[#9a2e1f]">{authError}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-3d-green w-full min-h-[48px] rounded-xl text-white text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              {submitting
                ? '...'
                : needsSetup
                  ? isUr
                    ? 'ایڈمن آئی ڈی محفوظ کریں'
                    : 'Set Admin Credentials & Enter'
                  : isUr
                    ? 'لاگ ان کریں'
                    : 'Sign In'}
            </button>
          </form>

          <div className="pt-4 border-t border-[#e2f0da] space-y-2 text-xs text-[#4b6a51] leading-relaxed">
            <p className="font-bold text-[#0b3a15]">
              {isUr ? 'Vercel Environment Variables:' : 'Vercel Environment Variables:'}
            </p>
            <ul className="list-disc ps-4 space-y-1 font-mono text-[11px]" dir="ltr">
              <li>ADMIN_ID</li>
              <li>ADMIN_PASSWORD</li>
              <li>SUPABASE_SERVICE_ROLE_KEY (for live DB rate updates)</li>
              <li>GEMINI_API_KEY (for live AI nutrition calculator)</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; en: string; ur: string }> = [
    { id: 'mandi', en: 'Mandi Rates', ur: 'منڈی ریٹس' },
    { id: 'products', en: 'Product Rates', ur: 'پروڈکٹ ریٹس' },
    { id: 'orders', en: `Orders (${orders.length})`, ur: `آرڈرز (${orders.length})` },
    { id: 'bills', en: `Bills (${savedBills.length})`, ur: `بل (${savedBills.length})` },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0b3a15]">{COPY.adminHeading[lang]}</h1>
          <p className="text-xs font-mono text-[#4b6a51] mt-1">{adminId}</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              void onRefreshData();
              void fetchOrders(adminToken);
            }}
            className="min-h-[42px] px-4 rounded-xl bg-white border border-[#cde4c0] text-[#0b3a15] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 text-[#147425]" aria-hidden="true" />
            <span>{isUr ? 'ریفریش' : 'Refresh'}</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="min-h-[42px] px-4 rounded-xl bg-[#ebf7e4] hover:bg-[#d8eccd] text-[#0b3a15] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-[#147425]" aria-hidden="true" />
            <span>{isUr ? 'لاگ آؤٹ' : 'Sign Out'}</span>
          </button>
        </div>
      </div>

      {!authStatus.supabaseServiceConnected && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900">
          {isUr
            ? 'کلاؤڈ ڈیٹا بیس میں تبدیلیاں محفوظ کرنے کے لیے Vercel میں SUPABASE_SERVICE_ROLE_KEY شامل کریں۔ فی الحال تبدیلیاں مقامی طور پر محفوظ ہو رہی ہیں۔'
            : 'Add SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables so rate updates sync live across all visitors and devices.'}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-[42px] px-4 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              tab === t.id
                ? 'bg-[#0e521b] text-white'
                : 'bg-white border border-[#cde4c0] text-[#35573c]'
            }`}
          >
            {isUr ? t.ur : t.en}
          </button>
        ))}
      </div>

      {/* Mandi Rates Editor */}
      {tab === 'mandi' && (
        <div className="space-y-4">
          {draftMandi.map((row, idx) => (
            <div key={row.id} className="card-3d rounded-3xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#0b3a15]">
                    {isUr ? row.nameUr : row.nameEn}
                    {row.isFeatured && (
                      <span className="ms-2 text-xs font-semibold text-[#147425]">
                        · {isUr ? 'ہوم پیج بینر' : 'Featured on Home'}
                      </span>
                    )}
                  </h2>
                  <p className="text-xs text-[#4b6a51]">{isUr ? row.unitUr : row.unitEn}</p>
                </div>
                <button
                  type="button"
                  disabled={savingId === row.id}
                  onClick={() => handleSaveMandiRow(row)}
                  className="btn-3d-green min-h-[42px] px-4 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{savingId === row.id ? '...' : isUr ? 'محفوظ کریں' : 'Publish Rate'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                <label className="space-y-1">
                  <span className="text-xs font-semibold text-[#35573c]">
                    {isUr ? 'آج کا ریٹ (Rs.)' : "Today's Rate (Rs.)"}
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={row.ratePkr}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      setDraftMandi((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, ratePkr: val } : r))
                      );
                    }}
                    className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums font-bold text-sm"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-xs font-semibold text-[#35573c]">
                    {isUr ? 'سابقہ ریٹ (Rs.)' : 'Previous Rate (Rs.)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={row.previousRatePkr}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      setDraftMandi((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, previousRatePkr: val } : r))
                      );
                    }}
                    className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums text-sm"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-xs font-semibold text-[#35573c]">
                    {COPY.mandiUpdated[lang]}
                  </span>
                  <input
                    type="date"
                    value={row.effectiveDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraftMandi((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, effectiveDate: val } : r))
                      );
                    }}
                    className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] text-sm"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-xs font-semibold text-[#35573c]">
                    {isUr ? 'نوٹ' : 'Short Note'}
                  </span>
                  <input
                    type="text"
                    value={isUr ? row.notesUr : row.notesEn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraftMandi((prev) =>
                        prev.map((r, i) =>
                          i === idx
                            ? isUr
                              ? { ...r, notesUr: val }
                              : { ...r, notesEn: val }
                            : r
                        )
                      );
                    }}
                    className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] text-sm"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Product Rates Editor */}
      {tab === 'products' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {draftProducts.map((p, idx) => (
            <div key={p.id} className="card-3d rounded-3xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#0b3a15]">
                    {isUr ? p.nameUr : p.nameEn}
                  </h2>
                  <p className="text-xs text-[#4b6a51]">{isUr ? p.unitUr : p.unitEn}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraftProducts((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, inStock: !item.inStock } : item))
                    )
                  }
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                    p.inStock ? 'bg-[#ebf7e4] text-[#0e521b]' : 'bg-neutral-100 text-neutral-700'
                  }`}
                >
                  {p.inStock ? (isUr ? 'دستیاب' : 'In Stock') : isUr ? 'ختم' : 'Paused'}
                </button>
              </div>

              <div className="flex items-end gap-3">
                <label className="flex-1 space-y-1">
                  <span className="text-xs font-semibold text-[#35573c]">
                    {isUr ? 'قیمت (Rs.)' : 'Price (Rs.)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={p.pricePkr}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      setDraftProducts((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, pricePkr: val } : item))
                      );
                    }}
                    className="w-full h-11 px-3 rounded-xl bg-white border border-[#cde4c0] font-mono tabular-nums font-bold text-sm"
                  />
                </label>

                <button
                  type="button"
                  disabled={savingId === p.id}
                  onClick={() => handleSaveProductRow(p)}
                  className="btn-3d-green min-h-[44px] px-5 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{savingId === p.id ? '...' : isUr ? 'محفوظ' : 'Save'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Orders Management */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="card-3d rounded-3xl p-10 text-center text-[#4b6a51]">
              {isUr ? 'ابھی کوئی آن لائن آرڈر نہیں آیا۔' : 'No online orders received yet.'}
            </div>
          ) : (
            orders.map((order) => {
              const branch = BRANCHES.find((b) => b.id === order.branchId) || BRANCHES[0];
              const cleanPhone = order.customerPhone.replace(/[^\d]/g, '');
              const waPhone = cleanPhone.startsWith('0') ? `92${cleanPhone.slice(1)}` : cleanPhone;
              return (
                <div key={order.id} className="card-3d rounded-3xl p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono font-extrabold text-[#0b3a15]">
                        {order.orderNo} · {order.customerName}
                      </p>
                      <p className="text-xs text-[#4b6a51] font-mono tabular-nums" dir="ltr">
                        {order.customerPhone} · {branch.labelEn} · {order.preferredDate} ({order.preferredSlot})
                      </p>
                      {order.customerAddress && (
                        <p className="text-xs text-[#395b40] mt-0.5">{order.customerAddress}</p>
                      )}
                    </div>
                    <p className="text-lg font-extrabold font-mono tabular-nums text-[#0e521b]">
                      {formatPkr(order.totalAmount)}
                    </p>
                  </div>

                  <div className="text-xs text-[#35573c] space-y-1 bg-[#f4faf1] p-3 rounded-xl">
                    {order.items.map((item, i) => (
                      <div key={`${item.name}-${i}`} className="flex justify-between">
                        <span>
                          {item.name} × {item.quantity}
                        </span>
                        <span className="font-mono tabular-nums">
                          {formatPkr(item.quantity * item.rate)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value as OrderStatus)
                      }
                      className="h-10 px-3 rounded-xl bg-white border border-[#cde4c0] text-xs font-semibold text-[#0b3a15]"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.replace(/_/g, ' ')}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => onConvertOrderToBill(order)}
                      className="min-h-[40px] px-3.5 rounded-xl bg-[#ebf7e4] hover:bg-[#d7ecd0] text-[#0b3a15] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#147425]" aria-hidden="true" />
                      <span>{isUr ? 'بل بنائیں' : 'Make Bill'}</span>
                    </button>

                    <a
                      href={buildWhatsAppUrl(
                        waPhone,
                        `Assalam-o-Alaikum ${order.customerName}, your A-H Grass & Silage order ${order.orderNo} (${formatPkr(order.totalAmount)}) status is now: ${order.status.replace(/_/g, ' ')}.`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-3d-green min-h-[40px] px-3.5 rounded-xl text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Saved Bills Tab */}
      {tab === 'bills' && (
        <div className="card-3d rounded-3xl p-5 divide-y divide-[#e2f0da]">
          {savedBills.length === 0 ? (
            <p className="text-sm text-[#4b6a51] py-6 text-center">{COPY.noSavedBills[lang]}</p>
          ) : (
            savedBills.map((bill) => (
              <div
                key={bill.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#0b3a15]">
                    {bill.invoiceNo} · {bill.customerName}
                  </p>
                  <p className="text-xs font-mono tabular-nums text-[#4b6a51]">
                    {bill.billDate} · Total {formatPkr(bill.grandTotal)} · Due{' '}
                    {formatPkr(bill.balanceDue)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteBillProtected(bill.id)}
                  aria-label="Delete bill"
                  className="min-h-[38px] min-w-[38px] rounded-lg bg-red-50 text-red-700 hover:bg-red-100 inline-flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
