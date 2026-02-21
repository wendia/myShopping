import { View, Text } from '@tarojs/components';
import { FC, ReactNode } from 'react';
import { ModalConfig, ModalButtonConfig } from '../../config/types';
import './index.scss';

interface ModalProps extends Omit<ModalConfig, 'key'> {
  children: ReactNode;
}

const Modal: FC<ModalProps> = ({
  title,
  visible,
  onClose,
  footer = [],
  closeOnMaskClick = true,
  className = '',
  children,
}) => {
  if (!visible) return null;

  const handleMaskClick = () => {
    if (closeOnMaskClick) {
      onClose?.();
    }
  };

  const handleButtonClick = (btn: ModalButtonConfig) => {
    btn.onClick?.();
  };

  return (
    <View className={`modal ${className}`}>
      <View className="modal__mask" onClick={handleMaskClick} />
      <View className="modal__content safe-area-bottom">
        {/* Header */}
        <View className="modal__header">
          <Text className="modal__title">{title}</Text>
          <Text className="modal__close" onClick={onClose}>×</Text>
        </View>

        {/* Body */}
        <View className="modal__body">
          {children}
        </View>

        {/* Footer */}
        {footer.length > 0 && (
          <View className="modal__footer">
            {footer.map((btn) => (
              <View
                key={btn.key}
                className={`modal__btn modal__btn--${btn.variant || 'default'}`}
                onClick={() => handleButtonClick(btn)}
              >
                <Text className="modal__btn-text">{btn.text}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
};

export default Modal;
