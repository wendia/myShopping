import { create } from 'zustand';
import Taro from '@tarojs/taro';
import { CartItem, Product } from '../models/types';

interface CartState {
  items: CartItem[];
  totalAmount: number;
  totalCount: number;

  // Actions
  addItem: (product: Product, quantity?: number, showToast?: boolean) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getItemByProductId: (productId: string) => CartItem | undefined;
  getItemQuantity: (productId: string) => number;
  loadCart: () => void;
  saveCart: () => void;
}

const calculateTotals = (items: CartItem[]) => {
  const totalAmount = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  return { totalAmount, totalCount };
};

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  totalAmount: 0,
  totalCount: 0,

  addItem: (product, quantity = 1, showToast = true) => {
    const items = [...get().items];
    const existingIndex = items.findIndex(
      (item) => item.productId === product._id
    );

    if (existingIndex >= 0) {
      const existingItem = items[existingIndex];
      const newQuantity = Math.min(
        existingItem.quantity + quantity,
        product.stock
      );
      items[existingIndex] = {
        ...existingItem,
        quantity: newQuantity,
      };
    } else {
      items.push({
        productId: product._id,
        productName: product.name,
        emoji: product.emoji,
        price: product.price,
        quantity: Math.min(quantity, product.stock),
        stock: product.stock,
      });
    }

    const totals = calculateTotals(items);
    set({ items, ...totals });
    get().saveCart();

    if (showToast) {
      Taro.showToast({
        title: '已加入购物车',
        icon: 'success',
        duration: 1500,
      });
    }
  },

  removeItem: (productId) => {
    const items = get().items.filter((item) => item.productId !== productId);
    const totals = calculateTotals(items);
    set({ items, ...totals });
    get().saveCart();
  },

  updateQuantity: (productId, quantity) => {
    const items = get().items.map((item) => {
      if (item.productId === productId) {
        return {
          ...item,
          quantity: Math.max(0, Math.min(quantity, item.stock)),
        };
      }
      return item;
    }).filter((item) => item.quantity > 0);

    const totals = calculateTotals(items);
    set({ items, ...totals });
    get().saveCart();
  },

  clearCart: () => {
    set({ items: [], totalAmount: 0, totalCount: 0 });
    get().saveCart();
  },

  getItemByProductId: (productId) => {
    return get().items.find((item) => item.productId === productId);
  },

  getItemQuantity: (productId) => {
    const item = get().items.find((item) => item.productId === productId);
    return item ? item.quantity : 0;
  },

  loadCart: () => {
    try {
      const savedCart = Taro.getStorageSync('cart');
      if (savedCart) {
        const items = JSON.parse(savedCart);
        const totals = calculateTotals(items);
        set({ items, ...totals });
      }
    } catch (error) {
      console.error('加载购物车失败:', error);
    }
  },

  saveCart: () => {
    try {
      Taro.setStorageSync('cart', JSON.stringify(get().items));
    } catch (error) {
      console.error('保存购物车失败:', error);
    }
  },
}));
