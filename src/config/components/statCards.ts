import { StatCardConfig, StatCardGroupConfig } from '../types';
import { formatPrice } from '../../utils/request';
import type { DashboardData } from '../../models/types';

/**
 * 创建首页仪表盘统计卡片配置
 */
export function createDashboardStats(dashboard: DashboardData): StatCardConfig[] {
  return [
    {
      key: 'sales',
      label: '今日销售额',
      value: formatPrice(dashboard.todaySales),
      subText: `共 ${dashboard.todayOrders} 笔订单`,
      variant: 'primary',
      size: 'large',
      gradient: true,
    },
    {
      key: 'products',
      label: '在售商品',
      value: dashboard.totalProducts,
      size: 'medium',
    },
    {
      key: 'lowStock',
      label: '库存紧张',
      value: dashboard.lowStockCount,
      variant: 'warning',
      size: 'medium',
    },
  ];
}

/**
 * 创建分析页面统计卡片配置
 */
export function createAnalyticsStats(dashboard: DashboardData): StatCardGroupConfig {
  return {
    key: 'analytics-stats',
    layout: 'stack',
    cards: [
      {
        key: 'sales',
        label: '销售额',
        value: formatPrice(dashboard.todaySales),
        variant: 'primary',
        gradient: true,
        className: 'main',
      },
      {
        key: 'orders-products',
        label: '统计',
        value: '',
        className: 'row',
      },
    ],
  };
}

/**
 * 创建简洁版统计卡片（用于顶部概览）
 */
export function createQuickStats(
  sales: number,
  orders: number
): StatCardConfig[] {
  return [
    {
      key: 'quick-sales',
      label: '销售',
      value: formatPrice(sales),
      variant: 'primary',
      size: 'small',
    },
    {
      key: 'quick-orders',
      label: '订单',
      value: orders,
      size: 'small',
    },
  ];
}
