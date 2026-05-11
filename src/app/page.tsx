'use client';

import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Star, Clock, Truck, ChefHat, Award, Play, Quote, ChevronLeft, ChevronRight, Flame, Leaf, Zap } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

// ─── MOCK DATA (replace with Supabase fetches) ────────────────
const FEATURED_DISHES = [
  { id: '1', name: 'Truffle Wagyu Burger', price: 3200, original_price: 3800, image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600', rating: 4.9, review_count: 312, is_new: true, is_spicy: false, prep_time_min: 25, category: 'Signature Mains', short_description: 'A4 Wagyu beef, black truffle aioli, brioche bun' },
  { id: '2', name: 'Lobster Bisque Risotto', price: 4800, original_price: null, image_url: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=600', rating: 4.8, review_count: 189, is_new: false, is_spicy: false, prep_time_min: 35, category: 'Seafood', short_description: 'Boston lobster, saffron risotto, herb oil' },
  { id: '3', name: 'Smoked Lamb Chops', price: 5500, original_price: 6000, image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600', rating: 4.9, review_count: 245, is_new: false, is_spicy: true, prep_time_min: 40, category: 'Grills & BBQ', short_description: 'French rack of lamb, chimichurri, roasted garlic mash' },
  { id: '4', name: 'Burrata Arancini', price: 1800, original_price: null, image_url: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600', rating: 4.7, review_count: 156, is_new: true, is_spicy: false, prep_time_min: 15, category: 'Starters', short_description: 'Crispy risotto balls, fresh burrata, tomato concassé' },
];

const CATEGORIES = [
  { emoji: '🥗', name: 'Starters', count: 12, slug: 'starters' },
  { emoji: '🍽️', name: 'Mains', count: 18, slug: 'signature-mains' },
  { emoji: '🔥', name: 'Grills', count: 10, slug: 'grills-bbq' },
  { emoji: '🍝', name: 'Pasta', count: 8, slug: 'pasta-risotto' },
  { emoji: '🦞', name: 'Seafood', count: 9, slug: 'seafood' },
  { emoji: '🍰', name: 'Desserts', count: 11, slug: 'desserts' },
  { emoji: '🍹', name: 'Drinks', count: 15, slug: 'beverages' },
  { emoji: '💫', name: 'Combos', count: 6, slug: 'deals-combos' },
];

const TESTIMONIALS = [
  { name: 'Sarah Ahmed', role: 'Food Blogger', text: 'Absolutely transcendent dining experience. The Wagyu burger is the finest I\'ve tasted in Islamabad — utterly extraordinary.', rating: 5, avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b1cb?w=80' },
  { name: 'Omar Khalid', role: 'Restaurant Critic', text: 'The lobster risotto alone merits the visit. Impeccable service, elegant atmosphere, and cuisine that rivals Dubai\'s finest.', rating: 5, avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80' },
  { name: 'Zara Malik', role: 'Verified Customer', text: 'Ordered for our anniversary dinner — the presentation was stunning, food arrived hot, and the flavours were exceptional. 10/10.', rating: 5, avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80' },
];

const STATS = [
  { value: '12+', label: 'Years of Excellence' },
  { value: '50K+', label: 'Happy Guests' },
  { value: '4.9★', label: 'Average Rating' },
  { value: '30min', label: 'Avg Delivery' },
];

// ─── HERO SECTION ─────────────────────────────────────────────
function HeroSection() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section ref={ref} className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background image with parallax */}
      <motion.div style={{ y }} className="absolute inset-0 scale-110">
        <Image
          src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1920&q=85"
          alt="Luxe Bistro fine dining atmosphere"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="absolute inset-0 bg-gradient-to-r from-surface/90 via-surface/40 to-transparent" />
      </motion.div>

      {/* Floating orbs */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full bg-brand-500/5 blur-3xl animate-pulse-slow pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-64 h-64 rounded-full bg-amber-400/5 blur-3xl animate-pulse-slow pointer-events-none" style={{ animationDelay: '2s' }} />

      <motion.div style={{ opacity }} className="relative container-custom py-32 pt-48">
        <div className="max-w-2xl">
          {/* Label */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full mb-8 border border-brand-500/20"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
            <span className="text-brand-300 text-sm font-body font-medium tracking-wide">Now open for delivery · Islamabad</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="font-display text-6xl sm:text-7xl lg:text-8xl font-bold text-white leading-[1.0] mb-6"
          >
            Culinary
            <span className="block brand-gradient-text">Excellence</span>
            <span className="block text-white/90">Delivered.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-xl text-white/60 font-body mb-10 leading-relaxed max-w-lg"
          >
            Chef-crafted dishes from the finest ingredients — brought to your door in 30 minutes or less.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-wrap gap-4"
          >
            <Link href="/menu">
              <motion.button
                whileHover={{ scale: 1.03, boxShadow: '0 0 40px rgba(249,79,20,0.5)' }}
                whileTap={{ scale: 0.97 }}
                className="btn-brand px-8 py-4 text-base"
              >
                Explore Menu
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </Link>
            <Link href="/offers">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="btn-glass px-8 py-4 text-base"
              >
                Today's Offers
                <Flame className="w-5 h-5 text-brand-400" />
              </motion.button>
            </Link>
          </motion.div>

          {/* Mini stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex items-center gap-8 mt-14"
          >
            <div className="flex -space-x-3">
              {['photo-1494790108755-2616b612b1cb', 'photo-1472099645785-5658abf4ff4e', 'photo-1438761681033-6461ffad8d80', 'photo-1534528741775-53994a69daeb'].map((p, i) => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-surface overflow-hidden bg-surface-200">
                  <Image src={`https://images.unsplash.com/${p}?w=80`} alt="" width={40} height={40} className="object-cover" />
                </div>
              ))}
            </div>
            <div>
              <div className="flex text-amber-400 mb-1">{'★'.repeat(5)}</div>
              <p className="text-white/50 text-sm font-body">50,000+ satisfied guests</p>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <p className="text-white/30 text-xs font-body uppercase tracking-widest">Scroll</p>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-0.5 h-8 bg-gradient-to-b from-brand-500/60 to-transparent rounded-full"
        />
      </motion.div>
    </section>
  );
}

// ─── FEATURES BAR ─────────────────────────────────────────────
function FeaturesBar() {
  const features = [
    { icon: Truck, label: 'Fast Delivery', desc: '30 min avg.' },
    { icon: ChefHat, label: 'Expert Chefs', desc: '12+ years exp.' },
    { icon: Award, label: 'Premium Quality', desc: 'Chef-curated' },
    { icon: Zap, label: 'Live Tracking', desc: 'Real-time updates' },
  ];

  return (
    <section className="relative py-8 border-y border-white/[0.06] bg-surface-50">
      <div className="container-custom">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center shrink-0">
                <f.icon className="w-5 h-5 text-brand-400" />
              </div>
              <div>
                <p className="font-body font-semibold text-white text-sm">{f.label}</p>
                <p className="text-white/40 text-xs font-body">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CATEGORIES ───────────────────────────────────────────────
function CategoriesSection() {
  return (
    <section className="section">
      <div className="container-custom">
        <SectionHeader
          label="Browse by Category"
          title="What Are You Craving?"
          subtitle="From delicate starters to indulgent desserts — explore our full menu."
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mt-12">
          {CATEGORIES.map((cat, i) => (
            <motion.div
              key={cat.slug}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Link href={`/menu?category=${cat.slug}`}>
                <motion.div
                  whileHover={{ scale: 1.05, y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  className="glass rounded-2xl p-4 text-center cursor-pointer hover:border-brand-500/30 transition-all duration-300 group"
                >
                  <div className="text-4xl mb-3 group-hover:animate-float">{cat.emoji}</div>
                  <p className="text-white font-body font-semibold text-sm">{cat.name}</p>
                  <p className="text-white/30 text-xs font-body mt-0.5">{cat.count} dishes</p>
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── FEATURED DISHES ──────────────────────────────────────────
function FeaturedDishes() {
  return (
    <section className="section bg-surface-50">
      <div className="container-custom">
        <SectionHeader
          label="Chef's Picks"
          title="Featured Dishes"
          subtitle="Handpicked by our executive chef — the finest we have to offer."
          cta={{ label: 'View Full Menu', href: '/menu' }}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
          {FEATURED_DISHES.map((dish, i) => (
            <DishCard key={dish.id} dish={dish} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function DishCard({ dish, index }: { dish: typeof FEATURED_DISHES[0]; index: number }) {
  const discount = dish.original_price
    ? Math.round((1 - dish.price / dish.original_price) * 100)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
    >
      <Link href={`/menu/${dish.id}`}>
        <motion.div
          whileHover={{ y: -8 }}
          className="glass rounded-3xl overflow-hidden group cursor-pointer transition-all duration-300 hover:shadow-card-hover hover:border-white/[0.12]"
        >
          {/* Image */}
          <div className="relative h-56 overflow-hidden">
            <Image
              src={dish.image_url}
              alt={dish.name}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-110"
              sizes="(max-width: 768px) 100vw, 25vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface/80 via-transparent to-transparent" />
            {/* Badges */}
            <div className="absolute top-3 left-3 flex gap-2">
              {dish.is_new && <span className="badge-brand">NEW</span>}
              {dish.is_spicy && <span className="badge bg-red-500/20 text-red-400 border-red-500/20">🌶 Spicy</span>}
              {discount && <span className="badge bg-emerald-500/20 text-emerald-400 border-emerald-500/20">-{discount}%</span>}
            </div>
            {/* Category */}
            <div className="absolute bottom-3 left-3">
              <span className="text-xs text-white/60 font-body bg-black/40 backdrop-blur-sm px-2 py-1 rounded-lg">
                {dish.category}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="p-5">
            <h3 className="font-display text-lg font-bold text-white mb-1 group-hover:text-brand-300 transition-colors">
              {dish.name}
            </h3>
            <p className="text-white/40 text-xs font-body mb-3 line-clamp-2">{dish.short_description}</p>

            <div className="flex items-center gap-3 text-xs text-white/40 font-body mb-4">
              <span className="flex items-center gap-1"><Star className="w-3 h-3 text-amber-400 fill-amber-400" /> {dish.rating} ({dish.review_count})</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {dish.prep_time_min}m</span>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <span className="font-display text-xl font-bold text-white">{formatCurrency(dish.price)}</span>
                {dish.original_price && (
                  <span className="text-white/30 text-sm line-through ml-2 font-body">{formatCurrency(dish.original_price)}</span>
                )}
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="w-9 h-9 brand-gradient rounded-xl flex items-center justify-center shadow-brand hover:shadow-brand-lg transition-all"
                onClick={(e) => { e.preventDefault(); }}
              >
                <span className="text-white text-lg leading-none">+</span>
              </motion.button>
            </div>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}

// ─── STATS ────────────────────────────────────────────────────
function StatsSection() {
  return (
    <section className="section">
      <div className="container-custom">
        <div className="glass rounded-3xl p-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 to-transparent" />
          <div className="relative grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, type: 'spring' }}
                className="text-center"
              >
                <p className="font-display text-5xl font-bold brand-gradient-text mb-2">{stat.value}</p>
                <p className="text-white/50 font-body text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── TESTIMONIALS ─────────────────────────────────────────────
function TestimonialsSection() {
  const [current, setCurrent] = useState(0);

  return (
    <section className="section bg-surface-50">
      <div className="container-custom">
        <SectionHeader
          label="What Guests Say"
          title="Voices of Satisfaction"
          subtitle="Don't take our word for it — hear from the people who matter most."
        />
        <div className="mt-12 relative max-w-3xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.4 }}
              className="glass rounded-3xl p-10 text-center"
            >
              <Quote className="w-10 h-10 text-brand-500/40 mx-auto mb-6" />
              <p className="font-display text-2xl text-white/90 leading-relaxed mb-8">
                "{TESTIMONIALS[current].text}"
              </p>
              <div className="flex items-center justify-center gap-4">
                <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-brand-500/30">
                  <Image src={TESTIMONIALS[current].avatar} alt={TESTIMONIALS[current].name} width={56} height={56} className="object-cover" />
                </div>
                <div className="text-left">
                  <p className="text-white font-body font-semibold">{TESTIMONIALS[current].name}</p>
                  <p className="text-white/40 text-sm font-body">{TESTIMONIALS[current].role}</p>
                  <div className="flex text-amber-400 text-sm mt-0.5">{'★'.repeat(TESTIMONIALS[current].rating)}</div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-center gap-4 mt-6">
            <button onClick={() => setCurrent((c) => (c - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)} className="w-10 h-10 glass rounded-xl flex items-center justify-center hover:bg-white/[0.08] transition-all">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex gap-2">
              {TESTIMONIALS.map((_, i) => (
                <button key={i} onClick={() => setCurrent(i)} className={`h-1.5 rounded-full transition-all duration-300 ${i === current ? 'w-8 bg-brand-500' : 'w-2 bg-white/20'}`} />
              ))}
            </div>
            <button onClick={() => setCurrent((c) => (c + 1) % TESTIMONIALS.length)} className="w-10 h-10 glass rounded-xl flex items-center justify-center hover:bg-white/[0.08] transition-all">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── ORDER CTA ────────────────────────────────────────────────
function OrderCTA() {
  return (
    <section className="section">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-4xl overflow-hidden"
        >
          <div className="absolute inset-0">
            <Image
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600"
              alt="Delicious food spread"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/90 to-surface/50" />
          </div>
          <div className="relative px-10 md:px-20 py-20 max-w-xl">
            <p className="text-brand-400 font-body text-sm font-semibold uppercase tracking-widest mb-4">Ready to order?</p>
            <h2 className="font-display text-5xl font-bold text-white mb-5">
              Restaurant Quality,<br />At Your Door
            </h2>
            <p className="text-white/60 font-body mb-8">
              Free delivery on orders above ₨2,000. Order now and get your food in 30 minutes.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/menu">
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="btn-brand px-8 py-4 text-base">
                  Order Now <ArrowRight className="w-5 h-5" />
                </motion.button>
              </Link>
              <Link href="/offers">
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="btn-glass px-8 py-4 text-base">
                  View Deals <Flame className="w-5 h-5 text-brand-400" />
                </motion.button>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── SHARED: SECTION HEADER ───────────────────────────────────
function SectionHeader({ label, title, subtitle, cta }: {
  label: string; title: string; subtitle: string;
  cta?: { label: string; href: string };
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="flex flex-col md:flex-row md:items-end justify-between gap-6"
    >
      <div>
        <p className="text-brand-400 font-body text-sm font-semibold uppercase tracking-widest mb-3">{label}</p>
        <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-3 text-balance">{title}</h2>
        <p className="text-white/50 font-body max-w-lg">{subtitle}</p>
      </div>
      {cta && (
        <Link href={cta.href} className="shrink-0">
          <motion.button whileHover={{ x: 4 }} className="flex items-center gap-2 text-brand-400 hover:text-brand-300 font-body font-medium transition-colors">
            {cta.label} <ArrowRight className="w-4 h-4" />
          </motion.button>
        </Link>
      )}
    </motion.div>
  );
}

// ─── PAGE ─────────────────────────────────────────────────────
export default function HomePage() {
  return (
    <div className="page-enter">
      <HeroSection />
      <FeaturesBar />
      <CategoriesSection />
      <FeaturedDishes />
      <StatsSection />
      <TestimonialsSection />
      <OrderCTA />
    </div>
  );
}
