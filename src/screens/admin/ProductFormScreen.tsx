/**
 * ProductFormScreen — tạo / chỉnh sửa sản phẩm (admin).
 * Dùng FormDropdown để chọn danh mục từ DB.
 */
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import type { AdminProductScreenProps } from '@/navigation/types';
import { productSchema, type ProductFormValues } from '@/validators';
import { ProductService } from '@/database/services/ProductService';
import { useCategories } from '@/hooks';
import {
  AppHeader,
  CustomButton,
  FormDropdown,
  FormImagePicker,
  FormTextInput,
  LoadingOverlay,
  ScreenContainer,
  type DropdownOption,
} from '@/components';
import { colors, spacing, typography } from '@/theme';

export const ProductFormScreen: React.FC<
  AdminProductScreenProps<'ProductForm'>
> = ({ navigation, route }) => {
  const productId = route.params?.productId;
  const isEdit = productId !== undefined;
  const { data: categories, loading: loadingCategories } = useCategories();
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit, reset } = useForm<ProductFormValues>({
    resolver: yupResolver(productSchema),
    defaultValues: {
      name: '',
      description: '',
      price: 0,
      stock: 0,
      category_id: undefined as unknown as number,
      image: '',
    },
  });

  // Nạp dữ liệu sản phẩm khi ở chế độ chỉnh sửa.
  useEffect(() => {
    if (!isEdit) return;
    const load = async (): Promise<void> => {
      const res = await ProductService.getById(productId);
      if (res.success && res.data) {
        reset({
          name: res.data.name,
          description: res.data.description ?? '',
          price: res.data.price,
          stock: res.data.stock,
          category_id: res.data.category_id,
          image: res.data.image ?? '',
        });
      }
    };
    void load();
  }, [productId, isEdit, reset]);

  const categoryOptions: DropdownOption[] = (categories ?? []).map((c) => ({
    label: c.name,
    value: c.id,
  }));

  const onSubmit = async (values: ProductFormValues): Promise<void> => {
    setSubmitting(true);
    setFormError(null);
    const payload = {
      name: values.name,
      description: values.description,
      price: Number(values.price),
      stock: Number(values.stock),
      category_id: Number(values.category_id),
      image: values.image,
    };
    const res = isEdit
      ? await ProductService.update(productId, payload)
      : await ProductService.create(payload);
    setSubmitting(false);
    if (res.success) {
      navigation.goBack();
    } else {
      setFormError(res.error ?? 'Lưu thất bại');
    }
  };

  if (loadingCategories) return <LoadingOverlay />;

  return (
    <ScreenContainer>
      <AppHeader
        title={isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <FormTextInput
          control={control}
          name="name"
          label="Tên sản phẩm"
          placeholder="Ví dụ: iPhone 15"
        />
        <FormDropdown
          control={control}
          name="category_id"
          label="Danh mục"
          placeholder="Chọn danh mục"
          options={categoryOptions}
        />
        <FormTextInput
          control={control}
          name="price"
          label="Giá (VND)"
          placeholder="0"
          keyboardType="numeric"
        />
        <FormTextInput
          control={control}
          name="stock"
          label="Tồn kho"
          placeholder="0"
          keyboardType="numeric"
        />
        <FormImagePicker
          control={control}
          name="image"
          label="Hình ảnh sản phẩm"
        />
        <FormTextInput
          control={control}
          name="description"
          label="Mô tả"
          placeholder="Mô tả sản phẩm"
          multiline
          numberOfLines={4}
        />
        {formError ? <Text style={styles.error}>{formError}</Text> : null}
        <CustomButton
          label={isEdit ? 'Cập nhật' : 'Tạo sản phẩm'}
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
