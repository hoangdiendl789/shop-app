/**
 * OrderDetailScreen (admin) — chi tiết đơn hàng + cập nhật trạng thái.
 */
import React, { useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import type { AdminOrderScreenProps } from '@/navigation/types';
import type { OrderStatus } from '@/types';
import {
  ORDER_STATUSES,
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
  PLACEHOLDER_IMAGE,
} from '@/constants';
import { useOrderDetail } from '@/hooks';
import { OrderService } from '@/database/services/OrderService';
import {
  StatusBadge,
  ErrorState,
  LoadingOverlay,
  ScreenContainer,
  AppHeader,
} from '@/components';
import { colors, radius, shadow, spacing, typography } from '@/theme';
import { formatCurrency, formatDateTime } from '@/utils/format';

export const OrderDetailScreen: React.FC<
  AdminOrderScreenProps<'OrderDetail'>
> = ({ navigation, route }) => {
  const { orderId } = route.params;
  const { data, loading, error, refetch } = useOrderDetail(orderId);
  const [updating, setUpdating] = useState(false);

  const changeStatus = async (status: OrderStatus): Promise<void> => {
    setUpdating(true);
    await OrderService.updateStatus(orderId, status);
    setUpdating(false);
    await refetch();
  };

  if (loading && !data) return <LoadingOverlay />;
  if (error || !data) {
    return <ErrorState message={error ?? 'Không tìm thấy đơn'} onRetry={refetch} />;
  }

  const { order, items } = data;

  return (
    <ScreenContainer>
      <AppHeader
        title={`Đơn #${order.id}`}
        subtitle={formatDateTime(order.created_at)}
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.statusRow}>
          <Text style={styles.sectionLabel}>Trạng thái hiện tại</Text>
          <StatusBadge status={order.status} />
        </View>

        <Text style={styles.sectionTitle}>Cập nhật trạng thái</Text>
        <View style={styles.statusGrid}>
          {ORDER_STATUSES.map((s) => {
            const active = s === order.status;
            const color = ORDER_STATUS_COLORS[s];
            return (
              <TouchableOpacity
                key={s}
                disabled={updating || active}
                onPress={() => changeStatus(s)}
                style={[
                  styles.statusChip,
                  { borderColor: color },
                  active && { backgroundColor: color },
                ]}
              >
                <Text
                  style={[
                    styles.statusChipText,
                    { color: active ? colors.white : color },
                  ]}
                >
                  {ORDER_STATUS_LABELS[s]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>Sản phẩm ({items.length})</Text>
        {items.map((it) => (
          <View key={it.id} style={styles.itemRow}>
            <Image
              source={{ uri: it.image || PLACEHOLDER_IMAGE }}
              style={styles.itemImage}
            />
            <View style={styles.itemInfo}>
              <Text style={styles.itemName} numberOfLines={2}>
                {it.name}
              </Text>
              <Text style={styles.itemQty}>
                {it.quantity} x {formatCurrency(it.price)}
              </Text>
            </View>
            <Text style={styles.itemTotal}>
              {formatCurrency(it.price * it.quantity)}
            </Text>
          </View>
        ))}

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Tổng cộng</Text>
          <Text style={styles.totalValue}>
            {formatCurrency(order.total_amount)}
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: { padding: spacing.lg },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  sectionLabel: { ...typography.body, color: colors.textSecondary },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  statusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  statusChip: {
    borderWidth: 1.5,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  statusChipText: { ...typography.caption, fontWeight: '700' },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    ...shadow.card,
  },
  itemImage: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
  },
  itemInfo: { flex: 1, marginLeft: spacing.md },
  itemName: { ...typography.bodyBold, color: colors.text },
  itemQty: { ...typography.caption, color: colors.textSecondary },
  itemTotal: { ...typography.bodyBold, color: colors.secondary },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalLabel: { ...typography.h3, color: colors.text },
  totalValue: { ...typography.h2, color: colors.secondary },
});
