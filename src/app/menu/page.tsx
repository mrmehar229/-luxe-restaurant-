'use client';

import { Suspense } from 'react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Search, SlidersHorizontal, Star, Clock, Flame, Leaf, X, Plus, ChevronDown } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { useCartStore } from '@/store/cart';
import { formatCurrency, cn } from '@/lib/utils';
import type { Product, Category } from '@/types';

// Mock data — replace with Supabase fetch
const MOCK_CATEGORIES = [
  { id: '1', name: 'All', slug: 'all', emoji: '🍽️', sort_order: 0, is_active: true, created_at: '', updated_at: '' },
  { id: '2', name: 'Starters', slug: 'starters', emoji: '🥗', sort_order: 1, is_active: true, created_at: '', updated_at: '' },
  { id: '3', name: 'Signature Mains', slug: 'signature-mains', emoji: '🍽️', sort_order: 2, is_active: true, created_at: '', updated_at: '' },
  { id: '4', name: 'Grills & BBQ', slug: 'grills-bbq', emoji: '🔥', sort_order: 3, is_active: true, created_at: '', updated_at: '' },
  { id: '5', name: 'Pasta & Risotto', slug: 'pasta-risotto', emoji: '🍝', sort_order: 4, is_active: true, created_at: '', updated_at: '' },
  { id: '6', name: 'Seafood', slug: 'seafood', emoji: '🦞', sort_order: 5, is_active: true, created_at: '', updated_at: '' },
  { id: '7', name: 'Desserts', slug: 'desserts', emoji: '🍰', sort_order: 6, is_active: true, created_at: '', updated_at: '' },
  { id: '8', name: 'Beverages', slug: 'beverages', emoji: '🍹', sort_order: 7, is_active: true, created_at: '', updated_at: '' },
];

const MOCK_PRODUCTS: Partial<Product>[] = [
  { id: '1', name: 'Truffle Wagyu Burger', slug: 'truffle-wagyu-burger', price: 3200, original_price: 3800, image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600', rating: 4.9, review_count: 312, is_new: true, is_spicy: false, is_vegetarian: false, is_featured: true, prep_time_min: 25, short_description: 'A4 Wagyu beef, black truffle aioli, brioche bun', category_id: '3' },
  { id: '2', name: 'Lobster Bisque Risotto', slug: 'lobster-bisque-risotto', price: 4800, image_url: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=600', rating: 4.8, review_count: 189, is_new: false, is_spicy: false, is_vegetarian: false, is_popular: true, prep_time_min: 35, short_description: 'Boston lobster, saffron risotto, herb oil', category_id: '6' },
  { id: '3', name: 'Smoked Lamb Chops', slug: 'smoked-lamb-chops', price: 5500, original_price: 6000, image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600', rating: 4.9, review_count: 245, is_new: false, is_spicy: true, is_vegetarian: false, prep_time_min: 40, short_description: 'French rack of lamb, chimichurri, roasted garlic mash', category_id: '4' },
  { id: '4', name: 'Burrata Arancini', slug: 'burrata-arancini', price: 1800, image_url: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600', rating: 4.7, review_count: 156, is_new: true, is_spicy: false, is_vegetarian: true, prep_time_min: 15, short_description: 'Crispy risotto balls, fresh burrata, tomato concassé', category_id: '2' },
  { id: '5', name: 'Black Truffle Pasta', slug: 'black-truffle-pasta', price: 3600, image_url: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=600', rating: 4.8, review_count: 203, is_new: false, is_spicy: false, is_vegetarian: true, prep_time_min: 25, short_description: 'House-made tagliatelle, summer truffle, parmesan', category_id: '5' },
  { id: '6', name: 'Molten Chocolate Lava', slug: 'molten-chocolate-lava', price: 1400, image_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600', rating: 4.9, review_count: 412, is_new: false, is_spicy: false, is_vegetarian: true, is_popular: true, prep_time_min: 20, short_description: 'Valrhona 72% dark chocolate, vanilla bean ice cream', category_id: '7' },
  { id: '7', name: 'Tiger Prawn Skewers', slug: 'tiger-prawn-skewers', price: 2800, image_url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600', rating: 4.7, review_count: 178, is_new: false, is_spicy: true, is_vegetarian: false, prep_time_min: 20, short_description: 'Tiger prawns, garlic butter, lemon herb quinoa', category_id: '4' },
  { id: '8', name: 'Saffron Chicken', slug: 'saffron-chicken', price: 2400, image_url: 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=600', rating: 4.6, review_count: 267, is_new: false, is_spicy: false, is_vegetarian: false, prep_time_min: 30, short_description: 'Saffron marinated chicken, golden pilaf, raita', category_id: '3' },
];

type SortOption = 'popular' | 'newest' | 'price_asc' | 'price_desc' | 'rating';
type DietFilter = 'all' | 'vegetarian' | 'spicy';

function MenuContent() {
  const searchParams = useSearchParams();
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') ?? 'all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('popular');
  const [dietFilter, setDietFilter] = useState<DietFilter>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [products] = useState(MOCK_PRODUCTS);

  const { addItem } = useCartStore();

  // Filter & sort
  const filtered = products.filter((p) => {
    const matchSearch = !search || p.name?.toLowerCase().includes(search.toLowerCase()) || p.short_description?.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCategory === 'all' || p.category_id === MOCK_CATEGORIES.find((c) => c.slug === activeCategory)?.id;
    const matchDiet = dietFilter === 'all' || (dietFilter === 'vegetarian' && p.is_vegetarian) || (dietFilter === 'spicy' && p.is_spicy);
    return matchSearch && matchCat && matchDiet;
  }).sort((a, b) => {
    if (sort === 'price_asc') return (a.price ?? 0) - (b.price ?? 0);
    if (sort === 'price_desc') return (b.price ?? 0) - (a.price ?? 0);
    if (sort === 'rating') return (b.rating ?? 0) - (a.rating ?? 0);
    if (sort === 'newest') return (b.is_new ? 1 : 0) - (a.is_new ? 1 : 0);
    return (b.is_popular ? 1 : 0) - (a.is_popular ? 1 : 0);
  });

  const handleAdd = (product: Partial<Product>) => {
    addItem(product as Product);
    toast.success(`${product.name} added to cart!`, { icon: '🍽️' });
  };

  return (
    <div className="pt-[72px]">
      {/* Hero banner */}
      <div className="relative h-48 md:h-64 overflow-hidden">
        <Image src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1600" alt="Menu" fill className="object-cover" />
        <div className="absolute inset-0 bg-surface/80 backdrop-blur-sm" />
        <div className="relative container-custom h-full flex flex-col justify-end pb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-brand-400 font-body text-sm font-semibold uppercase tracking-widest mb-2">Explore</p>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-white">Our Menu</h1>
          </motion.div>
        </div>
      </div>

      <div className="container-custom py-8">
        {/* Search + Filters */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row gap-4 mb-8">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              placeholder="Search dishes, ingredients..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-glass pl-11 pr-10"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort */}
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="input-glass appearance-none pr-10 cursor-pointer min-w-[160px]"
            >
              <option value="popular">Most Popular</option>
              <option value="newest">Newest</option>
              <option value="rating">Top Rated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
          </div>

          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn('btn-glass gap-2', showFilters && 'border-brand-500/30 text-brand-400')}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {dietFilter !== 'all' && <span className="w-2 h-2 bg-brand-500 rounded-full" />}
          </button>
        </motion.div>

        {/* Diet filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-6"
            >
              <div className="glass rounded-xl p-4 flex flex-wrap gap-3">
                <p className="text-white/40 text-sm font-body self-center">Dietary:</p>
                {(['all', 'vegetarian', 'spicy'] as DietFilter[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setDietFilter(f)}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-body transition-all duration-200',
                      dietFilter === f ? 'brand-gradient text-white shadow-brand' : 'glass text-white/60 hover:text-white'
                    )}
                  >
                    {f === 'vegetarian' && <Leaf className="w-3.5 h-3.5" />}
                    {f === 'spicy' && <Flame className="w-3.5 h-3.5" />}
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-8 scrollbar-hide">
          {MOCK_CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => setActiveCategory(cat.slug)}
              className={cn(
                'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-body font-medium whitespace-nowrap transition-all duration-200 shrink-0',
                activeCategory === cat.slug
                  ? 'brand-gradient text-white shadow-brand'
                  : 'glass text-white/60 hover:text-white hover:bg-white/[0.06]'
              )}
            >
              <span>{cat.emoji}</span>
              {cat.name}
            </button>
          ))}
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-white/40 text-sm font-body">
            {filtered.length} dish{filtered.length !== 1 ? 'es' : ''} found
            {search && ` for "${search}"`}
          </p>
        </div>

        {/* Product Grid */}
        <AnimatePresence mode="popLayout">
          {filtered.length > 0 ? (
            <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filtered.map((product, i) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <MenuProductCard product={product} onAdd={() => handleAdd(product)} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-24"
            >
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="font-display text-2xl text-white/60 mb-2">No dishes found</h3>
              <p className="text-white/30 font-body">Try adjusting your search or filters</p>
              <button onClick={() => { setSearch(''); setDietFilter('all'); setActiveCategory('all'); }}
                className="mt-6 btn-glass">
                Clear Filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function MenuProductCard({ product, onAdd }: { product: Partial<Product>; onAdd: () => void }) {
  const discount = product.original_price ? Math.round((1 - product.price! / product.original_price) * 100) : null;

  return (
    <div className="glass rounded-2xl overflow-hidden group hover:border-white/[0.12] transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1">
      {/* Image */}
      <Link href={`/menu/${product.slug}`}>
        <div className="relative h-48 overflow-hidden">
          <Image
            src={product.image_url ?? '/images/placeholder.jpg'}
            alt={product.name ?? ''}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface/60 to-transparent" />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {product.is_new && <span className="badge-brand">New</span>}
            {product.is_vegetarian && <span className="badge bg-emerald-500/20 text-emerald-400 border-emerald-500/20"><Leaf className="w-2.5 h-2.5" /></span>}
            {product.is_spicy && <span className="badge bg-red-500/20 text-red-400 border-red-500/20"><Flame className="w-2.5 h-2.5" /></span>}
            {discount && <span className="badge bg-amber-500/20 text-amber-400 border-amber-500/20">-{discount}%</span>}
          </div>
        </div>
      </Link>

      {/* Body */}
      <div className="p-4">
        <Link href={`/menu/${product.slug}`}>
          <h3 className="font-body font-semibold text-white group-hover:text-brand-300 transition-colors line-clamp-1 mb-1">
            {product.name}
          </h3>
          <p className="text-white/40 text-xs font-body line-clamp-2 mb-3">{product.short_description}</p>
        </Link>

        <div className="flex items-center gap-3 text-xs text-white/40 font-body mb-3">
          {product.rating && (
            <span className="flex items-center gap-1"><Star className="w-3 h-3 text-amber-400 fill-amber-400" /> {product.rating}</span>
          )}
          {product.prep_time_min && (
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {product.prep_time_min}m</span>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="font-body font-bold text-white">{formatCurrency(product.price ?? 0)}</span>
            {product.original_price && (
              <span className="text-white/25 text-xs line-through ml-1.5 font-body">{formatCurrency(product.original_price)}</span>
            )}
          </div>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onAdd}
            className="w-8 h-8 brand-gradient rounded-lg flex items-center justify-center shadow-brand hover:shadow-brand-lg transition-all"
          >
            <Plus className="w-4 h-4 text-white" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-white">Loading...</div>}>
      <MenuContent />
    </Suspense>
  );
}


