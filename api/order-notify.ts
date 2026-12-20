import type { IncomingMessage, ServerResponse } from 'node:http';
import { readJsonBody, sendJson } from './_lib/adminAuth.ts';

interface OrderItemPayload {
  name: string;
  unit?: string;
  quantity: number;
  rate: number;
}

interface OrderNotifyPayload {
  orderNo: string;
  branchId?: string;
  branchLabel?: string;
  deliveryType?: string;
  preferredDate?: string;
  preferredSlot?: string;
  paymentMethod?: string;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  items?: OrderItemPayload[];
  totalAmount?: number;
  notes?: string;
  source?: 'online_order' | 'whatsapp_order';
}

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatPkr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rs. ${safe.toLocaleString('en-PK')}`;
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  let body: OrderNotifyPayload;
  try {
    body = await readJsonBody<OrderNotifyPayload>(req);
  } catch {
    sendJson(res, 400, { ok: false, error: 'Invalid JSON payload' });
    return;
  }

  const items = Array.isArray(body.items) ? body.items : [];
  if (items.length === 0) {
    sendJson(res, 400, { ok: false, error: 'Order items are required' });
    return;
  }

  const toEmail = (process.env.ORDER_NOTIFY_EMAIL || 'ah67020@gmail.com').trim();
  const fromEmail = (process.env.ORDER_FROM_EMAIL || 'A-H Grass & Silage <orders@ahgrassandsilage.com>').trim();
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const webhookUrl = (process.env.ORDER_WEBHOOK_URL || '').trim();

  const orderNo = String(body.orderNo || `ORD-${Date.now()}`).trim();
  const customerName = String(body.customerName || 'Website Customer').trim();
  const customerPhone = String(body.customerPhone || 'Not provided').trim();
  const branchLabel =
    String(body.branchLabel || '').trim() ||
    (body.branchId === 'branch2' ? 'Super Highway (Memon Goth) Branch' : 'Cattle Colony Branch');
  const deliveryLabel = body.deliveryType === 'pickup' ? 'Branch Pickup' : 'Farm Delivery';
  const totalAmount = Number(body.totalAmount) || items.reduce((s, i) => s + i.quantity * i.rate, 0);
  const phoneDigits = customerPhone.replace(/[^\d]/g, '');
  const waCustomerDigits = phoneDigits.startsWith('0')
    ? `92${phoneDigits.slice(1)}`
    : phoneDigits.startsWith('92')
      ? phoneDigits
      : phoneDigits;

  const subject = `New Fodder Order ${orderNo} — ${formatPkr(totalAmount)} (${customerName})`;

  const textLines = [
    `NEW ORDER — A-H GRASS & SILAGE`,
    `Order No: ${orderNo}`,
    `Source: ${body.source === 'whatsapp_order' ? 'WhatsApp Cart Order' : 'Online Order Form'}`,
    `Branch: ${branchLabel}`,
    `Customer: ${customerName}`,
    `Phone: ${customerPhone}`,
    `Fulfillment: ${deliveryLabel}`,
    body.customerAddress ? `Address: ${body.customerAddress}` : '',
    body.preferredDate ? `Date / Slot: ${body.preferredDate} (${body.preferredSlot || 'morning'})` : '',
    body.paymentMethod ? `Payment: ${body.paymentMethod}` : '',
    '',
    'ITEMS:',
    ...items.map(
      (i) => `- ${i.name} (${i.unit || 'unit'}) x ${i.quantity} @ ${formatPkr(i.rate)} = ${formatPkr(i.quantity * i.rate)}`
    ),
    '',
    `GRAND TOTAL: ${formatPkr(totalAmount)}`,
    body.notes ? `Notes: ${body.notes}` : '',
  ].filter(Boolean);

  const itemsRowsHtml = items
    .map(
      (i) => `
      <tr>
        <td style="padding:8px 10px;border-bottom:1px solid #e2f0da;"><strong>${escapeHtml(i.name)}</strong><br/><span style="font-size:12px;color:#4b6a51;">${escapeHtml(i.unit || '')}</span></td>
        <td style="padding:8px 10px;border-bottom:1px solid #e2f0da;text-align:center;">${Number(i.quantity)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e2f0da;text-align:right;">${formatPkr(i.rate)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e2f0da;text-align:right;font-weight:700;">${formatPkr(i.quantity * i.rate)}</td>
      </tr>`
    )
    .join('');

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:640px;margin:0 auto;color:#0c2612;background:#f4faf1;padding:20px;border-radius:16px;">
      <div style="background:#0e521b;color:#ffffff;padding:18px 22px;border-radius:12px;">
        <p style="margin:0;font-size:12px;color:#ffe05a;font-weight:700;">A-H GRASS &amp; SILAGE · ORDER ALERT</p>
        <h2 style="margin:6px 0 0;font-size:20px;">Order ${escapeHtml(orderNo)} — ${formatPkr(totalAmount)}</h2>
      </div>
      <div style="background:#ffffff;margin-top:14px;padding:18px 22px;border-radius:12px;border:1px solid #d5ecc9;">
        <p style="margin:4px 0;"><strong>Branch:</strong> ${escapeHtml(branchLabel)}</p>
        <p style="margin:4px 0;"><strong>Customer:</strong> ${escapeHtml(customerName)}</p>
        <p style="margin:4px 0;"><strong>Phone:</strong> <a href="tel:${escapeHtml(customerPhone)}">${escapeHtml(customerPhone)}</a>${waCustomerDigits.length >= 10 ? ` · <a href="https://wa.me/${waCustomerDigits}">Chat on WhatsApp</a>` : ''}</p>
        <p style="margin:4px 0;"><strong>Type:</strong> ${escapeHtml(deliveryLabel)}</p>
        ${body.customerAddress ? `<p style="margin:4px 0;"><strong>Address:</strong> ${escapeHtml(body.customerAddress)}</p>` : ''}
        ${body.preferredDate ? `<p style="margin:4px 0;"><strong>Schedule:</strong> ${escapeHtml(body.preferredDate)} (${escapeHtml(body.preferredSlot || 'morning')})</p>` : ''}
        ${body.paymentMethod ? `<p style="margin:4px 0;"><strong>Payment:</strong> ${escapeHtml(body.paymentMethod)}</p>` : ''}
        ${body.notes ? `<p style="margin:4px 0;"><strong>Notes:</strong> ${escapeHtml(body.notes)}</p>` : ''}
        <table style="width:100%;border-collapse:collapse;margin-top:14px;font-size:14px;">
          <thead>
            <tr style="background:#ebf7e4;text-align:left;">
              <th style="padding:8px 10px;">Item</th>
              <th style="padding:8px 10px;text-align:center;">Qty</th>
              <th style="padding:8px 10px;text-align:right;">Rate</th>
              <th style="padding:8px 10px;text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody>${itemsRowsHtml}</tbody>
        </table>
        <p style="margin:14px 0 0;font-size:18px;font-weight:800;text-align:right;color:#0e521b;">Grand Total: ${formatPkr(totalAmount)}</p>
      </div>
    </div>`;

  const results: string[] = [];

  // 1. Resend API (recommended production email provider)
  if (resendKey) {
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          subject,
          text: textLines.join('\n'),
          html,
        }),
      });
      if (r.ok) {
        results.push('resend');
      } else {
        const errText = await r.text();
        console.error('[order-notify] Resend error:', r.status, errText);
      }
    } catch (err) {
      console.error('[order-notify] Resend request failed:', err);
    }
  }

  // 2. Optional Webhook (e.g. Make / Zapier / n8n / Slack / Telegram)
  if (webhookUrl) {
    try {
      const r = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...body,
          orderNo,
          totalAmount,
          branchLabel,
          text: textLines.join('\n'),
        }),
      });
      if (r.ok) {
        results.push('webhook');
      }
    } catch (err) {
      console.error('[order-notify] Webhook request failed:', err);
    }
  }

  // 3. Zero-config FormSubmit AJAX fallback to owner email when Resend/Webhook aren't set
  if (results.length === 0 && process.env.DISABLE_FORMSUBMIT !== 'true') {
    try {
      const r = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(toEmail)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Origin: 'https://ahgrassandsilage.com',
          Referer: 'https://ahgrassandsilage.com/order',
        },
        body: JSON.stringify({
          _subject: subject,
          _template: 'table',
          _captcha: 'false',
          order_no: orderNo,
          branch: branchLabel,
          customer_name: customerName,
          customer_phone: customerPhone,
          delivery_type: deliveryLabel,
          address: body.customerAddress || '-',
          schedule: `${body.preferredDate || '-'} (${body.preferredSlot || 'morning'})`,
          payment: body.paymentMethod || 'cod',
          items: items
            .map((i) => `${i.name} x ${i.quantity} = ${formatPkr(i.quantity * i.rate)}`)
            .join(' | '),
          grand_total: formatPkr(totalAmount),
          notes: body.notes || '-',
        }),
      });
      if (r.ok) {
        results.push('formsubmit');
      }
    } catch (err) {
      console.error('[order-notify] FormSubmit fallback failed:', err);
    }
  }

  sendJson(res, 200, {
    ok: true,
    delivered: results.length > 0,
    channels: results,
    to: toEmail,
  });
}
