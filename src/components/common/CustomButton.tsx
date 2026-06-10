/**
 * CustomButton — nút bấm dùng chung với nhiều biến thể.
 * Hỗ trợ trạng thái loading, disabled và icon tùy chọn.
 */
import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type ViewStyle,
} from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

type Variant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface CustomButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  icon?: React.ReactNode;
}

const VARIANT_BG: Record<Variant, string> = {
  primary: colors.primary,
  secondary: colors.secondary,
  outline: 'transparent',
  danger: colors.error,
  ghost: 'transparent',
};

const VARIANT_TEXT: Record<Variant, string> = {
  primary: colors.white,
  secondary: colors.white,
  outline: colors.primary,
  danger: colors.white,
  ghost: colors.primary,
};

const SIZE_PADDING: Record<Size, number> = {
  sm: spacing.sm,
  md: spacing.md,
  lg: spacing.lg,
};

export const CustomButton: React.FC<CustomButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = true,
  style,
  icon,
}) => {
  const isInactive = disabled || loading;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={isInactive}
      accessibilityRole="button"
      accessibilityState={{ disabled: isInactive, busy: loading }}
      style={[
        styles.base,
        {
          backgroundColor: VARIANT_BG[variant],
          paddingVertical: SIZE_PADDING[size],
          borderWidth: variant === 'outline' ? 1.5 : 0,
          borderColor: colors.primary,
          width: fullWidth ? '100%' : undefined,
          opacity: isInactive ? 0.6 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={VARIANT_TEXT[variant]} />
      ) : (
        <View style={styles.content}>
          {icon ? <View style={styles.icon}>{icon}</View> : null}
          <Text style={[styles.label, { color: VARIANT_TEXT[variant] }]}>
            {label}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  content: { flexDirection: 'row', alignItems: 'center' },
  icon: { marginRight: spacing.sm },
  label: { ...typography.bodyBold },
});
