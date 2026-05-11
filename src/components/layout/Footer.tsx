'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Instagram, Facebook, Twitter, Phone, Mail, MapPin, Clock, Send, Sparkles } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const FOOTER_LINKS = {
  'Navigate': [
    { label: 'Home', href: '/' },
    { label: 'Menu', href: '/menu' },
    { label: 'Offers & Deals', href: '/offers' },
    { label: 'About Us', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ],
  'Account': [
    { label: 'Sign In', href: '/auth/login' },
    { label: 'Register', href: '/auth/register' },
    { label: 'Track Order', href: '/track-order' },
    { label: 'My Orders', href: '/account/orders' },
  ],
  'Legal': [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
    { label: 'Refund Policy', href: '/refund' },
    { label: 'Cookie Policy', href: '/cookies' },
  ],
};

export function Footer() {
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribing(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        toast.success('Successfully subscribed! 🎉');
        setEmail('');
      } else {
        toast.error('Failed to subscribe. Try again.');
      }
    } catch {
      toast.error('Something went wrong.');
    } finally {
      setSubscribing(false);
    }
  };

  const name = process.env.NEXT_PUBLIC_RESTAURANT_NAME ?? 'Luxe Bistro';

  return (
    <footer className="relative bg-surface-50 border-t border-white/[0.06] overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-1 brand-gradient blur-2xl opacity-30" />

      <div className="container-custom">
        {/* Top: Newsletter */}
        <div className="py-16 border-b border-white/[0.06]">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10">
            <div className="text-center lg:text-left">
              <p className="text-sm text-brand-400 font-body font-semibold uppercase tracking-widest mb-3">
                Stay in the loop
              </p>
              <h2 className="font-display text-4xl font-bold text-white mb-2">
                Join Our Inner Circle
              </h2>
              <p className="text-white/50 font-body max-w-sm">
                Get exclusive offers, new dish announcements, and chef's special previews.
              </p>
            </div>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto lg:min-w-[400px]">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="input-glass flex-1"
                required
              />
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={subscribing}
                className="btn-brand gap-2 whitespace-nowrap"
              >
                {subscribing ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                Subscribe
              </motion.button>
            </form>
          </div>
        </div>

        {/* Middle: Links grid */}
        <div className="py-16 grid grid-cols-2 md:grid-cols-4 gap-10">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-3 mb-6 group">
              <div className="w-10 h-10 brand-gradient rounded-xl flex items-center justify-center shadow-brand group-hover:shadow-brand-lg transition-all">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-display text-xl font-bold text-white">{name}</span>
            </Link>
            <p className="text-white/40 text-sm font-body leading-relaxed mb-6">
              A culinary journey through exquisite flavors, crafted with passion and served with elegance.
            </p>
            {/* Social */}
            <div className="flex items-center gap-3">
              {[
                { icon: Instagram, href: '#', label: 'Instagram' },
                { icon: Facebook, href: '#', label: 'Facebook' },
                { icon: Twitter, href: '#', label: 'Twitter' },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-10 h-10 glass rounded-xl flex items-center justify-center text-white/50 hover:text-brand-400 hover:border-brand-500/30 transition-all duration-300 hover:-translate-y-0.5"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(FOOTER_LINKS).map(([section, links]) => (
            <div key={section}>
              <h3 className="text-white font-body font-semibold text-sm uppercase tracking-wider mb-5">
                {section}
              </h3>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-white/40 hover:text-white text-sm font-body transition-colors duration-200 hover:translate-x-0.5 inline-block"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Contact info bar */}
        <div className="py-6 border-t border-white/[0.06]">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 text-sm text-white/40 font-body">
              <a href={`tel:${process.env.NEXT_PUBLIC_RESTAURANT_PHONE}`} className="flex items-center gap-2 hover:text-white transition-colors">
                <Phone className="w-3.5 h-3.5 text-brand-500" />
                {process.env.NEXT_PUBLIC_RESTAURANT_PHONE}
              </a>
              <a href={`mailto:${process.env.NEXT_PUBLIC_RESTAURANT_EMAIL}`} className="flex items-center gap-2 hover:text-white transition-colors">
                <Mail className="w-3.5 h-3.5 text-brand-500" />
                {process.env.NEXT_PUBLIC_RESTAURANT_EMAIL}
              </a>
              <span className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-brand-500" />
                {process.env.NEXT_PUBLIC_RESTAURANT_ADDRESS}
              </span>
              <span className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-brand-500" />
                {process.env.NEXT_PUBLIC_RESTAURANT_HOURS}
              </span>
            </div>
            <p className="text-white/20 text-xs font-body">
              © {new Date().getFullYear()} {name}. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
