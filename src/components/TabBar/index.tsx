import { View, Text } from '@tarojs/components';
import { FC } from 'react';
import Taro from '@tarojs/taro';
import './index.scss';

interface NavBarItem {
  pagePath: string;
  text: string;
  icon: string;
}

interface NavBarProps {
  currentPath: string;
}

const navItems: NavBarItem[] = [
  { pagePath: 'pages/index/index', text: '首页', icon: '🏠' },
  { pagePath: 'pages/order/index', text: '销售', icon: '🛒' },
  { pagePath: 'pages/inventory/index', text: '库存', icon: '📦' },
  { pagePath: 'pages/analytics/index', text: '数据', icon: '📊' },
];

const NavBar: FC<NavBarProps> = ({ currentPath }) => {
  const handleNavClick = (path: string) => {
    if (path !== currentPath) {
      // Use reLaunch for all pages to ensure proper initialization
      Taro.reLaunch({ url: `/${path}` });
    }
  };

  // Don't show navbar on index page
  if (currentPath === 'pages/index/index') {
    return null;
  }

  return (
    <View className="nav-bar safe-area-bottom">
      {navItems.map((item) => {
        const isActive = item.pagePath === currentPath;
        return (
          <View
            key={item.pagePath}
            className={`nav-bar__item ${isActive ? 'nav-bar__item--active' : ''}`}
            onClick={() => handleNavClick(item.pagePath)}
          >
            <View className="nav-bar__icon">
              <Text className="nav-bar__icon-emoji">{item.icon}</Text>
            </View>
            <Text className="nav-bar__text">{item.text}</Text>
            {item.pagePath === 'pages/cart/index' && isActive && (
              <View className="nav-bar__badge-wrapper">
                {/* Badge will be shown via cart store */}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
};

export default NavBar;
