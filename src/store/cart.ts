'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartStore, Product, Offer } from '@/types';
import { getCartUniqueKey, calcDeliveryFee, calcDiscount } from '@/lib/utils';

interface CartState extends CartStore {
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      appliedOffer: null,
      isOpen: false,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      addItem: (product: Product, qty = 1, customizations = {}) => {
        const uniqueKey = getCartUniqueKey(product.id, customizations);
        set((state) => {
          const existing = state.items.find((i) => i.uniqueKey === uniqueKey);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.uniqueKey === uniqueKey ? { ...i, qty: i.qty + qty } : i
              ),
              isOpen: true,
            };
          }
          return {
            items: [...state.items, { product, qty, customizations, uniqueKey }],
            isOpen: true,
          };
        });
      },

      removeItem: (uniqueKey: string) =>
        set((state) => ({ items: state.items.filter((i) => i.uniqueKey !== uniqueKey) })),

      updateQty: (uniqueKey: string, qty: number) => {
        if (qty <= 0) { get().removeItem(uniqueKey); return; }
        set((state) => ({
          items: state.items.map((i) => i.uniqueKey === uniqueKey ? { ...i, qty } : i),
        }));
      },

      clearCart: () => set({ items: [], appliedOffer: null }),

      getSubtotal: () =>
        get().items.reduce((sum, i) => sum + i.product.price * i.qty, 0),

      getItemCount: () =>
        get().items.reduce((sum, i) => sum + i.qty, 0),

      applyOffer: (offer: Offer) => set({ appliedOffer: offer }),
      removeOffer: () => set({ appliedOffer: null }),
    }),
    {
      name: 'luxe-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items, appliedOffer: state.appliedOffer }),
    }
  )
);

// Selector hooks
export const useCartItems = () => useCartStore((s) => s.items);
export const useCartCount = () => useCartStore((s) => s.getItemCount());
export const useCartSubtotal = () => useCartStore((s) => s.getSubtotal());
export const useCartOpen = () => useCartStore((s) => s.isOpen);

export const useCartTotals = () => {
  const subtotal = useCartStore((s) => s.getSubtotal());
  const offer = useCartStore((s) => s.appliedOffer);
  const deliveryFee = calcDeliveryFee(subtotal);
  const discount = calcDiscount(subtotal, offer);
  const total = subtotal + deliveryFee - discount;
  return { subtotal, deliveryFee, discount, total, offer };
};
