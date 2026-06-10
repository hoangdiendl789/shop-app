/**
 * OrderHistoryScreen — lịch sử mua hàng của người dùng.
 */
import React, { useCallback } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import type { UserOrderScreenProps } from '@/navigation/types';
import { useAuth } from '@/context/AuthContext';
import { useUserOrders } from '@/hooks';
import {
  OrderCard,
  EmptyState,
  ErrorState,
  LoadingOverlay,
  ScreenContainer,
  AppHeader,
} from '@/components';
import { spacing } from '@/theme';

export const OrderHistoryScreen: React.FC<
  UserOrderScreenProps<'OrderHistory'>
> = ({ navigation }) => {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useUserOrders(user?.id ?? 0);

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch])
  );

  if (loading && !data) return <LoadingOverlay />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <ScreenContainer>
      <AppHeader title="Đơn hàng của tôi" subtitle={`${data?.length ?? 0} đơn`} />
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
          <EmptyState
            icon="receipt"
            title="Chưa có đơn hàng"
            message="Các đơn hàng của bạn sẽ hiển thị tại đây"
          />
        }
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  list: { padding: spacing.lg, flexGrow: 1 },
});
