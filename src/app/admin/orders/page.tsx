'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  Search, Filter, Eye, CheckCircle2, ChefHat, Truck,
  XCircle, MapPin, Phone, MessageCircle, Clock, ChevronDown,
  RefreshCw, Download
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatDate, ORDER_STATUS_CONFIG, timeAgo, cn } from '@/lib/utils';
import type { Order, OrderStatus } from '@/types';

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: 'all', label: 'All Orders' },
  { value: 'pending', label: '⏳ Pending' },
  { value: 'confirmed', label: '✅ Confirmed' },
  { value: 'preparing', label: '👨‍🍳 Preparing' },
  { value: 'ready', label: '✨ Ready' },
  { value: 'out_for_delivery', label: '🛵 Out for Delivery' },
  { value: 'delivered', label: '🎉 Delivered' },
  { value: 'cancelled', label: '❌ Cancelled' },
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    fetchOrders();
    // Real-time subscription
    const channel = supabase
      .channel('admin-orders-page')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, fetchOrders)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [statusFilter]);

  const fetchOrders = async () => {
    setLoading(true);
    let query = supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (statusFilter !== 'all') query = query.eq('status', statusFilter);
    const { data } = await query;
    if (data) setOrders(data as Order[]);
    setLoading(false);
  };

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    setUpdatingId(orderId);
    const now = new Date().toISOString();
    const timestampField: Partial<Record<string, string>> = {
      confirmed: 'confirmed_at',
      preparing: null as unknown as string,
      out_for_delivery: 'dispatched_at',
      delivered: 'delivered_at',
      cancelled: 'cancelled_at',
    };

    const updateData: Record<string, string | OrderStatus> = { status };
    const field = timestampField[status];
    if (field) updateData[field] = now;

    await supabase.from('orders').update(updateData).eq('id', orderId);
    await supabase.from('order_status_history').insert({ order_id: orderId, status, note: `Status updated to ${status} by admin` });

    setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status, ...updateData } as Order : o));
    if (selectedOrder?.id === orderId) setSelectedOrder((prev) => prev ? { ...prev, status, ...updateData } as Order : null);
    setUpdatingId(null);
  };

  const openWhatsApp = (order: Order) => {
    const phone = (process.env.NEXT_PUBLIC_RESTAURANT_WHATSAPP ?? '').replace(/[^\d]/g, '');
    const msg = encodeURIComponent(`Hi ${order.guest_name}, your order ${order.order_number} is ${ORDER_STATUS_CONFIG[order.status]?.label}! 🍽️`);
    window.open(`https://wa.me/${order.guest_phone?.replace(/[^\d]/g, '')}?text=${msg}`, '_blank');
  };

  const filtered = orders.filter((o) =>
    !search || o.order_number.toLowerCase().includes(search.toLowerCase()) ||
    o.guest_name?.toLowerCase().includes(search.toLowerCase()) ||
    o.guest_phone?.includes(search)
  );

  const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
    pending: 'confirmed', confirmed: 'preparing', preparing: 'ready',
    ready: 'out_for_delivery', out_for_delivery: 'delivered',
  };

  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <div className="bg-surface-100 border-b border-white/[0.06] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/admin/dashboard" className="text-white/40 hover:text-white text-sm font-body transition-colors">← Dashboard</Link>
            <span className="text-white/20">/</span>
            <h1 className="font-display text-xl font-bold text-white">Orders</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-emerald-400 text-xs font-body">Live Updates</span>
            <button onClick={fetchOrders} className="w-8 h-8 glass rounded-lg flex items-center justify-center hover:bg-white/[0.08] transition-all">
              <RefreshCw className="w-3.5 h-3.5 text-white/40" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search order, name, phone..." className="input-glass pl-10 text-sm" />
          </div>
          <div className="relative">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-glass appearance-none pr-10 text-sm cursor-pointer min-w-[180px]">
              {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
          </div>
          <div className="text-white/40 text-sm font-body self-center ml-auto">
            {filtered.length} order{filtered.length !== 1 ? 's' : ''}
          </div>
        </div>

        <div className="flex gap-6">
          {/* Orders List */}
          <div className={cn('flex-1 space-y-3', selectedOrder && 'hidden lg:block lg:max-w-[55%]')}>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-28 rounded-xl" />)
            ) : filtered.length === 0 ? (
              <div className="text-center py-16 text-white/30">
                <Clock className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p className="font-body">No orders found</p>
              </div>
            ) : (
              <AnimatePresence>
                {filtered.map((order) => (
                  <motion.div
                    key={order.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    onClick={() => setSelectedOrder(order)}
                    className={cn(
                      'glass rounded-xl p-4 cursor-pointer transition-all duration-200 hover:border-white/[0.12]',
                      selectedOrder?.id === order.id && 'border-brand-500/30 bg-brand-500/5'
                    )}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-3">
                        <p className="font-mono text-sm font-bold text-white">{order.order_number}</p>
                        <span className={cn('badge text-xs', ORDER_STATUS_CONFIG[order.status]?.color)}>
                          {ORDER_STATUS_CONFIG[order.status]?.icon} {ORDER_STATUS_CONFIG[order.status]?.label}
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-brand-400 font-body font-bold">{formatCurrency(order.total)}</p>
                        <p className="text-white/30 text-xs font-body">{timeAgo(order.created_at)}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white/70 text-sm font-body">{order.guest_name}</p>
                        <p className="text-white/30 text-xs font-body">{order.guest_phone} · {order.items.length} item{order.items.length !== 1 ? 's' : ''}</p>
                      </div>

                      {/* Quick actions */}
                      <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                        {NEXT_STATUS[order.status] && (
                          <button
                            onClick={() => updateStatus(order.id, NEXT_STATUS[order.status]!)}
                            disabled={updatingId === order.id}
                            className="px-3 py-1.5 brand-gradient rounded-lg text-white text-xs font-body font-semibold hover:opacity-90 transition-all disabled:opacity-50"
                          >
                            {updatingId === order.id ? '…' : `→ ${ORDER_STATUS_CONFIG[NEXT_STATUS[order.status]!]?.label}`}
                          </button>
                        )}
                        {!['delivered', 'cancelled'].includes(order.status) && (
                          <button
                            onClick={() => updateStatus(order.id, 'cancelled')}
                            className="w-7 h-7 glass rounded-lg flex items-center justify-center hover:bg-red-500/10 transition-all"
                          >
                            <XCircle className="w-3.5 h-3.5 text-red-400/60" />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>

          {/* Order Detail Panel */}
          <AnimatePresence>
            {selectedOrder && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="w-full lg:w-80 xl:w-96 shrink-0"
              >
                <div className="card-glass sticky top-6 space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-mono text-lg font-bold text-white">{selectedOrder.order_number}</p>
                      <p className="text-white/30 text-xs font-body">{formatDate(selectedOrder.created_at)}</p>
                    </div>
                    <button onClick={() => setSelectedOrder(null)} className="w-7 h-7 glass rounded-lg flex items-center justify-center hover:bg-white/[0.08] lg:hidden">
                      <XCircle className="w-3.5 h-3.5 text-white/40" />
                    </button>
                  </div>

                  {/* Status badge */}
                  <div className={cn('flex items-center gap-2 px-4 py-3 rounded-xl', ORDER_STATUS_CONFIG[selectedOrder.status]?.color?.replace('text-', 'bg-').replace('/10', '/5'))}>
                    <span className="text-xl">{ORDER_STATUS_CONFIG[selectedOrder.status]?.icon}</span>
                    <div>
                      <p className="font-body font-semibold text-sm">{ORDER_STATUS_CONFIG[selectedOrder.status]?.label}</p>
                    </div>
                  </div>

                  {/* Customer */}
                  <div className="space-y-2">
                    <p className="label-glass">Customer</p>
                    <p className="text-white font-body font-semibold">{selectedOrder.guest_name}</p>
                    <a href={`tel:${selectedOrder.guest_phone}`} className="flex items-center gap-2 text-sm text-brand-400 hover:text-brand-300 font-body">
                      <Phone className="w-3.5 h-3.5" />{selectedOrder.guest_phone}
                    </a>
                  </div>

                  {/* Address */}
                  <div>
                    <p className="label-glass">Delivery Address</p>
                    <p className="text-white/70 text-sm font-body">{selectedOrder.delivery_address}</p>
                    {selectedOrder.maps_link && (
                      <a href={selectedOrder.maps_link} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-blue-400 text-xs font-body mt-1.5 hover:text-blue-300 transition-colors">
                        <MapPin className="w-3 h-3" /> View on Google Maps
                      </a>
                    )}
                  </div>

                  {/* Items */}
                  <div>
                    <p className="label-glass">Items</p>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {selectedOrder.items.map((item, i) => (
                        <div key={i} className="flex justify-between text-sm font-body">
                          <span className="text-white/70">{item.name} ×{item.qty}</span>
                          <span className="text-brand-400">{formatCurrency(item.subtotal)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Totals */}
                  <div className="divider" />
                  <div className="space-y-1.5 text-sm font-body">
                    <div className="flex justify-between text-white/50"><span>Subtotal</span><span>{formatCurrency(selectedOrder.subtotal)}</span></div>
                    <div className="flex justify-between text-white/50"><span>Delivery</span><span>{formatCurrency(selectedOrder.delivery_fee)}</span></div>
                    {selectedOrder.discount_amount > 0 && <div className="flex justify-between text-emerald-400"><span>Discount</span><span>-{formatCurrency(selectedOrder.discount_amount)}</span></div>}
                    <div className="flex justify-between text-white font-bold"><span>Total</span><span className="text-brand-400">{formatCurrency(selectedOrder.total)}</span></div>
                  </div>

                  {/* Notes */}
                  {selectedOrder.customer_notes && (
                    <div className="glass rounded-xl p-3">
                      <p className="label-glass mb-1">Customer Notes</p>
                      <p className="text-white/60 text-sm font-body">{selectedOrder.customer_notes}</p>
                    </div>
                  )}

                  {/* Status Actions */}
                  <div className="space-y-2">
                    <p className="label-glass">Update Status</p>
                    <div className="grid grid-cols-2 gap-2">
                      {(['confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'] as OrderStatus[]).map((s) => (
                        <button
                          key={s}
                          onClick={() => updateStatus(selectedOrder.id, s)}
                          disabled={selectedOrder.status === s || updatingId === selectedOrder.id}
                          className={cn(
                            'px-3 py-2 rounded-xl text-xs font-body font-semibold transition-all',
                            selectedOrder.status === s
                              ? 'brand-gradient text-white cursor-default shadow-brand'
                              : s === 'cancelled'
                                ? 'glass border-red-500/20 text-red-400/60 hover:text-red-400 hover:bg-red-500/10'
                                : 'glass text-white/50 hover:text-white hover:bg-white/[0.06]'
                          )}
                        >
                          {ORDER_STATUS_CONFIG[s]?.icon} {ORDER_STATUS_CONFIG[s]?.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* WhatsApp button */}
                  <button
                    onClick={() => openWhatsApp(selectedOrder)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#25D366]/10 border border-[#25D366]/20 rounded-xl text-[#25D366] text-sm font-body font-semibold hover:bg-[#25D366]/20 transition-all"
                  >
                    <MessageCircle className="w-4 h-4" /> Message Customer
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
