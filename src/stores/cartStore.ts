import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useAuthStore } from '@/stores/authStore';
import type { CartItem } from '@/types';

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  getTotalCount: () => number;
  getSubtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item, quantity = 1) => {
        if (!useAuthStore.getState().user) return;
        set((state) => {
          const existing = state.items.find((i) => i.productId === item.productId);
          const maxStock = item.stock ?? existing?.stock;
          if (existing) {
            const rawNext = existing.quantity + quantity;
            const nextQty =
              typeof maxStock === 'number' && maxStock >= 0 ? Math.min(rawNext, maxStock) : rawNext;
            return {
              items: state.items.map((i) =>
                i.productId === item.productId
                  ? {
                      ...i,
                      quantity: nextQty,
                      ...(typeof maxStock === 'number' ? { stock: maxStock } : {}),
                    }
                  : i,
              ),
            };
          }
          const initialQty =
            typeof maxStock === 'number' && maxStock >= 0 ? Math.min(quantity, maxStock) : quantity;
          if (initialQty <= 0) return state;
          return { items: [...state.items, { ...item, quantity: initialQty }] };
        });
      },
      updateQuantity: (productId, quantity) => {
        if (!useAuthStore.getState().user) return;
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set((state) => ({
          items: state.items.map((i) => {
            if (i.productId !== productId) return i;
            const cappedQty =
              typeof i.stock === 'number' && i.stock >= 0 ? Math.min(quantity, i.stock) : quantity;
            return { ...i, quantity: cappedQty };
          }),
        }));
      },
      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        }));
      },
      clearCart: () => set({ items: [] }),
      getTotalCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
      getSubtotal: () => get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    }),
    {
      name: 'greenbasket-cart',
    },
  ),
);
