/**
 * Điểm khởi tạo tầng database.
 * Gọi `initDatabase()` MỘT lần khi app khởi động (trong App.tsx).
 */
import { DatabaseManager } from './connection/DatabaseManager';
import { MigrationManager } from './migrations/MigrationManager';
import { seedDatabase } from './seeders/seeder';
import { logger } from '@/utils/logger';

/**
 * Mở DB, chạy migration và seed dữ liệu mặc định.
 * @throws nếu khởi tạo thất bại (App sẽ hiển thị màn hình lỗi).
 */
export const initDatabase = async (): Promise<void> => {
  const db = await DatabaseManager.getConnection();
  const migrationManager = new MigrationManager(db);
  await migrationManager.migrate();
  await seedDatabase();
  logger.info('Database đã sẵn sàng.');
};

export { DatabaseManager };
