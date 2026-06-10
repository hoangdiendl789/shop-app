/**
 * RegisterScreen — màn hình đăng ký tài khoản người dùng mới.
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
import { registerSchema, type RegisterFormValues } from '@/validators';
import { useAuth } from '@/context/AuthContext';
import {
  CustomButton,
  FormTextInput,
  ScreenContainer,
  AppHeader,
} from '@/components';
import { colors, spacing, typography } from '@/theme';

export const RegisterScreen: React.FC<AuthScreenProps<'Register'>> = ({
  navigation,
}) => {
  const { register } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit } = useForm<RegisterFormValues>({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      address: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues): Promise<void> => {
    setSubmitting(true);
    setFormError(null);
    const res = await register({
      name: values.name,
      email: values.email,
      phone: values.phone,
      address: values.address,
      password: values.password,
      role: 'user',
    });
    setSubmitting(false);
    if (!res.ok) setFormError(res.error ?? 'Đăng ký thất bại');
  };

  return (
    <ScreenContainer>
      <AppHeader title="Đăng ký" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <FormTextInput control={control} name="name" label="Họ tên" placeholder="Nguyễn Văn A" />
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
            name="phone"
            label="Số điện thoại"
            placeholder="09xxxxxxxx"
            keyboardType="phone-pad"
          />
          <FormTextInput
            control={control}
            name="address"
            label="Địa chỉ"
            placeholder="Số nhà, đường, quận..."
          />
          <FormTextInput
            control={control}
            name="password"
            label="Mật khẩu"
            placeholder="••••••"
            secureTextEntry
          />
          <FormTextInput
            control={control}
            name="confirmPassword"
            label="Xác nhận mật khẩu"
            placeholder="••••••"
            secureTextEntry
          />

          {formError ? <Text style={styles.error}>{formError}</Text> : null}

          <CustomButton
            label="Tạo tài khoản"
            onPress={handleSubmit(onSubmit)}
            loading={submitting}
            style={styles.submit}
          />

          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.linkRow}
          >
            <Text style={styles.linkText}>
              Đã có tài khoản? <Text style={styles.linkBold}>Đăng nhập</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { padding: spacing.lg },
  error: { ...typography.caption, color: colors.error, marginBottom: spacing.sm },
  submit: { marginTop: spacing.sm },
  linkRow: { alignItems: 'center', marginTop: spacing.lg },
  linkText: { ...typography.body, color: colors.textSecondary },
  linkBold: { color: colors.primary, fontWeight: '700' },
});
