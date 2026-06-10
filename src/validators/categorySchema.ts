/** Schema xác thực biểu mẫu danh mục. */
import * as yup from 'yup';

export const categorySchema = yup.object({
  name: yup
    .string()
    .required('Vui lòng nhập tên danh mục')
    .min(2, 'Tên danh mục quá ngắn'),
  description: yup.string().default(''),
});

export type CategoryFormValues = yup.InferType<typeof categorySchema>;
