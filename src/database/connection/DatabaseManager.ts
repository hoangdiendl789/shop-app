/**
 * DatabaseManager — singleton quản lý kết nối SQLite.
 *
 * Trách nhiệm:
 *  - Mở/giữ một kết nối duy nhất tới file SQLite (expo-sqlite).
 *  - Bật ràng buộc khóa ngoại (PRAGMA foreign_keys).
 *  - Cung cấp `getConnection()` cho tầng repository.
 *
 * Mọi repository PHẢI lấy kết nối qua manager này, không tự mở DB riêng,
 * tránh tình trạng nhiều kết nối gây khóa file.
 */
import * as SQLite from 'expo-sqlite';

import { DB_NAME } from '@/constants';
import { logger } from '@/utils/logger';

export type SQLiteConnection = SQLite.SQLiteDatabase;

class DatabaseManagerImpl {
  private db: SQLiteConnection | null = null;
  private opening: Promise<SQLiteConnection> | null = null;

  /**
   * Mở (hoặc tái sử dụng) kết nối DB.
   * An toàn khi gọi đồng thời nhờ cơ chế promise đơn (`opening`).
   */
  async getConnection(): Promise<SQLiteConnection> {
    if (this.db) return this.db;
    if (this.opening) return this.opening;

    this.opening = (async () => {
      logger.info('Opening SQLite database:', DB_NAME);
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      // Bật khóa ngoại để bảo đảm toàn vẹn dữ liệu (cascade delete...).
      await db.execAsync('PRAGMA foreign_keys = ON;');
      await db.execAsync('PRAGMA journal_mode = WAL;');
      this.db = db;
      this.opening = null;
      return db;
    })();

    return this.opening;
  }

  /** Đóng kết nối — chủ yếu dùng cho test hoặc reset. */
  async close(): Promise<void> {
    if (this.db) {
      await this.db.closeAsync();
      this.db = null;
    }
  }
}

/** Instance singleton dùng chung toàn app. */
export const DatabaseManager = new DatabaseManagerImpl();
