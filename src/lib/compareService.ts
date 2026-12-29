import type { CompareResponse } from '../types/store';

export async function fetchLiveComparison(
  query: string,
  category = 'All',
  signal?: AbortSignal,
): Promise<CompareResponse> {
  const response = await fetch('/api/compare', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: query.trim(), category }),
    signal,
  });

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    throw new Error('Could not read the comparison response from the server.');
  }

  if (!response.ok) {
    const errMsg =
      payload && typeof payload === 'object' && 'error' in payload && typeof (payload as { error?: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : 'Unable to fetch live prices right now.';
    throw new Error(errMsg);
  }

  return payload as CompareResponse;
}
