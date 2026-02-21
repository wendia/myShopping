import { View, ViewProps } from '@tarojs/components';
import { FC, ReactNode } from 'react';
import './index.scss';

interface GlassCardProps extends ViewProps {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  shadow?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
}

const GlassCard: FC<GlassCardProps> = ({
  children,
  className = '',
  padding = 'md',
  shadow = 'sm',
  hoverable = false,
  ...props
}) => {
  const paddingClass = `glass-card--padding-${padding}`;
  const shadowClass = `glass-card--shadow-${shadow}`;
  const hoverClass = hoverable ? 'glass-card--hoverable' : '';

  return (
    <View
      className={`glass-card ${paddingClass} ${shadowClass} ${hoverClass} ${className}`}
      {...props}
    >
      {children}
    </View>
  );
};

export default GlassCard;
