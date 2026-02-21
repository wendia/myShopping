import { View, Text, Input } from '@tarojs/components';
import { FC, useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { useCartStore } from '../../store/useCartStore';
import { useProductStore } from '../../store/useProductStore';
import { useUserStore } from '../../store/useUserStore';
import { orderService } from '../../services/orderService';
import { GlassCard, TabBar as NavBar } from '../../components';
import { CartItem } from '../../models/types';
import { formatPrice, showSuccess, showError, showConfirm } from '../../utils/request';
import './index.scss';

const CartPage: FC = () => {
  const user = useUserStore((state) => state.user);
  const { items, totalAmount, totalCount, updateQuantity, removeItem, clearCart } =
    useCartStore();
  const decreaseStock = useProductStore((state) => state.decreaseStock);
  const [isLoading, setIsLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [note, setNote] = useState('');

  const paymentOptions = [
    { label: '现金', value: 'cash', icon: '💵' },
    { label: '微信', value: 'wechat', icon: '📱' },
    { label: '支付宝', value: 'alipay', icon: '💙' },
    { label: '其他', value: 'other', icon: '💳' },
  ];

  const handleQuantityChange = (productId: string, delta: number) => {
    const item = items.find((i) => i.productId === productId);
    if (item) {
      const newQuantity = item.quantity + delta;
      if (newQuantity <= 0) {
        handleRemoveItem(productId);
      } else {
        updateQuantity(productId, newQuantity);
      }
    }
  };

  const handleRemoveItem = async (productId: string) => {
    const confirmed = await showConfirm('确认移除', '确定要从购物车移除该商品吗？');
    if (confirmed) {
      removeItem(productId);
    }
  };

  const handleClearCart = async () => {
    const confirmed = await showConfirm('清空购物车', '确定要清空购物车吗？');
    if (confirmed) {
      clearCart();
      setNote('');
    }
  };

  const handleSubmit = async () => {
    if (items.length === 0) {
      showError('购物车为空');
      return;
    }

    const confirmed = await showConfirm(
      '确认销售',
      `总计: ${formatPrice(totalAmount)}`
    );

    if (!confirmed) return;

    setIsLoading(true);
    try {
      await orderService.create({
        items: items.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          emoji: item.emoji,
          price: item.price,
          quantity: item.quantity,
        })),
        customerId: user?._id,
        customerName: user?.nickname,
        paymentMethod,
        note,
      });

      // Decrease stock locally
      items.forEach((item) => {
        decreaseStock(item.productId, item.quantity);
      });

      showSuccess('订单创建成功');
      clearCart();
      setNote('');
    } catch (error: any) {
      // Cloud function failed - try local mode
      console.log('云函数调用失败，使用本地模式:', error);

      // Still decrease stock locally for demo mode
      items.forEach((item) => {
        decreaseStock(item.productId, item.quantity);
      });

      showSuccess('订单创建成功(本地模式)');
      clearCart();
      setNote('');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="cart-page">
      {items.length === 0 ? (
        <View className="cart-page__empty">
          <Text className="cart-page__empty-icon">🛒</Text>
          <Text className="cart-page__empty-text">购物车是空的</Text>
          <View
            className="cart-page__empty-btn"
            onClick={() => Taro.reLaunch({ url: '/pages/order/index' })}
          >
            <Text className="cart-page__empty-btn-text">去逛逛</Text>
          </View>
        </View>
      ) : (
        <>
          {/* 购物车列表 */}
          <View className="cart-page__list">
            <View className="cart-page__header">
              <Text className="cart-page__title">购物车 ({totalCount})</Text>
              <Text className="cart-page__clear" onClick={handleClearCart}>
                清空
              </Text>
            </View>

            {items.map((item) => (
              <GlassCard key={item.productId} className="cart-page__item" padding="md">
                <View className="cart-page__item-content">
                  <Text className="cart-page__item-emoji">{item.emoji}</Text>
                  <View className="cart-page__item-info">
                    <Text className="cart-page__item-name">{item.productName}</Text>
                    <Text className="cart-page__item-price">
                      {formatPrice(item.price)}
                    </Text>
                  </View>
                  <View className="cart-page__item-actions">
                    <View
                      className="cart-page__qty-btn"
                      onClick={() => handleQuantityChange(item.productId, -1)}
                    >
                      <Text className="cart-page__qty-icon">-</Text>
                    </View>
                    <Text className="cart-page__qty-num">{item.quantity}</Text>
                    <View
                      className={`cart-page__qty-btn ${item.quantity >= item.stock ? 'cart-page__qty-btn--disabled' : ''}`}
                      onClick={() => handleQuantityChange(item.productId, 1)}
                    >
                      <Text className="cart-page__qty-icon">+</Text>
                    </View>
                  </View>
                </View>
                <View className="cart-page__item-subtotal">
                  <Text className="cart-page__item-subtotal-label">小计</Text>
                  <Text className="cart-page__item-subtotal-value">
                    {formatPrice(item.price * item.quantity)}
                  </Text>
                </View>
              </GlassCard>
            ))}
          </View>

          {/* 支付方式 */}
          <View className="cart-page__payment">
            <Text className="cart-page__section-title">支付方式</Text>
            <View className="cart-page__payment-options">
              {paymentOptions.map((option) => (
                <View
                  key={option.value}
                  className={`cart-page__payment-option ${paymentMethod === option.value ? 'cart-page__payment-option--selected' : ''}`}
                  onClick={() => setPaymentMethod(option.value)}
                >
                  <Text className="cart-page__payment-icon">{option.icon}</Text>
                  <Text className="cart-page__payment-label">{option.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 备注 */}
          <View className="cart-page__note">
            <Text className="cart-page__section-title">备注</Text>
            <Input
              className="cart-page__note-input"
              placeholder="添加备注信息..."
              value={note}
              onInput={(e) => setNote(e.detail.value)}
            />
          </View>

          {/* 结算栏 */}
          <View className="cart-page__footer safe-area-bottom">
            <View className="cart-page__total">
              <Text className="cart-page__total-label">合计</Text>
              <Text className="cart-page__total-value">{formatPrice(totalAmount)}</Text>
            </View>
            <View
              className={`cart-page__submit-btn ${isLoading ? 'cart-page__submit-btn--loading' : ''}`}
              onClick={() => !isLoading && handleSubmit()}
            >
              <Text className="cart-page__submit-text">
                {isLoading ? '提交中...' : '结算'}
              </Text>
            </View>
          </View>
        </>
      )}

      {/* Navigation Bar */}
      <NavBar currentPath="pages/cart/index" />
    </View>
  );
};

export default CartPage;
