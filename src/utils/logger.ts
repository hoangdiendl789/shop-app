/**
 * Logger tối giản, bọc console để dễ tắt/định tuyến log sau này.
 * Tránh rải console.log trực tiếp trong code nghiệp vụ.
 */
const isDev = typeof __DEV__ !== 'undefined' ? __DEV__ : true;

export const logger = {
  info: (...args: unknown[]): void => {
    if (isDev) console.info('[INFO]', ...args);
  },
  warn: (...args: unknown[]): void => {
    if (isDev) console.warn('[WARN]', ...args);
  },
  error: (...args: unknown[]): void => {
    // Lỗi luôn được log để phục vụ chẩn đoán.
    console.error('[ERROR]', ...args);
  },
};
