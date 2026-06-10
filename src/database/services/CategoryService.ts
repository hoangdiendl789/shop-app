/**
 * CategoryService — nghiệp vụ quản lý danh mục.
 */
import type {
  Category,
  CreateCategoryInput,
  Result,
  UpdateCategoryInput,
} from '@/types';
import { CategoryRepository } from '../repositories/CategoryRepository';
import { ok, fail, toErrorMessage } from '@/helpers/result';

class CategoryServiceImpl {
  /** Danh sách danh mục. */
  async list(): Promise<Result<Category[]>> {
    try {
      return ok(await CategoryRepository.findAll());
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Lấy chi tiết danh mục. */
  async getById(id: number): Promise<Result<Category>> {
    try {
      const cat = await CategoryRepository.findById(id);
      if (!cat) return fail('Không tìm thấy danh mục');
      return ok(cat);
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Tạo danh mục. */
  async create(input: CreateCategoryInput): Promise<Result<number>> {
    try {
      return ok(await CategoryRepository.create(input));
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Cập nhật danh mục. */
  async update(
    id: number,
    input: UpdateCategoryInput
  ): Promise<Result<boolean>> {
    try {
      const changes = await CategoryRepository.update(id, input);
      return changes > 0 ? ok(true) : fail('Không có thay đổi');
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }

  /** Xóa danh mục (cascade xóa sản phẩm thuộc danh mục). */
  async remove(id: number): Promise<Result<boolean>> {
    try {
      const removed = await CategoryRepository.remove(id);
      return removed ? ok(true) : fail('Không tìm thấy danh mục');
    } catch (e) {
      return fail(toErrorMessage(e));
    }
  }
}

export const CategoryService = new CategoryServiceImpl();
