import { View, Text } from '@tarojs/components';
import { FC, useEffect, useState, useCallback } from 'react';
import Taro from '@tarojs/taro';
import { useProductStore } from '../../store/useProductStore';
import { useCartStore } from '../../store/useCartStore';
import {
  PageHeader,
  LoadingState,
  EmptyState,
  FilterPanel,
  GlassCard,
  ProductCard,
  TabBar as NavBar,
} from '../../components';
import { TAG_FILTER_OPTIONS } from '../../config';
import { Product } from '../../models/types';
import './index.scss';

const ProductsPage: FC = () => {
  const { products, isLoading, fetchProducts, filter, setFilter } = useProductStore();
  const addItem = useCartStore((state) => state.addItem);
  const [keyword, setKeyword] = useState('');
  const [showFilter, setShowFilter] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = useCallback(async () => {
    await fetchProducts({ status: 'onSale' });
  }, [fetchProducts]);

  const handleSearch = useCallback(
    async (value: string) => {
      setKeyword(value);
      await fetchProducts({ ...filter, keyword: value, status: 'onSale' });
    },
    [filter, fetchProducts]
  );

  const handleTagChange = useCallback(
    async (values: string[]) => {
      const tags = values.filter((v) => v !== '');
      setFilter({ tags });
      await fetchProducts({ ...filter, tags, status: 'onSale' });
    },
    [filter, setFilter, fetchProducts]
  );

  const handleAddToCart = (product: Product) => {
    if (product.stock > 0) {
      addItem(product, 1);
    }
  };

  const handleProductClick = (product: Product) => {
    Taro.showModal({
      title: product.name,
      content: `价格: ¥${product.price}\n库存: ${product.stock}\n${product.description || ''}`,
      showCancel: false,
    });
  };

  return (
    <View className="products-page">
      {/* Header */}
      <PageHeader
        icon="🛒"
        title="销售下单"
        subtitle="选择商品添加到购物车"
        showSearch
        searchPlaceholder="搜索商品名称"
        searchValue={keyword}
        onSearchSubmit={handleSearch}
        onSearchChange={setKeyword}
        filterButton={{
          show: true,
          icon: '🔧',
          onClick: () => setShowFilter(!showFilter),
        }}
      />

      {/* Filter panel */}
      {showFilter && (
        <View className="products-page__filters">
          <GlassCard padding="sm">
            <FilterPanel
              title="标签筛选"
              options={TAG_FILTER_OPTIONS.map(opt => ({ label: opt.label, value: opt.value }))}
              selectedValues={filter.tags || []}
              multiSelect
              onChange={handleTagChange}
            />
          </GlassCard>
        </View>
      )}

      {/* Product list */}
      <View className="products-page__list">
        {isLoading ? (
          <LoadingState text="加载中..." />
        ) : products.length === 0 ? (
          <EmptyState icon="📭" text="暂无在售商品" />
        ) : (
          <>
            <View className="products-page__grid">
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  mode="display"
                  onAddToCart={handleAddToCart}
                  onClick={handleProductClick}
                />
              ))}
            </View>
            <View className="products-page__footer">
              <Text className="products-page__footer-text">
                共 {products.length} 件商品
              </Text>
            </View>
          </>
        )}
      </View>

      {/* Navigation Bar */}
      <NavBar currentPath="pages/products/index" />
    </View>
  );
};

export default ProductsPage;
