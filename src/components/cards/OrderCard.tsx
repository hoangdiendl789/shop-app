/**
 * OrderCard — thẻ tóm tắt một đơn hàng (dùng cho cả user và admin).
 */
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import type { Order, OrderWithUser } from '@/types';
import { colors, radius, shadow, spacing, typography } from '@/theme';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { StatusBadge } from '../common/StatusBadge';

interface OrderCardProps {
  order: Order | OrderWithUser;
  onPress: () => void;
}

/** Type guard: đơn hàng có kèm tên người mua (view admin). */
const hasUser = (o: Order | OrderWithUser): o is OrderWithUser =>
  'user_name' in o;

export const OrderCard: React.FC<OrderCardProps> = ({ order, onPress }) => (
  <TouchableOpacity activeOpacity={0.9} onPress={onPress} style={styles.card}>
    <View style={styles.header}>
      <Text style={styles.code}>Đơn #{order.id}</Text>
      <StatusBadge status={order.status} />
    </View>
    {hasUser(order) ? (
      <Text style={styles.customer}>
        {order.user_name} · {order.user_email}
      </Text>
    ) : null}
    <View style={styles.footer}>
      <Text style={styles.date}>{formatDateTime(order.created_at)}</Text>
      <Text style={styles.total}>{formatCurrency(order.total_amount)}</Text>
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  code: { ...typography.bodyBold, color: colors.text },
  customer: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  date: { ...typography.caption, color: colors.textMuted },
  total: { ...typography.bodyBold, color: colors.secondary },
});
