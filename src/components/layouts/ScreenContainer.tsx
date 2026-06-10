/**
 * ScreenContainer — bố cục nền chuẩn cho mọi màn hình.
 * Tự xử lý vùng an toàn (safe area) và màu nền nhất quán.
 */
import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

interface ScreenContainerProps {
  children: React.ReactNode;
  /** Thêm padding ngang mặc định. */
  padded?: boolean;
  style?: ViewStyle;
}

export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  padded = false,
  style,
}) => (
  <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
    <View style={[styles.body, padded && styles.padded, style]}>
      {children}
    </View>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1 },
  padded: { paddingHorizontal: spacing.lg },
});
