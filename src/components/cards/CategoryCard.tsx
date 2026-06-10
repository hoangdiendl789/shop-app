/**
 * CategoryCard — thẻ danh mục cho màn hình quản trị.
 */
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import type { Category } from '@/types';
import { colors, radius, shadow, spacing, typography } from '@/theme';

interface CategoryCardProps {
  category: Category;
  onEdit?: () => void;
  onDelete?: () => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  onEdit,
  onDelete,
}) => (
  <View style={styles.card}>
    <View style={styles.iconWrap}>
      <MaterialCommunityIcons name="shape" size={24} color={colors.primary} />
    </View>
    <View style={styles.body}>
      <Text style={styles.name}>{category.name}</Text>
      {category.description ? (
        <Text style={styles.desc} numberOfLines={2}>
          {category.description}
        </Text>
      ) : null}
    </View>
    <View style={styles.actions}>
      {onEdit ? (
        <TouchableOpacity onPress={onEdit} style={styles.iconBtn}>
          <MaterialCommunityIcons name="pencil" size={20} color={colors.info} />
        </TouchableOpacity>
      ) : null}
      {onDelete ? (
        <TouchableOpacity onPress={onDelete} style={styles.iconBtn}>
          <MaterialCommunityIcons
            name="trash-can-outline"
            size={20}
            color={colors.error}
          />
        </TouchableOpacity>
      ) : null}
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: `${colors.primary}18`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, marginLeft: spacing.md },
  name: { ...typography.bodyBold, color: colors.text },
  desc: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  actions: { flexDirection: 'row' },
  iconBtn: { padding: spacing.xs, marginLeft: spacing.xs },
});
