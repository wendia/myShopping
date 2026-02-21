import { View, Text } from '@tarojs/components';
import { FC } from 'react';
import Taro from '@tarojs/taro';
import GlassCard from '../GlassCard';
import { StatCardConfig, StatCardGroupConfig } from '../../config/types';
import './index.scss';

interface StatCardProps extends StatCardConfig {}

const StatCard: FC<StatCardProps> = ({
  label,
  value,
  subText,
  variant = 'default',
  icon,
  size = 'medium',
  gradient = false,
  useGlassCard = true,
  onClick,
  navigateTo,
  className = '',
}) => {
  const handleClick = () => {
    if (navigateTo) {
      Taro.navigateTo({ url: navigateTo });
    } else {
      onClick?.();
    }
  };

  const content = (
    <View
      className={`stat-card stat-card--${variant} stat-card--${size} ${gradient ? 'stat-card--gradient' : ''} ${className}`}
      onClick={(onClick || navigateTo) ? handleClick : undefined}
    >
      {icon && <Text className="stat-card__icon">{icon}</Text>}
      <Text className="stat-card__label">{label}</Text>
      <Text className="stat-card__value">{value}</Text>
      {subText && <Text className="stat-card__sub-text">{subText}</Text>}
    </View>
  );

  if (useGlassCard) {
    return (
      <GlassCard className={`stat-card__wrapper ${gradient ? 'stat-card__wrapper--gradient' : ''}`}>
        {content}
      </GlassCard>
    );
  }

  return content;
};

// Group component for rendering multiple stat cards
interface StatCardGroupProps extends StatCardGroupConfig {}

export const StatCardGroup: FC<StatCardGroupProps> = ({
  cards,
  layout = 'stack',
  gridColumns = 2,
  className = '',
}) => {
  return (
    <View className={`stat-card-group stat-card-group--${layout} ${className}`}>
      {cards.map((card) => (
        <StatCard key={card.key || card.label} {...card} />
      ))}
    </View>
  );
};

export default StatCard;
