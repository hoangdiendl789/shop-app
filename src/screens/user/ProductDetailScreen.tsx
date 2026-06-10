/**
 * ProductDetailScreen — chi tiết sản phẩm + chọn số lượng + thêm vào giỏ.
 */
import React, { useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { UserHomeScreenProps } from '@/navigation/types';
import { PLACEHOLDER_IMAGE } from '@/constants';
import { useAuth } from '@/context/AuthContext';
import { useCartStore } from '@/context/cartStore';
import { useProductDetail } from '@/hooks';
import {
  AppHeader,
  CustomButton,
  ErrorState,
  LoadingOverlay,
  QuantityStepper,
  ScreenContainer,
} from '@/components';
import { colors, radius, spacing, typography } from '@/theme';
import { formatCurrency } from '@/utils/format';

export const ProductDetailScreen: React.FC<
  UserHomeScreenProps<'ProductDetail'>
> = ({ navigation, route }) => {
  const { productId } = route.params;
  const { user } = useAuth();
  const addToCart = useCartStore((s) => s.addToCart);
  const { data, loading, error, refetch } = useProductDetail(productId);

  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  if (loading && !data) return <LoadingOverlay />;
  if (error || !data) {
    return <ErrorState message={error ?? 'Không tìm thấy sản phẩm'} onRetry={refetch} />;
  }

  const outOfStock = data.stock <= 0;

  const handleAdd = async (): Promise<void> => {
    if (!user) return;
    setAdding(true);
    const res = await addToCart(user.id, data.id, quantity);
    setAdding(false);
    setFeedback(res.ok ? 'Đã thêm vào giỏ hàng' : res.error ?? 'Thất bại');
  };

  return (
    <ScreenContainer>
      <AppHeader title="Chi tiết" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <Image
          source={{ uri: data.image || PLACEHOLDER_IMAGE }}
          style={styles.image}
          resizeMode="cover"
        />
        {data.category_name ? (
          <Text style={styles.category}>{data.category_name}</Text>
        ) : null}
        <Text style={styles.name}>{data.name}</Text>
        <Text style={styles.price}>{formatCurrency(data.price)}</Text>

        <Text style={[styles.stock, outOfStock && styles.outOfStock]}>
          {outOfStock ? 'Hết hàng' : `Còn lại ${data.stock} sản phẩm`}
        </Text>

        <Text style={styles.sectionTitle}>Mô tả</Text>
        <Text style={styles.description}>
          {data.description || 'Sản phẩm chưa có mô tả.'}
        </Text>

        {!outOfStock ? (
          <View style={styles.quantityRow}>
            <Text style={styles.sectionTitle}>Số lượng</Text>
            <QuantityStepper
              value={quantity}
              onChange={setQuantity}
              max={data.stock}
            />
          </View>
        ) : null}

        {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}
      </ScrollView>

      <View style={styles.footer}>
        <CustomButton
          label={outOfStock ? 'Hết hàng' : 'Thêm vào giỏ hàng'}
          onPress={handleAdd}
          disabled={outOfStock}
          loading={adding}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  image: {
    width: '100%',
    height: 260,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
    marginBottom: spacing.lg,
  },
  category: { ...typography.caption, color: colors.primary, fontWeight: '700' },
  name: { ...typography.h1, color: colors.text, marginTop: spacing.xs },
  price: { ...typography.h2, color: colors.secondary, marginTop: spacing.sm },
  stock: { ...typography.body, color: colors.textSecondary, marginTop: spacing.sm },
  outOfStock: { color: colors.error, fontWeight: '700' },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  description: { ...typography.body, color: colors.textSecondary },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  feedback: {
    ...typography.caption,
    color: colors.success,
    marginTop: spacing.md,
    fontWeight: '700',
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
});
