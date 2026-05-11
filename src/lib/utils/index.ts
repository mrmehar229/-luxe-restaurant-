import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { CartItem, CheckoutFormData, Order } from '@/types';

// ─── CLASS MERGE ──────────────────────────────────────────────
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── CURRENCY ─────────────────────────────────────────────────
export function formatCurrency(amount: number): string {
  const symbol = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL ?? '₨';
  return `${symbol}${amount.toLocaleString('en-PK')}`;
}

// ─── DATE ─────────────────────────────────────────────────────
export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-PK', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(date));
}

export function timeAgo(date: string | Date): string {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// ─── SLUGIFY ──────────────────────────────────────────────────
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ─── CART CALCULATIONS ────────────────────────────────────────
export function calcDeliveryFee(subtotal: number): number {
  const freeAbove = 2000;
  const defaultFee = 150;
  return subtotal >= freeAbove ? 0 : defaultFee;
}

export function calcDiscount(subtotal: number, offer: { type: string; value: number; max_discount_amount?: number | null } | null): number {
  if (!offer) return 0;
  if (offer.type === 'percentage') {
    const disc = (subtotal * offer.value) / 100;
    return offer.max_discount_amount ? Math.min(disc, offer.max_discount_amount) : disc;
  }
  if (offer.type === 'fixed') return Math.min(offer.value, subtotal);
  if (offer.type === 'free_delivery') return calcDeliveryFee(subtotal);
  return 0;
}

export function getCartUniqueKey(productId: string, customizations: Record<string, string>): string {
  return `${productId}_${JSON.stringify(customizations)}`;
}

// ─── WHATSAPP ─────────────────────────────────────────────────
// ─── WHATSAPP ─────────────────────────────────────────────────
export function buildWhatsAppMessage(order: {
  order_number: string;
  guest_name?: string | null;
  guest_phone?: string | null;
  delivery_address: string;
  maps_link?: string | null;
  items: Array<{ name: string; qty: number; price: number; customizations?: Record<string, string>; subtotal: number }>;
  subtotal: number;
  delivery_fee: number;
  discount_amount: number;
  total: number;
  payment_method: string;
  customer_notes?: string | null;
  created_at: string;
}): string {
  const restaurant = process.env.NEXT_PUBLIC_RESTAURANT_NAME ?? 'Luxe Bistro';
  const symbol = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL ?? '₨';

  const itemLines = order.items.map((item) => {
    const customs = item.customizations
      ? Object.entries(item.customizations)
        .filter(([, v]) => v)
        .map(([k, v]) => `      ↳ ${k}: *${v}*`)
        .join('\n')
      : '';
    return `🍽️ *${item.name}*\n   Qty: ${item.qty} × ${symbol}${item.price.toLocaleString()} = *${symbol}${item.subtotal.toLocaleString()}*${customs ? '\n' + customs : ''}`;
  }).join('\n\n');

  const discountLine = order.discount_amount > 0
    ? `\n🏷️ Discount: *-${symbol}${order.discount_amount.toLocaleString()}*` : '';

  const mapsLine = order.maps_link
    ? `\n📍 *Live Location:*\n🗺️ ${order.maps_link}` : '';

  const notesLine = order.customer_notes
    ? `\n\n📝 *Special Notes:* ${order.customer_notes}` : '';

  const paymentEmoji: Record<string, string> = {
    cash_on_delivery: '💵', card: '💳', online: '📱',
  };

  const message = `
🌟 *NEW ORDER RECEIVED!* 🌟
━━━━━━━━━━━━━━━━━━━━━━━━━━
🏪 *${restaurant}*
🧾 *Order #${order.order_number}*
🕐 ${new Date(order.created_at).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })}

━━━━━━━━━━━━━━━━━━━━━━━━━━
👤 *CUSTOMER DETAILS*
━━━━━━━━━━━━━━━━━━━━━━━━━━
👨 Name: *${order.guest_name ?? 'N/A'}*
📞 Phone: *${order.guest_phone ?? 'N/A'}*
🏠 Address: *${order.delivery_address}*${mapsLine}

━━━━━━━━━━━━━━━━━━━━━━━━━━
🛒 *ORDER ITEMS*
━━━━━━━━━━━━━━━━━━━━━━━━━━

${itemLines}${notesLine}

━━━━━━━━━━━━━━━━━━━━━━━━━━
💰 *PAYMENT SUMMARY*
━━━━━━━━━━━━━━━━━━━━━━━━━━
🧮 Subtotal: ${symbol}${order.subtotal.toLocaleString()}
🚚 Delivery: *${order.delivery_fee === 0 ? 'FREE 🎉' : `${symbol}${order.delivery_fee}`}*${discountLine}

💎 *TOTAL: ${symbol}${order.total.toLocaleString()}*
${paymentEmoji[order.payment_method] ?? '💰'} Payment: *${order.payment_method.replace(/_/g, ' ').toUpperCase()}*

━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ *Please confirm this order!*
📞 Callback: *${order.guest_phone ?? 'N/A'}*
━━━━━━━━━━━━━━━━━━━━━━━━━━
`.trim();

  return encodeURIComponent(message);
}

export function getWhatsAppUrl(encodedMessage: string): string {
  const phone = (process.env.NEXT_PUBLIC_RESTAURANT_WHATSAPP ?? '').replace(/[^\d]/g, '');
  return `https://wa.me/${phone}?text=${encodedMessage}`;
}

// ─── GOOGLE MAPS ──────────────────────────────────────────────
export function buildMapsLink(lat: number, lng: number): string {
  return `https://maps.google.com/?q=${lat},${lng}`;
}

// ─── ORDER STATUS ─────────────────────────────────────────────
export const ORDER_STATUS_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  pending: { label: 'Pending', color: 'text-yellow-400 bg-yellow-400/10', icon: '⏳' },
  confirmed: { label: 'Confirmed', color: 'text-blue-400 bg-blue-400/10', icon: '✅' },
  preparing: { label: 'Preparing', color: 'text-orange-400 bg-orange-400/10', icon: '👨‍🍳' },
  ready: { label: 'Ready', color: 'text-green-400 bg-green-400/10', icon: '✨' },
  out_for_delivery: { label: 'Out for Delivery', color: 'text-purple-400 bg-purple-400/10', icon: '🛵' },
  delivered: { label: 'Delivered', color: 'text-emerald-400 bg-emerald-400/10', icon: '🎉' },
  cancelled: { label: 'Cancelled', color: 'text-red-400 bg-red-400/10', icon: '❌' },
};

// ─── VALIDATION ───────────────────────────────────────────────
export function isValidPhone(phone: string): boolean {
  return /^(\+92|0)[0-9]{10}$/.test(phone.replace(/\s/g, ''));
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ─── IMAGE ────────────────────────────────────────────────────
export function getImageUrl(path: string | null, bucket = 'product-images'): string {
  if (!path) return '/images/placeholder-dish.jpg';
  if (path.startsWith('http')) return path;
  return `${process.env.NEXT_PUBLIC_IMAGE_CDN_URL}/${bucket}/${path}`;
}

// ─── TRUNCATE ─────────────────────────────────────────────────
export function truncate(str: string, max: number): string {
  return str.length > max ? `${str.slice(0, max)}…` : str;
}

// ─── DEBOUNCE ─────────────────────────────────────────────────
export function debounce<T extends (...args: unknown[]) => unknown>(fn: T, wait: number) {
  let timer: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}
