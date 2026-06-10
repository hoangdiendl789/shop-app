/**
 * CartRepository — quản lý giỏ hàng (bảng `cart_items`).
 * Mỗi (user_id, product_id) là duy nhất; thêm lại sẽ cộng dồn số lượng.
 */
import type { CartItem, CartItemDetailed } from '@/types';

import { BaseRepository } from './BaseRepository';

class CartRepositoryImpl extends BaseRepository<CartItem> {
  constructor() {
    super('cart_items');
  }

  /**
   * Thêm sản phẩm vào giỏ.
   * Dùng UPSERT: nếu đã tồn tại thì cộng dồn quantity.
   */
  async addItem(
    userId: number,
    productId: number,
    quantity: number
  ): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT INTO cart_items (user_id, product_id, quantity)
       VALUES (?, ?, ?)
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET quantity = quantity + excluded.quantity`,
      [userId, productId, quantity]
    );
  }

  /** Cập nhật trực tiếp số lượng một dòng giỏ hàng. */
  async updateQuantity(
    userId: number,
    productId: number,
    quantity: number
  ): Promise<number> {
    const db = await this.getDb();
    const res = await db.runAsync(
      `UPDATE cart_items SET quantity = ?
       WHERE user_id = ? AND product_id = ?`,
      [quantity, userId, productId]
    );
    return res.changes;
  }

  /** Xóa một sản phẩm khỏi giỏ. */
  async removeItem(userId: number, productId: number): Promise<number> {
    const db = await this.getDb();
    const res = await db.runAsync(
      `DELETE FROM cart_items WHERE user_id = ? AND product_id = ?`,
      [userId, productId]
    );
    return res.changes;
  }

  /** Xóa toàn bộ giỏ hàng của một user. */
  async clearByUser(userId: number): Promise<number> {
    const db = await this.getDb();
    const res = await db.runAsync(
      `DELETE FROM cart_items WHERE user_id = ?`,
      [userId]
    );
    return res.changes;
  }

  /** Lấy giỏ hàng của user kèm thông tin sản phẩm. */
  async findByUserDetailed(userId: number): Promise<CartItemDetailed[]> {
    const db = await this.getDb();
    return db.getAllAsync<CartItemDetailed>(
      `SELECT ci.*, p.name, p.price, p.image, p.stock
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.user_id = ?
       ORDER BY ci.id DESC`,
      [userId]
    );
  }
}

export const CartRepository = new CartRepositoryImpl();
