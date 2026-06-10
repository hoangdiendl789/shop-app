/**
 * ProductListScreen — danh sách & quản lý sản phẩm (admin).
 */
import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import type { AdminProductScreenProps } from '@/navigation/types';
import type { ProductWithCategory } from '@/types';
import { useProducts } from '@/hooks';
import { ProductService } from '@/database/services/ProductService';
import {
  ProductCard,
  ConfirmModal,
  EmptyState,
  ErrorState,
  LoadingOverlay,
  ScreenContainer,
  AppHeader,
} from '@/components';
import { colors, radius, spacing } from '@/theme';

export const ProductListScreen: React.FC<
  AdminProductScreenProps<'ProductList'>
> = ({ navigation }) => {
  const { data, loading, error, refetch } = useProducts();
  const [target, setTarget] = useState<ProductWithCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch])
  );

  const confirmDelete = async (): Promise<void> => {
    if (!target) return;
    setDeleting(true);
    await ProductService.remove(target.id);
    setDeleting(false);
    setTarget(null);
    await refetch();
  };

  if (loading && !data) return <LoadingOverlay />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <ScreenContainer>
      <AppHeader title="Sản phẩm" subtitle={`${data?.length ?? 0} sản phẩm`} />
      <FlatList
        data={data ?? []}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.cell}>
            <ProductCard
              product={item}
              onPress={() =>
                navigation.navigate('ProductForm', { productId: item.id })
              }
              onEdit={() =>
                navigation.navigate('ProductForm', { productId: item.id })
              }
              onDelete={() => setTarget(item)}
            />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="package-variant"
            title="Chưa có sản phẩm"
            message="Nhấn nút + để thêm sản phẩm"
          />
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('ProductForm')}
        accessibilityLabel="Thêm sản phẩm"
      >
        <MaterialCommunityIcons name="plus" size={28} color={colors.white} />
      </TouchableOpacity>

      <ConfirmModal
        visible={target !== null}
        title="Xóa sản phẩm"
        message={`Bạn có chắc muốn xóa "${target?.name}"?`}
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
  list: { padding: spacing.md, flexGrow: 1 },
  row: { gap: spacing.md },
  cell: { flex: 1, marginBottom: spacing.md, maxWidth: '50%' },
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
