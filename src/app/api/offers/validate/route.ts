import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { calcDiscount } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const supabase = createAdminClient();
    const sp = req.nextUrl.searchParams;
    const code = sp.get('code');
    const subtotal = parseFloat(sp.get('subtotal') ?? '0');
    if (!code) return NextResponse.json({ error: 'Code is required' }, { status: 400 });
    const { data: offer, error } = await supabase
      .from('offers')
      .select('*')
      .eq('code', code.toUpperCase())
      .eq('is_active', true)
      .single();
    if (error || !offer) return NextResponse.json({ error: 'Invalid or expired coupon code' }, { status: 404 });
    const savings = calcDiscount(subtotal, offer);
    return NextResponse.json({ offer, savings });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}