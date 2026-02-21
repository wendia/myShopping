/**
 * Config-Driven Component System Types
 * 配置驱动的组件系统类型定义
 */

// ==================== Base Types ====================

/**
 * 基础配置项
 */
export interface BaseConfigItem {
  /** 唯一标识（可选，用于React key） */
  key?: string;
  /** 自定义样式类名 */
  className?: string;
  /** 是否可见 */
  visible?: boolean;
}

/**
 * 可点击配置项
 */
export interface ClickableConfigItem extends BaseConfigItem {
  /** 点击事件处理 */
  onClick?: () => void;
  /** 跳转路径（替代onClick） */
  navigateTo?: string;
}

// ==================== Page Header Config ====================

/**
 * 头部操作按钮配置
 */
export interface HeaderActionConfig extends ClickableConfigItem {
  /** 图标（emoji或图片） */
  icon: string;
  /** 文字标签 */
  text?: string;
  /** 徽章数量 */
  badge?: number;
  /** 徽章最大显示数量 */
  badgeMax?: number;
}

/**
 * 页面头部配置
 */
export interface PageHeaderConfig extends BaseConfigItem {
  /** 主标题 */
  title?: string;
  /** 副标题 */
  subtitle?: string;
  /** 标题前图标 */
  icon?: string;
  /** 是否显示搜索栏 */
  showSearch?: boolean;
  /** 搜索栏占位符 */
  searchPlaceholder?: string;
  /** 筛选按钮配置 */
  filterButton?: {
    show: boolean;
    icon?: string;
    onClick?: () => void;
  };
  /** 右侧操作按钮 */
  rightActions?: HeaderActionConfig[];
}

// ==================== Loading/Empty State Config ====================

/**
 * 加载状态配置
 */
export interface LoadingStateConfig extends BaseConfigItem {
  /** 加载文字 */
  text?: string;
  /** 是否显示加载动画 */
  showSpinner?: boolean;
  /** 全屏模式 */
  fullPage?: boolean;
}

/**
 * 空状态操作按钮配置
 */
export interface EmptyStateActionConfig {
  /** 按钮文字 */
  text: string;
  /** 点击事件 */
  onClick?: () => void;
  /** 跳转路径 */
  navigateTo?: string;
}

/**
 * 空状态配置
 */
export interface EmptyStateConfig extends BaseConfigItem {
  /** 图标/emoji */
  icon: string;
  /** 主文字 */
  text: string;
  /** 描述文字 */
  description?: string;
  /** 操作按钮 */
  action?: EmptyStateActionConfig;
}

// ==================== Stat Card Config ====================

export type StatCardVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger';
export type StatCardSize = 'small' | 'medium' | 'large';

/**
 * 统计卡片配置
 */
export interface StatCardConfig extends ClickableConfigItem {
  /** 标签文字 */
  label: string;
  /** 数值 */
  value: string | number;
  /** 副文字 */
  subText?: string;
  /** 视觉变体 */
  variant?: StatCardVariant;
  /** 图标 */
  icon?: string;
  /** 尺寸 */
  size?: StatCardSize;
  /** 使用毛玻璃卡片包装 */
  useGlassCard?: boolean;
  /** 渐变背景 */
  gradient?: boolean;
}

/**
 * 统计卡片组配置
 */
export interface StatCardGroupConfig extends BaseConfigItem {
  /** 卡片列表 */
  cards: StatCardConfig[];
  /** 布局方式 */
  layout?: 'stack' | 'row' | 'grid';
  /** 网格列数 */
  gridColumns?: number;
}

// ==================== Filter Config ====================

/**
 * 筛选选项配置
 */
export interface FilterOptionConfig extends BaseConfigItem {
  /** 显示文字 */
  label: string;
  /** 筛选值 */
  value: string;
  /** 图标 */
  icon?: string;
}

/**
 * 筛选组配置
 */
export interface FilterGroupConfig extends BaseConfigItem {
  /** 组标题 */
  title: string;
  /** 筛选选项 */
  options: FilterOptionConfig[];
  /** 当前选中值 */
  selectedValues: string[];
  /** 是否多选 */
  multiSelect?: boolean;
  /** 变更处理 */
  onChange?: (values: string[]) => void;
}

// ==================== Modal Config ====================

/**
 * 模态框按钮配置
 */
export interface ModalButtonConfig extends ClickableConfigItem {
  /** 按钮文字 */
  text: string;
  /** 按钮变体 */
  variant?: 'default' | 'primary' | 'danger';
}

/**
 * 模态框配置
 */
export interface ModalConfig extends BaseConfigItem {
  /** 标题 */
  title: string;
  /** 是否可见 */
  visible: boolean;
  /** 关闭处理 */
  onClose?: () => void;
  /** 底部按钮 */
  footer?: ModalButtonConfig[];
  /** 点击遮罩关闭 */
  closeOnMaskClick?: boolean;
}

// ==================== Tag/Category Config ====================

/**
 * 标签项配置（用于水平滚动标签栏）
 */
export interface TagItemConfig extends ClickableConfigItem {
  /** 显示文字 */
  label: string;
  /** 标签值 */
  value: string;
}

// ==================== Page Layout Config ====================

/**
 * 页面布局配置
 */
export interface PageLayoutConfig {
  /** 页面唯一标识 */
  pageId: string;
  /** 头部配置 */
  header?: PageHeaderConfig;
  /** 加载状态配置 */
  loading?: LoadingStateConfig;
  /** 空状态配置 */
  empty?: EmptyStateConfig;
  /** 统计卡片配置 */
  stats?: StatCardGroupConfig;
  /** 筛选配置 */
  filters?: FilterGroupConfig[];
  /** 标签栏配置 */
  tags?: TagItemConfig[];
  /** 导航路径 */
  navPath?: string;
}
