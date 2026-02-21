import { View, Text } from '@tarojs/components';
import { FC, useState } from 'react';
import { FilterOption } from '../../models/types';
import './index.scss';

interface FilterPanelProps {
  title?: string;
  options: FilterOption[];
  selectedValues: string[];
  multiSelect?: boolean;
  onChange: (values: string[]) => void;
}

const FilterPanel: FC<FilterPanelProps> = ({
  title,
  options,
  selectedValues,
  multiSelect = false,
  onChange,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const handleOptionClick = (value: string) => {
    if (multiSelect) {
      const newValues = selectedValues.includes(value)
        ? selectedValues.filter((v) => v !== value)
        : [...selectedValues, value];
      onChange(newValues);
    } else {
      onChange([value]);
    }
  };

  const handleClear = () => {
    onChange([]);
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <View className="filter-panel">
      {title && (
        <View className="filter-panel__header" onClick={toggleExpanded}>
          <Text className="filter-panel__title">{title}</Text>
          <View className="filter-panel__actions">
            {selectedValues.length > 0 && (
              <View className="filter-panel__clear" onClick={handleClear}>
                <Text className="filter-panel__clear-text">清除</Text>
              </View>
            )}
            <Text className={`filter-panel__arrow ${isExpanded ? 'filter-panel__arrow--up' : ''}`}>
              ▼
            </Text>
          </View>
        </View>
      )}

      {isExpanded && (
        <View className="filter-panel__options">
          {options.map((option) => {
            const isSelected = selectedValues.includes(option.value);
            return (
              <View
                key={option.value}
                className={`filter-panel__option ${isSelected ? 'filter-panel__option--selected' : ''}`}
                onClick={() => handleOptionClick(option.value)}
              >
                <Text className="filter-panel__option-text">{option.label}</Text>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
};

export default FilterPanel;
