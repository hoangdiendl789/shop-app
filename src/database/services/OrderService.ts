/**
 * OrderService — nghiệp vụ đặt hàng & quản lý đơn hàng.
 * Checkout lấy dữ liệu từ giỏ hàng, tạo đơn trong transaction, rồi xóa giỏ.
 */
import type {
  Order,
  OrderItemDetailed,
  OrderStatus,
  OrderWithUser,
  Result,
} from '@/types';
import { OrderRepository, type NewOrderLine } from '../repositories/OrderRepository';
import { CartRepository } from '../repositories/CartRepository';
import { ok, fail, toErrorMessage } from '@/helpers/result';

/** Đơn hàng kèm danh sách chi tiết. */
export interface OrderDetail {
  order: Order;
  items: OrderItemDetailed[];
}

class OrderServiceImpl {
  /**
   * Tạo đơn từ giỏ hàng hiện tại của user.
   * Quy trình: đọc giỏ -> tạo đơn + trừ kho (transaction) -> xóa giỏ.
   */
  async checkout(userId: number): Promise<Result<number>> {
    try {
      const cart = await CartRepository.findByUserDetailed(userId);
      if (cart.length === 0) return fail('Giỏ hàng đang trống');

      const lines: NewOrderLine[] = cart.map((it) => ({
        product_id: it.product_id,
        quantity: it.quantity,
        price: it.price,
      }));
      const total = cart.reduce((s, it) => s + it.price * it.quantity, 0);

      const orderId = await OrderRepository.createWithItems(
        userId,
        total,
        lines
      );

      // Đặt hàng thành công -> dọn giỏ hàng.
      await CartRepository.clearByUser(userId);
      return ok(orderId);
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Tất cả đơn hàng (admin). */
  async listAll(): Promise<Result<OrderWithUser[]>> {
    try {
      return ok(await OrderRepository.findAllWithUser());
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Lịch sử đơn hàng của một user. */
  async listByUser(userId: number): Promise<Result<Order[]>> {
    try {
      return ok(await OrderRepository.findByUser(userId));
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Chi tiết đơn hàng (đơn + danh sách sản phẩm). */
  async getDetail(orderId: number): Promise<Result<OrderDetail>> {
    try {
      const order = await OrderRepository.findById(orderId);
      if (!order) return fail('Không tìm thấy đơn hàng');
      const items = await OrderRepository.findItemsDetailed(orderId);
      return ok({ order, items });
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Cập nhật trạng thái đơn hàng (admin). */
  async updateStatus(
    orderId: number,
    status: OrderStatus
  ): Promise<Result<boolean>> {
    try {
      const changes = await OrderRepository.updateStatus(orderId, status);
      return changes > 0 ? ok(true) : fail('Không tìm thấy đơn hàng');
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }
}

export const OrderService = new OrderServiceImpl();
