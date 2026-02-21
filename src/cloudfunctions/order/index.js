// 云函数入口文件
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV,
});

const db = cloud.database();
const _ = db.command;
const ordersCollection = db.collection('orders');
const productsCollection = db.collection('products');

// 云函数入口函数
exports.main = async (event, context) => {
  const { action, data } = event;
  const wxContext = cloud.getWXContext();

  switch (action) {
    case 'create':
      return await createOrder(data, wxContext);
    case 'list':
      return await listOrders(data);
    case 'get':
      return await getOrder(data);
    case 'getByDate':
      return await getOrdersByDate(data);
    case 'getTodayOrders':
      return await getTodayOrders();
    case 'delete':
      return await deleteOrder(data);
    default:
      return {
        code: -1,
        message: '未知操作',
        data: null,
      };
  }
};

/**
 * 创建订单/销售记录
 */
async function createOrder(data, wxContext) {
  try {
    const { items, customerId, customerName, paymentMethod, note } = data;
    const now = new Date();

    // 计算总金额
    const totalAmount = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    // 更新库存
    for (const item of items) {
      const productResult = await productsCollection.doc(item.productId).get();
      if (!productResult.data) {
        return {
          code: -1,
          message: `商品 ${item.productName} 不存在`,
          data: null,
        };
      }

      const currentStock = productResult.data.stock;
      if (currentStock < item.quantity) {
        return {
          code: -1,
          message: `商品 ${item.productName} 库存不足`,
          data: null,
        };
      }

      await productsCollection.doc(item.productId).update({
        data: {
          stock: currentStock - item.quantity,
          updatedAt: now,
        },
      });
    }

    // 创建订单
    const order = {
      customerId: customerId || '',
      customerName: customerName || '',
      items,
      totalAmount,
      paymentMethod: paymentMethod || 'cash',
      note: note || '',
      createdAt: now,
      createdBy: wxContext.OPENID,
    };

    const result = await ordersCollection.add({
      data: order,
    });

    return {
      code: 0,
      message: '创建成功',
      data: {
        _id: result._id,
        ...order,
      },
    };
  } catch (error) {
    console.error('创建订单失败:', error);
    return {
      code: -1,
      message: error.message || '创建订单失败',
      data: null,
    };
  }
}

/**
 * 获取订单列表
 */
async function listOrders(data) {
  try {
    const { filter = {}, pagination = {} } = data;
    const { page = 1, pageSize = 20 } = pagination;
    const skip = (page - 1) * pageSize;

    // 构建查询条件
    let query = {};

    if (filter.startDate || filter.endDate) {
      query.createdAt = {};
      if (filter.startDate) {
        query.createdAt = _.gte(new Date(filter.startDate));
      }
      if (filter.endDate) {
        const endDate = new Date(filter.endDate);
        endDate.setHours(23, 59, 59, 999);
        query.createdAt = { ...query.createdAt, ..._.lte(endDate) };
      }
    }

    if (filter.customerId) {
      query.customerId = filter.customerId;
    }

    // 获取总数
    const countResult = await ordersCollection.where(query).count();
    const total = countResult.total;

    // 获取列表
    const listResult = await ordersCollection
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
    console.error('获取订单列表失败:', error);
    return {
      code: -1,
      message: error.message || '获取订单列表失败',
      data: null,
    };
  }
}

/**
 * 获取订单详情
 */
async function getOrder(data) {
  try {
    const { id } = data;
    const result = await ordersCollection.doc(id).get();

    if (!result.data) {
      return {
        code: -1,
        message: '订单不存在',
        data: null,
      };
    }

    return {
      code: 0,
      message: '获取成功',
      data: result.data,
    };
  } catch (error) {
    console.error('获取订单详情失败:', error);
    return {
      code: -1,
      message: error.message || '获取订单详情失败',
      data: null,
    };
  }
}

/**
 * 按日期查询订单
 */
async function getOrdersByDate(data) {
  try {
    const { date } = data;
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    const result = await ordersCollection
      .where({
        createdAt: _.gte(startDate).and(_.lte(endDate)),
      })
      .orderBy('createdAt', 'desc')
      .get();

    return {
      code: 0,
      message: '获取成功',
      data: result.data,
    };
  } catch (error) {
    console.error('按日期查询订单失败:', error);
    return {
      code: -1,
      message: error.message || '按日期查询订单失败',
      data: null,
    };
  }
}

/**
 * 获取今日订单
 */
async function getTodayOrders() {
  try {
    const now = new Date();
    const startDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      0,
      0,
      0
    );
    const endDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      23,
      59,
      59
    );

    const result = await ordersCollection
      .where({
        createdAt: _.gte(startDate).and(_.lte(endDate)),
      })
      .orderBy('createdAt', 'desc')
      .get();

    return {
      code: 0,
      message: '获取成功',
      data: result.data,
    };
  } catch (error) {
    console.error('获取今日订单失败:', error);
    return {
      code: -1,
      message: error.message || '获取今日订单失败',
      data: null,
    };
  }
}

/**
 * 删除订单
 */
async function deleteOrder(data) {
  try {
    const { id } = data;

    // 获取订单信息
    const orderResult = await ordersCollection.doc(id).get();
    if (!orderResult.data) {
      return {
        code: -1,
        message: '订单不存在',
        data: null,
      };
    }

    // 恢复库存
    for (const item of orderResult.data.items) {
      const productResult = await productsCollection.doc(item.productId).get();
      if (productResult.data) {
        await productsCollection.doc(item.productId).update({
          data: {
            stock: productResult.data.stock + item.quantity,
            updatedAt: new Date(),
          },
        });
      }
    }

    // 删除订单
    await ordersCollection.doc(id).remove();

    return {
      code: 0,
      message: '删除成功',
      data: null,
    };
  } catch (error) {
    console.error('删除订单失败:', error);
    return {
      code: -1,
      message: error.message || '删除订单失败',
      data: null,
    };
  }
}
