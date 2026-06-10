# ShopApp — Product Management & Shopping (React Native + Expo + SQLite)

Ứng dụng quản lý sản phẩm & mua sắm theo **Clean Architecture**, viết bằng
**TypeScript**, dùng **SQLite (expo-sqlite)** làm cơ sở dữ liệu chính cho
toàn bộ thao tác CRUD (không dùng dữ liệu giả, không mảng tạm).

## Công nghệ

- React Native (Expo SDK 51) + TypeScript (strict)
- expo-sqlite (Repository Pattern, migrations, seeders)
- React Navigation (native-stack + bottom-tabs)
- React Context API (Auth) + Zustand (Cart)
- React Native Paper, React Hook Form + Yup
- AsyncStorage **chỉ** để lưu phiên đăng nhập

## Cài đặt & chạy

```bash
npm install
npm start        # mở Expo Dev Tools (nhấn a: Android, i: iOS, w: web)
# hoặc
npm run android
npm run ios
npm run web
npm run typecheck  # kiểm tra kiểu TypeScript
```

> DB được khởi tạo tự động khi mở app: mở SQLite → chạy migration → seed dữ liệu mẫu.

## Tài khoản mặc định (tự seed)

| Vai trò | Email           | Mật khẩu |
|---------|-----------------|----------|
| Admin   | admin@gmail.com | 123456   |
| User    | user@gmail.com  | 123456   |

## Kiến trúc thư mục

```
src/
├── assets/                 # tài nguyên tĩnh
├── components/             # UI tái sử dụng
│   ├── common/             # CustomButton, CustomInput, EmptyState, ...
│   ├── forms/              # FormTextInput, FormDropdown (tích hợp RHF)
│   ├── cards/              # ProductCard, CategoryCard, OrderCard, UserCard
│   ├── modals/             # ConfirmModal
│   └── layouts/            # ScreenContainer, AppHeader
├── screens/
│   ├── auth/               # Login, Register
│   ├── admin/              # Dashboard, Category/Product/User/Order quản lý
│   └── user/               # Home(search+filter), Detail, Cart, Checkout, ...
├── navigation/             # Root/Auth/Admin/User navigators + types
├── database/
│   ├── connection/         # DatabaseManager (singleton kết nối SQLite)
│   ├── migrations/         # schema + MigrationManager (PRAGMA user_version)
│   ├── repositories/       # Base + User/Category/Product/Cart/Order
│   ├── services/           # nghiệp vụ, trả về Result<T>
│   └── seeders/            # nạp tài khoản & dữ liệu mẫu
├── context/                # AuthContext (Context API), cartStore (Zustand)
├── hooks/                  # useProducts, useCategories, useOrders, ...
├── validators/             # Yup schemas
├── theme/                  # colors, spacing, typography, paperTheme
├── constants/              # hằng số dùng chung
├── types/                  # domain models & DTO
├── utils/                  # password (hash), format, logger
└── helpers/                # Result envelope helpers
```

## Luồng dữ liệu (Clean Architecture)

```
UI (screens/components)
   ↓ gọi hook / store
Hooks / Zustand / Context
   ↓ gọi
Services  (nghiệp vụ, validate, trả Result<T>)
   ↓ gọi
Repositories (Repository Pattern, SQL có tham số hóa)
   ↓
DatabaseManager → SQLite
```

## Tính năng

**Admin:** CRUD danh mục, CRUD sản phẩm, quản lý người dùng (đổi vai trò/xóa),
quản lý đơn hàng (xem & đổi trạng thái: Chờ xử lý → Đã xác nhận → Đang giao →
Hoàn thành / Đã hủy), bảng tổng quan thống kê.

**User:** xem sản phẩm, chi tiết, **tìm kiếm** (theo tên SP & tên danh mục),
**lọc** (danh mục + khoảng giá), giỏ hàng (thêm/sửa SL/xóa/xóa hết),
thanh toán (tạo `orders` + `order_items` + trừ tồn kho trong transaction),
lịch sử mua hàng, cập nhật hồ sơ.

## Bảo mật

- Mật khẩu được **hash** (SHA-256 + salt ngẫu nhiên) qua `expo-crypto`, không lưu plaintext.
- Mọi truy vấn dùng **prepared statements** (chống SQL injection).
- Ràng buộc khóa ngoại bật (`PRAGMA foreign_keys = ON`) + cascade delete.

## Ghi chú

- Thao tác tạo đơn hàng được bọc trong **transaction**: nếu một sản phẩm
  không đủ tồn kho, toàn bộ sẽ rollback.
- Migration idempotent qua `PRAGMA user_version`; seeder chỉ chạy khi DB trống.
