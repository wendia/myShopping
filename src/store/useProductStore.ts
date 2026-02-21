import { create } from 'zustand';
import Taro from '@tarojs/taro';
import {
  Product,
  ProductFilter,
  ProductListResult,
  PaginationParams,
} from '../models/types';
import { productService } from '../services/productService';

interface ProductState {
  products: Product[];
  currentProduct: Product | null;
  total: number;
  page: number;
  pageSize: number;
  filter: ProductFilter;
  isLoading: boolean;
  error: string | null;
  currentOwnerId: string | null;

  // Actions
  setCurrentOwnerId: (ownerId: string | null) => void;
  fetchProducts: (filter?: ProductFilter, pagination?: PaginationParams) => Promise<void>;
  fetchProduct: (id: string) => Promise<void>;
  addProduct: (product: Parameters<typeof productService.add>[0]) => Promise<Product>;
  updateProduct: (id: string, data: Parameters<typeof productService.update>[1]) => Promise<Product>;
  deleteProduct: (id: string) => Promise<void>;
  toggleStatus: (id: string) => Promise<void>;
  decreaseStock: (productId: string, quantity: number) => void;
  setFilter: (filter: Partial<ProductFilter>) => void;
  resetFilter: () => void;
  clearError: () => void;
}

const defaultFilter: ProductFilter = {
  keyword: '',
  status: undefined,
  tags: [],
  ownerId: undefined,
  minPrice: undefined,
  maxPrice: undefined,
};

// Get cached owner ID from storage
const getCachedOwnerId = (): string | null => {
  try {
    const user = Taro.getStorageSync('user');
    return user?._id || null;
  } catch {
    return null;
  }
};

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  currentProduct: null,
  total: 0,
  page: 1,
  pageSize: 20,
  filter: { ...defaultFilter },
  isLoading: false,
  error: null,
  currentOwnerId: getCachedOwnerId(),

  setCurrentOwnerId: (ownerId) => {
    set({ currentOwnerId: ownerId });
  },

  fetchProducts: async (filter, pagination) => {
    set({ isLoading: true, error: null });

    try {
      // Merge filter with currentOwnerId if available
      const currentOwnerId = get().currentOwnerId;
      const baseFilter: ProductFilter = {
        ...defaultFilter,
        ...(currentOwnerId ? { ownerId: currentOwnerId } : {}),
      };

      const newFilter = filter ? { ...baseFilter, ...filter } : baseFilter;
      const newPagination = pagination || {
        page: get().page,
        pageSize: get().pageSize,
      };

      const result: ProductListResult = await productService.list(
        newFilter,
        newPagination
      );

      set({
        products: result.list,
        total: result.total,
        page: result.page,
        pageSize: result.pageSize,
        filter: newFilter,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || '获取商品列表失败',
      });
    }
  },

  fetchProduct: async (id) => {
    set({ isLoading: true, error: null });

    try {
      const product = await productService.get(id);
      set({
        currentProduct: product,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || '获取商品详情失败',
      });
    }
  },

  addProduct: async (productData) => {
    set({ isLoading: true, error: null });

    try {
      const product = await productService.add(productData);
      const products = [...get().products, product];
      set({
        products,
        total: get().total + 1,
        isLoading: false,
      });
      return product;
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || '添加商品失败',
      });
      throw error;
    }
  },

  updateProduct: async (id, data) => {
    set({ isLoading: true, error: null });

    try {
      const updatedProduct = await productService.update(id, data);
      const products = get().products.map((p) =>
        p._id === id ? updatedProduct : p
      );
      set({
        products,
        currentProduct:
          get().currentProduct?._id === id
            ? updatedProduct
            : get().currentProduct,
        isLoading: false,
      });
      return updatedProduct;
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || '更新商品失败',
      });
      throw error;
    }
  },

  deleteProduct: async (id) => {
    set({ isLoading: true, error: null });

    try {
      await productService.delete(id);
      const products = get().products.filter((p) => p._id !== id);
      set({
        products,
        total: get().total - 1,
        currentProduct:
          get().currentProduct?._id === id ? null : get().currentProduct,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || '删除商品失败',
      });
      throw error;
    }
  },

  toggleStatus: async (id) => {
    try {
      const updatedProduct = await productService.toggleStatus(id);
      const products = get().products.map((p) =>
        p._id === id ? updatedProduct : p
      );
      set({ products });
    } catch (error: any) {
      set({ error: error.message || '切换状态失败' });
      throw error;
    }
  },

  decreaseStock: (productId, quantity) => {
    const products = get().products.map((p) => {
      if (p._id === productId) {
        return { ...p, stock: Math.max(0, p.stock - quantity) };
      }
      return p;
    });
    set({ products });
  },

  setFilter: (filter) => {
    set({ filter: { ...get().filter, ...filter } });
  },

  resetFilter: () => {
    set({ filter: { ...defaultFilter } });
  },

  clearError: () => {
    set({ error: null });
  },
}));
