/**
 * UserListScreen — quản lý người dùng (admin): đổi vai trò, xóa.
 */
import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import type { SafeUser } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { useUsers } from '@/hooks';
import { UserService } from '@/database/services/UserService';
import {
  UserCard,
  ConfirmModal,
  EmptyState,
  ErrorState,
  LoadingOverlay,
  ScreenContainer,
  AppHeader,
} from '@/components';
import { spacing } from '@/theme';

export const UserListScreen: React.FC = () => {
  const { user: current } = useAuth();
  const { data, loading, error, refetch } = useUsers();
  const [target, setTarget] = useState<SafeUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch])
  );

  const toggleRole = async (u: SafeUser): Promise<void> => {
    const next = u.role === 'admin' ? 'user' : 'admin';
    await UserService.updateRole(u.id, next);
    await refetch();
  };

  const confirmDelete = async (): Promise<void> => {
    if (!target) return;
    setDeleting(true);
    await UserService.remove(target.id);
    setDeleting(false);
    setTarget(null);
    await refetch();
  };

  if (loading && !data) return <LoadingOverlay />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <ScreenContainer>
      <AppHeader title="Người dùng" subtitle={`${data?.length ?? 0} tài khoản`} />
      <FlatList
        data={data ?? []}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <UserCard
            user={item}
            onToggleRole={() => toggleRole(item)}
            // Không cho tự xóa chính mình.
            onDelete={item.id === current?.id ? undefined : () => setTarget(item)}
          />
        )}
        ListEmptyComponent={
          <EmptyState icon="account-off-outline" title="Chưa có người dùng" />
        }
      />

      <ConfirmModal
        visible={target !== null}
        title="Xóa người dùng"
        message={`Xóa tài khoản "${target?.name}"? Hành động không thể hoàn tác.`}
        danger
        loading={deleting}
        confirmLabel="Xóa"
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  list: { padding: spacing.lg, flexGrow: 1 },
});
