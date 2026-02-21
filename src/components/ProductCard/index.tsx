import { View, Text, Image } from '@tarojs/components';
import { FC } from 'react';
import { Product } from '../../models/types';
import { formatPrice } from '../../utils/request';
import './index.scss';

interface ProductCardProps {
  product: Product;
  mode?: 'display' | 'manage' | 'order';
  showOwner?: boolean;
  cartQuantity?: number;
  onAddToCart?: (product: Product) => void;
  onRemoveFromCart?: (productId: string) => void;
  onEdit?: (product: Product) => void;
  onToggleStatus?: (product: Product) => void;
  onClick?: (product: Product) => void;
  onDelete?: (product: Product) => void;
}

type ClickEvent = { stopPropagation: () => void };

const ProductCard: FC<ProductCardProps> = ({
  product,
  mode = 'display',
  showOwner = false,
  cartQuantity = 0,
  onAddToCart,
  onRemoveFromCart,
  onEdit,
  onToggleStatus,
  onClick,
  onDelete
}) => {
  const handleAddToCart = (e: ClickEvent) => {
    e.stopPropagation();
    if (product.stock > 0 && onAddToCart) {
      onAddToCart(product);
    }
  };

  const handleRemoveFromCart = (e: ClickEvent) => {
    e.stopPropagation();
    onRemoveFromCart?.(product._id);
  };

  const handleIncrease = (e: ClickEvent) => {
    e.stopPropagation();
    if (cartQuantity < product.stock && onAddToCart) {
      onAddToCart(product);
    }
  };

  const handleDecrease = (e: ClickEvent) => {
    e.stopPropagation();
    if (cartQuantity > 0 && onRemoveFromCart) {
      onRemoveFromCart(product._id);
    }
  };

  const handleEdit = (e: ClickEvent) => {
    e.stopPropagation();
    onEdit?.(product);
  };

  const handleToggleStatus = (e: ClickEvent) => {
    e.stopPropagation();
    onToggleStatus?.(product);
  };

  const handleDelete = (e: ClickEvent) => {
    e.stopPropagation();
    onDelete?.(product);
  }

  return (
    <View
      className={`product-card ${product.status === 'offSale' ? 'product-card--off' : ''}`}
      onClick={() => onClick?.(product)}
    >
      <View className="product-card__header">
        <View className="product-card__emoji">{product.emoji}</View>
        {product.stock <= 5 && product.stock > 0 && (
          <View className="product-card__badge product-card__badge--warning">
            库存紧张
          </View>
        )}
        {product.stock === 0 && (
          <View className="product-card__badge product-card__badge--danger">
            缺货
          </View>
        )}
        {product.status === 'offSale' && (
          <View className="product-card__badge product-card__badge--secondary">
            已下架
          </View>
        )}
      </View>

      <View className="product-card__body">
        <Text className="product-card__name">{product.name}</Text>
        {product.description && (
          <Text className="product-card__desc">{product.description}</Text>
        )}
        {showOwner && (
          <Text className="product-card__owner">{product.ownerName}</Text>
        )}
      </View>

      <View className="product-card__footer">
        <View className="product-card__price-row">
          <Text className="product-card__price">{formatPrice(product.price)}</Text>
          {mode === 'manage' && (
            <Text className="product-card__stock">库存: {product.stock}</Text>
          )}
        </View>

        {/* Order mode - quantity stepper */}
        {mode === 'order' && product.status === 'onSale' && (
          <View className="product-card__stepper">
            {cartQuantity > 0 && (
              <>
                <View
                  className="product-card__stepper-btn product-card__stepper-btn--minus"
                  onClick={handleDecrease}
                >
                  <Text className="product-card__stepper-icon">-</Text>
                </View>
                <Text className="product-card__stepper-value">{cartQuantity}</Text>
              </>
            )}
            <View
              className={`product-card__stepper-btn product-card__stepper-btn--plus ${product.stock === 0 || cartQuantity >= product.stock ? 'product-card__stepper-btn--disabled' : ''}`}
              onClick={cartQuantity < product.stock ? handleIncrease : undefined}
            >
              <Text className="product-card__stepper-icon">+</Text>
            </View>
          </View>
        )}

        {/* Display mode - add button */}
        {mode === 'display' && product.status === 'onSale' && (
          <View
            className={`product-card__btn ${product.stock === 0 ? 'product-card__btn--disabled' : ''}`}
            onClick={handleAddToCart}
          >
            {product.stock === 0 ? '缺货' : '+'}
          </View>
        )}

        {mode === 'manage' && (
          <View className="product-card__actions">
            <View className="product-card__action-btn" onClick={handleEdit}>
              编辑
            </View>
            <View
              className={`product-card__action-btn ${product.status === 'onSale' ? 'product-card__action-btn--danger' : 'product-card__action-btn--success'}`}
              onClick={handleToggleStatus}
            >
              {product.status === 'onSale' ? '下架' : '上架'}
            </View>
            <View
                className="product-card__action-btn product-card__action-btn--success"
                onClick={handleDelete}
              >
                删除
            </View>
          </View>
        )}
      </View>

      {product.tags && product.tags.length > 0 && (
        <View className="product-card__tags">
          {product.tags.slice(0, 3).map((tag, index) => (
            <View key={index} className="product-card__tag">
              {tag}
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

export default ProductCard;
