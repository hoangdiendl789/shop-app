/**
 * RootNavigator — chọn luồng điều hướng theo trạng thái xác thực & vai trò.
 *  - Đang khôi phục phiên -> màn hình loading.
 *  - Chưa đăng nhập      -> AuthNavigator.
 *  - admin               -> AdminNavigator.
 *  - user                -> UserNavigator.
 */
import React from 'react';

import { useAuth } from '@/context/AuthContext';
import { LoadingOverlay } from '@/components';
import { AuthNavigator } from './AuthNavigator';
import { AdminNavigator } from './AdminNavigator';
import { UserNavigator } from './UserNavigator';

export const RootNavigator: React.FC = () => {
  const { user, isInitializing } = useAuth();

  if (isInitializing) {
    return <LoadingOverlay message="Đang khởi động..." />;
  }

  if (!user) return <AuthNavigator />;
  return user.role === 'admin' ? <AdminNavigator /> : <UserNavigator />;
};
