import { handlePurchasesApi } from '../../server/purchasesApi.ts';
import { handleCompareApi } from '../../server/compareApi.ts';

const MAX_BODY_BYTES = 100 * 1024;

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  let body: unknown = undefined;

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const rawText = await req.text();
    if (rawText.length > MAX_BODY_BYTES) {
      return new Response(JSON.stringify({ error: 'Request payload too large.' }), {
        status: 413,
        headers: {
          'Content-Type': 'application/json',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }
    if (rawText.trim()) {
      try {
        body = JSON.parse(rawText);
      } catch {
        return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
          status: 400,
          headers: {
            'Content-Type': 'application/json',
            'X-Content-Type-Options': 'nosniff',
          },
        });
      }
    }
  }

  const result =
    url.pathname === '/api/compare' || url.pathname === '/api/compare/'
      ? await handleCompareApi({ method: req.method, body })
      : await handlePurchasesApi({
          method: req.method,
          pathname: url.pathname,
          authHeader: req.headers.get('authorization'),
          body,
        });

  return new Response(JSON.stringify(result.data), {
    status: result.status,
    headers: {
      'Content-Type': 'application/json',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    },
  });
}

export const config = {
  path: '/api/*',
};
