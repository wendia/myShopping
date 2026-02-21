import { View, Text } from '@tarojs/components';
import { FC, useEffect, useState, useCallback } from 'react';
import Taro from '@tarojs/taro';
import { useUserStore } from '../../store/useUserStore';
import { useCartStore } from '../../store/useCartStore';
import { useProductStore } from '../../store/useProductStore';
import { analyticsService } from '../../services/analyticsService';
import { GlassCard, LoadingState, StatCard } from '../../components';
import { createDashboardStats } from '../../config';
import { DashboardData } from '../../models/types';
import { formatPrice } from '../../utils/request';
import './index.scss';

// Default dashboard data
const defaultDashboard: DashboardData = {
  todaySales: 0,
  todayOrders: 0,
  totalProducts: 0,
  lowStockCount: 0,
  salesTrend: [],
  topProducts: [],
  salesByOwner: [],
};

// Shortcut config
const shortcuts = [
  { icon: '📦', text: '库存管理', url: '/pages/inventory/index' },
  { icon: '🛒', text: '商品列表', url: '/pages/order/index', showBadge: true },
  { icon: '📊', text: '数据分析', url: '/pages/analytics/index' },
];

const IndexPage: FC = () => {
  const user = useUserStore((state) => state.user);
  const initVendor = useUserStore((state) => state.initVendor);
  const totalCount = useCartStore((state) => state.totalCount);
  const products = useProductStore((state) => state.products);
  const fetchProducts = useProductStore((state) => state.fetchProducts);
  const setCurrentOwnerId = useProductStore((state) => state.setCurrentOwnerId);
  const [dashboard, setDashboard] = useState<DashboardData>(defaultDashboard);
  const [isLoading, setIsLoading] = useState(true);
  const [cloudError, setCloudError] = useState(false);

  const getLocalStats = useCallback(() => {
    const onSaleProducts = products.filter(p => p.status === 'onSale');
    const totalProducts = onSaleProducts.length;
    const lowStockCount = onSaleProducts.filter(p => p.stock <= 10).length;
    return { totalProducts, lowStockCount };
  }, [products]);

  const loadDashboard = useCallback(async () => {
    try {
      setIsLoading(true);
      setCloudError(false);
      const data = await analyticsService.getDashboard();
      setDashboard(data);
    } catch (error) {
      console.error('加载仪表盘数据失败:', error);
      setCloudError(true);
      const localStats = getLocalStats();
      setDashboard({
        ...defaultDashboard,
        totalProducts: localStats.totalProducts,
        lowStockCount: localStats.lowStockCount,
      });
    } finally {
      setIsLoading(false);
    }
  }, [getLocalStats]);

  useEffect(() => {
    if (!user) {
      initVendor();
    }
  }, [user, initVendor]);

  useEffect(() => {
    if (user?._id) {
      // Set current owner ID for consistent data filtering
      setCurrentOwnerId(user._id);
      fetchProducts({});
    }
  }, [user?._id, setCurrentOwnerId, fetchProducts]);

  useEffect(() => {
    if (products.length > 0 || !isLoading) {
      loadDashboard();
    }
  }, [loadDashboard, products.length]);

  const navigateTo = (url: string) => {
    // Use reLaunch to ensure proper page initialization
    Taro.reLaunch({ url });
  };

  // Get stat cards config
  const statCards = createDashboardStats(dashboard);

  return (
    <View className="index-page">
      {/* Cloud error notice */}
      {cloudError && (
        <GlassCard className="index-page__cloud-notice" padding="md">
          <Text className="index-page__cloud-notice-title">⚠️ 云开发未配置</Text>
          <Text className="index-page__cloud-notice-text">
            请先部署云函数并创建数据库集合
          </Text>
        </GlassCard>
      )}

      {/* Header welcome */}
      <View className="index-page__header">
        <View className="index-page__welcome">
          <Text className="index-page__greeting">老板好！</Text>
          <Text className="index-page__subtext">今天生意兴隆</Text>
        </View>
        <View className="index-page__avatar">
          <Text className="index-page__avatar-emoji">👔</Text>
        </View>
      </View>

      {/* Quick shortcuts */}
      <View className="index-page__shortcuts">
        {shortcuts.map((shortcut) => (
          <GlassCard
            key={shortcut.url}
            className="index-page__shortcut"
            hoverable
            onClick={() => navigateTo(shortcut.url)}
          >
            <Text className="index-page__shortcut-icon">{shortcut.icon}</Text>
            <Text className="index-page__shortcut-text">{shortcut.text}</Text>
            {shortcut.showBadge && totalCount > 0 && (
              <View className="index-page__badge">{totalCount}</View>
            )}
          </GlassCard>
        ))}
      </View>

      {/* Statistics cards */}
      <View className="index-page__stats">
        <StatCard
          label="今日销售额"
          value={formatPrice(dashboard.todaySales)}
          subText={`共 ${dashboard.todayOrders} 笔订单`}
          variant="primary"
          size="large"
          gradient
        />

        <View className="index-page__stat-row">
          <StatCard
            label="在售商品"
            value={dashboard.totalProducts}
            size="small"
          />
          <StatCard
            label="库存紧张"
            value={dashboard.lowStockCount}
            variant="warning"
            size="small"
          />
        </View>
      </View>

      {/* Top products */}
      {dashboard.topProducts.length > 0 && (
        <View className="index-page__section">
          <View className="index-page__section-header">
            <Text className="index-page__section-title">🔥 热销商品</Text>
          </View>
          <GlassCard className="index-page__top-products">
            {dashboard.topProducts.map((product, index) => (
              <View key={product.productId} className="index-page__top-product">
                <View className="index-page__top-rank">
                  <Text className="index-page__top-rank-text">{index + 1}</Text>
                </View>
                <Text className="index-page__top-emoji">{product.emoji}</Text>
                <View className="index-page__top-info">
                  <Text className="index-page__top-name">{product.productName}</Text>
                  <Text className="index-page__top-sales">销售 {product.totalQuantity} 件</Text>
                </View>
                <Text className="index-page__top-amount">{formatPrice(product.totalAmount)}</Text>
              </View>
            ))}
          </GlassCard>
        </View>
      )}

      {/* Cloud deployment guide */}
      {cloudError && (
        <View className="index-page__section">
          <Text className="index-page__section-title">📖 快速配置指南</Text>
          <GlassCard className="index-page__guide">
            <View className="index-page__guide-item">
              <Text className="index-page__guide-num">1</Text>
              <Text className="index-page__guide-text">点击"云开发"按钮</Text>
            </View>
            <View className="index-page__guide-item">
              <Text className="index-page__guide-num">2</Text>
              <Text className="index-page__guide-text">创建数据库集合: users, products, orders, tags</Text>
            </View>
            <View className="index-page__guide-item">
              <Text className="index-page__guide-num">3</Text>
              <Text className="index-page__guide-text">在云函数目录右键"上传并部署"</Text>
            </View>
          </GlassCard>
        </View>
      )}

      {/* Loading overlay */}
      {isLoading && <LoadingState text="加载中..." />}
    </View>
  );
};

export default IndexPage;
