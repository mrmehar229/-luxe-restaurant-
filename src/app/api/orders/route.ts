import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { z } from 'zod';

const orderSchema = z.object({
  guest_name: z.string().min(2),
  guest_phone: z.string().regex(/^(\+92|0)[0-9]{10}$/),
  guest_email: z.string().email().nullable().optional(),
  delivery_address: z.string().min(5),
  area: z.string().nullable().optional(),
  landmark: z.string().nullable().optional(),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  maps_link: z.string().nullable().optional(),
  items: z.array(z.object({
    product_id: z.string(),
    name: z.string(),
    price: z.number().positive(),
    qty: z.number().int().positive(),
    image_url: z.string().nullable().optional(),
    customizations: z.record(z.string()).default({}),
    subtotal: z.number().positive(),
  })).min(1),
  subtotal: z.number().positive(),
  delivery_fee: z.number().min(0),
  discount_amount: z.number().min(0).default(0),
  tax_amount: z.number().min(0).default(0),
  total: z.number().positive(),
  payment_method: z.enum(['cash_on_delivery', 'card', 'online']),
  coupon_code: z.string().nullable().optional(),
  offer_id: z.string().uuid().nullable().optional(),
  customer_notes: z.string().max(500).nullable().optional(),
});

// Simple rate limiting (in-memory, use Redis in production)
const requestCounts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const window = 60_000; // 1 min
  const limit = 5; // 5 orders per minute per IP

  const entry = requestCounts.get(ip);
  if (!entry || now > entry.resetAt) {
    requestCounts.set(ip, { count: 1, resetAt: now + window });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count++;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    // Rate limiting
    const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip') ?? 'unknown';
    if (!checkRateLimit(ip)) {
      return NextResponse.json({ error: 'Too many requests. Please try again in a minute.' }, { status: 429 });
    }

    const body = await req.json();
    const parsed = orderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid order data', details: parsed.error.flatten() }, { status: 400 });
    }

    const data = parsed.data;
    const supabase = createAdminClient();

    // Generate order number
    const date = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    const dateStr = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
    const rand = Math.floor(1000 + Math.random() * 9000);
    const orderNum = `LB-${dateStr}-${rand}`;

    // Create order
    const { data: order, error } = await supabase
      .from('orders')
      .insert({
        order_number: orderNum,
        guest_name: data.guest_name,
        guest_phone: data.guest_phone,
        guest_email: data.guest_email ?? null,
        delivery_address: data.delivery_address,
        delivery_area: data.area ?? null,
        delivery_city: 'Islamabad',
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
        maps_link: data.maps_link ?? null,
        items: data.items,
        subtotal: data.subtotal,
        delivery_fee: data.delivery_fee,
        discount_amount: data.discount_amount,
        tax_amount: data.tax_amount,
        total: data.total,
        payment_method: data.payment_method,
        coupon_code: data.coupon_code ?? null,
        offer_id: data.offer_id ?? null,
        customer_notes: data.customer_notes ?? null,
        status: 'pending',
        payment_status: 'pending',
      })
      .select()
      .single();

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }

    // Log status history
    await supabase.from('order_status_history').insert({
      order_id: order.id,
      status: 'pending',
      note: 'Order placed by customer',
    });

    // Increment offer usage
    if (data.offer_id) {
      await supabase.rpc('increment', { table: 'offers', id: data.offer_id, field: 'usage_count' });
    }

    return NextResponse.json({ order, message: 'Order created successfully' }, { status: 201 });

  } catch (err) {
    console.error('Order creation error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const supabase = createAdminClient();
    const searchParams = req.nextUrl.searchParams;
    const orderNumber = searchParams.get('order_number');
    const page = parseInt(searchParams.get('page') ?? '1');
    const limit = parseInt(searchParams.get('limit') ?? '20');
    const status = searchParams.get('status');
    const offset = (page - 1) * limit;

    let query = supabase.from('orders').select('*', { count: 'exact' });

    if (orderNumber) query = query.eq('order_number', orderNumber);
    if (status) query = query.eq('status', status);

    query = query.order('created_at', { ascending: false }).range(offset, offset + limit - 1);

    const { data, error, count } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ data, count, page, limit, totalPages: Math.ceil((count ?? 0) / limit) });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
