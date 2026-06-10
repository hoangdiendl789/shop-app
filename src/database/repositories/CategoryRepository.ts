/**
 * CategoryRepository — truy xuất dữ liệu bảng `categories`.
 */
import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryInput,
} from '@/types';

import { BaseRepository } from './BaseRepository';

class CategoryRepositoryImpl extends BaseRepository<Category> {
  constructor() {
    super('categories');
  }

  /** Tạo danh mục mới, trả về id. */
  async create(input: CreateCategoryInput): Promise<number> {
    return this.insert({
      name: input.name.trim(),
      description: input.description ?? null,
    });
  }

  /** Cập nhật danh mục. */
  async update(id: number, input: UpdateCategoryInput): Promise<number> {
    const data: Record<string, unknown> = {};
    if (input.name !== undefined) data.name = input.name.trim();
    if (input.description !== undefined) data.description = input.description;
    return this.updateById(id, data);
  }
}

export const CategoryRepository = new CategoryRepositoryImpl();
