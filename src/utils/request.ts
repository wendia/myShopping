import Taro from '@tarojs/taro';
import { CloudFunctionResponse } from '../models/types';

/**
 * 云函数调用封装
 * @param name 云函数名称
 * @param action 操作类型
 * @param data 请求数据
 */
export const callCloudFunction = async <T = any, D = any>(
  name: string,
  action: string,
  data?: D
): Promise<CloudFunctionResponse<T>> => {
  try {
    const result = await Taro.cloud.callFunction({
      name,
      data: {
        action,
        data,
      },
    });

    const response = result.result as CloudFunctionResponse<T>;

    if (response.code !== 0) {
      throw new Error(response.message || '请求失败');
    }

    return response;
  } catch (error: any) {
    console.error(`云函数 ${name}.${action} 调用失败:`, error);
    throw error;
  }
};

/**
 * 显示加载提示
 */
export const showLoading = (title: string = '加载中...') => {
  Taro.showLoading({
    title,
    mask: true,
  });
};

/**
 * 隐藏加载提示
 */
export const hideLoading = () => {
  Taro.hideLoading();
};

/**
 * 显示成功提示
 */
export const showSuccess = (title: string) => {
  Taro.showToast({
    title,
    icon: 'success',
    duration: 2000,
  });
};

/**
 * 显示错误提示
 */
export const showError = (title: string) => {
  Taro.showToast({
    title,
    icon: 'error',
    duration: 2000,
  });
};

/**
 * 显示普通提示
 */
export const showInfo = (title: string) => {
  Taro.showToast({
    title,
    icon: 'none',
    duration: 2000,
  });
};

/**
 * 确认对话框
 */
export const showConfirm = (
  title: string,
  content: string
): Promise<boolean> => {
  return new Promise((resolve) => {
    Taro.showModal({
      title,
      content,
      success: (res) => {
        resolve(res.confirm);
      },
      fail: () => {
        resolve(false);
      },
    });
  });
};

/**
 * 格式化金额
 */
export const formatPrice = (price: number): string => {
  return `¥${price.toFixed(2)}`;
};

/**
 * 格式化日期
 */
export const formatDate = (date: Date | string, format: string = 'YYYY-MM-DD'): string => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
};

/**
 * 获取今天的日期范围
 */
export const getTodayRange = (): { start: Date; end: Date } => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
  return { start, end };
};

/**
 * 获取本周的日期范围
 */
export const getWeekRange = (): { start: Date; end: Date } => {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek, 0, 0, 0);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (6 - dayOfWeek), 23, 59, 59);
  return { start, end };
};

/**
 * 获取本月的日期范围
 */
export const getMonthRange = (): { start: Date; end: Date } => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  return { start, end };
};

/**
 * 防抖函数
 */
export const debounce = <T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timer: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timer) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      fn(...args);
      timer = null;
    }, delay);
  };
};

/**
 * 节流函数
 */
export const throttle = <T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let lastTime = 0;
  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastTime >= delay) {
      fn(...args);
      lastTime = now;
    }
  };
};
