import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { calcDiscount } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const code = sp.get('code');
    const subtotal = parseFloat(sp.get('subtotal') ?? '0');

    if (!code) return NextResponse.json({ error: 'Code is required' }, { status: 400 });

    const supabase = await createServerSupabaseClient();
    const { data: offer, error } = await supabase
      .from('offers')
      .select('*')
      .eq('code', code.toUpperCase())
      .eq('is_active', true)
      .single();

    if (error || !offer) return NextResponse.json({ error: 'Invalid or expired coupon code' }, { status: 404 });

    // Check expiry
    if (offer.expires_at && new Date(offer.expires_at) < new Date()) {
      return NextResponse.json({ error: 'This coupon has expired' }, { status: 400 });
    }

    // Check usage limit
    if (offer.usage_limit && offer.usage_count >= offer.usage_limit) {
      return NextResponse.json({ error: 'This coupon has reached its usage limit' }, { status: 400 });
    }

    // Check minimum order
    if (subtotal < offer.min_order_amount) {
      return NextResponse.json({
        error: `Minimum order of ₨${offer.min_order_amount.toLocaleString()} required for this coupon`,
      }, { status: 400 });
    }

    const savings = calcDiscount(subtotal, offer);
    return NextResponse.json({ offer, savings });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
