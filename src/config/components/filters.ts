import { FilterOptionConfig } from '../types';

/**
 * 通用标签筛选选项 - 用于商品列表、订单页面
 */
export const TAG_FILTER_OPTIONS: FilterOptionConfig[] = [
  { key: 'all', label: '全部', value: '' },
  { key: 'hot', label: '热销', value: '热销' },
  { key: 'new', label: '新品', value: '新品' },
  { key: 'sale', label: '优惠', value: '优惠' },
];

/**
 * 状态筛选选项 - 用于库存管理
 */
export const STATUS_FILTER_OPTIONS: FilterOptionConfig[] = [
  { key: 'all', label: '全部', value: '' },
  { key: 'onSale', label: '在售', value: 'onSale' },
  { key: 'offSale', label: '已下架', value: 'offSale' },
];

/**
 * 价格排序选项
 */
export const SORT_FILTER_OPTIONS: FilterOptionConfig[] = [
  { key: 'default', label: '默认', value: '' },
  { key: 'priceAsc', label: '价格升序', value: 'price_asc' },
  { key: 'priceDesc', label: '价格降序', value: 'price_desc' },
];

/**
 * 时间范围选项 - 用于数据分析
 */
export const TIME_RANGE_OPTIONS: FilterOptionConfig[] = [
  { key: 'today', label: '今日', value: 'today' },
  { key: 'week', label: '本周', value: 'week' },
  { key: 'month', label: '本月', value: 'month' },
];

/**
 * 支付方式选项
 */
export const PAYMENT_OPTIONS: FilterOptionConfig[] = [
  { key: 'cash', label: '现金', value: 'cash', icon: '💵' },
  { key: 'wechat', label: '微信', value: 'wechat', icon: '💚' },
  { key: 'alipay', label: '支付宝', value: 'alipay', icon: '💙' },
  { key: 'other', label: '其他', value: 'other', icon: '💳' },
];
