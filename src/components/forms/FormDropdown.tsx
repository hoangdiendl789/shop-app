/**
 * FormDropdown — chọn một mục từ danh sách, tích hợp React Hook Form.
 * Hiển thị danh sách lựa chọn trong Modal (chip selectable).
 */
import React, { useState } from 'react';
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from 'react-hook-form';
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors, radius, spacing, typography } from '@/theme';

export interface DropdownOption {
  label: string;
  value: number;
}

interface FormDropdownProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  placeholder?: string;
  options: DropdownOption[];
}

export function FormDropdown<T extends FieldValues>({
  control,
  name,
  label,
  placeholder = 'Chọn...',
  options,
}: FormDropdownProps<T>): React.ReactElement {
  const [open, setOpen] = useState(false);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        const selected = options.find((o) => o.value === value);
        return (
          <View style={styles.wrapper}>
            {label ? <Text style={styles.label}>{label}</Text> : null}
            <TouchableOpacity
              style={[styles.field, error && styles.fieldError]}
              onPress={() => setOpen(true)}
              accessibilityRole="button"
            >
              <Text style={selected ? styles.valueText : styles.placeholder}>
                {selected ? selected.label : placeholder}
              </Text>
              <MaterialCommunityIcons
                name="chevron-down"
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
            {error?.message ? (
              <Text style={styles.error}>{error.message}</Text>
            ) : null}

            <Modal visible={open} transparent animationType="fade">
              <TouchableOpacity
                style={styles.backdrop}
                activeOpacity={1}
                onPress={() => setOpen(false)}
              >
                <View style={styles.sheet}>
                  <Text style={styles.sheetTitle}>{label ?? 'Chọn'}</Text>
                  <FlatList
                    data={options}
                    keyExtractor={(item) => String(item.value)}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={styles.option}
                        onPress={() => {
                          onChange(item.value);
                          setOpen(false);
                        }}
                      >
                        <Text style={styles.optionText}>{item.label}</Text>
                        {item.value === value ? (
                          <MaterialCommunityIcons
                            name="check"
                            size={20}
                            color={colors.primary}
                          />
                        ) : null}
                      </TouchableOpacity>
                    )}
                  />
                </View>
              </TouchableOpacity>
            </Modal>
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
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  fieldError: { borderColor: colors.error },
  valueText: { ...typography.body, color: colors.text },
  placeholder: { ...typography.body, color: colors.textMuted },
  error: { ...typography.small, color: colors.error, marginTop: spacing.xs },
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
    maxHeight: '60%',
  },
  sheetTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  optionText: { ...typography.body, color: colors.text },
});
