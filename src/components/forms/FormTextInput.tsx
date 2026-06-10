/**
 * FormTextInput — kết nối CustomInput với React Hook Form qua Controller.
 * Tự động hiển thị lỗi validation từ Yup.
 */
import React from 'react';
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from 'react-hook-form';
import type { TextInputProps } from 'react-native';

import { CustomInput } from '../common/CustomInput';

interface FormTextInputProps<T extends FieldValues> extends TextInputProps {
  control: Control<T>;
  name: Path<T>;
  label?: string;
}

export function FormTextInput<T extends FieldValues>({
  control,
  name,
  label,
  ...rest
}: FormTextInputProps<T>): React.ReactElement {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
        <CustomInput
          label={label}
          value={value !== undefined && value !== null ? String(value) : ''}
          onChangeText={onChange}
          onBlur={onBlur}
          error={error?.message}
          {...rest}
        />
      )}
    />
  );
}
