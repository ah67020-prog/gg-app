import {
  SEED_MANDI_RATES,
  SEED_PRODUCTS,
  type MandiHistoryEntry,
  type MandiRateItem,
  type ProductItem,
} from '../data/catalog.ts';
import { supabase } from './supabase.ts';

export interface BillLineItem {
  id: string;
  productId?: string;
  name: string;
  unit: string;
  quantity: number;
  rate: number;
  weightKg?: number;
  pricePerKg?: number;
}

export interface SavedBill {
  id: string;
  invoiceNo: string;
  billDate: string;
  branchId: 'branch1' | 'branch2';
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: BillLineItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  previousBalance: number;
  paidAmount: number;
  grandTotal: number;
  balanceDue: number;
  notes: string;
  createdAt: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface CustomerOrder {
  id: string;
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
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  notes: string;
  status: OrderStatus;
  createdAt: string;
}

const PRODUCTS_KEY = 'ah_grass_products_v14';
const MANDI_KEY = 'ah_grass_mandi_rates_v10';
const MANDI_HISTORY_KEY = 'ah_grass_mandi_history_v2';
const BILLS_KEY = 'ah_grass_bills_v1';
const ORDERS_KEY = 'ah_grass_orders_v1';
const INVOICE_SEQ_KEY = 'ah_grass_invoice_seq_v1';
const ORDER_SEQ_KEY = 'ah_grass_order_seq_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

export function getNextInvoiceNo(): string {
  const current = readJson<number>(INVOICE_SEQ_KEY, 1001);
  return `AH-${current}`;
}

export function bumpInvoiceNo(): string {
  const current = readJson<number>(INVOICE_SEQ_KEY, 1001);
  const next = current + 1;
  writeJson(INVOICE_SEQ_KEY, next);
  return `AH-${next}`;
}

export function generateOrderNo(): string {
  const current = readJson<number>(ORDER_SEQ_KEY, 2040);
  const next = current + 1;
  writeJson(ORDER_SEQ_KEY, next);
  const rand = Math.floor(10 + Math.random() * 89);
  return `ORD-${next}-${rand}`;
}

// --- PRODUCTS ---

export async function loadProducts(): Promise<ProductItem[]> {
  const local = readJson<ProductItem[]>(PRODUCTS_KEY, SEED_PRODUCTS);
  if (!supabase) return local;

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error || !data || data.length === 0) return local;

    const seedById = new Map(SEED_PRODUCTS.map((p) => [p.id, p]));
    const mapped: ProductItem[] = data.map((row) => {
      const id = String(row.id);
      const seed = seedById.get(id);
      return {
        id,
        category: row.category as ProductItem['category'],
        nameEn: String(row.name_en),
        nameUr: String(row.name_ur),
        summaryEn: String(row.summary_en),
        summaryUr: String(row.summary_ur),
        unitEn: String(row.unit_en),
        unitUr: String(row.unit_ur),
        weightKg: Number(row.weight_kg) || 40,
        pricePkr: Number(row.price_pkr) || 0,
        inStock: Boolean(row.in_stock),
        imageKey: (row.image_key as ProductItem['imageKey']) || 'fresh_grass',
        sortOrder: Number(row.sort_order) || 0,
        nutrition: (row.nutrition as ProductItem['nutrition']) || seed?.nutrition,
        bundleSizes: seed?.bundleSizes,
      };
    });

    writeJson(PRODUCTS_KEY, mapped);
    return mapped;
  } catch {
    return local;
  }
}

export async function saveProduct(product: ProductItem): Promise<{ ok: boolean; error?: string }> {
  const local = readJson<ProductItem[]>(PRODUCTS_KEY, SEED_PRODUCTS);
  const exists = local.some((p) => p.id === product.id);
  const next = exists
    ? local.map((p) => (p.id === product.id ? product : p))
    : [...local, product];
  writeJson(PRODUCTS_KEY, next);

  if (!supabase) return { ok: true };

  try {
    const { error } = await supabase.from('products').upsert({
      id: product.id,
      category: product.category,
      name_en: product.nameEn,
      name_ur: product.nameUr,
      summary_en: product.summaryEn,
      summary_ur: product.summaryUr,
      unit_en: product.unitEn,
      unit_ur: product.unitUr,
      weight_kg: product.weightKg,
      price_pkr: product.pricePkr,
      in_stock: product.inStock,
      image_key: product.imageKey,
      sort_order: product.sortOrder,
      updated_at: new Date().toISOString(),
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Update failed' };
  }
}

// --- MANDI RATES ---

export async function loadMandiRates(): Promise<MandiRateItem[]> {
  const local = readJson<MandiRateItem[]>(MANDI_KEY, SEED_MANDI_RATES);
  if (!supabase) return local;

  try {
    const { data, error } = await supabase
      .from('mandi_rates')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error || !data || data.length === 0) return local;

    const mapped: MandiRateItem[] = data.map((row) => ({
      id: String(row.id),
      nameEn: String(row.name_en),
      nameUr: String(row.name_ur),
      unitEn: String(row.unit_en),
      unitUr: String(row.unit_ur),
      marketLocationEn: String(row.market_location_en || 'Karachi Mandi'),
      marketLocationUr: String(row.market_location_ur || 'کراچی منڈی'),
      ratePkr: Number(row.rate_pkr) || 0,
      previousRatePkr: Number(row.previous_rate_pkr) || 0,
      isFeatured: Boolean(row.is_featured),
      notesEn: String(row.notes_en || ''),
      notesUr: String(row.notes_ur || ''),
      effectiveDate: String(row.effective_date || new Date().toISOString().slice(0, 10)),
      sortOrder: Number(row.sort_order) || 0,
      updatedAt: String(row.updated_at || new Date().toISOString()),
    }));

    writeJson(MANDI_KEY, mapped);
    return mapped;
  } catch {
    return local;
  }
}

export async function loadMandiHistory(): Promise<MandiHistoryEntry[]> {
  const local = readJson<MandiHistoryEntry[]>(MANDI_HISTORY_KEY, [
    {
      id: 'seed-hist-1',
      rateId: 'mandi-green-grass',
      itemNameEn: 'Mix Grass Mandi Rate',
      ratePkr: 11950,
      effectiveDate: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
      recordedAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'seed-hist-2',
      rateId: 'mandi-green-grass',
      itemNameEn: 'Mix Grass Mandi Rate',
      ratePkr: 12112,
      effectiveDate: new Date().toISOString().slice(0, 10),
      recordedAt: new Date().toISOString(),
    },
  ]);

  if (!supabase) return local;

  try {
    const { data, error } = await supabase
      .from('mandi_rate_history')
      .select('*')
      .order('recorded_at', { ascending: false })
      .limit(25);

    if (error || !data || data.length === 0) return local;

    const mapped: MandiHistoryEntry[] = data.map((row) => ({
      id: String(row.id),
      rateId: String(row.rate_id),
      itemNameEn: String(row.item_name_en),
      ratePkr: Number(row.rate_pkr) || 0,
      effectiveDate: String(row.effective_date),
      recordedAt: String(row.recorded_at),
    }));
    writeJson(MANDI_HISTORY_KEY, mapped);
    return mapped;
  } catch {
    return local;
  }
}

export async function saveMandiRate(
  item: MandiRateItem
): Promise<{ ok: boolean; error?: string }> {
  const now = new Date().toISOString();
  const updated: MandiRateItem = { ...item, updatedAt: now };

  const local = readJson<MandiRateItem[]>(MANDI_KEY, SEED_MANDI_RATES);
  const next = local.some((r) => r.id === updated.id)
    ? local.map((r) => (r.id === updated.id ? updated : r))
    : [...local, updated];
  writeJson(MANDI_KEY, next);

  const histEntry: MandiHistoryEntry = {
    id: `hist-${Date.now()}`,
    rateId: updated.id,
    itemNameEn: updated.nameEn,
    ratePkr: updated.ratePkr,
    effectiveDate: updated.effectiveDate,
    recordedAt: now,
  };
  const localHist = readJson<MandiHistoryEntry[]>(MANDI_HISTORY_KEY, []);
  writeJson(MANDI_HISTORY_KEY, [histEntry, ...localHist].slice(0, 30));

  if (!supabase) return { ok: true };

  try {
    const { error } = await supabase.from('mandi_rates').upsert({
      id: updated.id,
      name_en: updated.nameEn,
      name_ur: updated.nameUr,
      unit_en: updated.unitEn,
      unit_ur: updated.unitUr,
      market_location_en: updated.marketLocationEn,
      market_location_ur: updated.marketLocationUr,
      rate_pkr: updated.ratePkr,
      previous_rate_pkr: updated.previousRatePkr,
      is_featured: updated.isFeatured,
      notes_en: updated.notesEn,
      notes_ur: updated.notesUr,
      effective_date: updated.effectiveDate,
      sort_order: updated.sortOrder,
      updated_at: now,
    });
    if (error) return { ok: false, error: error.message };

    await supabase.from('mandi_rate_history').insert({
      rate_id: updated.id,
      item_name_en: updated.nameEn,
      rate_pkr: updated.ratePkr,
      effective_date: updated.effectiveDate,
    });

    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Update failed' };
  }
}

// --- ORDERS ---

export async function createOrder(
  order: CustomerOrder
): Promise<{ ok: boolean; error?: string }> {
  const local = readJson<CustomerOrder[]>(ORDERS_KEY, []);
  writeJson(ORDERS_KEY, [order, ...local].slice(0, 100));

  if (!supabase) return { ok: true };

  try {
    const { error } = await supabase.from('orders').insert({
      id: order.id,
      order_no: order.orderNo,
      branch_id: order.branchId,
      delivery_type: order.deliveryType,
      preferred_date: order.preferredDate,
      preferred_slot: order.preferredSlot,
      payment_method: order.paymentMethod,
      customer_name: order.customerName,
      customer_phone: order.customerPhone,
      customer_address: order.customerAddress,
      items: order.items,
      subtotal: order.subtotal,
      delivery_charge: order.deliveryCharge,
      total_amount: order.totalAmount,
      notes: order.notes,
      status: 'pending',
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Order failed' };
  }
}

export async function trackOrderByNo(
  orderNo: string
): Promise<Pick<
  CustomerOrder,
  | 'orderNo'
  | 'status'
  | 'branchId'
  | 'deliveryType'
  | 'preferredDate'
  | 'preferredSlot'
  | 'totalAmount'
  | 'items'
  | 'createdAt'
> | null> {
  const clean = orderNo.trim().toUpperCase();
  if (!clean) return null;

  if (supabase) {
    try {
      const { data, error } = await supabase.rpc('track_order', { p_order_no: clean });
      if (!error && Array.isArray(data) && data.length > 0) {
        const row = data[0];
        return {
          orderNo: String(row.order_no),
          status: row.status as OrderStatus,
          branchId: row.branch_id === 'branch2' ? 'branch2' : 'branch1',
          deliveryType: row.delivery_type === 'pickup' ? 'pickup' : 'delivery',
          preferredDate: String(row.preferred_date),
          preferredSlot: (row.preferred_slot || 'morning') as CustomerOrder['preferredSlot'],
          totalAmount: Number(row.total_amount) || 0,
          items: Array.isArray(row.items) ? (row.items as BillLineItem[]) : [],
          createdAt: String(row.created_at),
        };
      }
    } catch {
      // Fallback to local lookup
    }
  }

  const local = readJson<CustomerOrder[]>(ORDERS_KEY, []);
  const found = local.find((o) => o.orderNo.toUpperCase() === clean);
  if (!found) return null;
  return {
    orderNo: found.orderNo,
    status: found.status,
    branchId: found.branchId,
    deliveryType: found.deliveryType,
    preferredDate: found.preferredDate,
    preferredSlot: found.preferredSlot,
    totalAmount: found.totalAmount,
    items: found.items,
    createdAt: found.createdAt,
  };
}

export async function loadAdminOrders(): Promise<CustomerOrder[]> {
  const local = readJson<CustomerOrder[]>(ORDERS_KEY, []);
  if (!supabase) return local;

  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(150);

    if (error || !data) return local;

    const mapped: CustomerOrder[] = data.map((row) => ({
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
    }));
    writeJson(ORDERS_KEY, mapped);
    return mapped;
  } catch {
    return local;
  }
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<{ ok: boolean; error?: string }> {
  const local = readJson<CustomerOrder[]>(ORDERS_KEY, []);
  writeJson(
    ORDERS_KEY,
    local.map((o) => (o.id === orderId ? { ...o, status } : o))
  );

  if (!supabase) return { ok: true };

  try {
    const { error } = await supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', orderId);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Status update failed' };
  }
}

// --- BILLS ---

export async function loadBills(): Promise<SavedBill[]> {
  const local = readJson<SavedBill[]>(BILLS_KEY, []);
  if (!supabase) return local;

  try {
    const { data, error } = await supabase
      .from('bills')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error || !data) return local;

    const mapped: SavedBill[] = data.map((row) => ({
      id: String(row.id),
      invoiceNo: String(row.invoice_no),
      billDate: String(row.bill_date),
      branchId: row.branch_id === 'branch2' ? 'branch2' : 'branch1',
      customerName: String(row.customer_name || ''),
      customerPhone: String(row.customer_phone || ''),
      customerAddress: String(row.customer_address || ''),
      items: Array.isArray(row.items) ? (row.items as BillLineItem[]) : [],
      subtotal: Number(row.subtotal) || 0,
      discount: Number(row.discount) || 0,
      deliveryCharge: Number(row.delivery_charge) || 0,
      previousBalance: Number(row.previous_balance) || 0,
      paidAmount: Number(row.paid_amount) || 0,
      grandTotal: Number(row.grand_total) || 0,
      balanceDue: Number(row.balance_due) || 0,
      notes: String(row.notes || ''),
      createdAt: String(row.created_at || new Date().toISOString()),
    }));

    writeJson(BILLS_KEY, mapped);
    return mapped;
  } catch {
    return local;
  }
}

export async function saveBill(bill: SavedBill): Promise<SavedBill[]> {
  const existing = readJson<SavedBill[]>(BILLS_KEY, []);
  const filtered = existing.filter((b) => b.id !== bill.id);
  const next = [bill, ...filtered].slice(0, 100);
  writeJson(BILLS_KEY, next);

  if (supabase) {
    try {
      await supabase.from('bills').upsert({
        id: bill.id,
        invoice_no: bill.invoiceNo,
        bill_date: bill.billDate,
        branch_id: bill.branchId,
        customer_name: bill.customerName,
        customer_phone: bill.customerPhone,
        customer_address: bill.customerAddress,
        items: bill.items,
        subtotal: bill.subtotal,
        discount: bill.discount,
        delivery_charge: bill.deliveryCharge,
        previous_balance: bill.previousBalance,
        paid_amount: bill.paidAmount,
        grand_total: bill.grandTotal,
        balance_due: bill.balanceDue,
        notes: bill.notes,
        created_at: bill.createdAt,
      });
    } catch {
      // Saved locally safely
    }
  }

  return next;
}

export function saveProductLocal(product: ProductItem): void {
  const local = readJson<ProductItem[]>(PRODUCTS_KEY, SEED_PRODUCTS);
  const exists = local.some((p) => p.id === product.id);
  const next = exists
    ? local.map((p) => (p.id === product.id ? product : p))
    : [...local, product];
  writeJson(PRODUCTS_KEY, next);
}

export function saveMandiRateLocal(item: MandiRateItem): void {
  const now = new Date().toISOString();
  const updated: MandiRateItem = { ...item, updatedAt: now };
  const local = readJson<MandiRateItem[]>(MANDI_KEY, SEED_MANDI_RATES);
  const next = local.some((r) => r.id === updated.id)
    ? local.map((r) => (r.id === updated.id ? updated : r))
    : [...local, updated];
  writeJson(MANDI_KEY, next);

  const histEntry: MandiHistoryEntry = {
    id: `hist-${Date.now()}`,
    rateId: updated.id,
    itemNameEn: updated.nameEn,
    ratePkr: updated.ratePkr,
    effectiveDate: updated.effectiveDate,
    recordedAt: now,
  };
  const localHist = readJson<MandiHistoryEntry[]>(MANDI_HISTORY_KEY, []);
  writeJson(MANDI_HISTORY_KEY, [histEntry, ...localHist].slice(0, 30));
}

export function updateOrderStatusLocal(orderId: string, status: OrderStatus): void {
  const local = readJson<CustomerOrder[]>(ORDERS_KEY, []);
  writeJson(
    ORDERS_KEY,
    local.map((o) => (o.id === orderId ? { ...o, status } : o))
  );
}

export async function deleteBill(billId: string): Promise<SavedBill[]> {
  const existing = readJson<SavedBill[]>(BILLS_KEY, []);
  const next = existing.filter((b) => b.id !== billId);
  writeJson(BILLS_KEY, next);

  if (supabase) {
    try {
      await supabase.from('bills').delete().eq('id', billId);
    } catch {
      // Ignore remote error if signed out / schema not applied
    }
  }

  return next;
}
