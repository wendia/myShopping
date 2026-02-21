import { View, Text } from '@tarojs/components';
import { FC, useEffect, useState } from 'react';
import { GlassCard, TabBar as NavBar } from '../../components';
import { analyticsService } from '../../services/analyticsService';
import { DashboardData, AnalyticsFilter, SalesByDate } from '../../models/types';
import { formatPrice } from '../../utils/request';
import './index.scss';

type TimeRange = 'today' | 'week' | 'month';

const AnalyticsPage: FC = () => {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<TimeRange>('week');
  const [salesData, setSalesData] = useState<SalesByDate[]>([]);

  const timeRangeOptions: { label: string; value: TimeRange }[] = [
    { label: '今日', value: 'today' },
    { label: '本周', value: 'week' },
    { label: '本月', value: 'month' },
  ];

  useEffect(() => {
    loadData();
  }, [timeRange]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const dashboardData = await analyticsService.getDashboard();
      setDashboard(dashboardData);
      setSalesData(dashboardData.salesTrend);
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getMaxAmount = () => {
    if (!salesData || salesData.length === 0) return 1000;
    return Math.max(...salesData.map((d) => d.totalAmount), 1000);
  };

  const getBarHeight = (amount: number) => {
    const max = getMaxAmount();
    return Math.max((amount / max) * 100, 5);
  };

  return (
    <View className="analytics-page">
      {/* 时间范围选择 */}
      <View className="analytics-page__tabs">
        {timeRangeOptions.map((option) => (
          <View
            key={option.value}
            className={`analytics-page__tab ${timeRange === option.value ? 'analytics-page__tab--active' : ''}`}
            onClick={() => setTimeRange(option.value)}
          >
            <Text className="analytics-page__tab-text">{option.label}</Text>
          </View>
        ))}
      </View>

      {isLoading ? (
        <View className="analytics-page__loading">
          <Text className="analytics-page__loading-text">加载中...</Text>
        </View>
      ) : dashboard ? (
        <>
          {/* 核心指标 */}
          <View className="analytics-page__stats">
            <GlassCard className="analytics-page__stat-card analytics-page__stat-card--main">
              <Text className="analytics-page__stat-label">销售额</Text>
              <Text className="analytics-page__stat-value analytics-page__stat-value--primary">
                {formatPrice(dashboard.todaySales)}
              </Text>
            </GlassCard>

            <View className="analytics-page__stat-row">
              <GlassCard className="analytics-page__stat-card">
                <Text className="analytics-page__stat-label">订单数</Text>
                <Text className="analytics-page__stat-value">{dashboard.todayOrders}</Text>
              </GlassCard>
              <GlassCard className="analytics-page__stat-card">
                <Text className="analytics-page__stat-label">在售商品</Text>
                <Text className="analytics-page__stat-value">{dashboard.totalProducts}</Text>
              </GlassCard>
            </View>
          </View>

          {/* 销售趋势 */}
          <View className="analytics-page__section">
            <Text className="analytics-page__section-title">📈 销售趋势</Text>
            <GlassCard className="analytics-page__chart">
              <View className="analytics-page__chart-bars">
                {salesData.map((item, index) => (
                  <View key={index} className="analytics-page__bar-item">
                    <View
                      className="analytics-page__bar"
                      style={{ height: `${getBarHeight(item.totalAmount)}%` }}
                    >
                      <View className="analytics-page__bar-inner" />
                    </View>
                    <Text className="analytics-page__bar-label">
                      {item.date.slice(-5)}
                    </Text>
                  </View>
                ))}
              </View>
              {salesData.length === 0 && (
                <View className="analytics-page__chart-empty">
                  <Text className="analytics-page__chart-empty-text">暂无数据</Text>
                </View>
              )}
            </GlassCard>
          </View>

          {/* 热销商品 */}
          {dashboard.topProducts.length > 0 && (
            <View className="analytics-page__section">
              <Text className="analytics-page__section-title">🔥 热销排行</Text>
              <GlassCard className="analytics-page__ranking">
                {dashboard.topProducts.map((product, index) => (
                  <View key={product.productId} className="analytics-page__rank-item">
                    <View
                      className={`analytics-page__rank-badge ${index < 3 ? `analytics-page__rank-badge--${index + 1}` : ''}`}
                    >
                      <Text className="analytics-page__rank-num">{index + 1}</Text>
                    </View>
                    <Text className="analytics-page__rank-emoji">{product.emoji}</Text>
                    <View className="analytics-page__rank-info">
                      <Text className="analytics-page__rank-name">{product.productName}</Text>
                      <Text className="analytics-page__rank-sales">
                        销量 {product.totalQuantity}
                      </Text>
                    </View>
                    <Text className="analytics-page__rank-amount">
                      {formatPrice(product.totalAmount)}
                    </Text>
                  </View>
                ))}
              </GlassCard>
            </View>
          )}

          {/* 按所属人销售 */}
          {dashboard.salesByOwner && dashboard.salesByOwner.length > 0 && (
            <View className="analytics-page__section">
              <Text className="analytics-page__section-title">👥 销售分布</Text>
              <GlassCard className="analytics-page__distribution">
                {dashboard.salesByOwner.map((owner, index) => {
                  const totalAmount = dashboard.salesByOwner.reduce(
                    (sum, o) => sum + o.totalAmount,
                    0
                  );
                  const percentage =
                    totalAmount > 0 ? (owner.totalAmount / totalAmount) * 100 : 0;

                  return (
                    <View key={owner.ownerId} className="analytics-page__dist-item">
                      <View className="analytics-page__dist-header">
                        <Text className="analytics-page__dist-name">{owner.ownerName}</Text>
                        <Text className="analytics-page__dist-amount">
                          {formatPrice(owner.totalAmount)}
                        </Text>
                      </View>
                      <View className="analytics-page__dist-bar">
                        <View
                          className="analytics-page__dist-fill"
                          style={{ width: `${percentage}%` }}
                        />
                      </View>
                      <Text className="analytics-page__dist-percent">
                        {percentage.toFixed(1)}%
                      </Text>
                    </View>
                  );
                })}
              </GlassCard>
            </View>
          )}

          {/* 库存预警 */}
          {dashboard.lowStockCount > 0 && (
            <View className="analytics-page__section">
              <Text className="analytics-page__section-title">⚠️ 库存预警</Text>
              <GlassCard className="analytics-page__warning">
                <View className="analytics-page__warning-content">
                  <Text className="analytics-page__warning-icon">📦</Text>
                  <View className="analytics-page__warning-info">
                    <Text className="analytics-page__warning-title">
                      {dashboard.lowStockCount} 件商品库存紧张
                    </Text>
                    <Text className="analytics-page__warning-desc">
                      请及时补充库存以避免缺货
                    </Text>
                  </View>
                </View>
              </GlassCard>
            </View>
          )}
        </>
      ) : (
        <View className="analytics-page__empty">
          <Text className="analytics-page__empty-icon">📊</Text>
          <Text className="analytics-page__empty-text">暂无数据</Text>
        </View>
      )}

      {/* Navigation Bar */}
      <NavBar currentPath="pages/analytics/index" />
    </View>
  );
};

export default AnalyticsPage;
