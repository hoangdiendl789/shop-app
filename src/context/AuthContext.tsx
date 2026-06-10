/**
 * AuthContext — quản lý trạng thái xác thực toàn cục bằng React Context API.
 *
 * - Lưu phiên đăng nhập (chỉ user id) vào AsyncStorage để giữ đăng nhập.
 *   AsyncStorage CHỈ dùng cho session, KHÔNG dùng cho dữ liệu nghiệp vụ.
 * - Khôi phục phiên khi mở lại app.
 */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CreateUserInput, SafeUser, UpdateUserInput } from '@/types';
import { AuthService } from '@/database/services/AuthService';
import { UserService } from '@/database/services/UserService';
import { SESSION_STORAGE_KEY } from '@/constants';
import { logger } from '@/utils/logger';

interface AuthContextValue {
  user: SafeUser | null;
  /** Đang khôi phục phiên (hiển thị splash/loading). */
  isInitializing: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (
    input: CreateUserInput
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (
    input: UpdateUserInput
  ) => Promise<{ ok: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // Khôi phục phiên đăng nhập từ AsyncStorage khi app khởi động.
  useEffect(() => {
    const restore = async (): Promise<void> => {
      try {
        const raw = await AsyncStorage.getItem(SESSION_STORAGE_KEY);
        if (raw) {
          const id = Number(raw);
          const result = await AuthService.getById(id);
          if (result.success && result.data) {
            setUser(result.data);
          } else {
            await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
          }
        }
      } catch (e) {
        logger.error('AuthContext.restore', e);
      } finally {
        setIsInitializing(false);
      }
    };
    void restore();
  }, []);

  const persistSession = useCallback(async (u: SafeUser): Promise<void> => {
    await AsyncStorage.setItem(SESSION_STORAGE_KEY, String(u.id));
    setUser(u);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await AuthService.login(email, password);
      if (result.success && result.data) {
        await persistSession(result.data);
        return { ok: true };
      }
      return { ok: false, error: result.error ?? 'Đăng nhập thất bại' };
    },
    [persistSession]
  );

  const register = useCallback(
    async (input: CreateUserInput) => {
      const result = await AuthService.register(input);
      if (result.success && result.data) {
        await persistSession(result.data);
        return { ok: true };
      }
      return { ok: false, error: result.error ?? 'Đăng ký thất bại' };
    },
    [persistSession]
  );

  const logout = useCallback(async (): Promise<void> => {
    await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (input: UpdateUserInput) => {
      if (!user) return { ok: false, error: 'Chưa đăng nhập' };
      const result = await UserService.updateProfile(user.id, input);
      if (result.success && result.data) {
        setUser(result.data);
        return { ok: true };
      }
      return { ok: false, error: result.error ?? 'Cập nhật thất bại' };
    },
    [user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isInitializing,
      isAuthenticated: user !== null,
      login,
      register,
      logout,
      updateProfile,
    }),
    [user, isInitializing, login, register, logout, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/** Hook truy cập AuthContext, ném lỗi nếu dùng ngoài Provider. */
export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải được dùng bên trong AuthProvider');
  return ctx;
};
