/**
 * LoadingOverlay — lớp phủ loading toàn màn hình hoặc inline.
 */
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/theme';

interface LoadingOverlayProps {
  message?: string;
  /** true: phủ toàn màn hình với nền mờ. */
  fullscreen?: boolean;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  message = 'Đang tải...',
  fullscreen = true,
}) => (
  <View style={[styles.container, fullscreen && styles.fullscreen]}>
    <ActivityIndicator size="large" color={colors.primary} />
    {message ? <Text style={styles.text}>{message}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  fullscreen: { flex: 1, backgroundColor: colors.background },
  text: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
});
