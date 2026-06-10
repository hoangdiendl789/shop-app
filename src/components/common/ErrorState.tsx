/**
 * ErrorState — hiển thị lỗi kèm nút thử lại.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors, spacing, typography } from '@/theme';
import { CustomButton } from './CustomButton';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  message = 'Đã xảy ra lỗi',
  onRetry,
}) => (
  <View style={styles.container}>
    <MaterialCommunityIcons
      name="alert-circle-outline"
      size={64}
      color={colors.error}
    />
    <Text style={styles.message}>{message}</Text>
    {onRetry ? (
      <CustomButton
        label="Thử lại"
        variant="outline"
        fullWidth={false}
        onPress={onRetry}
        style={styles.retry}
      />
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  message: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  retry: { marginTop: spacing.lg },
});
