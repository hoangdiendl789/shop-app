/**
 * Hook lấy danh sách sản phẩm (kèm tìm kiếm/lọc) và chi tiết sản phẩm.
 */
import { useCallback } from 'react';

import type { ProductFilter } from '@/types';
import { ProductService } from '@/database/services/ProductService';
import { useAsyncData } from './useAsyncData';

/** Danh sách sản phẩm theo bộ lọc (rỗng = lấy tất cả). */
export const useProducts = (filter: ProductFilter = {}) => {
  const fetcher = useCallback(
    () => ProductService.search(filter),
    // Phụ thuộc theo từng trường để tránh refetch thừa khi object đổi tham chiếu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filter.keyword, filter.categoryId, filter.minPrice, filter.maxPrice]
  );
  return useAsyncData(fetcher, [
    filter.keyword,
    filter.categoryId,
    filter.minPrice,
    filter.maxPrice,
  ]);
};

/** Chi tiết một sản phẩm. */
export const useProductDetail = (id: number) =>
  useAsyncData(() => ProductService.getById(id), [id]);
