import { View, Text, Textarea, ScrollView } from '@tarojs/components';
import { FC, useState } from 'react';
import Taro from '@tarojs/taro';
import { useCartStore } from '../../store/useCartStore';
import { orderService } from '../../services/orderService';
import { formatPrice } from '../../utils/request';
import { CartItem } from '../../models/types';
import './index.scss';

interface CartPopupProps {
  visible: boolean;
  onClose: () => void;
  onOrderSuccess: () => void;
}

const PAYMENT_METHODS = [
  { label: '现金', value: 'cash', icon: '💵' },
  { label: '微信', value: 'wechat', icon: '💚' },
  { label: '支付宝', value: 'alipay', icon: '💙' },
  { label: '其他', value: 'other', icon: '💰' },
];

const CartPopup: FC<CartPopupProps> = ({ visible, onClose, onOrderSuccess }) => {
  const { items, totalAmount, totalCount, updateQuantity, removeItem, clearCart } = useCartStore();
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleQuantityChange = (productId: string, delta: number) => {
    const item = items.find(i => i.productId === productId);
    if (item) {
      const newQuantity = item.quantity + delta;
      if (newQuantity <= 0) {
        removeItem(productId);
      } else {
        updateQuantity(productId, newQuantity);
      }
    }
  };

  const handleClearCart = () => {
    Taro.showModal({
      title: '确认清空',
      content: '确定要清空购物车吗？',
      success: (res) => {
        if (res.confirm) {
          clearCart();
        }
      }
    });
  };

  const handleSubmit = async () => {
    if (items.length === 0) {
      Taro.showToast({ title: '购物车是空的', icon: 'none' });
      return;
    }

    setIsSubmitting(true);
    try {
      const orderItems = items.map(item => ({
        productId: item.productId,
        productName: item.productName,
        emoji: item.emoji,
        price: item.price,
        quantity: item.quantity,
      }));

      await orderService.create({
        items: orderItems,
        paymentMethod,
        note: note || undefined,
      });

      Taro.showToast({ title: '下单成功', icon: 'success' });
      clearCart();
      setNote('');
      onOrderSuccess();
      onClose();
    } catch (error) {
      console.error('下单失败:', error);
      Taro.showToast({ title: '下单失败，请重试', icon: 'none' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMaskClick = () => {
    onClose();
  };

  const handleContentClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
  };

  if (!visible) return null;

  return (
    <View className="cart-popup" onClick={handleMaskClick}>
      <View className="cart-popup__mask" />
      <View className="cart-popup__content safe-area-bottom" onClick={handleContentClick}>
        {/* Header */}
        <View className="cart-popup__header">
          <Text className="cart-popup__title">购物车</Text>
          {items.length > 0 && (
            <View className="cart-popup__clear" onClick={handleClearCart}>
              <Text className="cart-popup__clear-text">清空</Text>
            </View>
          )}
        </View>

        {/* Items list */}
        <ScrollView scrollY className="cart-popup__list">
          {items.length === 0 ? (
            <View className="cart-popup__empty">
              <Text className="cart-popup__empty-icon">🛒</Text>
              <Text className="cart-popup__empty-text">购物车是空的</Text>
            </View>
          ) : (
            items.map((item) => (
              <CartItemRow
                key={item.productId}
                item={item}
                onQuantityChange={handleQuantityChange}
              />
            ))
          )}
        </ScrollView>

        {/* Payment method */}
        <View className="cart-popup__payment">
          <Text className="cart-popup__section-title">支付方式</Text>
          <View className="cart-popup__payment-options">
            {PAYMENT_METHODS.map((method) => (
              <View
                key={method.value}
                className={`cart-popup__payment-option ${paymentMethod === method.value ? 'cart-popup__payment-option--active' : ''}`}
                onClick={() => setPaymentMethod(method.value)}
              >
                <Text className="cart-popup__payment-icon">{method.icon}</Text>
                <Text className="cart-popup__payment-label">{method.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Note */}
        <View className="cart-popup__note">
          <Text className="cart-popup__section-title">备注</Text>
          <Textarea
            className="cart-popup__textarea"
            placeholder="选填，如特殊要求等"
            value={note}
            onInput={(e) => setNote(e.detail.value)}
            maxlength={200}
          />
        </View>

        {/* Footer */}
        <View className="cart-popup__footer">
          <View className="cart-popup__total">
            <Text className="cart-popup__total-label">合计</Text>
            <Text className="cart-popup__total-amount">{formatPrice(totalAmount)}</Text>
          </View>
          <View
            className={`cart-popup__submit ${totalCount === 0 || isSubmitting ? 'cart-popup__submit--disabled' : ''}`}
            onClick={handleSubmit}
          >
            <Text className="cart-popup__submit-text">
              {isSubmitting ? '提交中...' : `提交订单 (${totalCount}件)`}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

interface CartItemRowProps {
  item: CartItem;
  onQuantityChange: (productId: string, delta: number) => void;
}

const CartItemRow: FC<CartItemRowProps> = ({ item, onQuantityChange }) => {
  return (
    <View className="cart-item">
      <View className="cart-item__left">
        <Text className="cart-item__emoji">{item.emoji}</Text>
        <View className="cart-item__info">
          <Text className="cart-item__name">{item.productName}</Text>
          <Text className="cart-item__price">{formatPrice(item.price)}</Text>
        </View>
      </View>
      <View className="cart-item__stepper">
        <View
          className="cart-item__stepper-btn cart-item__stepper-btn--minus"
          onClick={() => onQuantityChange(item.productId, -1)}
        >
          <Text className="cart-item__stepper-icon">-</Text>
        </View>
        <Text className="cart-item__stepper-value">{item.quantity}</Text>
        <View
          className={`cart-item__stepper-btn cart-item__stepper-btn--plus ${item.quantity >= item.stock ? 'cart-item__stepper-btn--disabled' : ''}`}
          onClick={() => item.quantity < item.stock && onQuantityChange(item.productId, 1)}
        >
          <Text className="cart-item__stepper-icon">+</Text>
        </View>
      </View>
    </View>
  );
};

export default CartPopup;
