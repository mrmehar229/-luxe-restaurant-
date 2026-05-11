'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Tag, Clock, Copy, CheckCheck, Flame, ArrowRight, Percent, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, cn } from '@/lib/utils';
import type { Offer } from '@/types';

const ICON_MAP = {
  percentage: Percent,
  fixed: Tag,
  bogo: Flame,
  free_delivery: Truck,
};

// Skeleton
function OfferSkeleton() {
  return (
    <div className="skeleton h-64 rounded-3xl" />
  );
}

export default function OffersPage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const fetchOffers = async () => {
      const { data } = await supabase
        .from('offers')
        .select('*')
        .eq('is_active', true)
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
        .order('created_at', { ascending: false });

      // Fallback mock data if DB is empty
      if (!data || data.length === 0) {
        setOffers(MOCK_OFFERS as Offer[]);
      } else {
        setOffers(data as Offer[]);
      }
      setLoading(false);
    };
    fetchOffers();
  }, []);

  const copyCode = async (code: string) => {
    await navigator.clipboard.writeText(code);
    setCopied(code);
    toast.success(`Code "${code}" copied!`);
    setTimeout(() => setCopied(null), 2000);
  };

  const getOfferValue = (offer: Offer) => {
    if (offer.type === 'percentage') return `${offer.value}% OFF`;
    if (offer.type === 'fixed') return `-${formatCurrency(offer.value)}`;
    if (offer.type === 'free_delivery') return 'FREE DELIVERY';
    if (offer.type === 'bogo') return 'BUY 1 GET 1';
    return '';
  };

  return (
    <div className="pt-[72px]">
      {/* Hero */}
      <div className="relative py-24 overflow-hidden">
        <div className="absolute inset-0">
          <Image src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1600" alt="Deals" fill className="object-cover opacity-20" />
          <div className="absolute inset-0 bg-surface/80" />
        </div>
        <div className="relative container-custom text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full mb-6 border border-brand-500/20">
              <Flame className="w-4 h-4 text-brand-400" />
              <span className="text-brand-300 text-sm font-body font-medium">Limited Time Offers</span>
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-bold text-white mb-4">Deals & Offers</h1>
            <p className="text-white/60 font-body max-w-lg mx-auto">Exclusive discounts and special bundles curated for our valued guests. Use codes at checkout.</p>
          </motion.div>
        </div>
      </div>

      {/* Offers grid */}
      <section className="section">
        <div className="container-custom">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => <OfferSkeleton key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {offers.map((offer, i) => {
                const Icon = ICON_MAP[offer.type] ?? Tag;
                const isExpiringSoon = offer.expires_at && new Date(offer.expires_at).getTime() - Date.now() < 48 * 3600 * 1000;

                return (
                  <motion.div
                    key={offer.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 }}
                  >
                    <div className="glass rounded-3xl overflow-hidden group hover:border-white/[0.12] hover:-translate-y-2 transition-all duration-300 h-full flex flex-col">
                      {/* Image */}
                      {offer.image_url && (
                        <div className="relative h-44 overflow-hidden">
                          <Image src={offer.image_url} alt={offer.title} fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
                          <div className="absolute inset-0 bg-gradient-to-t from-surface/80 to-transparent" />
                        </div>
                      )}

                      {/* No image: colored header */}
                      {!offer.image_url && (
                        <div className={cn(
                          'h-32 flex items-center justify-center relative overflow-hidden',
                          offer.type === 'percentage' && 'bg-gradient-to-br from-brand-600/40 to-brand-900/40',
                          offer.type === 'fixed' && 'bg-gradient-to-br from-blue-600/40 to-blue-900/40',
                          offer.type === 'free_delivery' && 'bg-gradient-to-br from-emerald-600/40 to-emerald-900/40',
                          offer.type === 'bogo' && 'bg-gradient-to-br from-purple-600/40 to-purple-900/40',
                        )}>
                          <div className="text-center">
                            <Icon className="w-10 h-10 text-white/40 mx-auto mb-1" />
                            <p className="font-display text-3xl font-bold text-white">{getOfferValue(offer)}</p>
                          </div>
                        </div>
                      )}

                      {/* Content */}
                      <div className="p-5 flex flex-col flex-1">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <h3 className="font-display text-xl font-bold text-white">{offer.title}</h3>
                          <span className={cn('badge shrink-0 text-xs', offer.type === 'free_delivery' ? 'badge-success' : 'badge-brand')}>
                            {getOfferValue(offer)}
                          </span>
                        </div>

                        {offer.description && (
                          <p className="text-white/50 text-sm font-body mb-4 flex-1">{offer.description}</p>
                        )}

                        {/* Min order */}
                        {offer.min_order_amount > 0 && (
                          <p className="text-white/30 text-xs font-body mb-3">
                            Min. order: {formatCurrency(offer.min_order_amount)}
                          </p>
                        )}

                        {/* Expiry */}
                        {offer.expires_at && (
                          <div className={cn('flex items-center gap-2 text-xs font-body mb-3', isExpiringSoon ? 'text-amber-400' : 'text-white/30')}>
                            <Clock className="w-3.5 h-3.5" />
                            {isExpiringSoon ? '⚠️ Expiring soon — ' : 'Expires '}
                            {new Date(offer.expires_at).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </div>
                        )}

                        {/* Coupon code */}
                        {offer.code && (
                          <button
                            onClick={() => copyCode(offer.code!)}
                            className={cn(
                              'flex items-center justify-between px-4 py-3 rounded-xl border font-mono text-sm transition-all duration-300 mt-auto',
                              copied === offer.code
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                : 'glass border-brand-500/20 text-brand-300 hover:bg-brand-500/10 hover:border-brand-500/30'
                            )}
                          >
                            <span className="font-bold tracking-wider">{offer.code}</span>
                            {copied === offer.code ? <CheckCheck className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          </button>
                        )}

                        <Link href="/menu" className="block mt-3">
                          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn-brand w-full justify-center text-sm py-2.5">
                            Order Now <ArrowRight className="w-4 h-4" />
                          </motion.button>
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Terms */}
      <section className="section-sm">
        <div className="container-custom">
          <div className="glass rounded-2xl p-6 text-center max-w-2xl mx-auto">
            <h3 className="font-display text-xl font-bold text-white mb-3">Terms & Conditions</h3>
            <p className="text-white/40 text-sm font-body leading-relaxed">
              All offers are subject to availability. Cannot be combined with other discounts unless stated. Minimum order requirements apply. Luxe Bistro reserves the right to modify or terminate offers at any time.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

const MOCK_OFFERS = [
  { id: '1', title: 'Weekend Special', description: 'Get 20% off on all orders above ₨2,000 every Friday, Saturday, and Sunday!', code: 'WEEKEND20', type: 'percentage', value: 20, min_order_amount: 2000, is_active: true, expires_at: null, image_url: null, usage_limit: null, usage_count: 145, applicable_products: [], applicable_categories: [], starts_at: new Date().toISOString(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(), max_discount_amount: null },
  { id: '2', title: 'Free Delivery Thursday', description: 'Enjoy free delivery on any order every Thursday. No minimum order required!', code: 'FREETHURS', type: 'free_delivery', value: 150, min_order_amount: 0, is_active: true, expires_at: null, image_url: null, usage_limit: null, usage_count: 89, applicable_products: [], applicable_categories: [], starts_at: new Date().toISOString(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(), max_discount_amount: null },
  { id: '3', title: 'New Customer Welcome', description: 'First time ordering? Enjoy ₨500 off on your first order with us!', code: 'WELCOME500', type: 'fixed', value: 500, min_order_amount: 1500, is_active: true, expires_at: null, image_url: null, usage_limit: 1000, usage_count: 234, applicable_products: [], applicable_categories: [], starts_at: new Date().toISOString(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(), max_discount_amount: null },
];
