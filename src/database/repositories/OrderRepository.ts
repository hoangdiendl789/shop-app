/**
 * OrderRepository — quản lý đơn hàng (`orders`) và chi tiết (`order_items`).
 * Việc tạo đơn được bọc trong transaction để bảo đảm toàn vẹn dữ liệu.
 */
import type {
  Order,
  OrderItemDetailed,
  OrderStatus,
  OrderWithUser,
} from '@/types';

import { BaseRepository } from './BaseRepository';

/** Một dòng hàng dùng khi tạo đơn. */
export interface NewOrderLine {
  product_id: number;
  quantity: number;
  price: number;
}

class OrderRepositoryImpl extends BaseRepository<Order> {
  constructor() {
    super('orders');
  }

  /**
   * Tạo đơn hàng + các dòng chi tiết + trừ tồn kho trong MỘT transaction.
   * Nếu bất kỳ bước nào lỗi (vd: hết hàng) toàn bộ sẽ rollback.
   * @returns id đơn hàng vừa tạo.
   */
  async createWithItems(
    userId: number,
    totalAmount: number,
    lines: NewOrderLine[]
  ): Promise<number> {
    const db = await this.getDb();
    let orderId = 0;

    await db.withTransactionAsync(async () => {
      const orderRes = await db.runAsync(
        `INSERT INTO orders (user_id, total_amount, status)
         VALUES (?, ?, 'pending')`,
        [userId, totalAmount]
      );
      orderId = orderRes.lastInsertRowId;

      for (const line of lines) {
        // Trừ tồn kho có điều kiện stock đủ; nếu không đủ -> ném lỗi để rollback.
        const stockRes = await db.runAsync(
          `UPDATE products SET stock = stock - ?
           WHERE id = ? AND stock >= ?`,
          [line.quantity, line.product_id, line.quantity]
        );
        if (stockRes.changes === 0) {
          throw new Error(
            `Sản phẩm #${line.product_id} không đủ tồn kho`
          );
        }

        await db.runAsync(
          `INSERT INTO order_items (order_id, product_id, quantity, price)
           VALUES (?, ?, ?, ?)`,
          [orderId, line.product_id, line.quantity, line.price]
        );
      }
    });

    return orderId;
  }

  /** Cập nhật trạng thái đơn hàng. */
  async updateStatus(id: number, status: OrderStatus): Promise<number> {
    return this.updateById(id, { status });
  }

  /** Lấy tất cả đơn hàng kèm thông tin người mua (cho admin). */
  async findAllWithUser(): Promise<OrderWithUser[]> {
    const db = await this.getDb();
    return db.getAllAsync<OrderWithUser>(
      `SELECT o.*, u.name AS user_name, u.email AS user_email
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ORDER BY o.id DESC`
    );
  }

  /** Lấy đơn hàng của một user. */
  async findByUser(userId: number): Promise<Order[]> {
    const db = await this.getDb();
    return db.getAllAsync<Order>(
      `SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC`,
      [userId]
    );
  }

  /** Lấy các dòng chi tiết của một đơn kèm tên sản phẩm. */
  async findItemsDetailed(orderId: number): Promise<OrderItemDetailed[]> {
    const db = await this.getDb();
    return db.getAllAsync<OrderItemDetailed>(
      `SELECT oi.*, p.name, p.image
       FROM order_items oi
       JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = ?`,
      [orderId]
    );
  }
}

export const OrderRepository = new OrderRepositoryImpl();
