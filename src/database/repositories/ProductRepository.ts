/**
 * ProductRepository — truy xuất dữ liệu bảng `products`.
 * Hỗ trợ tìm kiếm theo tên/danh mục và lọc theo khoảng giá.
 */
import type {
  CreateProductInput,
  Product,
  ProductFilter,
  ProductWithCategory,
  UpdateProductInput,
} from '@/types';

import { BaseRepository, type SQLiteParam } from './BaseRepository';

class ProductRepositoryImpl extends BaseRepository<Product> {
  constructor() {
    super('products');
  }

  /** Tạo sản phẩm mới, trả về id. */
  async create(input: CreateProductInput): Promise<number> {
    return this.insert({
      category_id: input.category_id,
      name: input.name.trim(),
      description: input.description ?? null,
      price: input.price,
      image: input.image ?? null,
      stock: input.stock,
    });
  }

  /** Cập nhật sản phẩm. */
  async update(id: number, input: UpdateProductInput): Promise<number> {
    const data: Record<string, unknown> = {};
    if (input.category_id !== undefined) data.category_id = input.category_id;
    if (input.name !== undefined) data.name = input.name.trim();
    if (input.description !== undefined) data.description = input.description;
    if (input.price !== undefined) data.price = input.price;
    if (input.image !== undefined) data.image = input.image;
    if (input.stock !== undefined) data.stock = input.stock;
    return this.updateById(id, data);
  }

  /** Lấy danh sách sản phẩm kèm tên danh mục. */
  async findAllWithCategory(): Promise<ProductWithCategory[]> {
    const db = await this.getDb();
    return db.getAllAsync<ProductWithCategory>(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ORDER BY p.id DESC`
    );
  }

  /** Lấy chi tiết một sản phẩm kèm tên danh mục. */
  async findByIdWithCategory(
    id: number
  ): Promise<ProductWithCategory | null> {
    const db = await this.getDb();
    const row = await db.getFirstAsync<ProductWithCategory>(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id = ?`,
      [id]
    );
    return row ?? null;
  }

  /**
   * Tìm kiếm + lọc sản phẩm.
   * - keyword: khớp tên sản phẩm HOẶC tên danh mục (LIKE).
   * - categoryId / minPrice / maxPrice: điều kiện tùy chọn.
   * Tất cả tham số đều dùng prepared statement, chống SQL injection.
   */
  async search(filter: ProductFilter): Promise<ProductWithCategory[]> {
    const clauses: string[] = [];
    const params: SQLiteParam[] = [];

    if (filter.keyword && filter.keyword.trim().length > 0) {
      const like = `%${filter.keyword.trim()}%`;
      clauses.push('(p.name LIKE ? OR c.name LIKE ?)');
      params.push(like, like);
    }
    if (filter.categoryId != null) {
      clauses.push('p.category_id = ?');
      params.push(filter.categoryId);
    }
    if (filter.minPrice != null) {
      clauses.push('p.price >= ?');
      params.push(filter.minPrice);
    }
    if (filter.maxPrice != null) {
      clauses.push('p.price <= ?');
      params.push(filter.maxPrice);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const db = await this.getDb();
    return db.getAllAsync<ProductWithCategory>(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ${where}
       ORDER BY p.id DESC`,
      params
    );
  }

  /** Trừ tồn kho khi đặt hàng (không cho âm). */
  async decrementStock(productId: number, quantity: number): Promise<number> {
    const db = await this.getDb();
    const res = await db.runAsync(
      `UPDATE products SET stock = stock - ?
       WHERE id = ? AND stock >= ?`,
      [quantity, productId, quantity]
    );
    return res.changes;
  }
}

export const ProductRepository = new ProductRepositoryImpl();
