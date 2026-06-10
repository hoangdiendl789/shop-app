/**
 * Tiện ích băm & xác thực mật khẩu.
 *
 * Lưu ý bảo mật: KHÔNG lưu mật khẩu dạng plaintext.
 * Dùng SHA-256 kèm salt ngẫu nhiên (định dạng lưu trữ: `salt:hash`).
 * (Trong môi trường production thực tế nên dùng bcrypt/argon2 qua native module;
 *  ở đây dùng expo-crypto để bảo đảm chạy được ngay trên Expo Go.)
 */
import * as Crypto from 'expo-crypto';

const SALT_BYTES = 16;

/** Chuyển Uint8Array sang chuỗi hex. */
const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

/** Tính SHA-256 của (salt + password). */
const digest = async (salt: string, password: string): Promise<string> =>
  Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${password}`
  );

/**
 * Băm mật khẩu mới.
 * @returns chuỗi `salt:hash` để lưu vào DB.
 */
export const hashPassword = async (password: string): Promise<string> => {
  const saltBytes = await Crypto.getRandomBytesAsync(SALT_BYTES);
  const salt = toHex(saltBytes);
  const hash = await digest(salt, password);
  return `${salt}:${hash}`;
};

/**
 * Xác thực mật khẩu nhập vào với chuỗi `salt:hash` đã lưu.
 */
export const verifyPassword = async (
  password: string,
  stored: string
): Promise<boolean> => {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const candidate = await digest(salt, password);
  return candidate === hash;
};
