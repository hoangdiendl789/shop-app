/**
 * Điểm export tập trung cho theme + cấu hình React Native Paper.
 */
import { MD3LightTheme } from 'react-native-paper';

import { colors } from './colors';
import { spacing, radius, shadow } from './spacing';
import { typography } from './typography';

export { colors, spacing, radius, shadow, typography };

/** Theme tùy biến cho React Native Paper, đồng bộ với bảng màu app. */
export const paperTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    secondary: colors.secondary,
    background: colors.background,
    surface: colors.surface,
    error: colors.error,
    onPrimary: colors.white,
  },
};

export type AppTheme = typeof paperTheme;
