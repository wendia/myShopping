import * as XLSX from 'xlsx';
import { ExcelProductRow, ImportResult } from '../models/types';

/**
 * 解析Excel文件
 */
export const parseExcelFile = async (filePath: string): Promise<ExcelProductRow[]> => {
  return new Promise((resolve, reject) => {
    try {
      const fs = wx.getFileSystemManager();

      // 读取文件为 ArrayBuffer
      const arrayBuffer = fs.readFileSync(filePath) as ArrayBuffer;

      console.log('File read, ArrayBuffer length:', arrayBuffer?.byteLength);

      // 将 ArrayBuffer 转换为 Uint8Array
      const data = new Uint8Array(arrayBuffer);

      // 解析Excel，使用 'array' 类型
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];

      console.log('Workbook parsed, sheet:', firstSheetName);

      // 转换为JSON
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

      console.log('JSON data count:', jsonData.length);
      if (jsonData.length > 0) {
        console.log('First row sample:', jsonData[0]);
        console.log('First row keys:', Object.keys(jsonData[0] || {}));
      }

      // 转换为标准格式
      const products: ExcelProductRow[] = jsonData
        .filter((row: any) => {
          // 过滤掉空行
          const name = row['商品名称'] || row['name'] || '';
          return name && String(name).trim() !== '';
        })
        .map((row: any) => {
          const product = {
            name: String(row['商品名称'] ?? row['name'] ?? ''),
            price: Number(row['价格'] ?? row['price'] ?? 0) || 0,
            stock: Number(row['库存'] ?? row['stock'] ?? 0) || 0,
            emoji: String(row['图标'] ?? row['emoji'] ?? '📦') || '📦',
            description: String(row['描述'] ?? row['description'] ?? ''),
            tags: String(row['标签'] ?? row['tags'] ?? ''),
          };
          console.log('Parsed product:', product);
          return product;
        });

      console.log('Final products count:', products.length);
      resolve(products);
    } catch (error) {
      console.error('解析Excel文件失败:', error);
      reject(error);
    }
  });
};

/**
 * 验证商品数据
 */
export const validateProductRow = (row: ExcelProductRow): { valid: boolean; error?: string } => {
  if (!row.name || row.name.trim() === '') {
    return { valid: false, error: '商品名称不能为空' };
  }

  if (isNaN(row.price) || row.price < 0) {
    return { valid: false, error: '价格必须为非负数' };
  }

  if (isNaN(row.stock) || row.stock < 0) {
    return { valid: false, error: '库存必须为非负数' };
  }

  return { valid: true };
};

/**
 * 批量验证并导入
 */
export const validateAndParseExcel = (products: ExcelProductRow[]): ImportResult => {
  const result: ImportResult = {
    success: 0,
    failed: 0,
    errors: [],
  };

  products.forEach((product, index) => {
    const validation = validateProductRow(product);
    if (validation.valid) {
      result.success++;
    } else {
      result.failed++;
      result.errors.push(`第 ${index + 1} 行: ${validation.error}`);
    }
  });

  return result;
};

/**
 * 选择并解析Excel文件
 */
export const selectAndParseExcel = (): Promise<ExcelProductRow[]> => {
  return new Promise((resolve, reject) => {
    wx.chooseMessageFile({
      count: 1,
      type: 'file',
      extension: ['xlsx', 'xls'],
      success: async (res) => {
        try {
          const filePath = res.tempFiles[0].path;
          const products = await parseExcelFile(filePath);
          resolve(products);
        } catch (error) {
          reject(error);
        }
      },
      fail: (error) => {
        reject(error);
      },
    });
  });
};
