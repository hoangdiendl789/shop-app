/**
 * CategoryListScreen — danh sách & quản lý danh mục (admin).
 */
import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import type { AdminCategoryScreenProps } from '@/navigation/types';
import type { Category } from '@/types';
import { useCategories } from '@/hooks';
import { CategoryService } from '@/database/services/CategoryService';
import {
  CategoryCard,
  ConfirmModal,
  EmptyState,
  ErrorState,
  LoadingOverlay,
  ScreenContainer,
  AppHeader,
} from '@/components';
import { colors, radius, spacing } from '@/theme';

export const CategoryListScreen: React.FC<
  AdminCategoryScreenProps<'CategoryList'>
> = ({ navigation }) => {
  const { data, loading, error, refetch } = useCategories();
  const [target, setTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch])
  );

  const confirmDelete = async (): Promise<void> => {
    if (!target) return;
    setDeleting(true);
    await CategoryService.remove(target.id);
    setDeleting(false);
    setTarget(null);
    await refetch();
  };

  if (loading && !data) return <LoadingOverlay />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <ScreenContainer>
      <AppHeader
        title="Danh mục"
        subtitle={`${data?.length ?? 0} danh mục`}
      />
      <FlatList
        data={data ?? []}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <CategoryCard
            category={item}
            onEdit={() =>
              navigation.navigate('CategoryForm', { categoryId: item.id })
            }
            onDelete={() => setTarget(item)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="shape-outline"
            title="Chưa có danh mục"
            message="Nhấn nút + để thêm danh mục đầu tiên"
          />
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CategoryForm')}
        accessibilityLabel="Thêm danh mục"
      >
        <MaterialCommunityIcons name="plus" size={28} color={colors.white} />
      </TouchableOpacity>

      <ConfirmModal
        visible={target !== null}
        title="Xóa danh mục"
        message={`Bạn có chắc muốn xóa "${target?.name}"? Toàn bộ sản phẩm thuộc danh mục cũng sẽ bị xóa.`}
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
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
});
