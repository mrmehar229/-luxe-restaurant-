'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Star, Clock, ChevronLeft, Plus, Minus, ShoppingBag,
  Flame, Leaf, Heart, Share2, CheckCircle2, AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useCartStore } from '@/store/cart';
import { formatCurrency, cn } from '@/lib/utils';
import { StarRating, ProductCardSkeleton } from '@/components/ui';
import type { Product } from '@/types';

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [selectedCustomizations, setSelectedCustomizations] = useState<Record<string, string>>({});
  const [liked, setLiked] = useState(false);
  const { addItem } = useCartStore();

  useEffect(() => {
    // In production, fetch from Supabase by slug
    const MOCK: Product = {
      id: '1', category_id: '3', name: 'Truffle Wagyu Burger',
      slug: 'truffle-wagyu-burger', price: 3200, original_price: 3800,
      image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800',
      images: [
        'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800',
        'https://images.unsplash.com/photo-1550547660-d9450f859349?w=800',
        'https://images.unsplash.com/photo-1551782450-17144efb9c50?w=800',
      ],
      description: 'An extraordinary culinary creation featuring A4-grade Wagyu beef, hand-formed into a perfect patty and seared to a juicy medium. Crowned with freshly shaved black Périgord truffle, our signature truffle aioli, aged white cheddar, caramelised onion jam, crispy pancetta, and micro herbs — all nestled in a butter-toasted brioche bun.',
      short_description: 'A4 Wagyu beef, black truffle aioli, brioche bun',
      ingredients: ['A4 Wagyu Beef Patty', 'Black Périgord Truffle', 'Truffle Aioli', 'Aged White Cheddar', 'Brioche Bun', 'Caramelised Onion Jam', 'Pancetta', 'Micro Herbs'],
      allergens: ['Gluten', 'Dairy', 'Eggs', 'Pork'],
      nutrition_info: { calories: 920, protein: 62, carbs: 48, fat: 54, fiber: 3 },
      customizations: [
        { name: 'Patty Doneness', options: ['Medium Rare', 'Medium', 'Well Done'], required: true },
        { name: 'Bun Type', options: ['Brioche', 'Sourdough', 'Gluten-Free'], required: false },
        { name: 'Add-ons', options: ['Extra Truffle', 'Extra Cheese', 'Fried Egg'], required: false },
      ],
      is_featured: true, is_popular: true, is_new: true, is_vegetarian: false,
      is_vegan: false, is_spicy: false, spice_level: 0, prep_time_min: 25,
      calories: 920, rating: 4.9, review_count: 312, stock_count: null,
      is_available: true, sort_order: 1, meta_title: null, meta_description: null,
      created_at: '', updated_at: '',
    };
    setTimeout(() => { setProduct(MOCK); setLoading(false); }, 600);
  }, [slug]);

  const handleAddToCart = () => {
    if (!product) return;
    const missingRequired = product.customizations.filter(
      (c) => c.required && !selectedCustomizations[c.name]
    );
    if (missingRequired.length > 0) {
      toast.error(`Please select: ${missingRequired.map((c) => c.name).join(', ')}`);
      return;
    }
    addItem(product, qty, selectedCustomizations);
    toast.success(`${product.name} added to cart!`, { icon: '🍽️' });
  };

  const discount = product?.original_price
    ? Math.round((1 - product.price / product.original_price) * 100)
    : null;

  if (loading) return (
    <div className="pt-[72px]">
      <div className="container-custom py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-4">
            <div className="skeleton h-[480px] rounded-3xl" />
            <div className="flex gap-3">
              {[0, 1, 2].map((i) => <div key={i} className="skeleton h-20 w-20 rounded-xl" />)}
            </div>
          </div>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => <div key={i} className={`skeleton h-${i === 1 ? 10 : 4} rounded-xl`} />)}
          </div>
        </div>
      </div>
    </div>
  );

  if (!product) return (
    <div className="pt-[72px] min-h-screen flex items-center justify-center">
      <div className="text-center">
        <AlertCircle className="w-12 h-12 text-white/20 mx-auto mb-4" />
        <p className="font-display text-2xl text-white/60">Product not found</p>
        <Link href="/menu"><button className="btn-glass mt-4">Back to Menu</button></Link>
      </div>
    </div>
  );

  const allImages = product.images?.length ? product.images : [product.image_url].filter(Boolean) as string[];

  return (
    <div className="pt-[72px]">
      <div className="container-custom py-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-white/30 font-body mb-8">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <span>/</span>
          <Link href="/menu" className="hover:text-white transition-colors">Menu</Link>
          <span>/</span>
          <span className="text-white/70">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-16">
          {/* Left: Images */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            {/* Main image */}
            <div className="relative h-[400px] md:h-[480px] rounded-3xl overflow-hidden bg-surface-200 mb-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeImage}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="absolute inset-0"
                >
                  <Image
                    src={allImages[activeImage]}
                    alt={product.name}
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                {product.is_new && <span className="badge-brand">New</span>}
                {product.is_vegetarian && <span className="badge bg-emerald-500/20 text-emerald-400 border-emerald-500/20 gap-1"><Leaf className="w-3 h-3" />Vegetarian</span>}
                {product.is_spicy && <span className="badge bg-red-500/20 text-red-400 border-red-500/20 gap-1"><Flame className="w-3 h-3" />Spicy</span>}
                {discount && <span className="badge bg-amber-500/20 text-amber-400 border-amber-500/20">-{discount}%</span>}
              </div>

              {/* Action buttons */}
              <div className="absolute top-4 right-4 flex flex-col gap-2">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setLiked(!liked)}
                  className="w-10 h-10 glass rounded-xl flex items-center justify-center hover:bg-white/[0.10] transition-all"
                >
                  <Heart className={cn('w-4 h-4 transition-colors', liked ? 'fill-red-400 text-red-400' : 'text-white/60')} />
                </motion.button>
                <button
                  onClick={() => navigator.share?.({ title: product.name, url: window.location.href })}
                  className="w-10 h-10 glass rounded-xl flex items-center justify-center hover:bg-white/[0.10] transition-all"
                >
                  <Share2 className="w-4 h-4 text-white/60" />
                </button>
              </div>
            </div>

            {/* Thumbnails */}
            {allImages.length > 1 && (
              <div className="flex gap-3">
                {allImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={cn('relative w-20 h-20 rounded-xl overflow-hidden transition-all duration-200 border-2', activeImage === i ? 'border-brand-500 shadow-brand' : 'border-transparent hover:border-white/20')}
                  >
                    <Image src={img} alt={`${product.name} ${i + 1}`} fill className="object-cover" sizes="80px" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Right: Details */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            {/* Category */}
            <p className="text-brand-400 text-sm font-body font-semibold uppercase tracking-widest">Signature Mains</p>

            {/* Title & rating */}
            <div>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-white leading-tight mb-3">{product.name}</h1>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <StarRating rating={product.rating} size="sm" />
                  <span className="text-amber-400 font-body font-semibold text-sm">{product.rating}</span>
                  <span className="text-white/30 text-sm font-body">({product.review_count} reviews)</span>
                </div>
                <span className="flex items-center gap-1.5 text-white/40 text-sm font-body">
                  <Clock className="w-3.5 h-3.5" /> {product.prep_time_min} min
                </span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="font-display text-4xl font-bold text-white">{formatCurrency(product.price)}</span>
              {product.original_price && (
                <span className="font-body text-xl text-white/25 line-through">{formatCurrency(product.original_price)}</span>
              )}
              {discount && <span className="badge-brand text-sm">Save {discount}%</span>}
            </div>

            {/* Description */}
            <p className="text-white/60 font-body leading-relaxed">{product.description}</p>

            {/* Customizations */}
            {product.customizations?.length > 0 && (
              <div className="space-y-4">
                {product.customizations.map((custom) => (
                  <div key={custom.name}>
                    <div className="flex items-center gap-2 mb-2">
                      <label className="label-glass mb-0">{custom.name}</label>
                      {custom.required && <span className="badge-brand text-[10px]">Required</span>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {custom.options.map((opt) => (
                        <motion.button
                          key={opt}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setSelectedCustomizations((prev) => ({
                            ...prev,
                            [custom.name]: prev[custom.name] === opt ? '' : opt,
                          }))}
                          className={cn(
                            'px-4 py-2 rounded-xl text-sm font-body font-medium transition-all duration-200 border',
                            selectedCustomizations[custom.name] === opt
                              ? 'brand-gradient text-white border-transparent shadow-brand'
                              : 'glass border-white/[0.08] text-white/60 hover:text-white hover:border-white/[0.15]'
                          )}
                        >
                          {selectedCustomizations[custom.name] === opt && <CheckCircle2 className="w-3.5 h-3.5 inline mr-1.5" />}
                          {opt}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Qty + Add to cart */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 glass rounded-xl p-1.5">
                <motion.button whileTap={{ scale: 0.85 }} onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-9 h-9 rounded-lg hover:bg-white/[0.08] flex items-center justify-center text-white transition-colors">
                  <Minus className="w-4 h-4" />
                </motion.button>
                <span className="w-8 text-center font-body font-bold text-white text-lg">{qty}</span>
                <motion.button whileTap={{ scale: 0.85 }} onClick={() => setQty((q) => q + 1)} className="w-9 h-9 rounded-lg hover:bg-white/[0.08] flex items-center justify-center text-white transition-colors">
                  <Plus className="w-4 h-4" />
                </motion.button>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAddToCart}
                className="btn-brand flex-1 py-3.5 justify-center text-base gap-2"
              >
                <ShoppingBag className="w-5 h-5" />
                Add to Cart · {formatCurrency(product.price * qty)}
              </motion.button>
            </div>

            {/* Ingredients */}
            {product.ingredients?.length > 0 && (
              <div>
                <p className="label-glass">Ingredients</p>
                <div className="flex flex-wrap gap-2">
                  {product.ingredients.map((ing) => (
                    <span key={ing} className="px-3 py-1 glass rounded-full text-xs text-white/60 font-body">{ing}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Allergens */}
            {product.allergens?.length > 0 && (
              <div className="glass rounded-xl p-4 border border-amber-500/10">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="w-4 h-4 text-amber-400" />
                  <p className="text-amber-400 text-xs font-body font-semibold uppercase tracking-wider">Allergens</p>
                </div>
                <p className="text-white/50 text-sm font-body">{product.allergens.join(' · ')}</p>
              </div>
            )}

            {/* Nutrition */}
            {product.nutrition_info && Object.keys(product.nutrition_info).length > 0 && (
              <div>
                <p className="label-glass">Nutrition (per serving)</p>
                <div className="grid grid-cols-5 gap-2">
                  {Object.entries(product.nutrition_info).map(([key, val]) => (
                    <div key={key} className="glass rounded-xl p-3 text-center">
                      <p className="font-body font-bold text-white text-sm">{val}g</p>
                      <p className="text-white/30 text-[10px] font-body capitalize mt-0.5">{key}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
