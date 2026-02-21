// 云函数入口文件
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV,
});

const db = cloud.database();
const _ = db.command;
const productsCollection = db.collection('products');

// 云函数入口函数
exports.main = async (event, context) => {
  const { action, data } = event;
  const wxContext = cloud.getWXContext();

  switch (action) {
    case 'list':
      return await listProducts(data);
    case 'get':
      return await getProduct(data);
    case 'add':
      return await addProduct(data, wxContext);
    case 'update':
      return await updateProduct(data);
    case 'delete':
      return await deleteProduct(data);
    case 'batchAdd':
      return await batchAddProducts(data, wxContext);
    case 'toggleStatus':
      return await toggleProductStatus(data);
    case 'updateStock':
      return await updateProductStock(data);
    case 'search':
      return await searchProducts(data);
    default:
      return {
        code: -1,
        message: '未知操作',
        data: null,
      };
  }
};

/**
 * 获取商品列表
 */
async function listProducts(data) {
  try {
    const { filter = {}, pagination = {} } = data;
    const { page = 1, pageSize = 20 } = pagination;
    const skip = (page - 1) * pageSize;

    // 构建查询条件
    let query = {};

    if (filter.keyword) {
      query.name = db.RegExp({
        regexp: filter.keyword,
        options: 'i',
      });
    }

    if (filter.status) {
      query.status = filter.status;
    }

    if (filter.ownerId) {
      query.ownerId = filter.ownerId;
    }

    if (filter.tags && filter.tags.length > 0) {
      query.tags = _.all(filter.tags);
    }

    if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
      query.price = {};
      if (filter.minPrice !== undefined) {
        query.price = _.gte(filter.minPrice);
      }
      if (filter.maxPrice !== undefined) {
        query.price = { ...query.price, ..._.lte(filter.maxPrice) };
      }
    }

    // 获取总数
    const countResult = await productsCollection.where(query).count();
    const total = countResult.total;

    // 获取列表
    const listResult = await productsCollection
      .where(query)
      .orderBy('createdAt', 'desc')
      .skip(skip)
      .limit(pageSize)
      .get();

    return {
      code: 0,
      message: '获取成功',
      data: {
        list: listResult.data,
        total,
        page,
        pageSize,
      },
    };
  } catch (error) {
    console.error('获取商品列表失败:', error);
    return {
      code: -1,
      message: error.message || '获取商品列表失败',
      data: null,
    };
  }
}

/**
 * 获取商品详情
 */
async function getProduct(data) {
  try {
    const { id } = data;
    const result = await productsCollection.doc(id).get();

    if (!result.data) {
      return {
        code: -1,
        message: '商品不存在',
        data: null,
      };
    }

    return {
      code: 0,
      message: '获取成功',
      data: result.data,
    };
  } catch (error) {
    console.error('获取商品详情失败:', error);
    return {
      code: -1,
      message: error.message || '获取商品详情失败',
      data: null,
    };
  }
}

/**
 * 添加商品
 */
async function addProduct(data, wxContext) {
  try {
    const now = new Date();
    const product = {
      ...data,
      emoji: data.emoji || '📦',
      tags: data.tags || [],
      status: 'onSale',
      description: data.description || '',
      createdAt: now,
      updatedAt: now,
    };

    const result = await productsCollection.add({
      data: product,
    });

    return {
      code: 0,
      message: '添加成功',
      data: {
        _id: result._id,
        ...product,
      },
    };
  } catch (error) {
    console.error('添加商品失败:', error);
    return {
      code: -1,
      message: error.message || '添加商品失败',
      data: null,
    };
  }
}

/**
 * 更新商品
 */
async function updateProduct(data) {
  try {
    const { id, data: updateData } = data;
    const updateFields = {
      ...updateData,
      updatedAt: new Date(),
    };

    await productsCollection.doc(id).update({
      data: updateFields,
    });

    const result = await productsCollection.doc(id).get();

    return {
      code: 0,
      message: '更新成功',
      data: result.data,
    };
  } catch (error) {
    console.error('更新商品失败:', error);
    return {
      code: -1,
      message: error.message || '更新商品失败',
      data: null,
    };
  }
}

/**
 * 删除商品
 */
async function deleteProduct(data) {
  try {
    const { id } = data;
    await productsCollection.doc(id).remove();

    return {
      code: 0,
      message: '删除成功',
      data: null,
    };
  } catch (error) {
    console.error('删除商品失败:', error);
    return {
      code: -1,
      message: error.message || '删除商品失败',
      data: null,
    };
  }
}

/**
 * 批量添加商品
 */
async function batchAddProducts(data, wxContext) {
  try {
    const { products } = data;
    const now = new Date();
    const results = {
      success: 0,
      failed: 0,
      errors: [],
    };

    for (let i = 0; i < products.length; i++) {
      try {
        const product = {
          ...products[i],
          emoji: products[i].emoji || '📦',
          tags: products[i].tags || [],
          status: 'onSale',
          description: products[i].description || '',
          createdAt: now,
          updatedAt: now,
        };

        await productsCollection.add({
          data: product,
        });
        results.success++;
      } catch (error) {
        results.failed++;
        results.errors.push(`第 ${i + 1} 个商品添加失败: ${error.message}`);
      }
    }

    return {
      code: 0,
      message: '批量添加完成',
      data: results,
    };
  } catch (error) {
    console.error('批量添加商品失败:', error);
    return {
      code: -1,
      message: error.message || '批量添加商品失败',
      data: null,
    };
  }
}

/**
 * 切换商品状态
 */
async function toggleProductStatus(data) {
  try {
    const { id } = data;
    const result = await productsCollection.doc(id).get();

    if (!result.data) {
      return {
        code: -1,
        message: '商品不存在',
        data: null,
      };
    }

    const newStatus = result.data.status === 'onSale' ? 'offSale' : 'onSale';

    await productsCollection.doc(id).update({
      data: {
        status: newStatus,
        updatedAt: new Date(),
      },
    });

    const updatedResult = await productsCollection.doc(id).get();

    return {
      code: 0,
      message: '状态切换成功',
      data: updatedResult.data,
    };
  } catch (error) {
    console.error('切换商品状态失败:', error);
    return {
      code: -1,
      message: error.message || '切换商品状态失败',
      data: null,
    };
  }
}

/**
 * 更新库存
 */
async function updateProductStock(data) {
  try {
    const { id, quantity } = data;

    await productsCollection.doc(id).update({
      data: {
        stock: quantity,
        updatedAt: new Date(),
      },
    });

    const result = await productsCollection.doc(id).get();

    return {
      code: 0,
      message: '库存更新成功',
      data: result.data,
    };
  } catch (error) {
    console.error('更新库存失败:', error);
    return {
      code: -1,
      message: error.message || '更新库存失败',
      data: null,
    };
  }
}

/**
 * 搜索商品
 */
async function searchProducts(data) {
  try {
    const { keyword } = data;

    const result = await productsCollection
      .where({
        name: db.RegExp({
          regexp: keyword,
          options: 'i',
        }),
        status: 'onSale',
      })
      .limit(50)
      .get();

    return {
      code: 0,
      message: '搜索成功',
      data: result.data,
    };
  } catch (error) {
    console.error('搜索商品失败:', error);
    return {
      code: -1,
      message: error.message || '搜索商品失败',
      data: null,
    };
  }
}
