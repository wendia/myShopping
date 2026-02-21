import { View, ScrollView } from '@tarojs/components';
import { FC, useEffect, useState, useCallback } from 'react';
import { useProductStore } from '../../store/useProductStore';
import { useCartStore } from '../../store/useCartStore';
import { useUserStore } from '../../store/useUserStore';
import {
  PageHeader,
  LoadingState,
  EmptyState,
  ProductCard,
  CartBar,
  CartPopup,
} from '../../components';
import { TAG_FILTER_OPTIONS } from '../../config';
import { Product } from '../../models/types';
import { TagItemConfig } from '../../config/types';
import './index.scss';

const OrderPage: FC = () => {
  const user = useUserStore((state) => state.user);
  const initVendor = useUserStore((state) => state.initVendor);
  const { products, isLoading, fetchProducts, setCurrentOwnerId } = useProductStore();
  const { addItem, removeItem, getItemQuantity, loadCart, totalCount } = useCartStore();
  const [keyword, setKeyword] = useState('');
  const [activeTag, setActiveTag] = useState('');
  const [showCartPopup, setShowCartPopup] = useState(false);

  useEffect(() => {
    if (!user) {
      initVendor();
    }
  }, [user, initVendor]);

  useEffect(() => {
    if (user?._id) {
      setCurrentOwnerId(user._id);
      loadCart();
      loadProducts();
    }
  }, [user?._id, setCurrentOwnerId]);

  const loadProducts = useCallback(async () => {
    await fetchProducts({ status: 'onSale' });
  }, [fetchProducts]);

  const handleSearch = useCallback(
    async (value: string) => {
      setKeyword(value);
      if (!activeTag) {
        await fetchProducts({ keyword: value, status: 'onSale' });
      } else {
        await fetchProducts({ keyword: value, tags: [activeTag], status: 'onSale' });
      }
    },
    [activeTag, fetchProducts]
  );

  const handleTagChange = useCallback(
    async (tag: string) => {
      setActiveTag(tag);
      if (!tag) {
        await fetchProducts({ keyword, status: 'onSale' });
      } else {
        await fetchProducts({ keyword, tags: [tag], status: 'onSale' });
      }
    },
    [keyword, fetchProducts]
  );

  const handleAddToCart = (product: Product) => {
    if (product.stock > 0) {
      addItem(product, 1, false);
    }
  };

  const handleRemoveFromCart = (productId: string) => {
    const currentQty = getItemQuantity(productId);
    if (currentQty > 1) {
      const { updateQuantity } = useCartStore.getState();
      updateQuantity(productId, currentQty - 1);
    } else {
      removeItem(productId);
    }
  };

  const handleCartClick = () => {
    setShowCartPopup(true);
  };

  const handleOrderSuccess = () => {
    loadProducts();
  };

  // Filter products by active tag
  const filteredProducts = !activeTag
    ? products
    : products.filter(p => p.tags?.includes(activeTag));

  // Convert filter options to tag config
  const tagConfigs: TagItemConfig[] = TAG_FILTER_OPTIONS.map(opt => ({
    key: opt.key,
    label: opt.label,
    value: opt.value,
  }));

  return (
    <View className="order-page">
      {/* Header with search and cart icon in same row */}
      <PageHeader
        showSearch
        searchPlaceholder="搜索商品"
        searchValue={keyword}
        onSearchChange={setKeyword}
        onSearchSubmit={handleSearch}
        tags={tagConfigs}
        activeTag={activeTag}
        onTagChange={handleTagChange}
        rightActions={[{
          key: 'cart',
          icon: '🛒',
          badge: totalCount,
          badgeMax: 99,
          onClick: handleCartClick,
        }]}
      />

      {/* Product list */}
      <ScrollView scrollY className="order-page__content">
        {isLoading ? (
          <LoadingState text="加载中..." />
        ) : filteredProducts.length === 0 ? (
          <EmptyState icon="📭" text="暂无商品" />
        ) : (
          <View className="order-page__list">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                mode="order"
                cartQuantity={getItemQuantity(product._id)}
                onAddToCart={handleAddToCart}
                onRemoveFromCart={handleRemoveFromCart}
              />
            ))}
          </View>
        )}

        {/* Bottom padding for CartBar */}
        <View className="order-page__bottom-padding" />
      </ScrollView>

      {/* Cart bar */}
      <CartBar
        onCartClick={handleCartClick}
        onCheckout={() => setShowCartPopup(true)}
      />

      {/* Cart popup */}
      <CartPopup
        visible={showCartPopup}
        onClose={() => setShowCartPopup(false)}
        onOrderSuccess={handleOrderSuccess}
      />
    </View>
  );
};

export default OrderPage;
