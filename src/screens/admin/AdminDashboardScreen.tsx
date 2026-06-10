/**
 * AdminDashboardScreen — tổng quan cho quản trị viên.
 * Hiển thị số liệu nhanh và lối tắt tới các khu vực quản lý.
 */
import React, { useCallback } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import type { AdminTabScreenProps } from '@/navigation/types';
import { useAuth } from '@/context/AuthContext';
import {
  useProducts,
  useCategories,
  useUsers,
  useAllOrders,
} from '@/hooks';
import { ScreenContainer, CustomButton } from '@/components';
import { colors, radius, shadow, spacing, typography } from '@/theme';
import { formatCurrency } from '@/utils/format';

export const AdminDashboardScreen: React.FC<
  AdminTabScreenProps<'Dashboard'>
> = () => {
  const { user, logout } = useAuth();
  const products = useProducts();
  const categories = useCategories();
  const users = useUsers();
  const orders = useAllOrders();

  const refetchAll = useCallback(() => {
    void products.refetch();
    void categories.refetch();
    void users.refetch();
    void orders.refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFocusEffect(refetchAll);

  const revenue = (orders.data ?? [])
    .filter((o) => o.status === 'completed')
    .reduce((sum, o) => sum + o.total_amount, 0);

  const stats = [
    {
      icon: 'package-variant-closed' as const,
      label: 'Sản phẩm',
      value: products.data?.length ?? 0,
      color: colors.primary,
    },
    {
      icon: 'shape' as const,
      label: 'Danh mục',
      value: categories.data?.length ?? 0,
      color: colors.secondary,
    },
    {
      icon: 'account-group' as const,
      label: 'Người dùng',
      value: users.data?.length ?? 0,
      color: colors.info,
    },
    {
      icon: 'receipt' as const,
      label: 'Đơn hàng',
      value: orders.data?.length ?? 0,
      color: colors.warning,
    },
  ];

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={false} onRefresh={refetchAll} />
        }
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.hello}>Xin chào,</Text>
            <Text style={styles.name}>{user?.name}</Text>
          </View>
          <CustomButton
            label="Đăng xuất"
            variant="outline"
            size="sm"
            fullWidth={false}
            onPress={logout}
          />
        </View>

        <View style={styles.revenueCard}>
          <Text style={styles.revenueLabel}>Doanh thu (đơn hoàn thành)</Text>
          <Text style={styles.revenueValue}>{formatCurrency(revenue)}</Text>
        </View>

        <View style={styles.grid}>
          {stats.map((s) => (
            <View key={s.label} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: `${s.color}18` }]}>
                <MaterialCommunityIcons name={s.icon} size={24} color={s.color} />
              </View>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: { padding: spacing.lg },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  hello: { ...typography.body, color: colors.textSecondary },
  name: { ...typography.h2, color: colors.text },
  revenueCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.xl,
    marginBottom: spacing.lg,
  },
  revenueLabel: { ...typography.caption, color: `${colors.white}cc` },
  revenueValue: { ...typography.h1, color: colors.white, marginTop: spacing.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  statCard: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow.card,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  statValue: { ...typography.h1, color: colors.text },
  statLabel: { ...typography.caption, color: colors.textSecondary },
});
