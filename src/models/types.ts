// 用户角色 (vendor only)
export type UserRole = 'vendor';

// 商品状态
export type ProductStatus = 'onSale' | 'offSale';

// ==================== 用户相关 ====================

export interface User {
  _id: string;
  openid: string;
  role: UserRole;
  nickname: string;
  avatar: string;
  createdAt: Date;
  updatedAt?: Date;
}

export interface UserCreateInput {
  role: UserRole;
  nickname: string;
  avatar?: string;
}

// ==================== 商品相关 ====================

export interface Product {
  _id: string;
  name: string;
  emoji: string;
  price: number;
  stock: number;
  ownerId: string;
  ownerName: string;
  tags: string[];
  status: ProductStatus;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductCreateInput {
  name: string;
  emoji?: string;
  price: number;
  stock: number;
  ownerId: string;
  ownerName: string;
  tags?: string[];
  description?: string;
}

export interface ProductUpdateInput {
  name?: string;
  emoji?: string;
  price?: number;
  stock?: number;
  tags?: string[];
  status?: ProductStatus;
  description?: string;
}

export interface ProductFilter {
  keyword?: string;
  status?: ProductStatus;
  tags?: string[];
  ownerId?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface ProductListResult {
  list: Product[];
  total: number;
  page: number;
  pageSize: number;
}

// ==================== 订单/销售记录 ====================

export interface OrderItem {
  productId: string;
  productName: string;
  emoji: string;
  price: number;
  quantity: number;
  ownerId?: string;
  ownerName?: string;
}

export interface Order {
  _id: string;
  customerId?: string;       // Optional: buyer name/info
  customerName?: string;     // Optional: buyer name for record
  items: OrderItem[];
  totalAmount: number;
  paymentMethod: string;
  note?: string;
  createdAt: Date;
}

export interface OrderCreateInput {
  customerId?: string;
  customerName?: string;
  items: OrderItem[];
  paymentMethod: string;
  note?: string;
}

export interface OrderFilter {
  startDate?: Date;
  endDate?: Date;
  customerId?: string;
}

export interface OrderListResult {
  list: Order[];
  total: number;
  page: number;
  pageSize: number;
}

// ==================== 标签相关 ====================

export interface Tag {
  _id: string;
  name: string;
  color: string;
  ownerId: string;
  createdAt: Date;
}

export interface TagCreateInput {
  name: string;
  color?: string;
  ownerId: string;
}

// ==================== 购物车相关 ====================

export interface CartItem {
  productId: string;
  productName: string;
  emoji: string;
  price: number;
  quantity: number;
  stock: number;
}

export interface Cart {
  items: CartItem[];
  totalAmount: number;
  totalCount: number;
}

// ==================== 数据分析相关 ====================

export interface SalesByDate {
  date: string;
  totalAmount: number;
  orderCount: number;
}

export interface SalesByOwner {
  ownerId: string;
  ownerName: string;
  totalAmount: number;
  orderCount: number;
}

export interface TopProduct {
  productId: string;
  productName: string;
  emoji: string;
  totalQuantity: number;
  totalAmount: number;
}

export interface DashboardData {
  todaySales: number;
  todayOrders: number;
  totalProducts: number;
  lowStockCount: number;
  salesTrend: SalesByDate[];
  topProducts: TopProduct[];
  salesByOwner: SalesByOwner[];
}

export interface AnalyticsFilter {
  startDate: Date;
  endDate: Date;
  groupBy?: 'day' | 'week' | 'month';
}

// ==================== 云函数请求/响应类型 ====================

export interface CloudFunctionRequest<T = any> {
  action: string;
  data: T;
}

export interface CloudFunctionResponse<T = any> {
  code: number;
  data: T;
  message: string;
}

// ==================== 分页参数 ====================

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

// ==================== Excel导入相关 ====================

export interface ExcelProductRow {
  name: string;
  price: number;
  stock: number;
  emoji?: string;
  description?: string;
  tags?: string;
}

export interface ImportResult {
  success: number;
  failed: number;
  errors: string[];
}

// ==================== UI相关类型 ====================

export interface TabBarItem {
  pagePath: string;
  text: string;
  iconPath: string;
  selectedIconPath: string;
}

export interface FilterOption {
  label: string;
  value: string;
}

export interface ToastOptions {
  title: string;
  icon?: 'success' | 'error' | 'loading' | 'none';
  duration?: number;
}
