/**
 * UserRepository — truy xuất dữ liệu bảng `users`.
 * Lưu ý: mật khẩu truyền vào create() PHẢI đã được hash bởi tầng service.
 */
import type { User, UserRole } from '@/types';

import { BaseRepository } from './BaseRepository';

/** Dữ liệu thô để tạo user (password đã hash). */
export interface CreateUserRow {
  name: string;
  email: string;
  password: string;
  phone?: string | null;
  address?: string | null;
  role?: UserRole;
}

/** Dữ liệu cho phép cập nhật. */
export interface UpdateUserRow {
  name?: string;
  phone?: string | null;
  address?: string | null;
  role?: UserRole;
}

class UserRepositoryImpl extends BaseRepository<User> {
  constructor() {
    super('users');
  }

  /** Tạo user mới, trả về id. */
  async create(input: CreateUserRow): Promise<number> {
    return this.insert({
      name: input.name,
      email: input.email.toLowerCase().trim(),
      password: input.password,
      phone: input.phone ?? null,
      address: input.address ?? null,
      role: input.role ?? 'user',
    });
  }

  /** Cập nhật thông tin user. */
  async update(id: number, input: UpdateUserRow): Promise<number> {
    return this.updateById(id, { ...input });
  }

  /** Tìm user theo email (dùng cho đăng nhập / kiểm tra trùng). */
  async findByEmail(email: string): Promise<User | null> {
    const db = await this.getDb();
    const row = await db.getFirstAsync<User>(
      'SELECT * FROM users WHERE email = ?',
      [email.toLowerCase().trim()]
    );
    return row ?? null;
  }

  /** Cập nhật nhanh vai trò người dùng. */
  async updateRole(id: number, role: UserRole): Promise<number> {
    return this.updateById(id, { role });
  }
}

export const UserRepository = new UserRepositoryImpl();
