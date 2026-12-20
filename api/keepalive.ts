import type { IncomingMessage, ServerResponse } from 'node:http';
import { createClient } from '@supabase/supabase-js';
import { sendJson } from './_lib/adminAuth.ts';

/**
 * Lightweight Supabase Keep-Alive endpoint triggered daily by Vercel Cron
 * (and backup GitHub Actions workflow) so free-tier Supabase never pauses
 * due to 7-day inactivity.
 */
export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  const supabaseUrl = (
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ''
  ).trim();

  const supabaseKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    ''
  ).trim();

  if (!supabaseUrl || !supabaseKey) {
    sendJson(res, 200, {
      ok: true,
      supabaseConfigured: false,
      timestamp: new Date().toISOString(),
    });
    return;
  }

  try {
    const client = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { error } = await client.from('products').select('id').limit(1);
    if (error) {
      // Fallback table ping in case products table is empty/renamed
      const fallback = await client.from('mandi_rates').select('id').limit(1);
      if (fallback.error) {
        sendJson(res, 500, {
          ok: false,
          error: fallback.error.message,
          timestamp: new Date().toISOString(),
        });
        return;
      }
    }

    sendJson(res, 200, {
      ok: true,
      alive: true,
      supabaseConfigured: true,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    sendJson(res, 500, {
      ok: false,
      error: err instanceof Error ? err.message : 'Keep-alive ping failed',
      timestamp: new Date().toISOString(),
    });
  }
}
