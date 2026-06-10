/** Hook lấy danh sách danh mục. */
import { CategoryService } from '@/database/services/CategoryService';
import { useAsyncData } from './useAsyncData';

export const useCategories = () =>
  useAsyncData(() => CategoryService.list(), []);
