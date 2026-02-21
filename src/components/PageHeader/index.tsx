import { View, Text, ScrollView } from '@tarojs/components';
import { FC } from 'react';
import Taro from '@tarojs/taro';
import SearchBar from '../SearchBar';
import {
  PageHeaderConfig,
  HeaderActionConfig,
  TagItemConfig
} from '../../config/types';
import './index.scss';

interface PageHeaderProps extends PageHeaderConfig {
  /** 当前搜索值 */
  searchValue?: string;
  /** 搜索值变更 */
  onSearchChange?: (value: string) => void;
  /** 搜索提交 */
  onSearchSubmit?: (value: string) => void;
  /** 标签配置 */
  tags?: TagItemConfig[];
  /** 当前激活标签 */
  activeTag?: string;
  /** 标签变更 */
  onTagChange?: (value: string) => void;
}

const PageHeader: FC<PageHeaderProps> = ({
  title,
  subtitle,
  icon,
  showSearch = false,
  searchPlaceholder = '搜索',
  searchValue = '',
  filterButton,
  rightActions = [],
  tags = [],
  activeTag,
  className = '',
  onSearchChange,
  onSearchSubmit,
  onTagChange,
}) => {
  const handleActionClick = (action: HeaderActionConfig) => {
    if (action.navigateTo) {
      Taro.navigateTo({ url: action.navigateTo });
    } else {
      action.onClick?.();
    }
  };

  const handleTagClick = (tag: TagItemConfig) => {
    if (tag.navigateTo) {
      Taro.navigateTo({ url: tag.navigateTo });
    } else {
      tag.onClick?.();
    }
    onTagChange?.(tag.value);
  };

  return (
    <View className={`page-header ${className}`}>
      {/* 搜索栏和操作按钮行 */}
      <View className="page-header__row">
        {showSearch ? (
          <>
            <View className="page-header__search-wrapper">
              <SearchBar
                placeholder={searchPlaceholder}
                value={searchValue}
                onChange={onSearchChange}
                onSearch={onSearchSubmit}
              />
            </View>
            {rightActions.map((action) => (
              <View
                key={action.key}
                className="page-header__action"
                onClick={() => handleActionClick(action)}
              >
                <Text className="page-header__action-icon">{action.icon}</Text>
                {action.text && <Text className="page-header__action-text">{action.text}</Text>}
                {action.badge !== undefined && action.badge > 0 && (
                  <View className="page-header__action-badge">
                    <Text className="page-header__action-badge-text">
                      {action.badgeMax && action.badge > action.badgeMax
                        ? `${action.badgeMax}+`
                        : action.badge}
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </>
        ) : (
          <>
            {/* 标题区域 */}
            <View className="page-header__title-section">
              {icon && <Text className="page-header__icon">{icon}</Text>}
              <View className="page-header__text">
                {title && <Text className="page-header__title">{title}</Text>}
                {subtitle && <Text className="page-header__subtitle">{subtitle}</Text>}
              </View>
            </View>
            {/* 右侧操作按钮 */}
            {rightActions.length > 0 && (
              <View className="page-header__actions">
                {rightActions.map((action) => (
                  <View
                    key={action.key}
                    className="page-header__action"
                    onClick={() => handleActionClick(action)}
                  >
                    <Text className="page-header__action-icon">{action.icon}</Text>
                    {action.text && <Text className="page-header__action-text">{action.text}</Text>}
                    {action.badge !== undefined && action.badge > 0 && (
                      <View className="page-header__action-badge">
                        <Text className="page-header__action-badge-text">
                          {action.badgeMax && action.badge > action.badgeMax
                            ? `${action.badgeMax}+`
                            : action.badge}
                        </Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </View>

      {/* 筛选按钮（仅搜索模式下显示） */}
      {showSearch && filterButton?.show && (
        <View className="page-header__filter" onClick={filterButton.onClick}>
          <Text className="page-header__filter-icon">{filterButton.icon || '🔧'}</Text>
        </View>
      )}

      {/* 标签栏 */}
      {tags.length > 0 && (
        <ScrollView scrollX className="page-header__tags">
          {tags.map((tag) => (
            <View
              key={tag.key}
              className={`page-header__tag ${activeTag === tag.value ? 'page-header__tag--active' : ''}`}
              onClick={() => handleTagClick(tag)}
            >
              <Text className="page-header__tag-text">{tag.label}</Text>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

export default PageHeader;
