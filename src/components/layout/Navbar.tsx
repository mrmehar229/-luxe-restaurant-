'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Menu, X, Phone, ChevronDown, Sparkles } from 'lucide-react';
import { useCartCount, useCartStore } from '@/store/cart';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { label: 'Menu',     href: '/menu' },
  { label: 'Offers',   href: '/offers',  badge: 'HOT' },
  { label: 'About',    href: '/about' },
  { label: 'Contact',  href: '/contact' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const cartCount = useCartCount();
  const openCart = useCartStore((s) => s.openCart);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  const restaurantName = process.env.NEXT_PUBLIC_RESTAURANT_NAME ?? 'Luxe Bistro';

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'fixed top-0 inset-x-0 z-50 transition-all duration-500',
          scrolled
            ? 'bg-surface/80 backdrop-blur-xl border-b border-white/[0.06] shadow-glass'
            : 'bg-transparent'
        )}
      >
        <div className="container-custom">
          <div className="flex items-center justify-between h-18">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative w-10 h-10 rounded-xl brand-gradient flex items-center justify-center shadow-brand group-hover:shadow-brand-lg transition-all duration-300">
                <Sparkles className="w-5 h-5 text-white" />
                <div className="absolute inset-0 rounded-xl brand-gradient opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-300" />
              </div>
              <div>
                <p className="font-display text-xl font-bold text-white leading-none tracking-tight">
                  {restaurantName}
                </p>
                <p className="text-[10px] text-white/40 font-body uppercase tracking-[0.2em]">
                  Fine Dining
                </p>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <NavLink key={link.href} {...link} active={pathname === link.href} />
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-3">
              {/* Phone */}
              <a
                href={`tel:${process.env.NEXT_PUBLIC_RESTAURANT_PHONE}`}
                className="hidden lg:flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors font-body"
              >
                <Phone className="w-4 h-4 text-brand-500" />
                <span>{process.env.NEXT_PUBLIC_RESTAURANT_PHONE}</span>
              </a>

              {/* Cart */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={openCart}
                className="relative flex items-center gap-2 glass px-4 py-2.5 rounded-xl hover:bg-white/[0.06] transition-all duration-300 group"
                aria-label="Open cart"
              >
                <ShoppingBag className="w-5 h-5 text-white/80 group-hover:text-white transition-colors" />
                <span className="hidden sm:block text-sm font-medium text-white/80 group-hover:text-white transition-colors font-body">
                  Cart
                </span>
                <AnimatePresence>
                  {cartCount > 0 && (
                    <motion.span
                      key={cartCount}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 brand-gradient rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-brand"
                    >
                      {cartCount > 99 ? '99+' : cartCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden glass p-2.5 rounded-xl hover:bg-white/[0.06] transition-all"
                aria-label="Toggle menu"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={mobileOpen ? 'close' : 'open'}
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                  </motion.div>
                </AnimatePresence>
              </button>
            </div>
          </div>
        </div>

        {/* Gradient separator */}
        {scrolled && (
          <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-brand-500/30 to-transparent" />
        )}
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-[72px] z-40 md:hidden"
          >
            <div className="glass border-b border-white/[0.06] p-4 space-y-1 shadow-glass-lg">
              {NAV_LINKS.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    href={link.href}
                    className={cn(
                      'flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-medium font-body transition-all duration-200',
                      pathname === link.href
                        ? 'bg-brand-500/15 text-brand-400'
                        : 'text-white/70 hover:text-white hover:bg-white/[0.04]'
                    )}
                  >
                    {link.label}
                    {link.badge && (
                      <span className="badge-brand text-[10px]">{link.badge}</span>
                    )}
                  </Link>
                </motion.div>
              ))}
              <div className="pt-2 border-t border-white/[0.06]">
                <a
                  href={`tel:${process.env.NEXT_PUBLIC_RESTAURANT_PHONE}`}
                  className="flex items-center gap-3 px-4 py-3.5 text-sm text-white/60 hover:text-white transition-colors"
                >
                  <Phone className="w-4 h-4 text-brand-500" />
                  {process.env.NEXT_PUBLIC_RESTAURANT_PHONE}
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-30 md:hidden bg-black/60 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>
    </>
  );
}

function NavLink({ label, href, active, badge }: { label: string; href: string; active: boolean; badge?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        'relative flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium font-body transition-all duration-300',
        active ? 'text-white bg-white/[0.06]' : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
      )}
    >
      {label}
      {badge && <span className="badge-brand text-[10px]">{badge}</span>}
      {active && (
        <motion.div
          layoutId="nav-indicator"
          className="absolute inset-x-3 -bottom-px h-0.5 brand-gradient rounded-full"
          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
        />
      )}
    </Link>
  );
}
