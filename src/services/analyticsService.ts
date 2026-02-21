import { callCloudFunction } from '../utils/request';
import {
  DashboardData,
  AnalyticsFilter,
  SalesByDate,
  SalesByOwner,
  TopProduct,
} from '../models/types';

/**
 * 数据分析服务
 */
export const analyticsService = {
  /**
   * 获取仪表盘数据
   */
  getDashboard: async (): Promise<DashboardData> => {
    const response = await callCloudFunction<DashboardData>(
      'analytics',
      'getDashboard',
      {}
    );
    return response.data;
  },

  /**
   * 按时间统计销售
   */
  salesByDate: async (filter: AnalyticsFilter): Promise<SalesByDate[]> => {
    const response = await callCloudFunction<SalesByDate[]>(
      'analytics',
      'salesByDate',
      { filter }
    );
    return response.data;
  },

  /**
   * 按所属人统计销售
   */
  salesByOwner: async (filter: AnalyticsFilter): Promise<SalesByOwner[]> => {
    const response = await callCloudFunction<SalesByOwner[]>(
      'analytics',
      'salesByOwner',
      { filter }
    );
    return response.data;
  },

  /**
   * 获取热销商品
   */
  getTopProducts: async (
    filter: AnalyticsFilter,
    limit?: number
  ): Promise<TopProduct[]> => {
    const response = await callCloudFunction<TopProduct[]>(
      'analytics',
      'getTopProducts',
      { filter, limit }
    );
    return response.data;
  },

  /**
   * 获取今日销售统计
   */
  getTodayStats: async (): Promise<{
    totalAmount: number;
    orderCount: number;
  }> => {
    const response = await callCloudFunction<{
      totalAmount: number;
      orderCount: number;
    }>('analytics', 'getTodayStats', {});
    return response.data;
  },
};
