import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  getSupabaseAdminClient,
  readJsonBody,
  sendJson,
  verifyAdminRequest,
} from '../_lib/adminAuth.ts';

function getQueryParam(req: IncomingMessage, key: string): string {
  const url = new URL(req.url || '/', 'http://localhost');
  return url.searchParams.get(key) || '';
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const session = verifyAdminRequest(req);
  if (!session) {
    return sendJson(res, 401, { ok: false, error: 'Admin sign-in required.' });
  }

  const supabase = getSupabaseAdminClient();

  if (req.method === 'GET') {
    const resource = getQueryParam(req, 'resource');
    if (resource === 'orders') {
      if (!supabase) {
        return sendJson(res, 200, { ok: true, supabaseSynced: false, data: [] });
      }
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(150);
      if (error) {
        return sendJson(res, 500, { ok: false, error: error.message });
      }
      return sendJson(res, 200, { ok: true, supabaseSynced: true, data: data || [] });
    }

    if (resource === 'bills') {
      if (!supabase) {
        return sendJson(res, 200, { ok: true, supabaseSynced: false, data: [] });
      }
      const { data, error } = await supabase
        .from('bills')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(150);
      if (error) {
        return sendJson(res, 500, { ok: false, error: error.message });
      }
      return sendJson(res, 200, { ok: true, supabaseSynced: true, data: data || [] });
    }

    return sendJson(res, 400, { ok: false, error: 'Unknown resource query parameter.' });
  }

  if (req.method === 'POST') {
    try {
      const body = await readJsonBody<Record<string, unknown>>(req);
      const action = String(body.action || '');

      if (action === 'upsert_mandi_rate') {
        const rate = (body.rate || {}) as Record<string, unknown>;
        const id = String(rate.id || '').trim();
        const ratePkr = Number(rate.ratePkr);
        const prevPkr = Number(rate.previousRatePkr);
        if (!id || !Number.isFinite(ratePkr) || ratePkr < 0) {
          return sendJson(res, 400, { ok: false, error: 'Invalid mandi rate payload.' });
        }

        if (!supabase) {
          return sendJson(res, 200, { ok: true, supabaseSynced: false });
        }

        const now = new Date().toISOString();
        const effectiveDate = String(rate.effectiveDate || now.slice(0, 10)).slice(0, 10);
        const { error } = await supabase.from('mandi_rates').upsert({
          id,
          name_en: String(rate.nameEn || '').slice(0, 160),
          name_ur: String(rate.nameUr || '').slice(0, 160),
          unit_en: String(rate.unitEn || '').slice(0, 100),
          unit_ur: String(rate.unitUr || '').slice(0, 100),
          market_location_en: String(rate.marketLocationEn || 'Karachi Mandi').slice(0, 160),
          market_location_ur: String(rate.marketLocationUr || 'کراچی منڈی').slice(0, 160),
          rate_pkr: Math.round(ratePkr),
          previous_rate_pkr: Number.isFinite(prevPkr) && prevPkr >= 0 ? Math.round(prevPkr) : 0,
          is_featured: Boolean(rate.isFeatured),
          notes_en: String(rate.notesEn || '').slice(0, 300),
          notes_ur: String(rate.notesUr || '').slice(0, 300),
          effective_date: effectiveDate,
          sort_order: Number(rate.sortOrder) || 0,
          updated_at: now,
        });
        if (error) return sendJson(res, 500, { ok: false, error: error.message });

        await supabase.from('mandi_rate_history').insert({
          rate_id: id,
          item_name_en: String(rate.nameEn || '').slice(0, 160),
          rate_pkr: Math.round(ratePkr),
          effective_date: effectiveDate,
        });
        return sendJson(res, 200, { ok: true, supabaseSynced: true });
      }

      if (action === 'upsert_product') {
        const product = (body.product || {}) as Record<string, unknown>;
        const id = String(product.id || '').trim();
        const pricePkr = Number(product.pricePkr);
        if (!id || !Number.isFinite(pricePkr) || pricePkr < 0) {
          return sendJson(res, 400, { ok: false, error: 'Invalid product payload.' });
        }

        if (!supabase) {
          return sendJson(res, 200, { ok: true, supabaseSynced: false });
        }

        const { error } = await supabase.from('products').upsert({
          id,
          category: String(product.category || 'green_grass'),
          name_en: String(product.nameEn || '').slice(0, 160),
          name_ur: String(product.nameUr || '').slice(0, 160),
          summary_en: String(product.summaryEn || '').slice(0, 400),
          summary_ur: String(product.summaryUr || '').slice(0, 400),
          unit_en: String(product.unitEn || '').slice(0, 100),
          unit_ur: String(product.unitUr || '').slice(0, 100),
          weight_kg: Number(product.weightKg) || 40,
          price_pkr: Math.round(pricePkr),
          in_stock: Boolean(product.inStock),
          image_key: String(product.imageKey || 'fresh_grass'),
          sort_order: Number(product.sortOrder) || 0,
          updated_at: new Date().toISOString(),
        });
        if (error) return sendJson(res, 500, { ok: false, error: error.message });
        return sendJson(res, 200, { ok: true, supabaseSynced: true });
      }

      if (action === 'update_order_status') {
        const orderId = String(body.orderId || '').trim();
        const status = String(body.status || '').trim();
        const allowed = ['pending', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled'];
        if (!orderId || !allowed.includes(status)) {
          return sendJson(res, 400, { ok: false, error: 'Invalid order status update.' });
        }

        if (!supabase) {
          return sendJson(res, 200, { ok: true, supabaseSynced: false });
        }

        const { error } = await supabase
          .from('orders')
          .update({ status, updated_at: new Date().toISOString() })
          .eq('id', orderId);
        if (error) return sendJson(res, 500, { ok: false, error: error.message });
        return sendJson(res, 200, { ok: true, supabaseSynced: true });
      }

      return sendJson(res, 400, { ok: false, error: 'Unknown admin action.' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Bad request';
      return sendJson(res, 400, { ok: false, error: message });
    }
  }

  if (req.method === 'DELETE') {
    const billId = getQueryParam(req, 'billId').trim();
    if (!billId) {
      return sendJson(res, 400, { ok: false, error: 'Missing billId parameter.' });
    }
    if (!supabase) {
      return sendJson(res, 200, { ok: true, supabaseSynced: false });
    }
    const { error } = await supabase.from('bills').delete().eq('id', billId);
    if (error) return sendJson(res, 500, { ok: false, error: error.message });
    return sendJson(res, 200, { ok: true, supabaseSynced: true });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return sendJson(res, 405, { error: 'Method not allowed' });
}
