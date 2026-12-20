import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  claimPreviewAdmin,
  getAdminAuthStatus,
  readJsonBody,
  sendJson,
  signAdminToken,
  verifyAdminCredentials,
  verifyAdminRequest,
} from '../_lib/adminAuth.ts';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method === 'GET') {
    const status = getAdminAuthStatus();
    const session = verifyAdminRequest(req);
    return sendJson(res, 200, {
      ...status,
      authenticated: Boolean(session),
      adminId: session?.sub ?? null,
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const body = await readJsonBody<Record<string, unknown>>(req);
    const action = String(body.action || 'login');
    const id = String(body.id || '');
    const password = String(body.password || '');

    if (action === 'setup') {
      const claimed = claimPreviewAdmin(id, password);
      if (!claimed.ok) {
        return sendJson(res, claimed.status, { ok: false, error: claimed.error });
      }
      const { token, expiresAt } = signAdminToken(claimed.adminId);
      return sendJson(res, 200, {
        ok: true,
        adminId: claimed.adminId,
        token,
        expiresAt,
      });
    }

    if (action === 'login') {
      const status = getAdminAuthStatus();
      if (!status.configured && !status.claimed) {
        return sendJson(res, 409, {
          ok: false,
          code: 'SETUP_REQUIRED',
          error: 'No admin ID and password configured yet.',
        });
      }
      const verified = verifyAdminCredentials(id, password);
      if (!verified.ok || !verified.adminId) {
        return sendJson(res, 401, {
          ok: false,
          error: 'Invalid Admin ID or Password.',
        });
      }
      const { token, expiresAt } = signAdminToken(verified.adminId);
      return sendJson(res, 200, {
        ok: true,
        adminId: verified.adminId,
        token,
        expiresAt,
      });
    }

    return sendJson(res, 400, { ok: false, error: 'Unsupported auth action.' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Bad request';
    return sendJson(res, 400, { ok: false, error: message });
  }
}
