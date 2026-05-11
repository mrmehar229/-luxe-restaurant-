import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient, createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const sp = req.nextUrl.searchParams;
    const category = sp.get('category');
    const featured = sp.get('featured');
    const popular = sp.get('popular');
    const search = sp.get('search');
    const limit = parseInt(sp.get('limit') ?? '50');
    const page = parseInt(sp.get('page') ?? '1');
    const offset = (page - 1) * limit;

    let query = supabase
      .from('products')
      .select('*, category:categories(id, name, slug, emoji)', { count: 'exact' })
      .eq('is_available', true);

    if (category && category !== 'all') {
      const { data: cat } = await supabase.from('categories').select('id').eq('slug', category).single();
      if (cat) query = query.eq('category_id', cat.id);
    }
    if (featured === 'true') query = query.eq('is_featured', true);
    if (popular === 'true') query = query.eq('is_popular', true);
    if (search) query = query.ilike('name', `%${search}%`);

    query = query.order('sort_order').range(offset, offset + limit - 1);

    const { data, error, count } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ data, count, page, limit, totalPages: Math.ceil((count ?? 0) / limit) });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = createAdminClient();
    const body = await req.json();

    const { data, error } = await supabase
      .from('products')
      .insert(body)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
