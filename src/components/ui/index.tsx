'use client';

import { motion, HTMLMotionProps } from 'framer-motion';
import { Loader2, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import React from 'react';

// ─── BUTTON ───────────────────────────────────────────────────
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'brand' | 'glass' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

export function Button({
  children, variant = 'brand', size = 'md', loading, icon,
  iconPosition = 'left', className, disabled, ...props
}: ButtonProps) {
  const sizeClasses = { sm: 'px-3 py-2 text-xs', md: 'px-5 py-2.5 text-sm', lg: 'px-7 py-3.5 text-base' };
  const variantClasses = {
    brand: 'btn-brand',
    glass: 'btn-glass',
    ghost: 'text-white/60 hover:text-white hover:bg-white/[0.04] rounded-xl transition-all duration-200',
    danger: 'bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 rounded-xl transition-all duration-200',
  };

  return (
    <motion.button
      whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-body font-semibold transition-all',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...(props as HTMLMotionProps<'button'>)}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {!loading && icon && iconPosition === 'left' && icon}
      {children}
      {!loading && icon && iconPosition === 'right' && icon}
    </motion.button>
  );
}

// ─── SKELETON ────────────────────────────────────────────────
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton rounded-xl', className)} />;
}

export function ProductCardSkeleton() {
  return (
    <div className="glass rounded-2xl overflow-hidden">
      <Skeleton className="h-48 rounded-none" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-1/2" />
        <div className="flex justify-between items-center">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="w-8 h-8 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

// ─── STAR RATING ──────────────────────────────────────────────
interface StarRatingProps {
  rating: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

export function StarRating({ rating, max = 5, size = 'md', interactive, onChange }: StarRatingProps) {
  const [hovered, setHovered] = React.useState(0);
  const sizes = { sm: 'w-3 h-3', md: 'w-4 h-4', lg: 'w-5 h-5' };

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => {
        const filled = (interactive ? hovered || rating : rating) > i;
        return (
          <button
            key={i}
            type="button"
            disabled={!interactive}
            onClick={() => onChange?.(i + 1)}
            onMouseEnter={() => interactive && setHovered(i + 1)}
            onMouseLeave={() => interactive && setHovered(0)}
            className={cn('transition-transform', interactive && 'hover:scale-125 cursor-pointer')}
          >
            <Star className={cn(sizes[size], filled ? 'fill-amber-400 text-amber-400' : 'text-white/15')} />
          </button>
        );
      })}
    </div>
  );
}

// ─── SECTION HEADER ──────────────────────────────────────────
interface SectionHeaderProps {
  label?: string;
  title: string;
  subtitle?: string;
  center?: boolean;
  cta?: { label: string; href?: string; onClick?: () => void };
}

export function SectionHeader({ label, title, subtitle, center, cta }: SectionHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={cn('flex flex-col', center ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between', 'gap-4 mb-12')}
    >
      <div>
        {label && <p className="text-brand-400 font-body text-xs font-semibold uppercase tracking-[0.18em] mb-3">{label}</p>}
        <h2 className="font-display text-4xl md:text-5xl font-bold text-white leading-tight text-balance">{title}</h2>
        {subtitle && <p className={cn('text-white/50 font-body mt-3', center ? 'max-w-xl mx-auto' : 'max-w-lg')}>{subtitle}</p>}
      </div>
      {cta && (
        <a href={cta.href} onClick={cta.onClick} className="shrink-0 group flex items-center gap-2 text-brand-400 hover:text-brand-300 font-body font-medium text-sm transition-colors">
          {cta.label}
          <motion.span animate={{ x: [0, 4, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>→</motion.span>
        </a>
      )}
    </motion.div>
  );
}

// ─── GLASS CARD ───────────────────────────────────────────────
interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export function GlassCard({ children, className, hover = true, onClick }: GlassCardProps) {
  return (
    <motion.div
      whileHover={hover ? { y: -4, boxShadow: '0 24px 64px rgba(0,0,0,0.6)' } : {}}
      onClick={onClick}
      className={cn('glass rounded-2xl p-6 transition-all duration-300', hover && 'cursor-pointer hover:border-white/[0.12]', className)}
    >
      {children}
    </motion.div>
  );
}

// ─── EMPTY STATE ─────────────────────────────────────────────
interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center py-16 text-center"
    >
      {icon && <div className="w-16 h-16 glass rounded-2xl flex items-center justify-center mb-5 text-white/20">{icon}</div>}
      <h3 className="font-display text-2xl text-white/60 mb-2">{title}</h3>
      {description && <p className="text-white/30 font-body text-sm max-w-xs mb-6">{description}</p>}
      {action && <Button onClick={action.onClick}>{action.label}</Button>}
    </motion.div>
  );
}

// ─── QUANTITY SELECTOR ────────────────────────────────────────
interface QuantitySelectorProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  size?: 'sm' | 'md';
}

export function QuantitySelector({ value, min = 1, max = 99, onChange, size = 'md' }: QuantitySelectorProps) {
  const isSmall = size === 'sm';
  return (
    <div className={cn('flex items-center gap-2 glass rounded-xl p-1', isSmall ? 'text-xs' : 'text-sm')}>
      <motion.button
        whileTap={{ scale: 0.85 }}
        onClick={() => value > min && onChange(value - 1)}
        disabled={value <= min}
        className={cn('flex items-center justify-center rounded-lg hover:bg-white/[0.08] transition-colors disabled:opacity-30 font-bold text-white', isSmall ? 'w-6 h-6' : 'w-7 h-7')}
      >−</motion.button>
      <span className={cn('font-body font-semibold text-white text-center', isSmall ? 'w-5' : 'w-6')}>{value}</span>
      <motion.button
        whileTap={{ scale: 0.85 }}
        onClick={() => value < max && onChange(value + 1)}
        disabled={value >= max}
        className={cn('flex items-center justify-center rounded-lg hover:bg-white/[0.08] transition-colors disabled:opacity-30 font-bold text-white', isSmall ? 'w-6 h-6' : 'w-7 h-7')}
      >+</motion.button>
    </div>
  );
}

// ─── FLOATING ACTION BUTTON ──────────────────────────────────
export function FloatingCartBadge({ count, onClick }: { count: number; onClick: () => void }) {
  if (count === 0) return null;
  return (
    <motion.button
      initial={{ scale: 0, y: 20 }}
      animate={{ scale: 1, y: 0 }}
      exit={{ scale: 0, y: 20 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="fixed bottom-6 right-6 z-40 btn-brand px-5 py-3.5 rounded-2xl shadow-brand-lg gap-3 text-base md:hidden"
    >
      <span>🛒</span>
      <span>{count} item{count > 1 ? 's' : ''} in cart</span>
    </motion.button>
  );
}
