/**
 * AuthService — nghiệp vụ xác thực (đăng nhập / đăng ký).
 * Trả về `Result<SafeUser>` (đã loại bỏ mật khẩu) cho tầng UI.
 */
import type { CreateUserInput, SafeUser, User, Result } from '@/types';
import { UserRepository } from '../repositories/UserRepository';
import { hashPassword, verifyPassword } from '@/utils/password';
import { ok, fail, toErrorMessage } from '@/helpers/result';
import { logger } from '@/utils/logger';

/** Loại bỏ trường password trước khi đưa user ra ngoài. */
const toSafeUser = (user: User): SafeUser => {
  const { password: _password, ...safe } = user;
  return safe;
};

class AuthServiceImpl {
  /**
   * Đăng nhập bằng email + mật khẩu.
   * Thông điệp lỗi cố tình chung chung để tránh lộ email tồn tại hay không.
   */
  async login(email: string, password: string): Promise<Result<SafeUser>> {
    try {
      const user = await UserRepository.findByEmail(email);
      if (!user) return fail('Email hoặc mật khẩu không đúng');

      const valid = await verifyPassword(password, user.password);
      if (!valid) return fail('Email hoặc mật khẩu không đúng');

      return ok(toSafeUser(user));
    } catch (e) {
      logger.error('AuthService.login', e);
      return fail(toErrorMessage(e));
    }
  }

  /** Đăng ký tài khoản người dùng mới (role mặc định 'user'). */
  async register(input: CreateUserInput): Promise<Result<SafeUser>> {
    try {
      const existing = await UserRepository.findByEmail(input.email);
      if (existing) return fail('Email đã được sử dụng');

      const hashed = await hashPassword(input.password);
      const id = await UserRepository.create({
        ...input,
        password: hashed,
        role: input.role ?? 'user',
      });

      const created = await UserRepository.findById(id);
      if (!created) return fail('Không thể tạo tài khoản');
      return ok(toSafeUser(created));
    } catch (e) {
      logger.error('AuthService.register', e);
      return fail(toErrorMessage(e));
    }
  }

  /** Lấy user theo id (phục vụ khôi phục phiên đăng nhập). */
  async getById(id: number): Promise<Result<SafeUser>> {
    try {
      const user = await UserRepository.findById(id);
      if (!user) return fail('Không tìm thấy người dùng');
      return ok(toSafeUser(user));
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }
}

export const AuthService = new AuthServiceImpl();
export { toSafeUser };
