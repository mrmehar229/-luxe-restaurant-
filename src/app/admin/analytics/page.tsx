'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { TrendingUp, ShoppingBag, Users, Star, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { formatCurrency, cn } from '@/lib/utils';

const REVENUE_DATA = [
  { month: 'Jan', revenue: 280000, orders: 124, customers: 98 },
  { month: 'Feb', revenue: 320000, orders: 142, customers: 115 },
  { month: 'Mar', revenue: 410000, orders: 181, customers: 147 },
  { month: 'Apr', revenue: 380000, orders: 167, customers: 134 },
  { month: 'May', revenue: 490000, orders: 215, customers: 178 },
  { month: 'Jun', revenue: 520000, orders: 229, customers: 192 },
  { month: 'Jul', revenue: 580000, orders: 256, customers: 213 },
];

const CATEGORY_DATA = [
  { name: 'Signature Mains', value: 38, color: '#f94f14' },
  { name: 'Grills & BBQ', value: 24, color: '#fbbf24' },
  { name: 'Seafood', value: 18, color: '#60a5fa' },
  { name: 'Starters', value: 12, color: '#34d399' },
  { name: 'Desserts', value: 8, color: '#a78bfa' },
];

const TOP_PRODUCTS = [
  { name: 'Truffle Wagyu Burger', orders: 312, revenue: 998400, growth: 18 },
  { name: 'Smoked Lamb Chops', orders: 245, revenue: 1347500, growth: 12 },
  { name: 'Lobster Bisque Risotto', orders: 189, revenue: 907200, growth: -3 },
  { name: 'Black Truffle Pasta', orders: 203, revenue: 730800, growth: 24 },
  { name: 'Molten Chocolate Lava', orders: 412, revenue: 576800, growth: 31 },
];

const KPIS = [
  { label: 'Total Revenue', value: '₨28.4L', change: '+22%', up: true, icon: TrendingUp, color: 'text-brand-400 bg-brand-500/10 border-brand-500/20' },
  { label: 'Total Orders', value: '1,314', change: '+18%', up: true, icon: ShoppingBag, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
  { label: 'Customers', value: '1,077', change: '+15%', up: true, icon: Users, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  { label: 'Avg Rating', value: '4.87', change: '+0.04', up: true, icon: Star, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl p-3 border border-white/[0.08] text-sm font-body">
      <p className="text-white/40 mb-2">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">{p.name}: {p.name.includes('revenue') ? formatCurrency(p.value) : p.value}</p>
      ))}
    </div>
  );
};

export default function AdminAnalyticsPage() {
  return (
    <div className="min-h-screen bg-surface">
      <div className="bg-surface-100 border-b border-white/[0.06] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <Link href="/admin/dashboard" className="text-white/40 hover:text-white text-sm font-body transition-colors">← Dashboard</Link>
          <span className="text-white/20">/</span>
          <h1 className="font-display text-xl font-bold text-white">Analytics</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Period selector */}
        <div className="flex items-center justify-between">
          <p className="text-white/40 text-sm font-body">Showing data for: <span className="text-white">Last 7 Months</span></p>
          <div className="flex gap-2">
            {['7D', '30D', '3M', '6M', '1Y'].map((p) => (
              <button key={p} className={cn('px-3 py-1.5 rounded-lg text-xs font-body transition-all', p === '6M' ? 'brand-gradient text-white' : 'glass text-white/40 hover:text-white')}>{p}</button>
            ))}
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {KPIS.map((kpi, i) => (
            <motion.div key={kpi.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="card-glass">
              <div className="flex items-start justify-between mb-4">
                <div className={cn('w-10 h-10 rounded-xl border flex items-center justify-center', kpi.color)}>
                  <kpi.icon className="w-5 h-5" />
                </div>
                <span className={cn('flex items-center gap-1 text-xs font-body font-semibold', kpi.up ? 'text-emerald-400' : 'text-red-400')}>
                  {kpi.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {kpi.change}
                </span>
              </div>
              <p className="font-display text-3xl font-bold text-white mb-1">{kpi.value}</p>
              <p className="text-white/40 text-xs font-body">{kpi.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Revenue Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card-glass">
          <h2 className="font-display text-xl font-bold text-white mb-6">Revenue & Orders Trend</h2>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={REVENUE_DATA}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f94f14" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f94f14" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="ordGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 12, fontFamily: 'var(--font-dm-sans)' }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="left" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₨${(v / 1000).toFixed(0)}k`} />
              <YAxis yAxisId="right" orientation="right" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area yAxisId="left" type="monotone" dataKey="revenue" stroke="#f94f14" strokeWidth={2} fill="url(#revGrad)" name="revenue" />
              <Area yAxisId="right" type="monotone" dataKey="orders" stroke="#60a5fa" strokeWidth={2} fill="url(#ordGrad)" name="orders" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category Breakdown */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card-glass">
            <h2 className="font-display text-xl font-bold text-white mb-6">Sales by Category</h2>
            <div className="flex items-center gap-6">
              <ResponsiveContainer width={180} height={180}>
                <PieChart>
                  <Pie data={CATEGORY_DATA} dataKey="value" cx="50%" cy="50%" innerRadius={50} outerRadius={80} strokeWidth={0}>
                    {CATEGORY_DATA.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2.5">
                {CATEGORY_DATA.map((cat) => (
                  <div key={cat.name} className="flex items-center justify-between text-sm font-body">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                      <span className="text-white/60 text-xs">{cat.name}</span>
                    </div>
                    <span className="text-white font-semibold">{cat.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Top Products */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="card-glass">
            <h2 className="font-display text-xl font-bold text-white mb-6">Top Products</h2>
            <div className="space-y-3">
              {TOP_PRODUCTS.map((p, i) => (
                <div key={p.name} className="flex items-center gap-3">
                  <span className="w-5 text-white/20 text-xs font-mono font-bold">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-body font-medium truncate">{p.name}</p>
                    <p className="text-white/30 text-xs font-body">{p.orders} orders · {formatCurrency(p.revenue)}</p>
                  </div>
                  <span className={cn('flex items-center gap-0.5 text-xs font-body font-semibold', p.growth > 0 ? 'text-emerald-400' : 'text-red-400')}>
                    {p.growth > 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {Math.abs(p.growth)}%
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
