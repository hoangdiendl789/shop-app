/**
 * CategoryFormScreen — tạo / chỉnh sửa danh mục (admin).
 */
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import type { AdminCategoryScreenProps } from '@/navigation/types';
import { categorySchema, type CategoryFormValues } from '@/validators';
import { CategoryService } from '@/database/services/CategoryService';
import {
  AppHeader,
  CustomButton,
  FormTextInput,
  ScreenContainer,
} from '@/components';
import { colors, spacing, typography } from '@/theme';

export const CategoryFormScreen: React.FC<
  AdminCategoryScreenProps<'CategoryForm'>
> = ({ navigation, route }) => {
  const categoryId = route.params?.categoryId;
  const isEdit = categoryId !== undefined;
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit, reset } = useForm<CategoryFormValues>({
    resolver: yupResolver(categorySchema),
    defaultValues: { name: '', description: '' },
  });

  // Khi chỉnh sửa: nạp dữ liệu danh mục hiện tại vào form.
  useEffect(() => {
    if (!isEdit) return;
    const load = async (): Promise<void> => {
      const res = await CategoryService.getById(categoryId);
      if (res.success && res.data) {
        reset({
          name: res.data.name,
          description: res.data.description ?? '',
        });
      }
    };
    void load();
  }, [categoryId, isEdit, reset]);

  const onSubmit = async (values: CategoryFormValues): Promise<void> => {
    setSubmitting(true);
    setFormError(null);
    const res = isEdit
      ? await CategoryService.update(categoryId, values)
      : await CategoryService.create(values);
    setSubmitting(false);
    if (res.success) {
      navigation.goBack();
    } else {
      setFormError(res.error ?? 'Lưu thất bại');
    }
  };

  return (
    <ScreenContainer>
      <AppHeader
        title={isEdit ? 'Sửa danh mục' : 'Thêm danh mục'}
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <FormTextInput
          control={control}
          name="name"
          label="Tên danh mục"
          placeholder="Ví dụ: Điện thoại"
        />
        <FormTextInput
          control={control}
          name="description"
          label="Mô tả"
          placeholder="Mô tả ngắn về danh mục"
          multiline
          numberOfLines={3}
        />
        {formError ? <Text style={styles.error}>{formError}</Text> : null}
        <CustomButton
          label={isEdit ? 'Cập nhật' : 'Tạo danh mục'}
          onPress={handleSubmit(onSubmit)}
          loading={submitting}
          style={styles.submit}
        />
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: { padding: spacing.lg },
  error: { ...typography.caption, color: colors.error, marginBottom: spacing.sm },
  submit: { marginTop: spacing.sm },
});
