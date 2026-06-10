/**
 * OrderListScreen (admin) — xem toàn bộ đơn hàng của hệ thống.
 */
import React, { useCallback } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import type { AdminOrderScreenProps } from '@/navigation/types';
import { useAllOrders } from '@/hooks';
import {
  OrderCard,
  EmptyState,
  ErrorState,
  LoadingOverlay,
  ScreenContainer,
  AppHeader,
} from '@/components';
import { spacing } from '@/theme';

export const OrderListScreen: React.FC<AdminOrderScreenProps<'OrderList'>> = ({
  navigation,
}) => {
  const { data, loading, error, refetch } = useAllOrders();

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch])
  );

  if (loading && !data) return <LoadingOverlay />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <ScreenContainer>
      <AppHeader title="Đơn hàng" subtitle={`${data?.length ?? 0} đơn`} />
      <FlatList
        data={data ?? []}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <OrderCard
            order={item}
            onPress={() =>
              navigation.navigate('OrderDetail', { orderId: item.id })
            }
          />
        )}
        ListEmptyComponent={
          <EmptyState icon="receipt" title="Chưa có đơn hàng nào" />
        }
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  list: { padding: spacing.lg, flexGrow: 1 },
});
