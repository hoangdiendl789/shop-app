/**
 * HomeScreen — danh sách sản phẩm cho người dùng.
 * Tích hợp: tìm kiếm (tên SP / tên danh mục) và lọc (danh mục + khoảng giá).
 */
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import type { UserHomeScreenProps } from '@/navigation/types';
import type { ProductFilter } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { useCartStore } from '@/context/cartStore';
import { useProducts, useCategories } from '@/hooks';
import {
  ProductCard,
  EmptyState,
  ErrorState,
  LoadingOverlay,
  ScreenContainer,
  CustomButton,
} from '@/components';
import { colors, radius, spacing, typography } from '@/theme';

export const HomeScreen: React.FC<UserHomeScreenProps<'Home'>> = ({
  navigation,
}) => {
  const { user } = useAuth();
  const addToCart = useCartStore((s) => s.addToCart);
  const { data: categories } = useCategories();

  const [keyword, setKeyword] = useState('');
  const [filter, setFilter] = useState<ProductFilter>({});
  const [filterOpen, setFilterOpen] = useState(false);

  // Gộp keyword (cập nhật tức thời) với filter (áp dụng khi nhấn nút).
  const activeFilter = useMemo<ProductFilter>(
    () => ({ ...filter, keyword }),
    [filter, keyword]
  );

  const { data, loading, error, refetch } = useProducts(activeFilter);

  const onAdd = async (productId: number): Promise<void> => {
    if (!user) return;
    await addToCart(user.id, productId, 1);
  };

  const hasActiveFilter =
    filter.categoryId != null ||
    filter.minPrice != null ||
    filter.maxPrice != null;

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>Mua sắm</Text>
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <MaterialCommunityIcons
              name="magnify"
              size={20}
              color={colors.textMuted}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm sản phẩm, danh mục..."
              placeholderTextColor={colors.textMuted}
              value={keyword}
              onChangeText={setKeyword}
              autoCapitalize="none"
            />
            {keyword.length > 0 ? (
              <TouchableOpacity onPress={() => setKeyword('')}>
                <MaterialCommunityIcons
                  name="close-circle"
                  size={18}
                  color={colors.textMuted}
                />
              </TouchableOpacity>
            ) : null}
          </View>
          <TouchableOpacity
            style={[styles.filterBtn, hasActiveFilter && styles.filterActive]}
            onPress={() => setFilterOpen(true)}
            accessibilityLabel="Bộ lọc"
          >
            <MaterialCommunityIcons
              name="tune-variant"
              size={22}
              color={hasActiveFilter ? colors.white : colors.text}
            />
          </TouchableOpacity>
        </View>
      </View>

      {loading && !data ? (
        <LoadingOverlay />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(item) => String(item.id)}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.cell}>
              <ProductCard
                product={item}
                onPress={() =>
                  navigation.navigate('ProductDetail', { productId: item.id })
                }
                onAddToCart={() => onAdd(item.id)}
              />
            </View>
          )}
          ListEmptyComponent={
            <EmptyState
              icon="magnify-close"
              title="Không tìm thấy sản phẩm"
              message="Thử từ khóa khác hoặc xóa bộ lọc"
            />
          }
        />
      )}

      <FilterModal
        visible={filterOpen}
        initial={filter}
        categories={(categories ?? []).map((c) => ({ id: c.id, name: c.name }))}
        onApply={(f) => {
          setFilter(f);
          setFilterOpen(false);
        }}
        onClose={() => setFilterOpen(false)}
      />
    </ScreenContainer>
  );
};

/** ----- Modal lọc sản phẩm (component nội bộ) ----- */
interface FilterModalProps {
  visible: boolean;
  initial: ProductFilter;
  categories: Array<{ id: number; name: string }>;
  onApply: (filter: ProductFilter) => void;
  onClose: () => void;
}

const FilterModal: React.FC<FilterModalProps> = ({
  visible,
  initial,
  categories,
  onApply,
  onClose,
}) => {
  const [categoryId, setCategoryId] = useState<number | null>(
    initial.categoryId ?? null
  );
  const [minPrice, setMinPrice] = useState(
    initial.minPrice != null ? String(initial.minPrice) : ''
  );
  const [maxPrice, setMaxPrice] = useState(
    initial.maxPrice != null ? String(initial.maxPrice) : ''
  );

  const apply = (): void => {
    onApply({
      categoryId,
      minPrice: minPrice ? Number(minPrice) : null,
      maxPrice: maxPrice ? Number(maxPrice) : null,
    });
  };

  const reset = (): void => {
    setCategoryId(null);
    setMinPrice('');
    setMaxPrice('');
    onApply({});
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalBackdrop}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Bộ lọc</Text>
            <TouchableOpacity onPress={onClose}>
              <MaterialCommunityIcons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <Text style={styles.modalLabel}>Danh mục</Text>
          <View style={styles.chips}>
            <TouchableOpacity
              style={[styles.chip, categoryId === null && styles.chipActive]}
              onPress={() => setCategoryId(null)}
            >
              <Text
                style={[
                  styles.chipText,
                  categoryId === null && styles.chipTextActive,
                ]}
              >
                Tất cả
              </Text>
            </TouchableOpacity>
            {categories.map((c) => (
              <TouchableOpacity
                key={c.id}
                style={[styles.chip, categoryId === c.id && styles.chipActive]}
                onPress={() => setCategoryId(c.id)}
              >
                <Text
                  style={[
                    styles.chipText,
                    categoryId === c.id && styles.chipTextActive,
                  ]}
                >
                  {c.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.modalLabel}>Khoảng giá (VND)</Text>
          <View style={styles.priceRow}>
            <TextInput
              style={styles.priceInput}
              placeholder="Tối thiểu"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={minPrice}
              onChangeText={setMinPrice}
            />
            <Text style={styles.priceDash}>—</Text>
            <TextInput
              style={styles.priceInput}
              placeholder="Tối đa"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={maxPrice}
              onChangeText={setMaxPrice}
            />
          </View>

          <View style={styles.modalActions}>
            <CustomButton
              label="Xóa lọc"
              variant="outline"
              onPress={reset}
              fullWidth={false}
              style={styles.modalBtn}
            />
            <CustomButton
              label="Áp dụng"
              onPress={apply}
              fullWidth={false}
              style={styles.modalBtn}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  title: { ...typography.h1, color: colors.text, marginBottom: spacing.md },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    paddingVertical: spacing.md,
    marginLeft: spacing.sm,
  },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  list: { padding: spacing.md, flexGrow: 1 },
  row: { gap: spacing.md },
  cell: { flex: 1, marginBottom: spacing.md, maxWidth: '50%' },
  modalBackdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  modalTitle: { ...typography.h2, color: colors.text },
  modalLabel: {
    ...typography.bodyBold,
    color: colors.text,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...typography.caption, color: colors.text },
  chipTextActive: { color: colors.white, fontWeight: '700' },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  priceInput: {
    flex: 1,
    ...typography.body,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.text,
  },
  priceDash: { ...typography.body, color: colors.textMuted },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  modalBtn: { minWidth: 120 },
});
