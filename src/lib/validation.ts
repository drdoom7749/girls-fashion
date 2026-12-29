const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const COUPON_REGEX = /^[A-Z0-9_-]+$/;

export function sanitizeId(raw: string, fallback = 'item'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  if (!cleaned || !ID_REGEX.test(cleaned)) return fallback;
  return cleaned;
}

export function clampStr(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

export function isValidCouponCode(code: string): boolean {
  return code.length >= 2 && code.length <= 32 && COUPON_REGEX.test(code);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && email.trim().length <= 150;
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function isValidPincode(pin: string): boolean {
  const cleaned = pin.trim();
  return /^[0-9]{5,10}$/.test(cleaned);
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function calcDiscountPercent(price: number, originalPrice: number): number {
  if (originalPrice <= price || originalPrice <= 0) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}
