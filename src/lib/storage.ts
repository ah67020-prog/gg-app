import { SEED_PRODUCTS, type ProductItem } from '../data/catalog.ts';
import { supabase } from './supabase.ts';

export interface BillLineItem {
  id: string;
  productId?: string;
  name: string;
  unit: string;
  quantity: number;
  rate: number;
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

const PRODUCTS_KEY = 'ah_grass_products_v1';
const BILLS_KEY = 'ah_grass_bills_v1';
const INVOICE_SEQ_KEY = 'ah_grass_invoice_seq_v1';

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
    // Ignore storage quota errors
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

export async function loadProducts(): Promise<ProductItem[]> {
  const local = readJson<ProductItem[]>(PRODUCTS_KEY, SEED_PRODUCTS);
  if (!supabase) return local;

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error || !data || data.length === 0) return local;

    const mapped: ProductItem[] = data.map((row) => ({
      id: String(row.id),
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
    }));

    writeJson(PRODUCTS_KEY, mapped);
    return mapped;
  } catch {
    return local;
  }
}

export async function saveProductRates(products: ProductItem[]): Promise<void> {
  writeJson(PRODUCTS_KEY, products);
  if (!supabase) return;

  try {
    const payload = products.map((p) => ({
      id: p.id,
      price_pkr: p.pricePkr,
      in_stock: p.inStock,
      updated_at: new Date().toISOString(),
    }));
    for (const row of payload) {
      await supabase
        .from('products')
        .update({
          price_pkr: row.price_pkr,
          in_stock: row.in_stock,
          updated_at: row.updated_at,
        })
        .eq('id', row.id);
    }
  } catch {
    // Kept safely in localStorage if schema isn't applied yet
  }
}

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
      branchId: (row.branch_id === 'branch2' ? 'branch2' : 'branch1'),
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
      // Local copy remains saved
    }
  }

  return next;
}

export async function deleteBill(billId: string): Promise<SavedBill[]> {
  const existing = readJson<SavedBill[]>(BILLS_KEY, []);
  const next = existing.filter((b) => b.id !== billId);
  writeJson(BILLS_KEY, next);

  if (supabase) {
    try {
      await supabase.from('bills').delete().eq('id', billId);
    } catch {
      // Ignore remote error if schema not applied
    }
  }

  return next;
}
