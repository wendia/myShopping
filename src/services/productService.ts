import { callCloudFunction } from '../utils/request';
import {
  Product,
  ProductCreateInput,
  ProductUpdateInput,
  ProductFilter,
  ProductListResult,
  PaginationParams,
  ImportResult,
  ExcelProductRow,
} from '../models/types';

/**
 * 商品服务
 */
export const productService = {
  /**
   * 获取商品列表
   */
  list: async (
    filter?: ProductFilter,
    pagination?: PaginationParams
  ): Promise<ProductListResult> => {
    const response = await callCloudFunction<ProductListResult>(
      'product',
      'list',
      { filter, pagination }
    );
    return response.data;
  },

  /**
   * 获取商品详情
   */
  get: async (id: string): Promise<Product> => {
    const response = await callCloudFunction<Product>('product', 'get', { id });
    return response.data;
  },

  /**
   * 添加商品
   */
  add: async (data: ProductCreateInput): Promise<Product> => {
    const response = await callCloudFunction<Product>('product', 'add', data);
    return response.data;
  },

  /**
   * 更新商品
   */
  update: async (id: string, data: ProductUpdateInput): Promise<Product> => {
    const response = await callCloudFunction<Product>('product', 'update', {
      id,
      data,
    });
    return response.data;
  },

  /**
   * 删除商品
   */
  delete: async (id: string): Promise<void> => {
    await callCloudFunction<void>('product', 'delete', { id });
  },

  /**
   * 批量添加商品
   */
  batchAdd: async (
    products: ProductCreateInput[]
  ): Promise<ImportResult> => {
    const response = await callCloudFunction<ImportResult>(
      'product',
      'batchAdd',
      { products }
    );
    return response.data;
  },

  /**
   * 切换商品状态
   */
  toggleStatus: async (id: string): Promise<Product> => {
    const response = await callCloudFunction<Product>(
      'product',
      'toggleStatus',
      { id }
    );
    return response.data;
  },

  /**
   * 更新库存
   */
  updateStock: async (
    id: string,
    quantity: number
  ): Promise<Product> => {
    const response = await callCloudFunction<Product>(
      'product',
      'updateStock',
      { id, quantity }
    );
    return response.data;
  },

  /**
   * 从Excel导入商品
   */
  importFromExcel: async (
    products: ExcelProductRow[],
    ownerId: string,
    ownerName: string
  ): Promise<ImportResult> => {
    const formattedProducts: ProductCreateInput[] = products.map((p) => ({
      name: p.name,
      emoji: p.emoji || '📦',
      price: p.price,
      stock: p.stock,
      ownerId,
      ownerName,
      tags: p.tags ? p.tags.split(',').map((t) => t.trim()) : [],
      description: p.description || '',
    }));

    return productService.batchAdd(formattedProducts);
  },

  /**
   * 搜索商品
   */
  search: async (keyword: string): Promise<Product[]> => {
    const response = await callCloudFunction<Product[]>('product', 'search', {
      keyword,
    });
    return response.data;
  },
};
