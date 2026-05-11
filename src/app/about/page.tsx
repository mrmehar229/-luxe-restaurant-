'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Award, Heart, Leaf, Star, ChefHat, Clock, ArrowRight } from 'lucide-react';

const CHEFS = [
  { name: 'Marco Rossi', role: 'Executive Chef', exp: '18 years', specialty: 'Italian & French Cuisine', image: 'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?w=400' },
  { name: 'Aisha Khan', role: 'Pastry Chef', exp: '12 years', specialty: 'Artisan Desserts', image: 'https://images.unsplash.com/photo-1607631568010-a87245c0daf8?w=400' },
  { name: 'Hiroshi Tanaka', role: 'Sous Chef', exp: '10 years', specialty: 'Asian Fusion', image: 'https://images.unsplash.com/photo-1583394293214-0b7d03af2f18?w=400' },
];

const VALUES = [
  { icon: Heart, label: 'Crafted with Love', desc: 'Every dish is prepared with genuine passion and attention to the finest details.' },
  { icon: Leaf, label: 'Fresh & Sustainable', desc: 'We source only the freshest local and imported ingredients, sustainably and responsibly.' },
  { icon: Award, label: 'Award Winning', desc: 'Recognized by Islamabad\'s culinary community for excellence in dining and service.' },
  { icon: Clock, label: 'Timely Delivery', desc: 'We guarantee your meal arrives fresh, hot, and within the promised timeframe.' },
];

export default function AboutPage() {
  return (
    <div className="pt-[72px]">
      {/* Hero */}
      <section className="relative h-[60vh] overflow-hidden">
        <Image src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600" alt="Restaurant interior" fill className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/60 to-surface/20" />
        <div className="absolute inset-0 flex items-end">
          <div className="container-custom pb-12">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
              <p className="text-brand-400 font-body text-sm font-semibold uppercase tracking-widest mb-3">Est. 2012</p>
              <h1 className="font-display text-5xl md:text-7xl font-bold text-white">Our Story</h1>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="section">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <p className="text-brand-400 font-body text-sm font-semibold uppercase tracking-widest mb-4">About Luxe Bistro</p>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
                Where Culinary Art Meets Genuine Hospitality
              </h2>
              <p className="text-white/60 font-body leading-relaxed mb-5">
                Founded in 2012 by Chef Marco Rossi, Luxe Bistro began as a dream to bring world-class fine dining to Islamabad. After training in the finest kitchens of Milan, Paris, and Tokyo, Marco returned home with one mission: to create an experience that transcends the ordinary.
              </p>
              <p className="text-white/60 font-body leading-relaxed mb-8">
                Over a decade later, Luxe Bistro has become the crown jewel of Islamabad's culinary scene — a place where every meal tells a story, every ingredient is chosen with purpose, and every guest is treated like royalty.
              </p>
              <div className="grid grid-cols-3 gap-6">
                {[['12+', 'Years'], ['50K+', 'Guests'], ['4.9★', 'Rating']].map(([v, l]) => (
                  <div key={l} className="text-center glass rounded-xl p-4">
                    <p className="font-display text-3xl font-bold brand-gradient-text">{v}</p>
                    <p className="text-white/40 text-xs font-body mt-1">{l}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="grid grid-cols-2 gap-4">
              <div className="relative h-64 rounded-2xl overflow-hidden">
                <Image src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600" alt="Fine dining" fill className="object-cover" />
              </div>
              <div className="relative h-64 rounded-2xl overflow-hidden mt-8">
                <Image src="https://images.unsplash.com/photo-1551218808-94e220e084d2?w=600" alt="Kitchen" fill className="object-cover" />
              </div>
              <div className="relative h-48 rounded-2xl overflow-hidden">
                <Image src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600" alt="Food" fill className="object-cover" />
              </div>
              <div className="relative h-48 rounded-2xl overflow-hidden -mt-4">
                <Image src="https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600" alt="Chef" fill className="object-cover" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section bg-surface-50">
        <div className="container-custom">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <p className="text-brand-400 font-body text-sm font-semibold uppercase tracking-widest mb-3">What We Stand For</p>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white">Our Core Values</h2>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((val, i) => (
              <motion.div key={val.label} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="card-glass text-center">
                <div className="w-14 h-14 brand-gradient rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-brand">
                  <val.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-display text-xl font-bold text-white mb-3">{val.label}</h3>
                <p className="text-white/50 text-sm font-body leading-relaxed">{val.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Chefs */}
      <section className="section">
        <div className="container-custom">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <p className="text-brand-400 font-body text-sm font-semibold uppercase tracking-widest mb-3">The Artists</p>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white">Meet Our Chefs</h2>
            <p className="text-white/50 font-body mt-4 max-w-xl mx-auto">World-trained culinary artists who transform the finest ingredients into unforgettable experiences.</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {CHEFS.map((chef, i) => (
              <motion.div key={chef.name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }}>
                <div className="glass rounded-3xl overflow-hidden group hover:border-white/[0.12] transition-all duration-300 hover:-translate-y-2">
                  <div className="relative h-72 overflow-hidden">
                    <Image src={chef.image} alt={chef.name} fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/20 to-transparent" />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-1">
                      <ChefHat className="w-4 h-4 text-brand-400" />
                      <span className="text-brand-400 text-xs font-body font-semibold uppercase tracking-wider">{chef.role}</span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-white mb-1">{chef.name}</h3>
                    <p className="text-white/40 text-sm font-body mb-2">{chef.specialty}</p>
                    <p className="text-white/30 text-xs font-body">{chef.exp} of experience</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section bg-surface-50">
        <div className="container-custom">
          <motion.div initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="text-center glass rounded-4xl p-16 border border-brand-500/10 bg-gradient-to-br from-brand-500/5 to-transparent">
            <h2 className="font-display text-5xl font-bold text-white mb-5">Ready to Experience Luxe?</h2>
            <p className="text-white/60 font-body max-w-lg mx-auto mb-8">
              Order online and have our finest dishes delivered to your door, or visit us in person for the full Luxe Bistro experience.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/menu"><motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="btn-brand px-8 py-4 text-base">Order Now <ArrowRight className="w-5 h-5" /></motion.button></Link>
              <Link href="/contact"><motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="btn-glass px-8 py-4 text-base">Reserve a Table</motion.button></Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
