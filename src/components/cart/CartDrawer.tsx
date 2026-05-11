'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight, Tag } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCartStore, useCartItems, useCartTotals, useCartOpen } from '@/store/cart';
import { formatCurrency } from '@/lib/utils';

export function CartDrawer() {
  const isOpen = useCartOpen();
  const closeCart = useCartStore((s) => s.closeCart);
  const items = useCartItems();
  const { subtotal, deliveryFee, discount, total, offer } = useCartTotals();
  const { updateQty, removeItem } = useCartStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 35 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-surface-100 border-l border-white/[0.06] flex flex-col shadow-glass-lg"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.06]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 brand-gradient rounded-lg flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-white">Your Order</h2>
                  <p className="text-xs text-white/40 font-body">{items.length} item{items.length !== 1 ? 's' : ''}</p>
                </div>
              </div>
              <button
                onClick={closeCart}
                className="w-9 h-9 glass rounded-xl flex items-center justify-center hover:bg-white/[0.08] transition-all"
              >
                <X className="w-4 h-4 text-white/60" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              <AnimatePresence initial={false}>
                {items.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center h-64 text-center"
                  >
                    <div className="w-20 h-20 glass rounded-full flex items-center justify-center mb-4">
                      <ShoppingBag className="w-8 h-8 text-white/20" />
                    </div>
                    <p className="font-display text-xl text-white/60 mb-2">Your cart is empty</p>
                    <p className="text-sm text-white/30 font-body mb-6">Add some dishes to get started</p>
                    <Link href="/menu" onClick={closeCart}>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="btn-brand"
                      >
                        Browse Menu
                      </motion.button>
                    </Link>
                  </motion.div>
                ) : (
                  items.map((item) => (
                    <motion.div
                      key={item.uniqueKey}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex gap-4 glass rounded-xl p-3"
                    >
                      {/* Image */}
                      <div className="relative w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-surface-200">
                        {item.product.image_url && (
                          <Image
                            src={item.product.image_url}
                            alt={item.product.name}
                            fill
                            className="object-cover"
                            sizes="80px"
                          />
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <p className="font-body font-semibold text-white text-sm truncate">{item.product.name}</p>
                        {Object.keys(item.customizations).length > 0 && (
                          <p className="text-xs text-white/40 font-body mt-0.5 truncate">
                            {Object.entries(item.customizations).map(([k, v]) => `${k}: ${v}`).join(', ')}
                          </p>
                        )}
                        <p className="text-brand-400 font-body font-semibold text-sm mt-1">
                          {formatCurrency(item.product.price * item.qty)}
                        </p>

                        {/* Qty controls */}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2 glass rounded-lg p-1">
                            <button
                              onClick={() => updateQty(item.uniqueKey, item.qty - 1)}
                              className="w-6 h-6 rounded flex items-center justify-center hover:bg-white/[0.08] transition-colors text-white/60 hover:text-white"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-5 text-center text-sm font-body font-medium text-white">{item.qty}</span>
                            <button
                              onClick={() => updateQty(item.uniqueKey, item.qty + 1)}
                              className="w-6 h-6 rounded flex items-center justify-center hover:bg-white/[0.08] transition-colors text-white/60 hover:text-white"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            onClick={() => removeItem(item.uniqueKey)}
                            className="w-7 h-7 rounded-lg hover:bg-red-500/10 flex items-center justify-center transition-colors group"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-white/30 group-hover:text-red-400 transition-colors" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-white/[0.06] space-y-3">
                {/* Offer tag */}
                {offer && (
                  <div className="flex items-center gap-2 text-sm text-emerald-400 font-body">
                    <Tag className="w-4 h-4" />
                    <span>"{offer.code}" applied — saving {formatCurrency(discount)}</span>
                  </div>
                )}

                {/* Summary */}
                <div className="space-y-2 text-sm font-body">
                  <div className="flex justify-between text-white/60">
                    <span>Subtotal</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-white/60">
                    <span>Delivery</span>
                    <span>{deliveryFee === 0 ? <span className="text-emerald-400">FREE</span> : formatCurrency(deliveryFee)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount</span>
                      <span>-{formatCurrency(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-white font-semibold text-base pt-2 border-t border-white/[0.06]">
                    <span>Total</span>
                    <span className="text-brand-400">{formatCurrency(total)}</span>
                  </div>
                </div>

                {deliveryFee > 0 && (
                  <p className="text-xs text-white/30 font-body text-center">
                    Add {formatCurrency(2000 - subtotal)} more for free delivery
                  </p>
                )}

                <Link href="/checkout" onClick={closeCart} className="block">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn-brand w-full justify-between"
                  >
                    <span>Proceed to Checkout</span>
                    <div className="flex items-center gap-1">
                      <span className="font-body">{formatCurrency(total)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </motion.button>
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
