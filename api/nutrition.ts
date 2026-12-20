import type { IncomingMessage, ServerResponse } from 'node:http';
import { readJsonBody, sendJson } from './_lib/adminAuth.ts';
import { calculateAiNutrition, validateNutritionInput } from './_lib/nutrition.ts';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const rawBody = await readJsonBody<Record<string, unknown>>(req);
    const input = validateNutritionInput(rawBody);
    const result = await calculateAiNutrition(input);
    return sendJson(res, 200, { ok: true, data: result });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to calculate nutrition right now.';
    if (message === 'GEMINI_API_KEY_MISSING') {
      return sendJson(res, 503, {
        ok: false,
        error:
          'AI nutrition service is not configured yet. Please add GEMINI_API_KEY in Vercel Environment Variables and redeploy.',
      });
    }
    if (message === 'Request payload too large') {
      return sendJson(res, 413, { ok: false, error: message });
    }
    return sendJson(res, 502, {
      ok: false,
      error: 'Could not complete nutrition analysis. Please try again in a moment.',
    });
  }
}
