/**
 * ProductCard — thẻ hiển thị sản phẩm trong danh sách.
 * Hỗ trợ nút "thêm vào giỏ" (user) hoặc nút sửa/xóa (admin) tùy props.
 */
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import type { ProductWithCategory } from '@/types';
import { PLACEHOLDER_IMAGE } from '@/constants';
import { colors, radius, shadow, spacing, typography } from '@/theme';
import { formatCurrency } from '@/utils/format';

interface ProductCardProps {
  product: ProductWithCategory;
  onPress: () => void;
  onAddToCart?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  onAddToCart,
  onEdit,
  onDelete,
}) => {
  const outOfStock = product.stock <= 0;
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={styles.card}
    >
      <Image
        source={{ uri: product.image || PLACEHOLDER_IMAGE }}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.body}>
        {product.category_name ? (
          <Text style={styles.category}>{product.category_name}</Text>
        ) : null}
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.price}>{formatCurrency(product.price)}</Text>

        <View style={styles.footer}>
          <Text style={[styles.stock, outOfStock && styles.outOfStock]}>
            {outOfStock ? 'Hết hàng' : `Còn ${product.stock}`}
          </Text>

          {onAddToCart ? (
            <TouchableOpacity
              style={[styles.cartBtn, outOfStock && styles.disabledBtn]}
              onPress={onAddToCart}
              disabled={outOfStock}
              accessibilityLabel="Thêm vào giỏ"
            >
              <MaterialCommunityIcons
                name="cart-plus"
                size={18}
                color={colors.white}
              />
            </TouchableOpacity>
          ) : null}

          {onEdit || onDelete ? (
            <View style={styles.adminActions}>
              {onEdit ? (
                <TouchableOpacity onPress={onEdit} style={styles.iconBtn}>
                  <MaterialCommunityIcons
                    name="pencil"
                    size={18}
                    color={colors.info}
                  />
                </TouchableOpacity>
              ) : null}
              {onDelete ? (
                <TouchableOpacity onPress={onDelete} style={styles.iconBtn}>
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={18}
                    color={colors.error}
                  />
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadow.card,
  },
  image: { width: '100%', height: 130, backgroundColor: colors.background },
  body: { padding: spacing.md },
  category: { ...typography.small, color: colors.primary, fontWeight: '700' },
  name: { ...typography.bodyBold, color: colors.text, marginTop: 2, minHeight: 40 },
  price: { ...typography.bodyBold, color: colors.secondary, marginTop: spacing.xs },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  stock: { ...typography.small, color: colors.textSecondary },
  outOfStock: { color: colors.error, fontWeight: '700' },
  cartBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.sm,
  },
  disabledBtn: { backgroundColor: colors.textMuted },
  adminActions: { flexDirection: 'row' },
  iconBtn: { padding: spacing.xs, marginLeft: spacing.xs },
});
