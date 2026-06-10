/**
 * ProfileScreen — xem & cập nhật hồ sơ cá nhân, đăng xuất.
 */
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { profileSchema, type ProfileFormValues } from '@/validators';
import { useAuth } from '@/context/AuthContext';
import {
  AppHeader,
  CustomButton,
  CustomInput,
  FormTextInput,
  ScreenContainer,
} from '@/components';
import { colors, radius, spacing, typography } from '@/theme';

export const ProfileScreen: React.FC = () => {
  const { user, updateProfile, logout } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const { control, handleSubmit } = useForm<ProfileFormValues>({
    resolver: yupResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? '',
      phone: user?.phone ?? '',
      address: user?.address ?? '',
    },
  });

  const onSubmit = async (values: ProfileFormValues): Promise<void> => {
    setSubmitting(true);
    setMessage(null);
    const res = await updateProfile(values);
    setSubmitting(false);
    setMessage(res.ok ? 'Cập nhật hồ sơ thành công' : res.error ?? 'Thất bại');
  };

  return (
    <ScreenContainer>
      <AppHeader title="Hồ sơ" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.avatarBox}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.name}>{user?.name}</Text>
          <View style={styles.roleTag}>
            <MaterialCommunityIcons
              name="shield-account"
              size={14}
              color={colors.primary}
            />
            <Text style={styles.roleText}>
              {user?.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}
            </Text>
          </View>
        </View>

        {/* Email không cho chỉnh sửa (định danh tài khoản). */}
        <CustomInput label="Email" value={user?.email ?? ''} editable={false} />
        <FormTextInput control={control} name="name" label="Họ tên" />
        <FormTextInput
          control={control}
          name="phone"
          label="Số điện thoại"
          keyboardType="phone-pad"
        />
        <FormTextInput
          control={control}
          name="address"
          label="Địa chỉ"
          multiline
          numberOfLines={2}
        />

        {message ? <Text style={styles.message}>{message}</Text> : null}

        <CustomButton
          label="Lưu thay đổi"
          onPress={handleSubmit(onSubmit)}
          loading={submitting}
          style={styles.save}
        />
        <CustomButton
          label="Đăng xuất"
          variant="danger"
          onPress={logout}
          style={styles.logout}
        />
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: { padding: spacing.lg },
  avatarBox: { alignItems: 'center', marginBottom: spacing.xl },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { ...typography.h1, color: colors.white },
  name: { ...typography.h2, color: colors.text, marginTop: spacing.md },
  roleTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: `${colors.primary}18`,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    marginTop: spacing.sm,
  },
  roleText: { ...typography.caption, color: colors.primary, fontWeight: '700' },
  message: {
    ...typography.caption,
    color: colors.success,
    marginBottom: spacing.sm,
    fontWeight: '700',
  },
  save: { marginTop: spacing.sm },
  logout: { marginTop: spacing.md },
});
