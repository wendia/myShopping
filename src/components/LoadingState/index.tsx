import { View, Text } from '@tarojs/components';
import { FC } from 'react';
import { LoadingStateConfig } from '../../config/types';
import './index.scss';

interface LoadingStateProps extends LoadingStateConfig {}

const LoadingState: FC<LoadingStateProps> = ({
  text = '加载中...',
  showSpinner = false,
  fullPage = false,
  className = '',
}) => {
  return (
    <View
      className={`loading-state ${fullPage ? 'loading-state--full' : ''} ${className}`}
    >
      {showSpinner && <View className="loading-state__spinner" />}
      <Text className="loading-state__text">{text}</Text>
    </View>
  );
};

export default LoadingState;
