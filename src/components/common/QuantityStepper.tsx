/**
 * QuantityStepper — bộ tăng/giảm số lượng (dùng trong giỏ hàng & chi tiết SP).
 */
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { MAX_QUANTITY, MIN_QUANTITY } from '@/constants';
import { colors, radius, spacing, typography } from '@/theme';

interface QuantityStepperProps {
  value: number;
  onChange: (next: number) => void;
  max?: number;
}

export const QuantityStepper: React.FC<QuantityStepperProps> = ({
  value,
  onChange,
  max = MAX_QUANTITY,
}) => {
  const decrease = (): void => {
    if (value > MIN_QUANTITY) onChange(value - 1);
  };
  const increase = (): void => {
    if (value < max) onChange(value + 1);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.button}
        onPress={decrease}
        disabled={value <= MIN_QUANTITY}
        accessibilityLabel="Giảm số lượng"
      >
        <MaterialCommunityIcons
          name="minus"
          size={18}
          color={value <= MIN_QUANTITY ? colors.textMuted : colors.text}
        />
      </TouchableOpacity>
      <Text style={styles.value}>{value}</Text>
      <TouchableOpacity
        style={styles.button}
        onPress={increase}
        disabled={value >= max}
        accessibilityLabel="Tăng số lượng"
      >
        <MaterialCommunityIcons
          name="plus"
          size={18}
          color={value >= max ? colors.textMuted : colors.text}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  button: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background,
  },
  value: {
    ...typography.bodyBold,
    minWidth: 36,
    textAlign: 'center',
    color: colors.text,
  },
});
