import { create } from 'zustand';
import Taro from '@tarojs/taro';
import { User } from '../models/types';

interface UserState {
  user: User | null;
  isLoggedIn: boolean;
  isLoading: boolean;

  // Actions
  setUser: (user: User | null) => void;
  initVendor: () => void;
  logout: () => void;
  checkLogin: () => Promise<boolean>;
  updateUserInfo: (info: Partial<User>) => void;
}

// Create default vendor user
const createDefaultVendor = (): User => ({
  _id: 'vendor_default',
  openid: 'vendor_openid',
  role: 'vendor',
  nickname: '摊主',
  avatar: '',
  createdAt: new Date(),
});

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  isLoggedIn: false,
  isLoading: true,

  setUser: (user) => {
    set({
      user,
      isLoggedIn: !!user,
      isLoading: false,
    });
    if (user) {
      Taro.setStorageSync('user', user);
    } else {
      Taro.removeStorageSync('user');
    }
  },

  initVendor: () => {
    // Check local storage first
    const cachedUser = Taro.getStorageSync('user');
    if (cachedUser && cachedUser.role === 'vendor') {
      set({
        user: cachedUser,
        isLoggedIn: true,
        isLoading: false,
      });
      return;
    }

    // Auto-create vendor user
    const vendor = createDefaultVendor();
    set({
      user: vendor,
      isLoggedIn: true,
      isLoading: false,
    });
    Taro.setStorageSync('user', vendor);
  },

  logout: () => {
    get().setUser(null);
  },

  checkLogin: async () => {
    set({ isLoading: true });

    // Check local cache
    const cachedUser = Taro.getStorageSync('user');
    if (cachedUser) {
      set({
        user: cachedUser,
        isLoggedIn: true,
        isLoading: false,
      });
      return true;
    }

    // Auto initialize vendor
    get().initVendor();
    return true;
  },

  updateUserInfo: (info) => {
    const currentUser = get().user;
    if (currentUser) {
      const updatedUser = { ...currentUser, ...info };
      get().setUser(updatedUser);
    }
  },
}));
