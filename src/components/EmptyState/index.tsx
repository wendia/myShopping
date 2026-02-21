import { View, Text } from '@tarojs/components';
import { FC } from 'react';
import Taro from '@tarojs/taro';
import { EmptyStateConfig } from '../../config/types';
import './index.scss';

interface EmptyStateProps extends EmptyStateConfig {}

const EmptyState: FC<EmptyStateProps> = ({
  icon,
  text,
  description,
  action,
  className = '',
}) => {
  const handleAction = () => {
    if (action?.navigateTo) {
      Taro.navigateTo({ url: action.navigateTo });
    } else {
      action?.onClick?.();
    }
  };

  return (
    <View className={`empty-state ${className}`}>
      <Text className="empty-state__icon">{icon}</Text>
      <Text className="empty-state__text">{text}</Text>
      {description && (
        <Text className="empty-state__description">{description}</Text>
      )}
      {action && (
        <View className="empty-state__action" onClick={handleAction}>
          <Text className="empty-state__action-text">{action.text}</Text>
        </View>
      )}
    </View>
  );
};

export default EmptyState;
