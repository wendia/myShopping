import { View, Text, Input } from '@tarojs/components';
import { FC, useState, useCallback } from 'react';
import { debounce } from '../../utils/request';
import './index.scss';

interface SearchBarProps {
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  onSearch?: (value: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  showCancel?: boolean;
  onCancel?: () => void;
}

const SearchBar: FC<SearchBarProps> = ({
  placeholder = '搜索商品',
  value = '',
  onChange,
  onSearch,
  onFocus,
  onBlur,
  showCancel = false,
  onCancel,
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const debouncedSearch = useCallback(
    debounce((val: string) => {
      onSearch?.(val);
    }, 300),
    [onSearch]
  );

  const handleInput = (e) => {
    const val = e.detail.value;
    onChange?.(val);
    debouncedSearch(val);
  };

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  const handleClear = () => {
    onChange?.('');
    onSearch?.('');
  };

  const handleCancel = () => {
    handleClear();
    onCancel?.();
  };

  const handleConfirm = (e) => {
    onSearch?.(e.detail.value);
  };

  return (
    <View className={`search-bar ${isFocused ? 'search-bar--focused' : ''}`}>
      <View className="search-bar__container">
        <View className="search-bar__icon">
          <Text className="search-bar__icon-text">🔍</Text>
        </View>
        <Input
          className="search-bar__input"
          placeholder={placeholder}
          placeholderClass="search-bar__placeholder"
          value={value}
          onInput={handleInput}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onConfirm={handleConfirm}
          confirmType="search"
        />
        {value && (
          <View className="search-bar__clear" onClick={handleClear}>
            <Text className="search-bar__clear-icon">×</Text>
          </View>
        )}
      </View>
      {(showCancel || isFocused) && (
        <View className="search-bar__cancel" onClick={handleCancel}>
          <Text className="search-bar__cancel-text">取消</Text>
        </View>
      )}
    </View>
  );
};

export default SearchBar;
