/**
 * Định nghĩa toàn bộ kiểu dữ liệu (domain models) của ứng dụng.
 * Mọi tầng (repository, service, UI) đều dùng chung các type ở đây
 * để bảo đảm type-safety end-to-end.
 */

/** Vai trò người dùng trong hệ thống. */
export type UserRole = 'admin' | 'user';

/** Trạng thái vòng đời của một đơn hàng. */
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'shipping'
  | 'completed'
  | 'cancelled';

/** Người dùng — ánh xạ trực tiếp bảng `users`. */
export interface User {
  id: number;
  name: string;
  email: string;
  /** Mật khẩu đã được hash dạng `salt:hash`. Không bao giờ lưu plaintext. */
  password: string;
  phone: string | null;
  address: string | null;
  role: UserRole;
  created_at: string;
}

/** User đã loại bỏ trường nhạy cảm — dùng để truyền lên UI/Context. */
export type SafeUser = Omit<User, 'password'>;

/** Danh mục sản phẩm — bảng `categories`. */
export interface Category {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
}

/** Sản phẩm — bảng `products`. */
export interface Product {
  id: number;
  category_id: number;
  name: string;
  description: string | null;
  price: number;
  image: string | null;
  stock: number;
  created_at: string;
}

/** Sản phẩm kèm tên danh mục (kết quả JOIN) phục vụ hiển thị. */
export interface ProductWithCategory extends Product {
  category_name: string | null;
}

/** Dòng trong giỏ hàng — bảng `cart_items`. */
export interface CartItem {
  id: number;
  user_id: number;
  product_id: number;
  quantity: number;
}

/** Dòng giỏ hàng kèm thông tin sản phẩm (kết quả JOIN). */
export interface CartItemDetailed extends CartItem {
  name: string;
  price: number;
  image: string | null;
  stock: number;
}

/** Đơn hàng — bảng `orders`. */
export interface Order {
  id: number;
  user_id: number;
  total_amount: number;
  status: OrderStatus;
  created_at: string;
}

/** Đơn hàng kèm tên người mua (cho màn hình admin). */
export interface OrderWithUser extends Order {
  user_name: string;
  user_email: string;
}

/** Dòng chi tiết đơn hàng — bảng `order_items`. */
export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  price: number;
}

/** Dòng chi tiết đơn hàng kèm tên sản phẩm. */
export interface OrderItemDetailed extends OrderItem {
  name: string;
  image: string | null;
}

/** ----------------- Input / DTO types ----------------- */

export type CreateUserInput = {
  name: string;
  email: string;
  password: string;
  phone?: string | null;
  address?: string | null;
  role?: UserRole;
};

export type UpdateUserInput = Partial<
  Pick<User, 'name' | 'phone' | 'address' | 'role'>
>;

export type CreateCategoryInput = {
  name: string;
  description?: string | null;
};

export type UpdateCategoryInput = Partial<CreateCategoryInput>;

export type CreateProductInput = {
  category_id: number;
  name: string;
  description?: string | null;
  price: number;
  image?: string | null;
  stock: number;
};

export type UpdateProductInput = Partial<CreateProductInput>;

/** Tham số lọc/tìm kiếm sản phẩm. */
export interface ProductFilter {
  keyword?: string;
  categoryId?: number | null;
  minPrice?: number | null;
  maxPrice?: number | null;
}

/** Envelope chuẩn cho kết quả service (theo patterns.md). */
export interface Result<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}
