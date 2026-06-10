/**
 * CustomInput — ô nhập liệu dùng chung với label + thông báo lỗi.
 * Là component "presentational"; dùng kèm FormTextInput để tích hợp RHF.
 */
import React, { forwardRef } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

interface CustomInputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export const CustomInput = forwardRef<TextInput, CustomInputProps>(
  ({ label, error, style, ...rest }, ref) => {
    const hasError = Boolean(error);
    return (
      <View style={styles.wrapper}>
        {label ? <Text style={styles.label}>{label}</Text> : null}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            hasError && styles.inputError,
            style,
          ]}
          {...rest}
        />
        {hasError ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    );
  }
);

CustomInput.displayName = 'CustomInput';

const styles = StyleSheet.create({
  wrapper: { marginBottom: spacing.md },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    fontWeight: '600',
  },
  input: {
    ...typography.body,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.text,
  },
  inputError: { borderColor: colors.error },
  error: {
    ...typography.small,
    color: colors.error,
    marginTop: spacing.xs,
  },
});
