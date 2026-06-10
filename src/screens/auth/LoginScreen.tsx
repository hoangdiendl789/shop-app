/**
 * LoginScreen — màn hình đăng nhập.
 * Dùng React Hook Form + Yup; gọi AuthContext.login.
 */
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import type { AuthScreenProps } from '@/navigation/types';
import { loginSchema, type LoginFormValues } from '@/validators';
import { useAuth } from '@/context/AuthContext';
import { CustomButton, FormTextInput, ScreenContainer } from '@/components';
import { colors, spacing, typography } from '@/theme';

export const LoginScreen: React.FC<AuthScreenProps<'Login'>> = ({
  navigation,
}) => {
  const { login } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit } = useForm<LoginFormValues>({
    resolver: yupResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues): Promise<void> => {
    setSubmitting(true);
    setFormError(null);
    const res = await login(values.email, values.password);
    setSubmitting(false);
    if (!res.ok) setFormError(res.error ?? 'Đăng nhập thất bại');
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>S</Text>
            </View>
            <Text style={styles.title}>Chào mừng trở lại</Text>
            <Text style={styles.subtitle}>
              Đăng nhập để tiếp tục mua sắm
            </Text>
          </View>

          <FormTextInput
            control={control}
            name="email"
            label="Email"
            placeholder="email@example.com"
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <FormTextInput
            control={control}
            name="password"
            label="Mật khẩu"
            placeholder="••••••"
            secureTextEntry
          />

          {formError ? <Text style={styles.error}>{formError}</Text> : null}

          <CustomButton
            label="Đăng nhập"
            onPress={handleSubmit(onSubmit)}
            loading={submitting}
            style={styles.submit}
          />

          <TouchableOpacity
            onPress={() => navigation.navigate('Register')}
            style={styles.linkRow}
          >
            <Text style={styles.linkText}>
              Chưa có tài khoản? <Text style={styles.linkBold}>Đăng ký</Text>
            </Text>
          </TouchableOpacity>

          <View style={styles.hintBox}>
            <Text style={styles.hintTitle}>Tài khoản demo</Text>
            <Text style={styles.hint}>Admin: admin@gmail.com / 123456</Text>
            <Text style={styles.hint}>User: user@gmail.com / 123456</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { padding: spacing.lg, paddingTop: spacing.xxl },
  header: { alignItems: 'center', marginBottom: spacing.xxl },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  logoText: { ...typography.h1, color: colors.white },
  title: { ...typography.h1, color: colors.text },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  error: { ...typography.caption, color: colors.error, marginBottom: spacing.sm },
  submit: { marginTop: spacing.sm },
  linkRow: { alignItems: 'center', marginTop: spacing.lg },
  linkText: { ...typography.body, color: colors.textSecondary },
  linkBold: { color: colors.primary, fontWeight: '700' },
  hintBox: {
    marginTop: spacing.xxl,
    padding: spacing.md,
    backgroundColor: `${colors.primary}10`,
    borderRadius: 12,
  },
  hintTitle: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  hint: { ...typography.caption, color: colors.textSecondary },
});
