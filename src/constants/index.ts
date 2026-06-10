/**
 * Hằng số dùng chung toàn ứng dụng.
 * Tập trung tại một nơi để tránh "magic numbers/strings" rải rác.
 */
import type { OrderStatus, UserRole } from '@/types';

/** Tên file database SQLite. */
export const DB_NAME = 'shopapp.db';

/** Phiên bản schema hiện tại (dùng cho MigrationManager). */
export const SCHEMA_VERSION = 1;

/** Khóa lưu phiên đăng nhập trong AsyncStorage (chỉ session, không phải business data). */
export const SESSION_STORAGE_KEY = '@shopapp/session_user_id';

/** Danh sách vai trò. */
export const USER_ROLES: readonly UserRole[] = ['admin', 'user'] as const;

/** Thứ tự trạng thái đơn hàng. */
export const ORDER_STATUSES: readonly OrderStatus[] = [
  'pending',
  'confirmed',
  'shipping',
  'completed',
  'cancelled',
] as const;

/** Nhãn tiếng Việt cho trạng thái đơn hàng. */
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Chờ xử lý',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};

/** Màu nền badge tương ứng từng trạng thái. */
export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending: '#F39C12',
  confirmed: '#0984E3',
  shipping: '#6C5CE7',
  completed: '#00B894',
  cancelled: '#D63031',
};

/** Số lượng tối thiểu/tối đa một sản phẩm trong giỏ. */
export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 999;

/** Ảnh mặc định khi sản phẩm không có hình. */
export const PLACEHOLDER_IMAGE =
  'https://via.placeholder.com/400x300.png?text=No+Image';
