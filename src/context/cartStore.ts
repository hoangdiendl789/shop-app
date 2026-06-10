/**
 * cartStore — store giỏ hàng dùng Zustand.
 *
 * Lý do dùng Zustand (thay vì Context) cho giỏ hàng: state thay đổi thường xuyên
 * (thêm/bớt số lượng) và nhiều màn hình cùng đọc; Zustand giúp tránh re-render
 * không cần thiết và API gọn nhẹ.
 *
 * Mọi thao tác đều đi qua CartService -> SQLite (không giữ state "ảo").
 */
import { create } from 'zustand';

import type { CartItemDetailed } from '@/types';
import { CartService } from '@/database/services/CartService';
import { logger } from '@/utils/logger';

interface CartState {
  items: CartItemDetailed[];
  totalAmount: number;
  totalQuantity: number;
  isLoading: boolean;
  error: string | null;
  /** Nạp lại giỏ hàng từ DB. */
  load: (userId: number) => Promise<void>;
  addToCart: (
    userId: number,
    productId: number,
    quantity?: number
  ) => Promise<{ ok: boolean; error?: string }>;
  updateQuantity: (
    userId: number,
    productId: number,
    quantity: number
  ) => Promise<{ ok: boolean; error?: string }>;
  removeItem: (userId: number, productId: number) => Promise<void>;
  clear: (userId: number) => Promise<void>;
  reset: () => void;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  totalAmount: 0,
  totalQuantity: 0,
  isLoading: false,
  error: null,

  load: async (userId) => {
    set({ isLoading: true, error: null });
    const result = await CartService.getCart(userId);
    if (result.success && result.data) {
      set({
        items: result.data.items,
        totalAmount: result.data.totalAmount,
        totalQuantity: result.data.totalQuantity,
        isLoading: false,
      });
    } else {
      set({ isLoading: false, error: result.error });
    }
  },

  addToCart: async (userId, productId, quantity = 1) => {
    const result = await CartService.addToCart(userId, productId, quantity);
    if (result.success) {
      await get().load(userId);
      return { ok: true };
    }
    return { ok: false, error: result.error ?? 'Thêm vào giỏ thất bại' };
  },

  updateQuantity: async (userId, productId, quantity) => {
    const result = await CartService.updateQuantity(
      userId,
      productId,
      quantity
    );
    if (result.success) {
      await get().load(userId);
      return { ok: true };
    }
    return { ok: false, error: result.error ?? 'Cập nhật thất bại' };
  },

  removeItem: async (userId, productId) => {
    const result = await CartService.removeItem(userId, productId);
    if (!result.success) logger.error('cartStore.removeItem', result.error);
    await get().load(userId);
  },

  clear: async (userId) => {
    await CartService.clear(userId);
    await get().load(userId);
  },

  reset: () => set({ items: [], totalAmount: 0, totalQuantity: 0, error: null }),
}));
