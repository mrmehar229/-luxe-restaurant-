'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  ShoppingBag, Users, TrendingUp, Clock, ArrowUpRight,
  CheckCircle2, XCircle, ChefHat, Truck, AlertCircle,
  BarChart3, Package, Tag, MessageSquare
} from 'lucide-react';
import { formatCurrency, timeAgo, ORDER_STATUS_CONFIG, cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import type { Order, OrderStatus } from '@/types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const MOCK_REVENUE_DATA = [
  { date: 'Mon', revenue: 28000, orders: 12 },
  { date: 'Tue', revenue: 35000, orders: 16 },
  { date: 'Wed', revenue: 42000, orders: 19 },
  { date: 'Thu', revenue: 31000, orders: 14 },
  { date: 'Fri', revenue: 58000, orders: 26 },
  { date: 'Sat', revenue: 74000, orders: 33 },
  { date: 'Sun', revenue: 62000, orders: 28 },
];

const STATS = [
  { key: 'revenue', label: "Today's Revenue", icon: TrendingUp, color: 'text-brand-400', bg: 'bg-brand-500/10 border-brand-500/20', value: '₨74,200', change: '+18%', changeUp: true },
  { key: 'orders', label: "Today's Orders", icon: ShoppingBag, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20', value: '33', change: '+8%', changeUp: true },
  { key: 'customers', label: 'Total Customers', icon: Users, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', value: '1,284', change: '+24', changeUp: true },
  { key: 'pending', label: 'Pending Orders', icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20', value: '7', change: '-3', changeUp: false },
];

const QUICK_LINKS = [
  { label: 'Orders', href: '/admin/orders', icon: ShoppingBag, count: 7 },
  { label: 'Products', href: '/admin/products', icon: Package, count: null },
  { label: 'Categories', href: '/admin/categories', icon: Tag, count: null },
  { label: 'Offers', href: '/admin/offers', icon: Tag, count: null },
  { label: 'Customers', href: '/admin/customers', icon: Users, count: null },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3, count: null },
];

export default function AdminDashboard() {
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    fetchRecentOrders();
    // Real-time subscription
    const channel = supabase
      .channel('admin-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchRecentOrders();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const fetchRecentOrders = async () => {
    const { data } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(8);
    if (data) setRecentOrders(data as Order[]);
    setLoading(false);
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    await supabase.from('orders').update({ status }).eq('id', orderId);
    await supabase.from('order_status_history').insert({ order_id: orderId, status });
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="glass rounded-xl p-3 border border-white/[0.08]">
        <p className="text-white/60 text-xs mb-2 font-body">{label}</p>
        <p className="text-brand-400 font-semibold font-body">{formatCurrency(payload[0]?.value)}</p>
        <p className="text-white/40 text-xs font-body">{payload[1]?.value} orders</p>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-surface">
      {/* Admin Nav */}
      <div className="bg-surface-100 border-b border-white/[0.06] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-white/40 hover:text-white text-sm font-body transition-colors">← Back to Site</Link>
          <span className="text-white/20">|</span>
          <h1 className="font-display text-xl font-bold text-white">Admin Dashboard</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
          <span className="text-emerald-400 text-xs font-body">Live</span>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Quick links */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {QUICK_LINKS.map((link) => (
            <Link key={link.href} href={link.href}>
              <motion.div whileHover={{ scale: 1.03, y: -2 }} className="glass rounded-xl p-4 text-center cursor-pointer hover:border-brand-500/20 transition-all relative">
                <link.icon className="w-5 h-5 text-brand-400 mx-auto mb-2" />
                <p className="text-white text-xs font-body font-medium">{link.label}</p>
                {link.count && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 brand-gradient rounded-full flex items-center justify-center text-[10px] text-white font-bold">
                    {link.count}
                  </span>
                )}
              </motion.div>
            </Link>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="card-glass"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={cn('w-10 h-10 rounded-xl border flex items-center justify-center', stat.bg)}>
                  <stat.icon className={cn('w-5 h-5', stat.color)} />
                </div>
                <span className={cn('text-xs font-body font-semibold flex items-center gap-1', stat.changeUp ? 'text-emerald-400' : 'text-red-400')}>
                  <ArrowUpRight className={cn('w-3 h-3', !stat.changeUp && 'rotate-180')} />
                  {stat.change}
                </span>
              </div>
              <p className="font-display text-3xl font-bold text-white mb-1">{stat.value}</p>
              <p className="text-white/40 text-xs font-body">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Revenue Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card-glass">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-xl font-bold text-white">Revenue Overview</h2>
              <p className="text-white/40 text-sm font-body">Last 7 days</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-0.5 bg-brand-500 rounded" />
              <span className="text-white/40 text-xs font-body">Revenue</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={MOCK_REVENUE_DATA}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f94f14" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f94f14" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 12, fontFamily: 'var(--font-dm-sans)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11, fontFamily: 'var(--font-dm-sans)' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₨${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" stroke="#f94f14" strokeWidth={2} fill="url(#revenueGrad)" dot={{ fill: '#f94f14', r: 4 }} activeDot={{ r: 6, fill: '#f94f14' }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Recent Orders */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card-glass">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl font-bold text-white">Live Orders</h2>
            <Link href="/admin/orders" className="text-brand-400 hover:text-brand-300 text-sm font-body transition-colors flex items-center gap-1">
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton h-16 rounded-xl" />
              ))}
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="text-center py-12 text-white/30">
              <ShoppingBag className="w-10 h-10 mx-auto mb-3 opacity-50" />
              <p className="font-body">No orders yet today</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <motion.div
                  key={order.id}
                  layout
                  className="flex items-center gap-4 glass rounded-xl p-4 hover:border-white/[0.10] transition-all"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-mono text-sm text-white font-medium">{order.order_number}</p>
                      <span className={cn('badge text-[10px]', ORDER_STATUS_CONFIG[order.status]?.color)}>
                        {ORDER_STATUS_CONFIG[order.status]?.icon} {ORDER_STATUS_CONFIG[order.status]?.label}
                      </span>
                    </div>
                    <p className="text-white/40 text-xs font-body">{order.guest_name} · {order.guest_phone} · {timeAgo(order.created_at)}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-brand-400 font-body font-semibold">{formatCurrency(order.total)}</p>
                    <p className="text-white/30 text-xs font-body">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</p>
                  </div>
                  {/* Quick status update */}
                  <div className="flex gap-1 shrink-0">
                    {order.status === 'pending' && (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'confirmed')}
                        className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center hover:bg-emerald-500/20 transition-all"
                        title="Confirm"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      </button>
                    )}
                    {order.status === 'confirmed' && (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'preparing')}
                        className="w-7 h-7 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center hover:bg-orange-500/20 transition-all"
                        title="Start Preparing"
                      >
                        <ChefHat className="w-3.5 h-3.5 text-orange-400" />
                      </button>
                    )}
                    {order.status === 'preparing' && (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'out_for_delivery')}
                        className="w-7 h-7 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center hover:bg-purple-500/20 transition-all"
                        title="Out for Delivery"
                      >
                        <Truck className="w-3.5 h-3.5 text-purple-400" />
                      </button>
                    )}
                    {!['delivered', 'cancelled'].includes(order.status) && (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'cancelled')}
                        className="w-7 h-7 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center hover:bg-red-500/20 transition-all"
                        title="Cancel"
                      >
                        <XCircle className="w-3.5 h-3.5 text-red-400" />
                      </button>
                    )}
                    {order.maps_link && (
                      <a
                        href={order.maps_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-7 h-7 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center hover:bg-blue-500/20 transition-all"
                        title="View on Maps"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
                      </a>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
