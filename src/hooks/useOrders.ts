/**
 * Hook lấy đơn hàng: tất cả (admin), theo user, và chi tiết đơn.
 */
import { OrderService } from '@/database/services/OrderService';
import { useAsyncData } from './useAsyncData';

/** Tất cả đơn hàng — dành cho admin. */
export const useAllOrders = () => useAsyncData(() => OrderService.listAll(), []);

/** Đơn hàng của một user — lịch sử mua hàng. */
export const useUserOrders = (userId: number) =>
  useAsyncData(() => OrderService.listByUser(userId), [userId]);

/** Chi tiết một đơn hàng. */
export const useOrderDetail = (orderId: number) =>
  useAsyncData(() => OrderService.getDetail(orderId), [orderId]);
