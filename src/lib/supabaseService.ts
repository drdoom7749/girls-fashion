import type { User } from 'firebase/auth';
import type { OrderRecord, OrderStatus, PurchaseLineItem } from '../types/store';

export interface SupabaseSyncResult {
  configured: boolean;
  synced: boolean;
  purchase?: OrderRecord;
  error?: string;
}

export interface SupabaseListResult {
  configured: boolean;
  purchases: OrderRecord[];
}

function parseOrder(raw: Record<string, unknown>): OrderRecord {
  const createdRaw = typeof raw.createdAt === 'string' ? Date.parse(raw.createdAt) : NaN;
  return {
    id: String(raw.id || ''),
    userId: String(raw.userId || ''),
    orderNumber: String(raw.orderNumber || ''),
    customerName: String(raw.customerName || ''),
    customerEmail: String(raw.customerEmail || ''),
    customerPhone: String(raw.customerPhone || ''),
    address: String(raw.address || ''),
    city: String(raw.city || ''),
    state: String(raw.state || ''),
    pincode: String(raw.pincode || ''),
    paymentMethod: (raw.paymentMethod as OrderRecord['paymentMethod']) || 'cod',
    paymentStatus: (raw.paymentStatus as OrderRecord['paymentStatus']) || 'pending_cod',
    status: (raw.status as OrderStatus) || 'placed',
    subtotal: Number(raw.subtotal || 0),
    discount: Number(raw.discount || 0),
    shipping: Number(raw.shipping || 0),
    total: Number(raw.total || 0),
    couponCode: typeof raw.couponCode === 'string' ? raw.couponCode : '',
    itemSummary: String(raw.itemSummary || ''),
    itemCount: Number(raw.itemCount || 1),
    items: Array.isArray(raw.items) ? (raw.items as PurchaseLineItem[]) : undefined,
    source: 'supabase',
    syncedToSupabase: true,
    createdAt: Number.isFinite(createdRaw) ? new Date(createdRaw) : null,
  };
}

async function getAuthHeaders(user: User): Promise<Record<string, string>> {
  const idToken = await user.getIdToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${idToken}`,
  };
}

export async function syncPurchaseToSupabase(
  user: User,
  order: OrderRecord & { items: PurchaseLineItem[] },
): Promise<SupabaseSyncResult> {
  try {
    const headers = await getAuthHeaders(user);
    const res = await fetch('/api/purchases', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        id: order.id,
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        customerPhone: order.customerPhone,
        address: order.address,
        city: order.city,
        state: order.state,
        pincode: order.pincode,
        paymentMethod: order.paymentMethod,
        subtotal: order.subtotal,
        discount: order.discount,
        shipping: order.shipping,
        total: order.total,
        couponCode: order.couponCode || '',
        itemSummary: order.itemSummary,
        itemCount: order.itemCount,
        items: order.items,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      return {
        configured: data.configured !== false,
        synced: false,
        error: typeof data.error === 'string' ? data.error : 'Unable to sync purchase to Supabase.',
      };
    }

    return {
      configured: true,
      synced: true,
      purchase:
        data.purchase && typeof data.purchase === 'object'
          ? parseOrder(data.purchase as Record<string, unknown>)
          : undefined,
    };
  } catch {
    return {
      configured: false,
      synced: false,
      error: 'Supabase sync endpoint could not be reached.',
    };
  }
}

export async function fetchSupabaseUserPurchases(user: User): Promise<SupabaseListResult> {
  try {
    const headers = await getAuthHeaders(user);
    const res = await fetch('/api/purchases', { method: 'GET', headers });
    if (!res.ok) return { configured: false, purchases: [] };
    const data = (await res.json()) as { configured?: boolean; purchases?: Record<string, unknown>[] };
    return {
      configured: Boolean(data.configured),
      purchases: Array.isArray(data.purchases) ? data.purchases.map(parseOrder) : [],
    };
  } catch {
    return { configured: false, purchases: [] };
  }
}

export async function fetchSupabaseAdminPurchases(user: User): Promise<SupabaseListResult> {
  try {
    const headers = await getAuthHeaders(user);
    const res = await fetch('/api/admin/purchases', { method: 'GET', headers });
    if (!res.ok) return { configured: false, purchases: [] };
    const data = (await res.json()) as { configured?: boolean; purchases?: Record<string, unknown>[] };
    return {
      configured: Boolean(data.configured),
      purchases: Array.isArray(data.purchases) ? data.purchases.map(parseOrder) : [],
    };
  } catch {
    return { configured: false, purchases: [] };
  }
}

export async function updateSupabasePurchaseStatus(
  user: User,
  orderId: string,
  status: OrderStatus,
): Promise<{ configured: boolean; updated: boolean }> {
  try {
    const headers = await getAuthHeaders(user);
    const res = await fetch(`/api/admin/purchases/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ status }),
    });
    if (!res.ok) return { configured: false, updated: false };
    const data = (await res.json()) as { configured?: boolean; updated?: boolean };
    return {
      configured: Boolean(data.configured),
      updated: Boolean(data.updated),
    };
  } catch {
    return { configured: false, updated: false };
  }
}

export function mergeOrders(primary: OrderRecord[], supabaseOrders: OrderRecord[]): OrderRecord[] {
  const map = new Map<string, OrderRecord>();
  for (const order of primary) {
    map.set(order.id, order);
  }
  for (const supa of supabaseOrders) {
    const existing = map.get(supa.id);
    if (existing) {
      map.set(supa.id, {
        ...existing,
        ...supa,
        source: 'both',
        syncedToSupabase: true,
        createdAt: supa.createdAt || existing.createdAt,
      });
    } else {
      map.set(supa.id, { ...supa, source: 'supabase', syncedToSupabase: true });
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0),
  );
}
