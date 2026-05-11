'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Image from 'next/image';
import Link from 'next/link';
import {
  MapPin, Phone, User, CreditCard, Banknote, MessageSquare,
  Tag, ChevronRight, Loader2, Navigation, CheckCircle2, AlertCircle, ShoppingBag
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useCartItems, useCartTotals, useCartStore } from '@/store/cart';
import { formatCurrency, buildWhatsAppMessage, getWhatsAppUrl, buildMapsLink, cn } from '@/lib/utils';
import type { CheckoutFormData, PaymentMethod } from '@/types';

const checkoutSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().regex(/^(\+92|0)[0-9]{10}$/, 'Enter a valid Pakistani phone number'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  delivery_address: z.string().min(10, 'Please enter your full address'),
  area: z.string().optional(),
  landmark: z.string().optional(),
  payment_method: z.enum(['cash_on_delivery', 'card', 'online']),
  customer_notes: z.string().max(300).optional(),
  coupon_code: z.string().optional(),
});

type FormData = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartItems();
  const { subtotal, deliveryFee, discount, total } = useCartTotals();
  const { clearCart, appliedOffer, applyOffer, removeOffer } = useCartStore();

  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [step, setStep] = useState<'details' | 'payment'>('details');

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { payment_method: 'cash_on_delivery' },
  });

  const paymentMethod = watch('payment_method');

  if (items.length === 0) {
    return (
      <div className="pt-[72px] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="w-16 h-16 text-white/20 mx-auto mb-4" />
          <h2 className="font-display text-3xl text-white/60 mb-4">Your cart is empty</h2>
          <Link href="/menu"><button className="btn-brand">Browse Menu</button></Link>
        </div>
      </div>
    );
  }

  const captureLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser.');
      return;
    }
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLocation(coords);
        setLocationLoading(false);
        toast.success('Location captured! 📍');
      },
      (err) => {
        setLocationLoading(false);
        toast.error('Unable to get location. Please enter address manually.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const applyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    try {
      const res = await fetch(`/api/offers/validate?code=${couponInput}&subtotal=${subtotal}`);
      const data = await res.json();
      if (data.offer) {
        applyOffer(data.offer);
        toast.success(`Coupon applied! You save ${formatCurrency(data.savings)}`);
      } else {
        toast.error(data.error ?? 'Invalid coupon code');
      }
    } catch {
      toast.error('Failed to validate coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const onSubmit = async (formData: FormData) => {
    setLoading(true);
    try {
      const mapsLink = location ? buildMapsLink(location.lat, location.lng) : null;

      const orderPayload = {
        guest_name: formData.full_name,
        guest_phone: formData.phone,
        guest_email: formData.email || null,
        delivery_address: formData.delivery_address,
        area: formData.area || null,
        landmark: formData.landmark || null,
        latitude: location?.lat || null,
        longitude: location?.lng || null,
        maps_link: mapsLink,
        items: items.map((i) => ({
          product_id: i.product.id,
          name: i.product.name,
          price: i.product.price,
          qty: i.qty,
          image_url: i.product.image_url,
          customizations: i.customizations,
          subtotal: i.product.price * i.qty,
        })),
        subtotal,
        delivery_fee: deliveryFee,
        discount_amount: discount,
        tax_amount: 0,
        total,
        payment_method: formData.payment_method,
        coupon_code: appliedOffer?.code || null,
        offer_id: appliedOffer?.id || null,
        customer_notes: formData.customer_notes || null,
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      if (!res.ok) throw new Error('Failed to create order');
      const { order } = await res.json();

      // Build & open WhatsApp
      const waMsg = buildWhatsAppMessage({ ...order, created_at: new Date().toISOString() });
      const waUrl = getWhatsAppUrl(waMsg);

      clearCart();
      router.push(`/order-success?order=${order.order_number}`);

      // Open WhatsApp after navigation starts
      setTimeout(() => { window.open(waUrl, '_blank'); }, 500);

    } catch (err) {
      toast.error('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-[72px] min-h-screen">
      <div className="container-custom py-10">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <p className="text-brand-400 text-sm font-semibold uppercase tracking-widest font-body mb-2">Almost there</p>
          <h1 className="font-display text-4xl font-bold text-white">Checkout</h1>
        </motion.div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* Left: Form */}
            <div className="lg:col-span-3 space-y-6">
              {/* Step 1: Delivery Details */}
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="card-glass">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 brand-gradient rounded-lg flex items-center justify-center text-sm font-bold text-white">1</div>
                  <h2 className="font-display text-xl font-bold text-white">Delivery Details</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div>
                    <label className="label-glass">Full Name *</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                      <input {...register('full_name')} placeholder="Muhammad Ali" className={cn('input-glass pl-11', errors.full_name && 'border-red-500/40')} />
                    </div>
                    {errors.full_name && <p className="text-red-400 text-xs mt-1 font-body">{errors.full_name.message}</p>}
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="label-glass">Phone Number *</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                      <input {...register('phone')} placeholder="+92 300 1234567" className={cn('input-glass pl-11', errors.phone && 'border-red-500/40')} />
                    </div>
                    {errors.phone && <p className="text-red-400 text-xs mt-1 font-body">{errors.phone.message}</p>}
                  </div>

                  {/* Email */}
                  <div className="sm:col-span-2">
                    <label className="label-glass">Email (optional)</label>
                    <input {...register('email')} type="email" placeholder="you@email.com" className="input-glass" />
                  </div>

                  {/* Address */}
                  <div className="sm:col-span-2">
                    <label className="label-glass">Delivery Address *</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-3.5 w-4 h-4 text-white/30" />
                      <textarea
                        {...register('delivery_address')}
                        placeholder="House #, Street, Sector/Area, City"
                        rows={2}
                        className={cn('input-glass pl-11 resize-none', errors.delivery_address && 'border-red-500/40')}
                      />
                    </div>
                    {errors.delivery_address && <p className="text-red-400 text-xs mt-1 font-body">{errors.delivery_address.message}</p>}
                  </div>

                  {/* Area */}
                  <div>
                    <label className="label-glass">Area / Sector</label>
                    <input {...register('area')} placeholder="F-7, G-10, DHA..." className="input-glass" />
                  </div>

                  {/* Landmark */}
                  <div>
                    <label className="label-glass">Landmark</label>
                    <input {...register('landmark')} placeholder="Near mosque, school..." className="input-glass" />
                  </div>

                  {/* GPS */}
                  <div className="sm:col-span-2">
                    <label className="label-glass">GPS Location (Recommended)</label>
                    <motion.button
                      type="button"
                      onClick={captureLocation}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      disabled={locationLoading}
                      className={cn(
                        'w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl border text-sm font-body transition-all duration-300',
                        location
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : 'glass border-white/[0.08] text-white/60 hover:text-white hover:border-brand-500/30'
                      )}
                    >
                      {locationLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : location ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <Navigation className="w-4 h-4" />
                      )}
                      {locationLoading ? 'Getting location...' : location ? `Location captured (${location.lat.toFixed(4)}, ${location.lng.toFixed(4)})` : 'Tap to use my current location'}
                    </motion.button>
                    <p className="text-white/25 text-xs font-body mt-1">Helps our rider find you faster via Google Maps</p>
                  </div>
                </div>
              </motion.div>

              {/* Step 2: Payment */}
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="card-glass">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 brand-gradient rounded-lg flex items-center justify-center text-sm font-bold text-white">2</div>
                  <h2 className="font-display text-xl font-bold text-white">Payment Method</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { value: 'cash_on_delivery', icon: Banknote, label: 'Cash on Delivery', desc: 'Pay when your order arrives' },
                    { value: 'card', icon: CreditCard, label: 'Credit/Debit Card', desc: 'Visa, Mastercard, UnionPay' },
                    { value: 'online', icon: Phone, label: 'EasyPaisa / JazzCash', desc: 'Mobile wallet payment' },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className={cn(
                        'flex flex-col gap-2 p-4 rounded-xl border cursor-pointer transition-all duration-300',
                        paymentMethod === opt.value
                          ? 'bg-brand-500/10 border-brand-500/40 text-white'
                          : 'glass border-white/[0.06] text-white/60 hover:border-white/[0.12]'
                      )}
                    >
                      <input type="radio" value={opt.value} {...register('payment_method')} className="sr-only" />
                      <div className="flex items-center gap-2">
                        <opt.icon className={cn('w-5 h-5', paymentMethod === opt.value ? 'text-brand-400' : 'text-white/40')} />
                        <span className="font-body font-semibold text-sm">{opt.label}</span>
                      </div>
                      <p className="text-xs text-white/40 font-body">{opt.desc}</p>
                    </label>
                  ))}
                </div>
              </motion.div>

              {/* Notes */}
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }} className="card-glass">
                <div className="flex items-center gap-3 mb-4">
                  <MessageSquare className="w-5 h-5 text-brand-400" />
                  <h2 className="font-display text-xl font-bold text-white">Special Instructions</h2>
                </div>
                <textarea
                  {...register('customer_notes')}
                  placeholder="Any allergies, special requests, or delivery instructions..."
                  rows={3}
                  className="input-glass resize-none"
                />
              </motion.div>
            </div>

            {/* Right: Order Summary */}
            <div className="lg:col-span-2 space-y-4">
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card-glass sticky top-24">
                <h2 className="font-display text-xl font-bold text-white mb-5">Order Summary</h2>

                {/* Items */}
                <div className="space-y-3 mb-5 max-h-64 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div key={item.uniqueKey} className="flex gap-3">
                      <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-surface-200">
                        {item.product.image_url && (
                          <Image src={item.product.image_url} alt={item.product.name} fill className="object-cover" sizes="56px" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-body font-medium truncate">{item.product.name}</p>
                        <p className="text-white/40 text-xs font-body">Qty: {item.qty}</p>
                        <p className="text-brand-400 text-sm font-body font-semibold">{formatCurrency(item.product.price * item.qty)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="divider mb-4" />

                {/* Coupon */}
                <div className="mb-4">
                  <label className="label-glass">Coupon Code</label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                      <input
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="LUXE20"
                        className="input-glass pl-10 text-xs"
                        disabled={!!appliedOffer}
                      />
                    </div>
                    {appliedOffer ? (
                      <button type="button" onClick={() => { removeOffer(); setCouponInput(''); }} className="px-4 py-2 rounded-xl text-xs text-red-400 glass border-red-500/20 hover:bg-red-500/10 transition-all font-body">
                        Remove
                      </button>
                    ) : (
                      <button type="button" onClick={applyCoupon} disabled={couponLoading || !couponInput} className="px-4 py-2 rounded-xl text-xs btn-brand disabled:opacity-50">
                        {couponLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Apply'}
                      </button>
                    )}
                  </div>
                  {appliedOffer && (
                    <p className="text-emerald-400 text-xs mt-1 font-body flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> "{appliedOffer.code}" applied!
                    </p>
                  )}
                </div>

                {/* Totals */}
                <div className="space-y-2.5 text-sm font-body">
                  <div className="flex justify-between text-white/60">
                    <span>Subtotal</span><span>{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-white/60">
                    <span>Delivery Fee</span>
                    <span>{deliveryFee === 0 ? <span className="text-emerald-400 font-medium">FREE</span> : formatCurrency(deliveryFee)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount</span><span>-{formatCurrency(discount)}</span>
                    </div>
                  )}
                  <div className="divider" />
                  <div className="flex justify-between text-white font-bold text-base">
                    <span>Total</span><span className="text-brand-400">{formatCurrency(total)}</span>
                  </div>
                </div>

                {/* WhatsApp notice */}
                <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                  <p className="text-emerald-400 text-xs font-body flex items-start gap-2">
                    <span className="mt-0.5">💬</span>
                    <span>After placing your order, WhatsApp will open automatically so our team can confirm your delivery.</span>
                  </p>
                </div>

                {/* Submit */}
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
                  className="btn-brand w-full mt-4 py-4 text-base justify-center"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Placing Order...
                    </>
                  ) : (
                    <>
                      Place Order · {formatCurrency(total)}
                      <ChevronRight className="w-5 h-5" />
                    </>
                  )}
                </motion.button>

                <p className="text-white/20 text-xs text-center font-body mt-3">
                  🔒 Your information is secure and encrypted
                </p>
              </motion.div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
