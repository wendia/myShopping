import { View, Text, Input, ScrollView } from '@tarojs/components';
import { FC, useEffect, useState, useCallback } from 'react';
import Taro from '@tarojs/taro';
import { useProductStore } from '../../store/useProductStore';
import { useUserStore } from '../../store/useUserStore';
import {
  PageHeader,
  LoadingState,
  EmptyState,
  FilterPanel,
  ProductCard,
  Modal,
  TabBar as NavBar,
} from '../../components';
import { STATUS_FILTER_OPTIONS } from '../../config';
import { Product, ProductCreateInput, ExcelProductRow, ImportResult } from '../../models/types';
import { showSuccess, showError, showConfirm } from '../../utils/request';
import { selectAndParseExcel, validateProductRow } from '../../utils/xlsx';
import { productService } from '../../services/productService';
import './index.scss';

interface ProductFormData {
  name: string;
  emoji: string;
  price: string;
  stock: string;
  description: string;
  tags: string;
}

const initialFormData: ProductFormData = {
  name: '',
  emoji: '📦',
  price: '',
  stock: '',
  description: '',
  tags: '',
};

const InventoryPage: FC = () => {
  const user = useUserStore((state) => state.user);
  const initVendor = useUserStore((state) => state.initVendor);
  const {
    products,
    isLoading,
    fetchProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleStatus,
    filter,
    setFilter,
    setCurrentOwnerId,
  } = useProductStore();

  const [keyword, setKeyword] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>(initialFormData);

  // Excel import states
  const [showImportModal, setShowImportModal] = useState(false);
  const [importData, setImportData] = useState<ExcelProductRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  // Emoji options
  const emojiOptions = ['📦', '👕', '👟', '🍔', '🥤', '📱', '💄', '🎒', '📚', '🎁', '🧸', '🎪'];

  useEffect(() => {
    if (!user) {
      initVendor();
    }
  }, [user, initVendor]);

  useEffect(() => {
    if (user?._id) {
      setCurrentOwnerId(user._id);
      loadProducts();
    }
  }, [user?._id, setCurrentOwnerId]);

  const loadProducts = useCallback(async () => {
    await fetchProducts({});
  }, [fetchProducts]);

  const handleSearch = useCallback(
    async (value: string) => {
      setKeyword(value);
      await fetchProducts({ ...filter, keyword: value });
    },
    [filter, fetchProducts]
  );

  const handleStatusFilter = useCallback(
    async (values: string[]) => {
      const status = values[0] as any;
      setFilter({ status: status || undefined });
      await fetchProducts({
        ...filter,
        status: status || undefined,
      });
    },
    [filter, setFilter, fetchProducts]
  );

  const handleToggleStatus = async (product: Product) => {
    try {
      await toggleStatus(product._id);
      showSuccess(product.status === 'onSale' ? '已下架' : '已上架');
      loadProducts();
    } catch (error) {
      showError('操作失败');
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      emoji: product.emoji,
      price: String(product.price),
      stock: String(product.stock),
      description: product.description || '',
      tags: product.tags?.join(',') || '',
    });
    setShowAddModal(true);
  };

  const handleDelete = async (product: Product) => {
    const confirmed = await showConfirm('确认删除', `确定要删除"${product.name}"吗？`);
    if (confirmed) {
      try {
        await deleteProduct(product._id);
        showSuccess('删除成功');
        loadProducts();
      } catch (error) {
        showError('删除失败');
      }
    }
  };

  const handleFormChange = (field: keyof ProductFormData, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      showError('请输入商品名称');
      return;
    }
    if (!formData.price || isNaN(Number(formData.price))) {
      showError('请输入正确的价格');
      return;
    }
    if (!formData.stock || isNaN(Number(formData.stock))) {
      showError('请输入正确的库存');
      return;
    }

    try {
      const productData: ProductCreateInput = {
        name: formData.name.trim(),
        emoji: formData.emoji,
        price: Number(formData.price),
        stock: Number(formData.stock),
        description: formData.description.trim(),
        tags: formData.tags.split(',').map((t) => t.trim()).filter(Boolean),
        ownerId: user!._id,
        ownerName: user!.nickname,
      };

      if (editingProduct) {
        await updateProduct(editingProduct._id, productData);
        showSuccess('更新成功');
      } else {
        await addProduct(productData);
        showSuccess('添加成功');
      }

      handleCloseModal();
      loadProducts();
    } catch (error) {
      showError('操作失败');
    }
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setFormData(initialFormData);
    setEditingProduct(null);
  };

  // Excel import handlers
  const handleSelectExcel = async () => {
    try {
      Taro.showLoading({ title: '解析中...' });
      const data = await selectAndParseExcel();
      Taro.hideLoading();

      if (data.length === 0) {
        showError('文件为空或格式不正确');
        return;
      }

      setImportData(data);
      setImportResult(null);
      setShowImportModal(true);
    } catch (error: any) {
      Taro.hideLoading();
      showError(error.message || '选择文件失败');
    }
  };

  const handleConfirmImport = async () => {
    if (!user || importData.length === 0) return;

    // Validate all rows
    const errors: string[] = [];
    importData.forEach((row, index) => {
      const validation = validateProductRow(row);
      if (!validation.valid) {
        errors.push(`第 ${index + 1} 行: ${validation.error}`);
      }
    });

    if (errors.length > 0) {
      setImportResult({
        success: 0,
        failed: errors.length,
        errors: errors.slice(0, 10), // Show first 10 errors
      });
      return;
    }

    setImporting(true);
    try {
      const result = await productService.importFromExcel(
        importData,
        user._id,
        user.nickname
      );
      setImportResult(result);

      if (result.success > 0) {
        showSuccess(`成功导入 ${result.success} 个商品`);
        loadProducts();
      }
    } catch (error: any) {
      showError(error.message || '导入失败');
    } finally {
      setImporting(false);
    }
  };

  const handleCloseImportModal = () => {
    setShowImportModal(false);
    setImportData([]);
    setImportResult(null);
  };

  return (
    <View className="inventory-page">
      {/* Header */}
      <PageHeader
        title="库存管理"
        showSearch
        searchPlaceholder="搜索商品"
        searchValue={keyword}
        onSearchSubmit={handleSearch}
        onSearchChange={setKeyword}
        rightActions={[
          {
            key: 'import',
            icon: '📊',
            text: '导入',
            onClick: handleSelectExcel,
          },
        ]}
      />

      {/* Status filter */}
      <View className="inventory-page__filter">
        <FilterPanel
          title="状态"
          options={STATUS_FILTER_OPTIONS.map(opt => ({ label: opt.label, value: opt.value }))}
          selectedValues={filter.status ? [filter.status] : ['']}
          onChange={handleStatusFilter}
        />
      </View>

      {/* Product list */}
      <View className="inventory-page__list">
        {isLoading ? (
          <LoadingState text="加载中..." />
        ) : products.length === 0 ? (
          <EmptyState
            icon="📦"
            text="暂无商品"
            action={{ text: '添加商品', onClick: () => setShowAddModal(true) }}
          />
        ) : (
          products.map((product) => (
            <View key={product._id} className="inventory-page__item">
              <ProductCard
                product={product}
                mode="manage"
                onEdit={handleEdit}
                onToggleStatus={handleToggleStatus}
                onDelete={handleDelete}
              />
            </View>
          ))
        )}
      </View>

      {/* Add button */}
      <View
        className="inventory-page__add-btn"
        onClick={() => setShowAddModal(true)}
      >
        <Text className="inventory-page__add-icon">+</Text>
      </View>

      {/* Add/Edit Modal */}
      <Modal
        title={editingProduct ? '编辑商品' : '添加商品'}
        visible={showAddModal}
        onClose={handleCloseModal}
        footer={[
          { key: 'cancel', text: '取消', variant: 'default', onClick: handleCloseModal },
          { key: 'confirm', text: editingProduct ? '保存' : '添加', variant: 'primary', onClick: handleSubmit },
        ]}
      >
        {/* Emoji selection */}
        <View className="inventory-page__form-item">
          <Text className="inventory-page__form-label">图标</Text>
          <View className="inventory-page__emoji-list">
            {emojiOptions.map((emoji) => (
              <View
                key={emoji}
                className={`inventory-page__emoji-option ${formData.emoji === emoji ? 'inventory-page__emoji-option--selected' : ''}`}
                onClick={() => handleFormChange('emoji', emoji)}
              >
                <Text className="inventory-page__emoji-text">{emoji}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Name */}
        <View className="inventory-page__form-item">
          <Text className="inventory-page__form-label">商品名称</Text>
          <Input
            className="inventory-page__input"
            placeholder="请输入商品名称"
            value={formData.name}
            onInput={(e) => handleFormChange('name', e.detail.value)}
          />
        </View>

        {/* Price and Stock */}
        <View className="inventory-page__form-row">
          <View className="inventory-page__form-item inventory-page__form-item--half">
            <Text className="inventory-page__form-label">价格(元)</Text>
            <Input
              className="inventory-page__input"
              type="digit"
              placeholder="0.00"
              value={formData.price}
              onInput={(e) => handleFormChange('price', e.detail.value)}
            />
          </View>
          <View className="inventory-page__form-item inventory-page__form-item--half">
            <Text className="inventory-page__form-label">库存</Text>
            <Input
              className="inventory-page__input"
              type="number"
              placeholder="0"
              value={formData.stock}
              onInput={(e) => handleFormChange('stock', e.detail.value)}
            />
          </View>
        </View>

        {/* Description */}
        <View className="inventory-page__form-item">
          <Text className="inventory-page__form-label">描述</Text>
          <Input
            className="inventory-page__input"
            placeholder="商品描述(选填)"
            value={formData.description}
            onInput={(e) => handleFormChange('description', e.detail.value)}
          />
        </View>

        {/* Tags */}
        <View className="inventory-page__form-item">
          <Text className="inventory-page__form-label">标签</Text>
          <Input
            className="inventory-page__input"
            placeholder="多个标签用逗号分隔"
            value={formData.tags}
            onInput={(e) => handleFormChange('tags', e.detail.value)}
          />
        </View>
      </Modal>

      {/* Excel Import Modal */}
      <Modal
        title="批量导入商品"
        visible={showImportModal}
        onClose={handleCloseImportModal}
        footer={
          importResult
            ? [{ key: 'close', text: '关闭', variant: 'primary', onClick: handleCloseImportModal }]
            : [
                { key: 'cancel', text: '取消', variant: 'default', onClick: handleCloseImportModal },
                { key: 'confirm', text: importing ? '导入中...' : '确认导入', variant: 'primary', onClick: handleConfirmImport },
              ]
        }
      >
        {importResult ? (
          <View className="inventory-page__import-result">
            <View className="inventory-page__result-stats">
              <View className="inventory-page__result-stat inventory-page__result-stat--success">
                <Text className="inventory-page__result-number">{importResult.success}</Text>
                <Text className="inventory-page__result-label">成功</Text>
              </View>
              <View className="inventory-page__result-stat inventory-page__result-stat--failed">
                <Text className="inventory-page__result-number">{importResult.failed}</Text>
                <Text className="inventory-page__result-label">失败</Text>
              </View>
            </View>
            {importResult.errors.length > 0 && (
              <View className="inventory-page__result-errors">
                <Text className="inventory-page__result-errors-title">错误信息：</Text>
                {importResult.errors.map((error, index) => (
                  <Text key={index} className="inventory-page__result-error">{error}</Text>
                ))}
              </View>
            )}
          </View>
        ) : (
          <View className="inventory-page__import-preview">
            <View className="inventory-page__import-info">
              <Text className="inventory-page__import-count">共 {importData.length} 条商品数据</Text>
              <Text className="inventory-page__import-hint">请确认数据无误后点击导入</Text>
            </View>
            <ScrollView scrollY={true} className="inventory-page__import-list">
              <View className="inventory-page__import-header">
                <Text className="inventory-page__import-cell">图标</Text>
                <Text className="inventory-page__import-cell--name">商品名称</Text>
                <Text className="inventory-page__import-cell">价格</Text>
                <Text className="inventory-page__import-cell">库存</Text>
              </View>
              {importData.map((item, index) => (
                <View key={index} className="inventory-page__import-row">
                  <Text className="inventory-page__import-cell">{item.emoji || '📦'}</Text>
                  <Text className="inventory-page__import-cell--name">{item.name}</Text>
                  <Text className="inventory-page__import-cell">¥{item.price}</Text>
                  <Text className="inventory-page__import-cell">{item.stock}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </Modal>

      {/* Navigation Bar */}
      <NavBar currentPath="pages/inventory/index" />
    </View>
  );
};

export default InventoryPage;
