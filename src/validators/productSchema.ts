/** Schema xác thực biểu mẫu sản phẩm. */
import * as yup from 'yup';

export const productSchema = yup.object({
  name: yup
    .string()
    .required('Vui lòng nhập tên sản phẩm')
    .min(2, 'Tên sản phẩm quá ngắn'),
  description: yup.string().default(''),
  // Dùng chuỗi cho input rồi ép kiểu số, kèm kiểm tra hợp lệ.
  price: yup
    .number()
    .typeError('Giá phải là số')
    .required('Vui lòng nhập giá')
    .min(0, 'Giá không được âm'),
  stock: yup
    .number()
    .typeError('Tồn kho phải là số')
    .required('Vui lòng nhập tồn kho')
    .integer('Tồn kho phải là số nguyên')
    .min(0, 'Tồn kho không được âm'),
  category_id: yup
    .number()
    .typeError('Vui lòng chọn danh mục')
    .required('Vui lòng chọn danh mục'),
  image: yup.string().default(''),
});

export type ProductFormValues = yup.InferType<typeof productSchema>;
