import { GoogleGenAI } from '@google/genai';

export interface CompareApiRequest {
  method: string;
  body?: unknown;
}

export interface CompareApiResponse {
  status: number;
  data: Record<string, unknown>;
}

export interface CompareOffer {
  store: string;
  title: string;
  priceNumeric: number | null;
  priceDisplay: string;
  originalPriceNumeric: number | null;
  currency: string;
  discountText: string;
  availability: string;
  url: string | null;
  domain: string;
}

export interface CompareSource {
  url: string;
  title: string;
  domain: string;
}

const ALLOWED_CATEGORIES = new Set([
  'All',
  'Makeup',
  'Skincare',
  'Haircare',
  'Western Wear',
  'Ethnic Wear',
  'Footwear',
  'Accessories',
]);

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    summary: {
      type: 'string',
      description: 'Brief 1-2 sentence overview of live prices found across shopping websites.',
    },
    offers: {
      type: 'array',
      description: 'Real currently listed product offers returned by web search.',
      items: {
        type: 'object',
        properties: {
          store: {
            type: 'string',
            description: 'Shopping website name (e.g. Nykaa, Myntra, Ajio, Amazon India, Flipkart, Tira, Purplle, H&M, Zara, Tata CLiQ).',
          },
          title: {
            type: 'string',
            description: 'Actual listed product title.',
          },
          priceNumeric: {
            type: 'number',
            description: 'Current numeric selling price as shown on the store listing, or 0 if not clearly listed.',
          },
          priceDisplay: {
            type: 'string',
            description: 'Formatted current price string (e.g. "₹599" or "$24.00").',
          },
          originalPriceNumeric: {
            type: 'number',
            description: 'Original MRP numeric value if shown, otherwise 0.',
          },
          currency: {
            type: 'string',
            description: '3-letter currency code such as INR or USD.',
          },
          discountText: {
            type: 'string',
            description: 'Discount note if shown (e.g. "20% off"), otherwise empty string.',
          },
          availability: {
            type: 'string',
            description: 'Short availability note such as "In stock" or "Check store for size/shade".',
          },
          url: {
            type: 'string',
            description: 'Exact https URL to the product or store listing from search results.',
          },
        },
        required: ['store', 'title', 'priceNumeric', 'priceDisplay', 'currency', 'url'],
      },
    },
  },
  required: ['summary', 'offers'],
};

let cachedKey = '';
let cachedClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;
  if (!cachedClient || cachedKey !== apiKey) {
    cachedKey = apiKey;
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedClient;
}

function sanitizeExternalUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function extractDomain(url: string | null, fallback = ''): string {
  if (!url) return fallback;
  try {
    return new URL(url).hostname.replace(/^www\./i, '');
  } catch {
    return fallback;
  }
}

function parseJsonLoose(rawText: string): Record<string, unknown> | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    const parsed: unknown = JSON.parse(unfenced);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    const firstBrace = unfenced.indexOf('{');
    const lastBrace = unfenced.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      try {
        const sliced: unknown = JSON.parse(unfenced.slice(firstBrace, lastBrace + 1));
        if (sliced && typeof sliced === 'object' && !Array.isArray(sliced)) {
          return sliced as Record<string, unknown>;
        }
      } catch {
        return null;
      }
    }
    return null;
  }
}

function normalizePositiveNumber(value: unknown): number | null {
  const num = typeof value === 'number' ? value : typeof value === 'string' ? Number(value.replace(/[^0-9.]/g, '')) : NaN;
  if (!Number.isFinite(num) || num <= 0 || num > 10_000_000) return null;
  return Math.round(num * 100) / 100;
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function formatFallbackPrice(priceNumeric: number | null, currency: string): string {
  if (priceNumeric === null) return 'Check store';
  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'INR' ? 0 : 2,
    }).format(priceNumeric);
  } catch {
    return `${currency} ${priceNumeric}`;
  }
}

export async function handleCompareApi(req: CompareApiRequest): Promise<CompareApiResponse> {
  if (req.method !== 'POST') {
    return {
      status: 405,
      data: { error: 'Method not allowed. Use POST /api/compare.' },
    };
  }

  const ai = getAiClient();
  if (!ai) {
    return {
      status: 503,
      data: {
        error: 'Live price comparison requires GEMINI_API_KEY to be configured on the server.',
      },
    };
  }

  const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
  const rawQuery = typeof body.query === 'string' ? body.query.replace(/\s+/g, ' ').trim() : '';
  const rawCategory = typeof body.category === 'string' ? body.category.trim() : 'All';

  if (rawQuery.length < 2 || rawQuery.length > 160) {
    return {
      status: 400,
      data: { error: 'Please enter a product name between 2 and 160 characters.' },
    };
  }

  const category = ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : 'All';
  const categoryClause = category !== 'All' ? ` in the ${category} category` : '';

  const systemInstruction = [
    'You are a real-time fashion and beauty price comparison researcher for Indian and global shoppers.',
    'Always use Google Search to find REAL, currently available product listings and prices across multiple shopping websites (such as Myntra, Nykaa, Ajio, Amazon India, Flipkart, Tira, Purplle, Tata CLiQ, H&M, Zara, Meesho, Sephora India, or official brand stores).',
    'STRICT ACCURACY RULES:',
    '- Return ONLY offers supported by Google Search results.',
    '- NEVER invent, guess, or fabricate prices, MRPs, discounts, product titles, or URLs.',
    '- Prefer prices in INR (₹) from Indian storefronts when available.',
    '- Include up to 8 distinct store listings for the closest matching product(s).',
    '- If a listing does not clearly show a price in search snippets, set priceNumeric to 0 and priceDisplay to "Check store".',
    '- Always include exact https URLs returned by search results; leave url empty if no verified URL was returned.',
  ].join('\n');

  const prompt = `Find real-time product listings and current prices across different online shopping websites for: "${rawQuery}"${categoryClause}. Compare prices across multiple stores.`;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: prompt,
      tools: [{ type: 'google_search' }],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: RESPONSE_SCHEMA,
      },
      store: false,
    });

    // Extract grounded web citations from model_output annotations
    const sourcesByUrl = new Map<string, CompareSource>();
    for (const step of interaction.steps ?? []) {
      if (step.type === 'model_output') {
        for (const block of step.content ?? []) {
          if (block.type === 'text') {
            for (const ann of block.annotations ?? []) {
              if (ann.type === 'url_citation' && ann.url) {
                const safeUrl = sanitizeExternalUrl(ann.url);
                if (safeUrl && !sourcesByUrl.has(safeUrl)) {
                  const domain = extractDomain(safeUrl);
                  sourcesByUrl.set(safeUrl, {
                    url: safeUrl,
                    title: cleanText(ann.title, 140) || domain,
                    domain,
                  });
                }
              }
            }
          }
        }
      }
    }

    const parsed = parseJsonLoose(interaction.output_text ?? '');
    const rawOffers = parsed && Array.isArray(parsed.offers) ? parsed.offers : [];

    const offers: CompareOffer[] = [];
    const seenKeys = new Set<string>();

    for (const entry of rawOffers.slice(0, 12)) {
      if (!entry || typeof entry !== 'object') continue;
      const item = entry as Record<string, unknown>;
      const store = cleanText(item.store, 60);
      const title = cleanText(item.title, 160);
      if (!store || !title) continue;

      const currencyRaw = cleanText(item.currency, 8).toUpperCase();
      const currency = /^[A-Z]{3}$/.test(currencyRaw) ? currencyRaw : 'INR';
      const priceNumeric = normalizePositiveNumber(item.priceNumeric);
      const originalRaw = normalizePositiveNumber(item.originalPriceNumeric);
      const originalPriceNumeric =
        originalRaw && priceNumeric && originalRaw > priceNumeric ? originalRaw : originalRaw && !priceNumeric ? originalRaw : null;

      const rawPriceDisplay = cleanText(item.priceDisplay, 40);
      const priceDisplay = rawPriceDisplay || formatFallbackPrice(priceNumeric, currency);
      const safeUrl = sanitizeExternalUrl(item.url);

      if (priceNumeric === null && !safeUrl) continue;

      const dedupeKey = `${store.toLowerCase()}::${title.toLowerCase().slice(0, 48)}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);

      offers.push({
        store,
        title,
        priceNumeric,
        priceDisplay,
        originalPriceNumeric,
        currency,
        discountText: cleanText(item.discountText, 50),
        availability: cleanText(item.availability, 60) || 'Check store',
        url: safeUrl,
        domain: extractDomain(safeUrl, store),
      });
    }

    // Sort priced offers lowest-first, unpriced last
    offers.sort((a, b) => {
      if (a.priceNumeric !== null && b.priceNumeric !== null) {
        return a.priceNumeric - b.priceNumeric;
      }
      if (a.priceNumeric !== null) return -1;
      if (b.priceNumeric !== null) return 1;
      return a.store.localeCompare(b.store);
    });

    const summary =
      (parsed && cleanText(parsed.summary, 420)) ||
      (offers.length > 0
        ? `Found ${offers.length} live listing${offers.length === 1 ? '' : 's'} matching "${rawQuery}".`
        : `No verified live store listings matched "${rawQuery}". Try a more specific brand and product name.`);

    const inrPriced = offers
      .filter((o) => o.currency === 'INR' && o.priceNumeric !== null)
      .map((o) => o.priceNumeric as number);
    const bestPriceNumeric = inrPriced.length > 0 ? Math.min(...inrPriced) : null;
    const highestPriceNumeric = inrPriced.length > 0 ? Math.max(...inrPriced) : null;

    return {
      status: 200,
      data: {
        query: rawQuery,
        category,
        searchedAt: new Date().toISOString(),
        summary,
        offers,
        sources: Array.from(sourcesByUrl.values()).slice(0, 12),
        bestPriceNumeric,
        highestPriceNumeric,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown upstream error';
    console.error('[compare] Live price search failed:', message);
    const status = /429|quota|rate/i.test(message) ? 429 : 502;
    return {
      status,
      data: {
        error:
          status === 429
            ? 'Live price search is temporarily busy. Please try again in a moment.'
            : 'Unable to fetch live prices right now. Please try again shortly.',
      },
    };
  }
}
