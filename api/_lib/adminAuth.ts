import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface AdminTokenPayload {
  sub: string;
  iat: number;
  exp: number;
}

interface ClaimedAdminState {
  id: string;
  saltHex: string;
  hashHex: string;
}

// Ephemeral fallback signing key when env vars are unset in preview
const FALLBACK_SIGNING_KEY = crypto.randomBytes(32).toString('hex');

// One-time preview claim state (ignored whenever ADMIN_ID & ADMIN_PASSWORD env vars are configured)
let claimedPreviewAdmin: ClaimedAdminState | null = null;

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function safeEqualText(a: string, b: string): boolean {
  const hashA = sha256Buffer(a);
  const hashB = sha256Buffer(b);
  return crypto.timingSafeEqual(hashA, hashB);
}

export function getEnvAdminCredentials(): { id: string; password: string } | null {
  const id = (process.env.ADMIN_ID || '').trim();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!id || !password) return null;
  return { id, password };
}

function getSigningKey(): string {
  const explicit = (process.env.ADMIN_SESSION_SECRET || '').trim();
  if (explicit.length >= 16) return explicit;
  const envCreds = getEnvAdminCredentials();
  if (envCreds) {
    // Deterministic across serverless cold starts without requiring an extra env var
    return crypto
      .createHash('sha256')
      .update(`ah-grass-admin-session-v1:${envCreds.id}:${envCreds.password}`, 'utf8')
      .digest('hex');
  }
  return FALLBACK_SIGNING_KEY;
}

export function getAdminAuthStatus(): {
  configured: boolean;
  claimed: boolean;
  supabaseServiceConnected: boolean;
} {
  const envCreds = getEnvAdminCredentials();
  const supabaseUrl = (
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ''
  ).trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  return {
    configured: Boolean(envCreds),
    claimed: Boolean(claimedPreviewAdmin),
    supabaseServiceConnected: Boolean(supabaseUrl && serviceKey),
  };
}

export function claimPreviewAdmin(
  id: string,
  password: string
): { ok: true; adminId: string } | { ok: false; status: number; error: string } {
  if (getEnvAdminCredentials()) {
    return {
      ok: false,
      status: 403,
      error: 'Admin credentials are already configured via environment variables.',
    };
  }
  if (claimedPreviewAdmin) {
    return {
      ok: false,
      status: 403,
      error: 'Preview admin account has already been claimed.',
    };
  }
  const cleanId = id.trim();
  if (cleanId.length < 3 || cleanId.length > 64) {
    return { ok: false, status: 400, error: 'Admin ID must be between 3 and 64 characters.' };
  }
  if (password.length < 8 || password.length > 128) {
    return { ok: false, status: 400, error: 'Password must be at least 8 characters long.' };
  }

  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  claimedPreviewAdmin = {
    id: cleanId,
    saltHex: salt.toString('hex'),
    hashHex: hash.toString('hex'),
  };
  return { ok: true, adminId: cleanId };
}

export function verifyAdminCredentials(id: string, password: string): { ok: boolean; adminId?: string } {
  const cleanId = id.trim();
  if (!cleanId || !password) return { ok: false };

  // Environment variables ALWAYS take priority over any claimed fallback
  const envCreds = getEnvAdminCredentials();
  if (envCreds) {
    const idMatches = safeEqualText(cleanId, envCreds.id);
    const pwMatches = safeEqualText(password, envCreds.password);
    return idMatches && pwMatches ? { ok: true, adminId: envCreds.id } : { ok: false };
  }

  if (claimedPreviewAdmin) {
    const idMatches = safeEqualText(cleanId, claimedPreviewAdmin.id);
    const salt = Buffer.from(claimedPreviewAdmin.saltHex, 'hex');
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(claimedPreviewAdmin.hashHex, 'hex');
    const pwMatches =
      derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
    return idMatches && pwMatches ? { ok: true, adminId: claimedPreviewAdmin.id } : { ok: false };
  }

  return { ok: false };
}

export function signAdminToken(adminId: string): { token: string; expiresAt: number } {
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + 60 * 60 * 24; // 24 hours
  const payload: AdminTokenPayload = { sub: adminId, iat: nowSec, exp: expSec };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningKey())
    .update(payloadB64, 'utf8')
    .digest('base64url');
  return {
    token: `${payloadB64}.${sig}`,
    expiresAt: expSec * 1000,
  };
}

export function verifyAdminRequest(req: IncomingMessage): AdminTokenPayload | null {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;

  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningKey())
    .update(payloadB64, 'utf8')
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as AdminTokenPayload;
    if (!parsed || typeof parsed.sub !== 'string' || typeof parsed.exp !== 'number') {
      return null;
    }
    if (Math.floor(Date.now() / 1000) > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getSupabaseAdminClient(): SupabaseClient | null {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ''
  ).trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !serviceKey) return null;

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

export async function readJsonBody<T = Record<string, unknown>>(req: IncomingMessage): Promise<T> {
  const maybeParsed = (req as unknown as { body?: unknown }).body;
  if (maybeParsed && typeof maybeParsed === 'object' && !Buffer.isBuffer(maybeParsed)) {
    return maybeParsed as T;
  }
  if (typeof maybeParsed === 'string') {
    return (maybeParsed ? JSON.parse(maybeParsed) : {}) as T;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  const maxBytes = 256 * 1024;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > maxBytes) {
      throw new Error('Request payload too large');
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {} as T;
  return JSON.parse(raw) as T;
}
