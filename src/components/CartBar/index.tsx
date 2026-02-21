import { View, Text } from '@tarojs/components';
import { FC } from 'react';
import Taro from '@tarojs/taro';
import { useCartStore } from '../../store/useCartStore';
import { formatPrice } from '../../utils/request';
import './index.scss';

interface CartBarProps {
  onCartClick: () => void;
  onCheckout: () => void;
}

const CartBar: FC<CartBarProps> = ({ onCartClick, onCheckout }) => {
  const { items, totalAmount, totalCount } = useCartStore();

  const handleCartClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    onCartClick();
  };

  const handleCheckout = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    if (totalCount > 0) {
      onCheckout();
    }
  };

  return (
    <View className="cart-bar safe-area-bottom">
      <View className="cart-bar__left" onClick={handleCartClick}>
        <View className="cart-bar__icon-wrapper">
          <Text className="cart-bar__icon">🛒</Text>
          {totalCount > 0 && (
            <View className="cart-bar__badge">
              <Text className="cart-bar__badge-text">
                {totalCount > 99 ? '99+' : totalCount}
              </Text>
            </View>
          )}
        </View>
        <View className="cart-bar__info">
          {totalCount > 0 ? (
            <>
              <Text className="cart-bar__count">已选 {totalCount} 件</Text>
              <Text className="cart-bar__amount">{formatPrice(totalAmount)}</Text>
            </>
          ) : (
            <Text className="cart-bar__empty">购物车是空的</Text>
          )}
        </View>
      </View>
      <View
        className={`cart-bar__checkout ${totalCount === 0 ? 'cart-bar__checkout--disabled' : ''}`}
        onClick={handleCheckout}
      >
        <Text className="cart-bar__checkout-text">去结算</Text>
      </View>
    </View>
  );
};

export default CartBar;
