/**
 * ProductService — nghiệp vụ quản lý & tra cứu sản phẩm.
 * Gộp chức năng tìm kiếm (theo tên/danh mục) và lọc (khoảng giá).
 */
import type {
  CreateProductInput,
  ProductFilter,
  ProductWithCategory,
  Result,
  UpdateProductInput,
} from '@/types';
import { ProductRepository } from '../repositories/ProductRepository';
import { ok, fail, toErrorMessage } from '@/helpers/result';

class ProductServiceImpl {
  /** Danh sách sản phẩm kèm tên danh mục. */
  async list(): Promise<Result<ProductWithCategory[]>> {
    try {
      return ok(await ProductRepository.findAllWithCategory());
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Tìm kiếm + lọc sản phẩm theo bộ tiêu chí. */
  async search(filter: ProductFilter): Promise<Result<ProductWithCategory[]>> {
    try {
      return ok(await ProductRepository.search(filter));
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Chi tiết sản phẩm. */
  async getById(id: number): Promise<Result<ProductWithCategory>> {
    try {
      const product = await ProductRepository.findByIdWithCategory(id);
      if (!product) return fail('Không tìm thấy sản phẩm');
      return ok(product);
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Tạo sản phẩm. */
  async create(input: CreateProductInput): Promise<Result<number>> {
    try {
      return ok(await ProductRepository.create(input));
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Cập nhật sản phẩm. */
  async update(
    id: number,
    input: UpdateProductInput
  ): Promise<Result<boolean>> {
    try {
      const changes = await ProductRepository.update(id, input);
      return changes > 0 ? ok(true) : fail('Không có thay đổi');
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Xóa sản phẩm. */
  async remove(id: number): Promise<Result<boolean>> {
    try {
      const removed = await ProductRepository.remove(id);
      return removed ? ok(true) : fail('Không tìm thấy sản phẩm');
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }
}

export const ProductService = new ProductServiceImpl();
