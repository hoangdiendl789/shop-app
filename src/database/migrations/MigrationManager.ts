/**
 * MigrationManager — chạy migration theo phiên bản schema.
 *
 * Dùng `PRAGMA user_version` của SQLite để lưu version đã áp dụng.
 * Chỉ chạy các migration có index >= user_version hiện tại,
 * bảo đảm idempotent (chạy nhiều lần không lỗi).
 */
import type { SQLiteConnection } from '../connection/DatabaseManager';
import { logger } from '@/utils/logger';

import { MIGRATIONS } from './schema';

export class MigrationManager {
  constructor(private readonly db: SQLiteConnection) {}

  /** Lấy version schema hiện tại đang lưu trong DB. */
  private async getCurrentVersion(): Promise<number> {
    const row = await this.db.getFirstAsync<{ user_version: number }>(
      'PRAGMA user_version;'
    );
    return row?.user_version ?? 0;
  }

  /** Cập nhật version sau khi áp dụng migration. */
  private async setVersion(version: number): Promise<void> {
    // PRAGMA không nhận tham số bind nên phải nội suy số nguyên đã kiểm soát.
    await this.db.execAsync(`PRAGMA user_version = ${version};`);
  }

  /**
   * Chạy toàn bộ migration còn thiếu.
   * @returns số migration đã áp dụng trong lần chạy này.
   */
  async migrate(): Promise<number> {
    const current = await this.getCurrentVersion();
    let applied = 0;

    for (let version = current; version < MIGRATIONS.length; version += 1) {
      const sql = MIGRATIONS[version];
      logger.info(`Applying migration v${version + 1}`);
      await this.db.withTransactionAsync(async () => {
        await this.db.execAsync(sql);
      });
      await this.setVersion(version + 1);
      applied += 1;
    }

    if (applied === 0) {
      logger.info(`Database schema up-to-date (v${current})`);
    }
    return applied;
  }
}
