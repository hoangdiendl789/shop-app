/**
 * BaseRepository — lớp cơ sở hiện thực Repository Pattern.
 *
 * Cung cấp CRUD chung (findAll, findById, remove) và 2 helper insert/updateById
 * để các repository con tái sử dụng, tránh lặp code SQL (DRY).
 *
 * @typeParam T - kiểu entity, bắt buộc có `id: number`.
 */
import {
  DatabaseManager,
  type SQLiteConnection,
} from '../connection/DatabaseManager';

/** Kiểu tham số hợp lệ cho expo-sqlite bind. */
export type SQLiteParam = string | number | null | Uint8Array;

export abstract class BaseRepository<T extends { id: number }> {
  /** @param table - tên bảng SQLite mà repository quản lý. */
  protected constructor(protected readonly table: string) {}

  /** Lấy kết nối DB dùng chung từ singleton manager. */
  protected getDb(): Promise<SQLiteConnection> {
    return DatabaseManager.getConnection();
  }

  /** Lấy toàn bộ bản ghi (mới nhất trước). */
  async findAll(): Promise<T[]> {
    const db = await this.getDb();
    return db.getAllAsync<T>(`SELECT * FROM ${this.table} ORDER BY id DESC`);
  }

  /** Tìm một bản ghi theo id, trả về null nếu không có. */
  async findById(id: number): Promise<T | null> {
    const db = await this.getDb();
    const row = await db.getFirstAsync<T>(
      `SELECT * FROM ${this.table} WHERE id = ?`,
      [id]
    );
    return row ?? null;
  }

  /** Xóa theo id, trả về true nếu có bản ghi bị xóa. */
  async remove(id: number): Promise<boolean> {
    const db = await this.getDb();
    const res = await db.runAsync(
      `DELETE FROM ${this.table} WHERE id = ?`,
      [id]
    );
    return res.changes > 0;
  }

  /** Đếm tổng số bản ghi. */
  async count(): Promise<number> {
    const db = await this.getDb();
    const row = await db.getFirstAsync<{ c: number }>(
      `SELECT COUNT(*) AS c FROM ${this.table}`
    );
    return row?.c ?? 0;
  }

  /**
   * Chèn bản ghi từ object cột->giá trị, trả về id mới.
   * Chỉ dùng nội bộ bởi các repo con.
   */
  protected async insert(data: Record<string, unknown>): Promise<number> {
    const keys = Object.keys(data);
    const columns = keys.join(', ');
    const placeholders = keys.map(() => '?').join(', ');
    const values = keys.map((k) => data[k] as SQLiteParam);

    const db = await this.getDb();
    const res = await db.runAsync(
      `INSERT INTO ${this.table} (${columns}) VALUES (${placeholders})`,
      values
    );
    return res.lastInsertRowId;
  }

  /**
   * Cập nhật bản ghi theo id từ object cột->giá trị.
   * @returns số dòng bị ảnh hưởng.
   */
  protected async updateById(
    id: number,
    data: Record<string, unknown>
  ): Promise<number> {
    const keys = Object.keys(data);
    if (keys.length === 0) return 0;

    const setClause = keys.map((k) => `${k} = ?`).join(', ');
    const values = [...keys.map((k) => data[k] as SQLiteParam), id];

    const db = await this.getDb();
    const res = await db.runAsync(
      `UPDATE ${this.table} SET ${setClause} WHERE id = ?`,
      values
    );
    return res.changes;
  }
}
