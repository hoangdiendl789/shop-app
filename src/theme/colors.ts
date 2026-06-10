/** Bảng màu trung tâm của ứng dụng. */
export const colors = {
  primary: '#6C5CE7',
  primaryDark: '#5346C9',
  primaryLight: '#A29BFE',
  secondary: '#00B894',
  accent: '#FD79A8',

  background: '#F4F5F9',
  surface: '#FFFFFF',
  card: '#FFFFFF',

  text: '#2D3436',
  textSecondary: '#636E72',
  textMuted: '#B2BEC3',
  border: '#E1E4EB',

  success: '#00B894',
  warning: '#F39C12',
  error: '#D63031',
  info: '#0984E3',

  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(0,0,0,0.45)',
} as const;

export type AppColors = typeof colors;
