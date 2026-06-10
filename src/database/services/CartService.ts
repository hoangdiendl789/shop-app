/**
 * CartService — nghiệp vụ giỏ hàng.
 * Kiểm tra tồn kho trước khi thêm/cập nhật số lượng.
 */
import type { CartItemDetailed, Result } from '@/types';
import { CartRepository } from '../repositories/CartRepository';
import { ProductRepository } from '../repositories/ProductRepository';
import { MIN_QUANTITY } from '@/constants';
import { ok, fail, toErrorMessage } from '@/helpers/result';

/** Tổng quan giỏ hàng (danh sách + tổng tiền + tổng số lượng). */
export interface CartSummary {
  items: CartItemDetailed[];
  totalAmount: number;
  totalQuantity: number;
}

class CartServiceImpl {
  /** Lấy toàn bộ giỏ hàng của user kèm tổng tiền. */
  async getCart(userId: number): Promise<Result<CartSummary>> {
    try {
      const items = await CartRepository.findByUserDetailed(userId);
      const totalAmount = items.reduce(
        (sum, it) => sum + it.price * it.quantity,
        0
      );
      const totalQuantity = items.reduce((sum, it) => sum + it.quantity, 0);
      return ok({ items, totalAmount, totalQuantity });
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Thêm sản phẩm vào giỏ (cộng dồn nếu đã có). */
  async addToCart(
    userId: number,
    productId: number,
    quantity = 1
  ): Promise<Result<boolean>> {
    try {
      const product = await ProductRepository.findById(productId);
      if (!product) return fail('Sản phẩm không tồn tại');
      if (product.stock < quantity) return fail('Sản phẩm không đủ tồn kho');

      await CartRepository.addItem(userId, productId, quantity);
      return ok(true);
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Cập nhật số lượng một dòng (không vượt tồn kho). */
  async updateQuantity(
    userId: number,
    productId: number,
    quantity: number
  ): Promise<Result<boolean>> {
    try {
      if (quantity < MIN_QUANTITY) {
        return fail(`Số lượng tối thiểu là ${MIN_QUANTITY}`);
      }
      const product = await ProductRepository.findById(productId);
      if (!product) return fail('Sản phẩm không tồn tại');
      if (product.stock < quantity) return fail('Vượt quá tồn kho');

      await CartRepository.updateQuantity(userId, productId, quantity);
      return ok(true);
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Xóa một sản phẩm khỏi giỏ. */
  async removeItem(
    userId: number,
    productId: number
  ): Promise<Result<boolean>> {
    try {
      await CartRepository.removeItem(userId, productId);
      return ok(true);
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Xóa toàn bộ giỏ hàng. */
  async clear(userId: number): Promise<Result<boolean>> {
    try {
      await CartRepository.clearByUser(userId);
      return ok(true);
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }
}

export const CartService = new CartServiceImpl();
