/**
 * DatabaseSeeder — nạp dữ liệu mẫu ĐẦY ĐỦ khi DB còn trống.
 *
 * Mục tiêu: mọi chức năng đều có sẵn dữ liệu để demo ngay sau khi cài đặt:
 *  - Nhiều tài khoản (1 admin + nhiều user).
 *  - Nhiều danh mục & sản phẩm (đủ để thử tìm kiếm + lọc theo giá/danh mục).
 *  - Giỏ hàng có sẵn cho tài khoản user mặc định.
 *  - Đơn hàng + chi tiết đơn với đủ các trạng thái (cho quản lý đơn của admin
 *    và lịch sử mua hàng của user).
 *
 * Idempotent: chỉ chạy khi bảng `users` chưa có bản ghi nào.
 */
import type { OrderStatus } from '@/types';
import { UserRepository } from '../repositories/UserRepository';
import { CategoryRepository } from '../repositories/CategoryRepository';
import { ProductRepository } from '../repositories/ProductRepository';
import { CartRepository } from '../repositories/CartRepository';
import {
  OrderRepository,
  type NewOrderLine,
} from '../repositories/OrderRepository';
import { hashPassword } from '@/utils/password';
import { logger } from '@/utils/logger';

/** Mô tả một sản phẩm seed. */
interface SeedProduct {
  name: string;
  description: string;
  price: number;
  image: string;
  stock: number;
}

/** Mô tả một danh mục seed kèm sản phẩm. */
interface SeedCategory {
  name: string;
  description: string;
  products: SeedProduct[];
}

/** Bản ghi sản phẩm đã tạo (giữ lại id + giá để dựng đơn hàng/giỏ). */
interface CreatedProduct {
  id: number;
  name: string;
  price: number;
}

/** Dữ liệu danh mục + sản phẩm mẫu (phong phú cho tìm kiếm & lọc). */
const SEED_DATA: SeedCategory[] = [
  {
    name: 'Điện thoại',
    description: 'Smartphone chính hãng, đa dạng phân khúc',
    products: [
      {
        name: 'iPhone 15 Pro Max',
        description: 'Chip A17 Pro, khung titan, camera 48MP, màn 6.7".',
        price: 33990000,
        image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600',
        stock: 25,
      },
      {
        name: 'Samsung Galaxy S24 Ultra',
        description: 'S Pen tích hợp, Galaxy AI, zoom quang 5x.',
        price: 31990000,
        image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600',
        stock: 30,
      },
      {
        name: 'Xiaomi 14',
        description: 'Camera Leica, Snapdragon 8 Gen 3, sạc nhanh 90W.',
        price: 18990000,
        image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600',
        stock: 40,
      },
      {
        name: 'OPPO Reno 11',
        description: 'Chân dung chuyên nghiệp, thiết kế mỏng nhẹ.',
        price: 10990000,
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600',
        stock: 35,
      },
    ],
  },
  {
    name: 'Laptop',
    description: 'Máy tính xách tay cho công việc & học tập',
    products: [
      {
        name: 'MacBook Air M3 13"',
        description: 'Mỏng nhẹ, chip M3, pin tới 18 giờ.',
        price: 27990000,
        image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600',
        stock: 20,
      },
      {
        name: 'MacBook Pro 14" M3 Pro',
        description: 'Màn Liquid Retina XDR, hiệu năng cho dân chuyên nghiệp.',
        price: 48990000,
        image: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=600',
        stock: 12,
      },
      {
        name: 'Dell XPS 13 Plus',
        description: 'Thiết kế tối giản, màn InfinityEdge, Intel Core Ultra.',
        price: 32490000,
        image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600',
        stock: 15,
      },
      {
        name: 'ASUS ROG Zephyrus G14',
        description: 'Laptop gaming mỏng nhẹ, RTX 4060, màn 165Hz.',
        price: 38990000,
        image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600',
        stock: 10,
      },
    ],
  },
  {
    name: 'Máy tính bảng',
    description: 'Tablet cho giải trí & sáng tạo',
    products: [
      {
        name: 'iPad Air M2 11"',
        description: 'Chip M2, hỗ trợ Apple Pencil Pro.',
        price: 16990000,
        image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600',
        stock: 22,
      },
      {
        name: 'iPad Pro 12.9" M4',
        description: 'Màn Tandem OLED, mỏng nhất từ trước tới nay.',
        price: 32990000,
        image: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=600',
        stock: 14,
      },
      {
        name: 'Samsung Galaxy Tab S9',
        description: 'Màn Dynamic AMOLED 2X, kèm S Pen.',
        price: 19990000,
        image: 'https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?w=600',
        stock: 18,
      },
    ],
  },
  {
    name: 'Đồng hồ thông minh',
    description: 'Smartwatch theo dõi sức khỏe & thông báo',
    products: [
      {
        name: 'Apple Watch Series 9',
        description: 'Cử chỉ Double Tap, chip S9, màn sáng hơn.',
        price: 10990000,
        image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600',
        stock: 28,
      },
      {
        name: 'Apple Watch Ultra 2',
        description: 'Bền bỉ, pin lâu, dành cho thể thao mạo hiểm.',
        price: 21990000,
        image: 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=600',
        stock: 16,
      },
      {
        name: 'Samsung Galaxy Watch 6',
        description: 'Theo dõi giấc ngủ, đo thành phần cơ thể.',
        price: 7490000,
        image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600',
        stock: 24,
      },
    ],
  },
  {
    name: 'Phụ kiện',
    description: 'Tai nghe, sạc, chuột và nhiều hơn nữa',
    products: [
      {
        name: 'AirPods Pro 2 (USB-C)',
        description: 'Chống ồn chủ động, âm thanh không gian.',
        price: 5990000,
        image: 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=600',
        stock: 60,
      },
      {
        name: 'Chuột Logitech MX Master 3S',
        description: 'Cuộn MagSpeed, kết nối đa thiết bị.',
        price: 2490000,
        image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600',
        stock: 45,
      },
      {
        name: 'Bàn phím Keychron K2',
        description: 'Cơ học, hot-swap, kết nối Bluetooth.',
        price: 1990000,
        image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600',
        stock: 50,
      },
      {
        name: 'Sạc Anker 65W GaN',
        description: 'Nhỏ gọn, sạc nhanh cho điện thoại & laptop.',
        price: 890000,
        image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600',
        stock: 80,
      },
    ],
  },
];

/** Tài khoản user phụ (ngoài user mặc định) để demo quản lý người dùng. */
const EXTRA_USERS = [
  { name: 'Trần Thị B', email: 'tranthib@gmail.com', phone: '0900000003', address: 'Đà Nẵng' },
  { name: 'Lê Văn C', email: 'levanc@gmail.com', phone: '0900000004', address: 'Cần Thơ' },
  { name: 'Phạm Thị D', email: 'phamthid@gmail.com', phone: '0900000005', address: 'Hải Phòng' },
];

/** Tạo line đơn hàng từ sản phẩm + số lượng. */
const makeLine = (p: CreatedProduct, quantity: number): NewOrderLine => ({
  product_id: p.id,
  quantity,
  price: p.price,
});

/** Tổng tiền của một danh sách line. */
const sumLines = (lines: NewOrderLine[]): number =>
  lines.reduce((s, l) => s + l.price * l.quantity, 0);

/**
 * Tạo đơn hàng kèm trạng thái mong muốn.
 * createWithItems luôn tạo đơn 'pending' + trừ kho; sau đó cập nhật trạng thái.
 */
const createOrderWithStatus = async (
  userId: number,
  lines: NewOrderLine[],
  status: OrderStatus
): Promise<void> => {
  const orderId = await OrderRepository.createWithItems(
    userId,
    sumLines(lines),
    lines
  );
  if (status !== 'pending') {
    await OrderRepository.updateStatus(orderId, status);
  }
};

/**
 * Nạp dữ liệu mặc định nếu DB trống.
 * @returns true nếu đã seed, false nếu bỏ qua (đã có dữ liệu).
 */
export const seedDatabase = async (): Promise<boolean> => {
  const userCount = await UserRepository.count();
  if (userCount > 0) {
    logger.info('Seeder: đã có dữ liệu, bỏ qua.');
    return false;
  }

  logger.info('Seeder: nạp dữ liệu mẫu đầy đủ...');

  // 1) Tài khoản — mật khẩu hash trước khi lưu (mặc định "123456").
  const defaultHash = await hashPassword('123456');

  const adminId = await UserRepository.create({
    name: 'Quản trị viên',
    email: 'admin@gmail.com',
    password: defaultHash,
    phone: '0900000001',
    address: 'Hà Nội',
    role: 'admin',
  });

  const userId = await UserRepository.create({
    name: 'Người dùng',
    email: 'user@gmail.com',
    password: defaultHash,
    phone: '0900000002',
    address: 'TP. Hồ Chí Minh',
    role: 'user',
  });

  const extraUserIds: number[] = [];
  for (const u of EXTRA_USERS) {
    const id = await UserRepository.create({
      name: u.name,
      email: u.email,
      password: defaultHash,
      phone: u.phone,
      address: u.address,
      role: 'user',
    });
    extraUserIds.push(id);
  }

  // 2) Danh mục + sản phẩm; giữ lại danh sách sản phẩm đã tạo để dựng đơn/giỏ.
  const created: CreatedProduct[] = [];
  for (const cat of SEED_DATA) {
    const categoryId = await CategoryRepository.create({
      name: cat.name,
      description: cat.description,
    });
    for (const p of cat.products) {
      const id = await ProductRepository.create({
        category_id: categoryId,
        name: p.name,
        description: p.description,
        price: p.price,
        image: p.image,
        stock: p.stock,
      });
      created.push({ id, name: p.name, price: p.price });
    }
  }

  // Truy cập nhanh sản phẩm theo chỉ số (thứ tự khai báo ở trên).
  const P = (index: number): CreatedProduct => created[index];

  // 3) Giỏ hàng có sẵn cho user mặc định (để demo màn hình Giỏ hàng/Thanh toán).
  await CartRepository.addItem(userId, P(2).id, 1); // Xiaomi 14
  await CartRepository.addItem(userId, P(14).id, 2); // AirPods Pro 2
  await CartRepository.addItem(userId, P(15).id, 1); // Chuột MX Master 3S

  // 4) Đơn hàng đủ trạng thái cho user mặc định (lịch sử mua hàng).
  await createOrderWithStatus(
    userId,
    [makeLine(P(0), 1), makeLine(P(14), 1)],
    'completed'
  );
  await createOrderWithStatus(userId, [makeLine(P(4), 1)], 'shipping');
  await createOrderWithStatus(
    userId,
    [makeLine(P(11), 1), makeLine(P(16), 2)],
    'confirmed'
  );
  await createOrderWithStatus(userId, [makeLine(P(2), 1)], 'pending');
  await createOrderWithStatus(userId, [makeLine(P(8), 1)], 'cancelled');

  // 5) Đơn hàng của các user khác (để admin có nhiều đơn quản lý).
  await createOrderWithStatus(
    extraUserIds[0],
    [makeLine(P(1), 1), makeLine(P(17), 1)],
    'completed'
  );
  await createOrderWithStatus(
    extraUserIds[1],
    [makeLine(P(5), 1)],
    'shipping'
  );
  await createOrderWithStatus(
    extraUserIds[2],
    [makeLine(P(9), 1), makeLine(P(13), 1), makeLine(P(15), 1)],
    'pending'
  );

  logger.info(
    `Seeder hoàn tất: ${2 + extraUserIds.length} users, ${created.length} sản phẩm, ` +
      `${SEED_DATA.length} danh mục, 8 đơn hàng, giỏ hàng demo cho user.`
  );
  // adminId chỉ để rõ ràng, không dùng tiếp.
  void adminId;
  return true;
};
