import { callCloudFunction } from '../utils/request';
import {
  Order,
  OrderCreateInput,
  OrderFilter,
  OrderListResult,
  PaginationParams,
} from '../models/types';

/**
 * 订单服务
 */
export const orderService = {
  /**
   * 创建订单/销售记录
   */
  create: async (data: OrderCreateInput): Promise<Order> => {
    const response = await callCloudFunction<Order>('order', 'create', data);
    return response.data;
  },

  /**
   * 获取订单列表
   */
  list: async (
    filter?: OrderFilter,
    pagination?: PaginationParams
  ): Promise<OrderListResult> => {
    const response = await callCloudFunction<OrderListResult>(
      'order',
      'list',
      { filter, pagination }
    );
    return response.data;
  },

  /**
   * 获取订单详情
   */
  get: async (id: string): Promise<Order> => {
    const response = await callCloudFunction<Order>('order', 'get', { id });
    return response.data;
  },

  /**
   * 按日期查询订单
   */
  getByDate: async (date: string): Promise<Order[]> => {
    const response = await callCloudFunction<Order[]>('order', 'getByDate', {
      date,
    });
    return response.data;
  },

  /**
   * 获取今日订单
   */
  getTodayOrders: async (): Promise<Order[]> => {
    const response = await callCloudFunction<Order[]>(
      'order',
      'getTodayOrders',
      {}
    );
    return response.data;
  },

  /**
   * 删除订单
   */
  delete: async (id: string): Promise<void> => {
    await callCloudFunction<void>('order', 'delete', { id });
  },
};
