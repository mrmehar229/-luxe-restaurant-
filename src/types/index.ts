// ============================================================
// LUXE RESTAURANT — GLOBAL TYPE DEFINITIONS
// ============================================================

export type OrderStatus =
  | 'pending' | 'confirmed' | 'preparing'
  | 'ready' | 'out_for_delivery' | 'delivered' | 'cancelled';

export type UserRole = 'customer' | 'staff' | 'admin' | 'super_admin';
export type PaymentMethod = 'cash_on_delivery' | 'card' | 'online';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type OfferType = 'percentage' | 'fixed' | 'bogo' | 'free_delivery';

// ─── DATABASE ENTITIES ────────────────────────────────────────

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  is_active: boolean;
  total_orders: number;
  total_spent: number;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  emoji: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // computed
  product_count?: number;
}

export interface ProductCustomization {
  name: string;
  options: string[];
  required: boolean;
  price_modifier?: Record<string, number>;
}

export interface NutritionInfo {
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
}

export interface Product {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  price: number;
  original_price: number | null;
  image_url: string | null;
  images: string[];
  ingredients: string[];
  allergens: string[];
  nutrition_info: NutritionInfo;
  customizations: ProductCustomization[];
  is_featured: boolean;
  is_popular: boolean;
  is_new: boolean;
  is_vegetarian: boolean;
  is_vegan: boolean;
  is_spicy: boolean;
  spice_level: number;
  prep_time_min: number;
  calories: number | null;
  rating: number;
  review_count: number;
  stock_count: number | null;
  is_available: boolean;
  sort_order: number;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
  // joined
  category?: Category;
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string | null;
  guest_name: string | null;
  rating: number;
  comment: string | null;
  is_approved: boolean;
  created_at: string;
  profile?: Pick<Profile, 'full_name' | 'avatar_url'>;
}

export interface Offer {
  id: string;
  title: string;
  description: string | null;
  code: string | null;
  type: OfferType;
  value: number;
  min_order_amount: number;
  max_discount_amount: number | null;
  image_url: string | null;
  is_active: boolean;
  usage_limit: number | null;
  usage_count: number;
  applicable_products: string[];
  applicable_categories: string[];
  starts_at: string;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Address {
  id: string;
  user_id: string;
  label: string;
  full_address: string;
  area: string | null;
  city: string;
  landmark: string | null;
  latitude: number | null;
  longitude: number | null;
  is_default: boolean;
  created_at: string;
}

export interface OrderItem {
  product_id: string;
  name: string;
  price: number;
  qty: number;
  image_url?: string;
  customizations: Record<string, string>;
  subtotal: number;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string | null;
  guest_name: string | null;
  guest_phone: string | null;
  guest_email: string | null;
  delivery_address: string;
  delivery_area: string | null;
  delivery_city: string;
  latitude: number | null;
  longitude: number | null;
  maps_link: string | null;
  items: OrderItem[];
  subtotal: number;
  delivery_fee: number;
  discount_amount: number;
  tax_amount: number;
  total: number;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  coupon_code: string | null;
  offer_id: string | null;
  customer_notes: string | null;
  kitchen_notes: string | null;
  estimated_time: number;
  confirmed_at: string | null;
  prepared_at: string | null;
  dispatched_at: string | null;
  delivered_at: string | null;
  cancelled_at: string | null;
  cancellation_reason: string | null;
  whatsapp_sent: boolean;
  created_at: string;
  updated_at: string;
  // joined
  profile?: Pick<Profile, 'full_name' | 'phone'>;
}

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  status: OrderStatus;
  note: string | null;
  changed_by: string | null;
  created_at: string;
}

// ─── CART STORE ───────────────────────────────────────────────

export interface CartItem {
  product: Product;
  qty: number;
  customizations: Record<string, string>;
  uniqueKey: string; // product_id + JSON(customizations)
}

export interface CartStore {
  items: CartItem[];
  addItem: (product: Product, qty?: number, customizations?: Record<string, string>) => void;
  removeItem: (uniqueKey: string) => void;
  updateQty: (uniqueKey: string, qty: number) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getItemCount: () => number;
  appliedOffer: Offer | null;
  applyOffer: (offer: Offer) => void;
  removeOffer: () => void;
}

// ─── CHECKOUT ─────────────────────────────────────────────────

export interface CheckoutFormData {
  full_name: string;
  phone: string;
  email?: string;
  delivery_address: string;
  area?: string;
  landmark?: string;
  payment_method: PaymentMethod;
  customer_notes?: string;
  coupon_code?: string;
  latitude?: number;
  longitude?: number;
}

// ─── API RESPONSES ────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  data: T | null;
  error: string | null;
  status: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── ADMIN ANALYTICS ──────────────────────────────────────────

export interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  pendingOrders: number;
  todayOrders: number;
  todayRevenue: number;
  avgOrderValue: number;
  topProducts: Array<{ name: string; count: number; revenue: number }>;
  revenueByDay: Array<{ date: string; revenue: number; orders: number }>;
  ordersByStatus: Record<OrderStatus, number>;
}

// ─── COMPONENT PROPS ──────────────────────────────────────────

export interface PageProps {
  params: Record<string, string>;
  searchParams: Record<string, string | string[] | undefined>;
}

export interface ButtonVariant {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface SeoMeta {
  title: string;
  description: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product';
  keywords?: string[];
}

// ─── SETTINGS ─────────────────────────────────────────────────

export interface SiteSettings {
  delivery_fee: { default: number; free_above: number };
  tax_rate: { percentage: number };
  estimated_delivery: { min: number; max: number };
  restaurant_open: Record<string, string>;
  social_links: { instagram: string; facebook: string; twitter: string };
  featured_banner: { enabled: boolean; text: string; link: string };
}
