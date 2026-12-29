import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import firebaseConfig from '../firebase-applet-config.json' with { type: 'json' };

const DEFAULT_SUPABASE_URL = 'https://ncachgeydgmyqxjqtyas.supabase.co';
const ADMIN_EMAIL = 'drdoom7749@gmail.com';

const ALLOWED_PAYMENT_METHODS = new Set(['cod', 'upi', 'card', 'netbanking']);
const ALLOWED_STATUSES = new Set(['placed', 'confirmed', 'shipped', 'delivered', 'cancelled']);

// Initialize Firebase Admin with project ID only (verifies ID tokens via Google public certs)
if (getApps().length === 0) {
  initializeApp({ projectId: firebaseConfig.projectId });
}
const adminAuth = getAuth();

let cachedSupabaseKey = '';
let cachedSupabaseClient: SupabaseClient | null = null;

function getSupabase(): { client: SupabaseClient; configured: true } | { client: null; configured: false } {
  const rawUrl = (process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (!serviceKey || serviceKey.length < 20) {
    return { client: null, configured: false };
  }

  let origin: string;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' || !parsed.hostname.endsWith('.supabase.co')) {
      console.error('[supabase] Invalid SUPABASE_URL: must use https://*.supabase.co');
      return { client: null, configured: false };
    }
    origin = parsed.origin;
  } catch {
    console.error('[supabase] Invalid SUPABASE_URL format');
    return { client: null, configured: false };
  }

  const cacheKey = `${origin}|${serviceKey}`;
  if (cachedSupabaseClient && cachedSupabaseKey === cacheKey) {
    return { client: cachedSupabaseClient, configured: true };
  }

  cachedSupabaseClient = createClient(origin, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
  cachedSupabaseKey = cacheKey;
  return { client: cachedSupabaseClient, configured: true };
}

function clampStr(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, max);
}

function sanitizeOrderId(raw: unknown): string {
  const str = clampStr(raw, 80);
  return str.replace(/[^a-zA-Z0-9_-]/g, '');
}

interface VerifiedUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  isAdmin: boolean;
}

async function verifyAuthHeader(authHeader: string | null | undefined): Promise<VerifiedUser | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token || token.length < 20) return null;

  try {
    const decoded: DecodedIdToken = await adminAuth.verifyIdToken(token);
    const email = (decoded.email || '').toLowerCase();
    const emailVerified = Boolean(decoded.email_verified);
    return {
      uid: decoded.uid,
      email,
      emailVerified,
      isAdmin: emailVerified && email === ADMIN_EMAIL.toLowerCase(),
    };
  } catch {
    return null;
  }
}

interface SupabasePurchaseRow {
  id: string;
  user_id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  payment_method: string;
  payment_status: string;
  status: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  coupon_code: string;
  item_summary: string;
  item_count: number;
  items: unknown;
  created_at: string;
}

function mapRowToOrder(row: SupabasePurchaseRow) {
  return {
    id: row.id,
    userId: row.user_id,
    orderNumber: row.order_number,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    address: row.address,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    status: row.status,
    subtotal: Number(row.subtotal || 0),
    discount: Number(row.discount || 0),
    shipping: Number(row.shipping || 0),
    total: Number(row.total || 0),
    couponCode: row.coupon_code || '',
    itemSummary: row.item_summary || '',
    itemCount: Number(row.item_count || 1),
    items: Array.isArray(row.items) ? row.items : [],
    source: 'supabase' as const,
    syncedToSupabase: true,
    createdAt: row.created_at,
  };
}

interface CleanLineItem {
  productId: string;
  name: string;
  brand: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

function sanitizeLineItems(rawItems: unknown): CleanLineItem[] {
  if (!Array.isArray(rawItems)) return [];
  const clean: CleanLineItem[] = [];
  for (const entry of rawItems.slice(0, 50)) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Record<string, unknown>;
    const productId = sanitizeOrderId(item.productId);
    const name = clampStr(item.name, 140);
    const quantity = Math.floor(Number(item.quantity));
    const unitPrice = Math.round(Number(item.unitPrice));
    if (!productId || !name || !Number.isFinite(quantity) || quantity < 1 || quantity > 20) continue;
    if (!Number.isFinite(unitPrice) || unitPrice < 0 || unitPrice > 500000) continue;
    clean.push({
      productId,
      name,
      brand: clampStr(item.brand, 80),
      size: clampStr(item.size, 40),
      color: clampStr(item.color, 40),
      quantity,
      unitPrice,
      lineTotal: unitPrice * quantity,
    });
  }
  return clean;
}

export interface ApiRequestInput {
  method: string;
  pathname: string;
  authHeader: string | null | undefined;
  body?: unknown;
}

export interface ApiResponseOutput {
  status: number;
  data: Record<string, unknown>;
}

export async function handlePurchasesApi(input: ApiRequestInput): Promise<ApiResponseOutput> {
  const method = input.method.toUpperCase();
  const pathname = input.pathname.replace(/\/+$/, '') || '/';

  // GET /api/purchases/status (admin only)
  if (method === 'GET' && pathname === '/api/purchases/status') {
    const user = await verifyAuthHeader(input.authHeader);
    if (!user || !user.isAdmin) {
      return { status: 401, data: { error: 'Authentication required' } };
    }
    const { configured } = getSupabase();
    return { status: 200, data: { configured } };
  }

  // POST /api/purchases (verified customer)
  if (method === 'POST' && pathname === '/api/purchases') {
    const user = await verifyAuthHeader(input.authHeader);
    if (!user || !user.emailVerified) {
      return {
        status: 401,
        data: { error: 'Please sign in with a verified Google account to place an order.' },
      };
    }

    const supa = getSupabase();
    if (!supa.configured) {
      return {
        status: 503,
        data: {
          configured: false,
          synced: false,
          error: 'Supabase storage is awaiting SUPABASE_SERVICE_ROLE_KEY configuration.',
        },
      };
    }

    const body = (input.body && typeof input.body === 'object' ? input.body : {}) as Record<string, unknown>;
    const id = sanitizeOrderId(body.id) || `ord_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const orderNumber = clampStr(body.orderNumber, 32).replace(/[^a-zA-Z0-9-]/g, '');
    const customerName = clampStr(body.customerName, 100);
    const customerEmail = clampStr(body.customerEmail, 150).toLowerCase();
    const customerPhone = clampStr(body.customerPhone, 24);
    const address = clampStr(body.address, 250);
    const city = clampStr(body.city, 80);
    const state = clampStr(body.state, 80);
    const pincode = clampStr(body.pincode, 12);
    const paymentMethod = clampStr(body.paymentMethod, 20).toLowerCase();
    const couponCode = clampStr(body.couponCode, 32).toUpperCase().replace(/[^A-Z0-9_-]/g, '');

    if (!orderNumber || customerName.length < 2 || !customerEmail.includes('@') || customerPhone.length < 7) {
      return { status: 400, data: { error: 'Invalid customer or order details.' } };
    }
    if (address.length < 4 || city.length < 2 || state.length < 2 || pincode.length < 4) {
      return { status: 400, data: { error: 'Incomplete delivery address.' } };
    }
    if (!ALLOWED_PAYMENT_METHODS.has(paymentMethod)) {
      return { status: 400, data: { error: 'Unsupported payment method.' } };
    }

    const items = sanitizeLineItems(body.items);
    if (items.length === 0) {
      return { status: 400, data: { error: 'At least one valid purchase item is required.' } };
    }

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const rawDiscount = Math.round(Number(body.discount || 0));
    const rawShipping = Math.round(Number(body.shipping || 0));
    const discount = Number.isFinite(rawDiscount) ? Math.min(subtotal, Math.max(0, rawDiscount)) : 0;
    const shipping = Number.isFinite(rawShipping) ? Math.min(5000, Math.max(0, rawShipping)) : 0;
    const total = Math.max(0, subtotal - discount + shipping);
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const itemSummary =
      clampStr(body.itemSummary, 1000) ||
      items.map((i) => `${i.quantity}x ${i.name} (${i.size}, ${i.color})`).join('; ').slice(0, 1000);
    const paymentStatus = paymentMethod === 'cod' ? 'pending_cod' : 'awaiting_gateway';

    try {
      const { data, error } = await supa.client
        .from('purchases')
        .upsert(
          {
            id,
            user_id: user.uid,
            order_number: orderNumber,
            customer_name: customerName,
            customer_email: customerEmail,
            customer_phone: customerPhone,
            address,
            city,
            state,
            pincode,
            payment_method: paymentMethod,
            payment_status: paymentStatus,
            status: 'placed',
            subtotal,
            discount,
            shipping,
            total,
            coupon_code: couponCode,
            item_summary: itemSummary,
            item_count: itemCount,
            items,
          },
          { onConflict: 'id' },
        )
        .select('*')
        .single();

      if (error || !data) {
        console.error('[supabase] Failed to insert purchase:', error?.code, error?.message);
        return {
          status: 502,
          data: {
            configured: true,
            synced: false,
            error: 'Could not store purchase in Supabase. Verify the purchases table schema has been created.',
          },
        };
      }

      return {
        status: 201,
        data: {
          configured: true,
          synced: true,
          purchase: mapRowToOrder(data as SupabasePurchaseRow),
        },
      };
    } catch (err) {
      console.error('[supabase] Unexpected insert error:', err instanceof Error ? err.message : err);
      return { status: 500, data: { configured: true, synced: false, error: 'Database request failed.' } };
    }
  }

  // GET /api/purchases (signed-in customer's own orders)
  if (method === 'GET' && pathname === '/api/purchases') {
    const user = await verifyAuthHeader(input.authHeader);
    if (!user) {
      return { status: 401, data: { error: 'Authentication required.' } };
    }

    const supa = getSupabase();
    if (!supa.configured) {
      return { status: 200, data: { configured: false, purchases: [] } };
    }

    try {
      const { data, error } = await supa.client
        .from('purchases')
        .select('*')
        .eq('user_id', user.uid)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('[supabase] Failed to read user purchases:', error.code, error.message);
        return { status: 502, data: { error: 'Could not load purchases from Supabase.' } };
      }

      return {
        status: 200,
        data: {
          configured: true,
          purchases: (data || []).map((row) => mapRowToOrder(row as SupabasePurchaseRow)),
        },
      };
    } catch (err) {
      console.error('[supabase] Unexpected read error:', err instanceof Error ? err.message : err);
      return { status: 500, data: { error: 'Database request failed.' } };
    }
  }

  // GET /api/admin/purchases (verified admin only)
  if (method === 'GET' && pathname === '/api/admin/purchases') {
    const user = await verifyAuthHeader(input.authHeader);
    if (!user || !user.isAdmin) {
      return { status: 403, data: { error: 'Administrator access required.' } };
    }

    const supa = getSupabase();
    if (!supa.configured) {
      return { status: 200, data: { configured: false, purchases: [] } };
    }

    try {
      const { data, error } = await supa.client
        .from('purchases')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);

      if (error) {
        console.error('[supabase] Failed to read admin purchases:', error.code, error.message);
        return { status: 502, data: { error: 'Could not load purchases from Supabase.' } };
      }

      return {
        status: 200,
        data: {
          configured: true,
          purchases: (data || []).map((row) => mapRowToOrder(row as SupabasePurchaseRow)),
        },
      };
    } catch (err) {
      console.error('[supabase] Unexpected admin read error:', err instanceof Error ? err.message : err);
      return { status: 500, data: { error: 'Database request failed.' } };
    }
  }

  // PATCH /api/admin/purchases/:id
  const patchMatch = pathname.match(/^\/api\/admin\/purchases\/([^/]+)$/);
  if (method === 'PATCH' && patchMatch) {
    const user = await verifyAuthHeader(input.authHeader);
    if (!user) {
      return { status: 401, data: { error: 'Authentication required.' } };
    }

    const id = sanitizeOrderId(decodeURIComponent(patchMatch[1]));
    const body = (input.body && typeof input.body === 'object' ? input.body : {}) as Record<string, unknown>;
    const nextStatus = clampStr(body.status, 24).toLowerCase();
    if (!id || !ALLOWED_STATUSES.has(nextStatus)) {
      return { status: 400, data: { error: 'Invalid order id or status.' } };
    }

    const supa = getSupabase();
    if (!supa.configured) {
      return { status: 200, data: { configured: false, updated: false } };
    }

    try {
      if (!user.isAdmin) {
        if (nextStatus !== 'cancelled') {
          return { status: 403, data: { error: 'Only administrators can update fulfillment status.' } };
        }
        const { data: existing, error: lookupError } = await supa.client
          .from('purchases')
          .select('user_id, status')
          .eq('id', id)
          .maybeSingle();

        if (lookupError || !existing) {
          return { status: 404, data: { error: 'Purchase not found.' } };
        }
        if (existing.user_id !== user.uid || existing.status !== 'placed') {
          return { status: 403, data: { error: 'Only your newly placed orders can be cancelled.' } };
        }
      }

      const { error } = await supa.client
        .from('purchases')
        .update({ status: nextStatus })
        .eq('id', id);

      if (error) {
        console.error('[supabase] Failed to update purchase status:', error.code, error.message);
        return { status: 502, data: { error: 'Could not update purchase status.' } };
      }

      return { status: 200, data: { configured: true, updated: true, status: nextStatus } };
    } catch (err) {
      console.error('[supabase] Unexpected status update error:', err instanceof Error ? err.message : err);
      return { status: 500, data: { error: 'Database request failed.' } };
    }
  }

  return { status: 404, data: { error: 'API route not found.' } };
}
