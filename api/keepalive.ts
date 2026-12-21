import type { IncomingMessage, ServerResponse } from 'node:http';
import { createClient } from '@supabase/supabase-js';
import { sendJson } from './_lib/adminAuth.ts';

/**
 * Bulletproof Supabase Keep-Alive endpoint triggered daily by Vercel Cron
 * (and backup GitHub Actions workflow every 2 days) so free-tier Supabase
 * never pauses from 7-day inactivity.
 *
 * Pings Auth (/auth/v1/health), PostgREST (/rest/v1/), and app tables
 * (products / mandi_rates / orders) so the project stays active even before
 * custom tables are created.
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
  )
    .trim()
    .replace(/\/+$/, '');

  const supabaseKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    ''
  ).trim();

  if (!supabaseUrl || !supabaseKey) {
    sendJson(res, 200, {
      ok: true,
      alive: false,
      supabaseConfigured: false,
      timestamp: new Date().toISOString(),
    });
    return;
  }

  const headers = {
    apikey: supabaseKey,
    Authorization: `Bearer ${supabaseKey}`,
  };

  let authAlive = false;
  let restAlive = false;
  let tablesReady = false;
  let tableChecked: string | null = null;

  try {
    // 1. Ping Supabase Auth health + PostgREST OpenAPI root (generates real project activity)
    const [authRes, restRes] = await Promise.all([
      fetch(`${supabaseUrl}/auth/v1/health`, { headers }).catch(() => null),
      fetch(`${supabaseUrl}/rest/v1/`, { headers }).catch(() => null),
    ]);

    authAlive = Boolean(authRes && authRes.ok);
    restAlive = Boolean(restRes && restRes.ok);

    // 2. Also execute a real SQL table read if schema.sql tables exist
    const client = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    for (const table of ['products', 'mandi_rates', 'orders'] as const) {
      const { error } = await client.from(table).select('id').limit(1);
      if (!error) {
        tablesReady = true;
        tableChecked = table;
        break;
      }
    }

    const alive = authAlive || restAlive || tablesReady;
    sendJson(res, alive ? 200 : 503, {
      ok: alive,
      alive,
      supabaseConfigured: true,
      authAlive,
      restAlive,
      tablesReady,
      tableChecked,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    sendJson(res, 500, {
      ok: false,
      alive: false,
      error: err instanceof Error ? err.message : 'Keep-alive ping failed',
      timestamp: new Date().toISOString(),
    });
  }
}
