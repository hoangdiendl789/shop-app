/** Schema xác thực biểu mẫu hồ sơ cá nhân. */
import * as yup from 'yup';

export const profileSchema = yup.object({
  name: yup
    .string()
    .required('Vui lòng nhập họ tên')
    .min(2, 'Họ tên quá ngắn'),
  phone: yup
    .string()
    .required('Vui lòng nhập số điện thoại')
    .matches(/^[0-9]{9,11}$/, 'Số điện thoại không hợp lệ'),
  address: yup.string().default(''),
});

export type ProfileFormValues = yup.InferType<typeof profileSchema>;
