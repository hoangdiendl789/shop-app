/**
 * UserService — nghiệp vụ quản lý người dùng (dành cho admin) và hồ sơ cá nhân.
 */
import type {
  Result,
  SafeUser,
  UpdateUserInput,
  UserRole,
} from '@/types';
import { UserRepository } from '../repositories/UserRepository';
import { ok, fail, toErrorMessage } from '@/helpers/result';
import { toSafeUser } from './AuthService';

class UserServiceImpl {
  /** Lấy toàn bộ người dùng (đã ẩn mật khẩu). */
  async list(): Promise<Result<SafeUser[]>> {
    try {
      const users = await UserRepository.findAll();
      return ok(users.map(toSafeUser));
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Cập nhật vai trò người dùng. */
  async updateRole(id: number, role: UserRole): Promise<Result<boolean>> {
    try {
      const changes = await UserRepository.updateRole(id, role);
      return changes > 0 ? ok(true) : fail('Không tìm thấy người dùng');
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Cập nhật hồ sơ cá nhân. */
  async updateProfile(
    id: number,
    input: UpdateUserInput
  ): Promise<Result<SafeUser>> {
    try {
      await UserRepository.update(id, input);
      const updated = await UserRepository.findById(id);
      if (!updated) return fail('Không tìm thấy người dùng');
      return ok(toSafeUser(updated));
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Xóa người dùng (cascade xóa giỏ hàng & đơn hàng liên quan). */
  async remove(id: number): Promise<Result<boolean>> {
    try {
      const removed = await UserRepository.remove(id);
      return removed ? ok(true) : fail('Không tìm thấy người dùng');
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }
}

export const UserService = new UserServiceImpl();
