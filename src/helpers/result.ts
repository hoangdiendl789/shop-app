/**
 * Helper tạo envelope `Result<T>` nhất quán cho tầng service.
 */
import type { Result } from '@/types';

/** Tạo kết quả thành công. */
export const ok = <T>(data: T): Result<T> => ({
  success: true,
  data,
  error: null,
});

/** Tạo kết quả thất bại với thông điệp lỗi. */
export const fail = <T = never>(error: string): Result<T> => ({
  success: false,
  data: null,
  error,
});

/** Trích thông điệp lỗi an toàn từ unknown. */
export const toErrorMessage = (e: unknown): string =>
  e instanceof Error ? e.message : 'Đã xảy ra lỗi không xác định';
