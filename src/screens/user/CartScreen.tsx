/**
 * CartScreen — giỏ hàng: cập nhật số lượng, xóa, xóa toàn bộ, đi tới thanh toán.
 */
import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import type { UserCartScreenProps } from '@/navigation/types';
import { PLACEHOLDER_IMAGE } from '@/constants';
import { useAuth } from '@/context/AuthContext';
import { useCartStore } from '@/context/cartStore';
import {
  ConfirmModal,
  CustomButton,
  EmptyState,
  QuantityStepper,
  ScreenContainer,
  AppHeader,
} from '@/components';
import { colors, radius, shadow, spacing, typography } from '@/theme';
import { formatCurrency } from '@/utils/format';

export const CartScreen: React.FC<UserCartScreenProps<'Cart'>> = ({
  navigation,
}) => {
  const { user } = useAuth();
  const { items, totalAmount, totalQuantity, load, updateQuantity, removeItem, clear } =
    useCartStore();
  const [clearing, setClearing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (user) void load(user.id);
    }, [user, load])
  );

  if (items.length === 0) {
    return (
      <ScreenContainer>
        <AppHeader title="Giỏ hàng" />
        <EmptyState
          icon="cart-outline"
          title="Giỏ hàng trống"
          message="Hãy thêm sản phẩm yêu thích vào giỏ"
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <AppHeader
        title="Giỏ hàng"
        subtitle={`${totalQuantity} sản phẩm`}
        right={
          <TouchableOpacity onPress={() => setClearing(true)}>
            <MaterialCommunityIcons
              name="trash-can-outline"
              size={24}
              color={colors.error}
            />
          </TouchableOpacity>
        }
      />
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Image
              source={{ uri: item.image || PLACEHOLDER_IMAGE }}
              style={styles.image}
            />
            <View style={styles.info}>
              <Text style={styles.name} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={styles.price}>{formatCurrency(item.price)}</Text>
              <View style={styles.controls}>
                <QuantityStepper
                  value={item.quantity}
                  max={item.stock}
                  onChange={(q) =>
                    user && updateQuantity(user.id, item.product_id, q)
                  }
                />
                <TouchableOpacity
                  onPress={() => user && removeItem(user.id, item.product_id)}
                  style={styles.removeBtn}
                >
                  <MaterialCommunityIcons
                    name="delete-outline"
                    size={22}
                    color={colors.error}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Tổng cộng</Text>
          <Text style={styles.totalValue}>{formatCurrency(totalAmount)}</Text>
        </View>
        <CustomButton
          label="Tiến hành thanh toán"
          onPress={() => navigation.navigate('Checkout')}
        />
      </View>

      <ConfirmModal
        visible={clearing}
        title="Xóa giỏ hàng"
        message="Bạn có chắc muốn xóa toàn bộ sản phẩm trong giỏ?"
        danger
        confirmLabel="Xóa hết"
        onConfirm={async () => {
          if (user) await clear(user.id);
          setClearing(false);
        }}
        onCancel={() => setClearing(false)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  list: { padding: spacing.lg },
  row: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.sm,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  info: { flex: 1, marginLeft: spacing.md },
  name: { ...typography.bodyBold, color: colors.text },
  price: { ...typography.body, color: colors.secondary, marginTop: 2 },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  removeBtn: { padding: spacing.sm },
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
