'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'next/navigation';
import { Search, Package, CheckCircle2, ChefHat, Bike, Home, Clock, MapPin, Phone, MessageCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, ORDER_STATUS_CONFIG, formatDate } from '@/lib/utils';
import type { Order, OrderStatus } from '@/types';
import { cn } from '@/lib/utils';

const STATUS_STEPS: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered'];

const STEP_ICONS = {
  pending: Package,
  confirmed: CheckCircle2,
  preparing: ChefHat,
  ready: CheckCircle2,
  out_for_delivery: Bike,
  delivered: Home,
  cancelled: Package,
};

export default function TrackOrderPage() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('order') ?? '');
  const [searchInput, setSearchInput] = useState(searchParams.get('order') ?? '');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const supabase = createClient();

  const fetchOrder = async (num: string) => {
    setLoading(true);
    setError('');
    try {
      const { data, error: err } = await supabase
        .from('orders')
        .select('*')
        .eq('order_number', num)
        .single();

      if (err || !data) {
        setError('Order not found. Please check your order number.');
        setOrder(null);
      } else {
        setOrder(data as Order);
      }
    } catch {
      setError('Failed to fetch order. Try again.');
    } finally {
      setLoading(false);
    }
  };

  // Real-time updates
  useEffect(() => {
    if (!order?.id) return;
    const channel = supabase
      .channel(`order:${order.id}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'orders',
        filter: `id=eq.${order.id}`,
      }, (payload) => {
        setOrder(payload.new as Order);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [order?.id]);

  useEffect(() => {
    if (orderNumber) fetchOrder(orderNumber);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    setOrderNumber(searchInput.trim());
    fetchOrder(searchInput.trim());
  };

  const currentStepIndex = order ? STATUS_STEPS.indexOf(order.status as OrderStatus) : -1;

  return (
    <div className="pt-[72px] min-h-screen">
      <div className="container-custom py-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto">

          {/* Header */}
          <div className="text-center mb-10">
            <p className="text-brand-400 text-sm font-semibold uppercase tracking-widest font-body mb-3">Live Updates</p>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-3">Track Your Order</h1>
            <p className="text-white/50 font-body">Enter your order number to see real-time status</p>
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex gap-3 mb-10">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value.toUpperCase())}
                placeholder="LB-20241201-0001"
                className="input-glass pl-11 font-mono"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-brand px-6">
              {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Track'}
            </button>
          </form>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="glass border border-red-500/20 rounded-xl p-4 text-center text-red-400 font-body text-sm mb-6">
                {error}
              </motion.div>
            )}

            {order && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} key={order.id} className="space-y-5">

                {/* Status card */}
                <div className="card-glass">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <p className="text-white/40 text-xs font-body uppercase tracking-wider mb-1">Order Number</p>
                      <p className="font-mono text-xl font-bold text-white">{order.order_number}</p>
                      <p className="text-white/30 text-xs font-body mt-1">{formatDate(order.created_at)}</p>
                    </div>
                    <div className={cn('badge text-sm', ORDER_STATUS_CONFIG[order.status]?.color ?? 'text-white/60')}>
                      <span>{ORDER_STATUS_CONFIG[order.status]?.icon}</span>
                      {ORDER_STATUS_CONFIG[order.status]?.label}
                    </div>
                  </div>

                  {/* Progress bar */}
                  {order.status !== 'cancelled' && (
                    <div className="mb-6">
                      <div className="flex justify-between mb-3">
                        {STATUS_STEPS.map((s, i) => {
                          const Icon = STEP_ICONS[s] ?? Package;
                          const done = i <= currentStepIndex;
                          const active = i === currentStepIndex;
                          return (
                            <div key={s} className="flex flex-col items-center gap-1.5 flex-1">
                              <motion.div
                                animate={active ? { scale: [1, 1.15, 1] } : {}}
                                transition={{ repeat: Infinity, duration: 2 }}
                                className={cn(
                                  'w-9 h-9 rounded-full flex items-center justify-center transition-all duration-500',
                                  done ? 'brand-gradient shadow-brand' : 'glass border border-white/10'
                                )}
                              >
                                <Icon className={cn('w-4 h-4', done ? 'text-white' : 'text-white/20')} />
                              </motion.div>
                              {/* Connector */}
                              {i < STATUS_STEPS.length - 1 && (
                                <div className="absolute" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                      {/* Progress line */}
                      <div className="relative h-1 bg-white/[0.06] rounded-full mt-2 mb-4">
                        <motion.div
                          className="absolute inset-y-0 left-0 brand-gradient rounded-full"
                          initial={{ width: '0%' }}
                          animate={{ width: `${((currentStepIndex) / (STATUS_STEPS.length - 1)) * 100}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                        />
                      </div>
                    </div>
                  )}

                  {/* ETA */}
                  {!['delivered', 'cancelled'].includes(order.status) && (
                    <div className="glass rounded-xl p-4 flex items-center gap-3">
                      <Clock className="w-5 h-5 text-brand-400 shrink-0" />
                      <div>
                        <p className="text-white font-body font-semibold text-sm">Estimated Delivery</p>
                        <p className="text-white/40 text-xs font-body">{order.estimated_time} minutes from order placement</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Order items */}
                <div className="card-glass">
                  <h3 className="font-display text-lg font-bold text-white mb-4">Your Items</h3>
                  <div className="space-y-3">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex justify-between items-center text-sm font-body">
                        <div>
                          <p className="text-white">{item.name} × {item.qty}</p>
                          {item.customizations && Object.keys(item.customizations).length > 0 && (
                            <p className="text-white/30 text-xs mt-0.5">
                              {Object.entries(item.customizations).map(([k, v]) => `${k}: ${v}`).join(', ')}
                            </p>
                          )}
                        </div>
                        <span className="text-brand-400 font-semibold">{formatCurrency(item.subtotal)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="divider my-4" />
                  <div className="space-y-2 text-sm font-body">
                    <div className="flex justify-between text-white/60"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
                    <div className="flex justify-between text-white/60"><span>Delivery</span><span>{order.delivery_fee === 0 ? 'FREE' : formatCurrency(order.delivery_fee)}</span></div>
                    {order.discount_amount > 0 && <div className="flex justify-between text-emerald-400"><span>Discount</span><span>-{formatCurrency(order.discount_amount)}</span></div>}
                    <div className="flex justify-between text-white font-bold"><span>Total</span><span className="text-brand-400">{formatCurrency(order.total)}</span></div>
                  </div>
                </div>

                {/* Delivery info */}
                <div className="card-glass">
                  <h3 className="font-display text-lg font-bold text-white mb-4">Delivery Info</h3>
                  <div className="space-y-3">
                    <div className="flex gap-3">
                      <MapPin className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                      <p className="text-white/70 text-sm font-body">{order.delivery_address}</p>
                    </div>
                    {order.guest_phone && (
                      <div className="flex gap-3 items-center">
                        <Phone className="w-4 h-4 text-brand-400 shrink-0" />
                        <p className="text-white/70 text-sm font-body">{order.guest_phone}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Support */}
                <div className="glass rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-white font-body font-semibold text-sm">Need help?</p>
                    <p className="text-white/40 text-xs font-body">Contact us via WhatsApp</p>
                  </div>
                  <a
                    href={`https://wa.me/${(process.env.NEXT_PUBLIC_RESTAURANT_WHATSAPP ?? '').replace(/[^\d]/g, '')}?text=Hi, I need help with order ${order.order_number}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-[#25D366]/10 border border-[#25D366]/20 rounded-xl text-[#25D366] text-sm font-body hover:bg-[#25D366]/20 transition-all"
                  >
                    <MessageCircle className="w-4 h-4" /> WhatsApp
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
