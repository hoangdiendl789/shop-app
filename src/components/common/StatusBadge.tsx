/**
 * StatusBadge — nhãn trạng thái đơn hàng với màu tương ứng.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { OrderStatus } from '@/types';
import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '@/constants';
import { radius, spacing, typography } from '@/theme';

interface StatusBadgeProps {
  status: OrderStatus;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const color = ORDER_STATUS_COLORS[status];
  return (
    <View style={[styles.badge, { backgroundColor: `${color}22` }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.text, { color }]}>
        {ORDER_STATUS_LABELS[status]}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  text: { ...typography.small, fontWeight: '700' },
});
