/**
 * CheckoutScreen — xác nhận & tạo đơn hàng từ giỏ.
 * Sau khi đặt thành công sẽ lưu order + order_items vào SQLite và dọn giỏ.
 */
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { UserCartScreenProps } from '@/navigation/types';
import { useAuth } from '@/context/AuthContext';
import { useCartStore } from '@/context/cartStore';
import { OrderService } from '@/database/services/OrderService';
import {
  AppHeader,
  CustomButton,
  EmptyState,
  ScreenContainer,
} from '@/components';
import { colors, radius, shadow, spacing, typography } from '@/theme';
import { formatCurrency } from '@/utils/format';

export const CheckoutScreen: React.FC<UserCartScreenProps<'Checkout'>> = ({
  navigation,
}) => {
  const { user } = useAuth();
  const { items, totalAmount, totalQuantity, load } = useCartStore();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const placeOrder = async (): Promise<void> => {
    if (!user) return;
    setPlacing(true);
    setError(null);
    const res = await OrderService.checkout(user.id);
    setPlacing(false);
    if (res.success) {
      await load(user.id); // làm mới giỏ (đã trống)
      setSuccess(true);
    } else {
      setError(res.error ?? 'Đặt hàng thất bại');
    }
  };

  if (success) {
    return (
      <ScreenContainer>
        <EmptyState
          icon="check-circle-outline"
          title="Đặt hàng thành công!"
          message="Cảm ơn bạn đã mua sắm. Bạn có thể theo dõi đơn ở mục Đơn hàng."
          actionLabel="Về trang chủ"
          onAction={() => navigation.navigate('HomeTab')}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <AppHeader title="Thanh toán" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Giao tới</Text>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.detail}>{user?.phone ?? 'Chưa có SĐT'}</Text>
          <Text style={styles.detail}>
            {user?.address ?? 'Chưa có địa chỉ'}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Sản phẩm ({totalQuantity})</Text>
        {items.map((it) => (
          <View key={it.id} style={styles.itemRow}>
            <Text style={styles.itemName} numberOfLines={1}>
              {it.name} x{it.quantity}
            </Text>
            <Text style={styles.itemTotal}>
              {formatCurrency(it.price * it.quantity)}
            </Text>
          </View>
        ))}

        {error ? <Text style={styles.error}>{error}</Text> : null}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Tổng thanh toán</Text>
          <Text style={styles.totalValue}>{formatCurrency(totalAmount)}</Text>
        </View>
        <CustomButton
          label="Đặt hàng"
          onPress={placeOrder}
          loading={placing}
          disabled={items.length === 0}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: { padding: spacing.lg },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadow.card,
  },
  cardTitle: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  name: { ...typography.bodyBold, color: colors.text },
  detail: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemName: { ...typography.body, color: colors.text, flex: 1, marginRight: spacing.md },
  itemTotal: { ...typography.bodyBold, color: colors.secondary },
  error: { ...typography.caption, color: colors.error, marginTop: spacing.md },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  totalLabel: { ...typography.h3, color: colors.text },
  totalValue: { ...typography.h2, color: colors.secondary },
});
