/**
 * FormImagePicker — chọn ảnh sản phẩm từ thư viện thiết bị, tích hợp RHF.
 * Lưu URI ảnh vào field (string). Hiển thị preview và cho phép xóa.
 * Vẫn hỗ trợ giá trị là URL từ xa (http) nạp từ DB khi chỉnh sửa.
 */
import React, { useState } from 'react';
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from 'react-hook-form';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import { colors, radius, spacing, typography } from '@/theme';

interface FormImagePickerProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
}

export function FormImagePicker<T extends FieldValues>({
  control,
  name,
  label,
}: FormImagePickerProps<T>): React.ReactElement {
  const [pickError, setPickError] = useState<string | null>(null);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        const uri = typeof value === 'string' && value.length > 0 ? value : null;

        const pick = async (): Promise<void> => {
          setPickError(null);
          const permission =
            await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (!permission.granted) {
            setPickError('Cần cấp quyền truy cập thư viện ảnh');
            return;
          }
          const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 0.8,
          });
          if (!result.canceled && result.assets.length > 0) {
            onChange(result.assets[0].uri);
          }
        };

        const message = error?.message ?? pickError;

        return (
          <View style={styles.wrapper}>
            {label ? <Text style={styles.label}>{label}</Text> : null}
            {uri ? (
              <View style={styles.previewWrapper}>
                <Image source={{ uri }} style={styles.preview} />
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.action}
                    onPress={() => void pick()}
                    accessibilityRole="button"
                  >
                    <MaterialCommunityIcons
                      name="image-edit"
                      size={18}
                      color={colors.primary}
                    />
                    <Text style={styles.actionText}>Đổi ảnh</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.action}
                    onPress={() => onChange('')}
                    accessibilityRole="button"
                  >
                    <MaterialCommunityIcons
                      name="trash-can-outline"
                      size={18}
                      color={colors.error}
                    />
                    <Text style={[styles.actionText, styles.removeText]}>
                      Xóa
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.picker, message ? styles.pickerError : null]}
                onPress={() => void pick()}
                accessibilityRole="button"
              >
                <MaterialCommunityIcons
                  name="image-plus"
                  size={28}
                  color={colors.textSecondary}
                />
                <Text style={styles.pickerText}>Chọn ảnh từ thư viện</Text>
              </TouchableOpacity>
            )}
            {message ? <Text style={styles.error}>{message}</Text> : null}
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: spacing.md },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    fontWeight: '600',
  },
  picker: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: radius.md,
    paddingVertical: spacing.xl,
    gap: spacing.xs,
  },
  pickerError: { borderColor: colors.error },
  pickerText: { ...typography.body, color: colors.textSecondary },
  previewWrapper: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  preview: { width: '100%', height: 200, backgroundColor: colors.background },
  actions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  actionText: { ...typography.body, color: colors.primary, fontWeight: '600' },
  removeText: { color: colors.error },
  error: { ...typography.small, color: colors.error, marginTop: spacing.xs },
});
