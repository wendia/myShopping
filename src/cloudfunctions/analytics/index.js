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

  switch (action) {
    case 'getDashboard':
      return await getDashboard();
    case 'salesByDate':
      return await getSalesByDate(data);
    case 'salesByOwner':
      return await getSalesByOwner(data);
    case 'getTopProducts':
      return await getTopProducts(data);
    case 'getTodayStats':
      return await getTodayStats();
    default:
      return {
        code: -1,
        message: '未知操作',
        data: null,
      };
  }
};

/**
 * 获取仪表盘数据
 */
async function getDashboard() {
  try {
    const now = new Date();
    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      0,
      0,
      0
    );
    const todayEnd = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      23,
      59,
      59
    );

    // 今日销售
    const todayOrdersResult = await ordersCollection
      .where({
        createdAt: _.gte(todayStart).and(_.lte(todayEnd)),
      })
      .get();

    const todaySales = todayOrdersResult.data.reduce(
      (sum, order) => sum + order.totalAmount,
      0
    );
    const todayOrders = todayOrdersResult.data.length;

    // 商品统计 - 只统计在售商品
    const productsResult = await productsCollection.get();
    const onSaleProducts = productsResult.data.filter(
      (p) => p.status === 'onSale'
    );
    const totalProducts = onSaleProducts.length;
    const lowStockCount = onSaleProducts.filter(
      (p) => p.stock <= 10
    ).length;

    // 近7天销售趋势
    const salesTrend = await getSalesTrend(7);

    // 热销商品
    const topProducts = await getTopProductsInternal(30, 5);

    // 按所属人销售
    const salesByOwner = await getSalesByOwnerInternal(30);

    return {
      code: 0,
      message: '获取成功',
      data: {
        todaySales,
        todayOrders,
        totalProducts,
        lowStockCount,
        salesTrend,
        topProducts,
        salesByOwner,
      },
    };
  } catch (error) {
    console.error('获取仪表盘数据失败:', error);
    return {
      code: -1,
      message: error.message || '获取仪表盘数据失败',
      data: null,
    };
  }
}

/**
 * 按时间统计销售
 */
async function getSalesByDate(data) {
  try {
    const filter = data && data.filter ? data.filter : {};
    const startDate = filter.startDate;
    const endDate = filter.endDate;
    const groupBy = filter.groupBy || 'day';

    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const result = await ordersCollection
      .where({
        createdAt: _.gte(start).and(_.lte(end)),
      })
      .orderBy('createdAt', 'asc')
      .get();

    // 按日期分组
    const groupedData = {};
    result.data.forEach((order) => {
      const date = new Date(order.createdAt);
      let key;

      if (groupBy === 'day') {
        key = date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
      } else if (groupBy === 'week') {
        const weekNumber = getWeekNumber(date);
        key = date.getFullYear() + '-W' + String(weekNumber).padStart(2, '0');
      } else if (groupBy === 'month') {
        key = date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
      }

      if (!groupedData[key]) {
        groupedData[key] = {
          date: key,
          totalAmount: 0,
          orderCount: 0,
        };
      }

      groupedData[key].totalAmount += order.totalAmount;
      groupedData[key].orderCount++;
    });

    const salesData = Object.values(groupedData).sort(function(a, b) {
      return a.date.localeCompare(b.date);
    });

    return {
      code: 0,
      message: '获取成功',
      data: salesData,
    };
  } catch (error) {
    console.error('按时间统计销售失败:', error);
    return {
      code: -1,
      message: error.message || '按时间统计销售失败',
      data: null,
    };
  }
}

/**
 * 按所属人统计销售
 */
async function getSalesByOwner(data) {
  try {
    const filter = data && data.filter ? data.filter : {};
    const startDate = filter.startDate;
    const endDate = filter.endDate;

    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const result = await ordersCollection
      .where({
        createdAt: _.gte(start).and(_.lte(end)),
      })
      .get();

    // 按所属人分组
    const groupedData = {};
    result.data.forEach((order) => {
      order.items.forEach((item) => {
        const ownerKey = item.ownerId || 'unknown';

        if (!groupedData[ownerKey]) {
          groupedData[ownerKey] = {
            ownerId: ownerKey,
            ownerName: item.ownerName || '未知',
            totalAmount: 0,
            orderCount: 0,
          };
        }

        groupedData[ownerKey].totalAmount += item.price * item.quantity;
        groupedData[ownerKey].orderCount++;
      });
    });

    const salesData = Object.values(groupedData).sort(function(a, b) {
      return b.totalAmount - a.totalAmount;
    });

    return {
      code: 0,
      message: '获取成功',
      data: salesData,
    };
  } catch (error) {
    console.error('按所属人统计销售失败:', error);
    return {
      code: -1,
      message: error.message || '按所属人统计销售失败',
      data: null,
    };
  }
}

/**
 * 获取热销商品
 */
async function getTopProducts(data) {
  try {
    const limit = (data && data.limit) ? data.limit : 10;
    const result = await getTopProductsInternal(30, limit);

    return {
      code: 0,
      message: '获取成功',
      data: result,
    };
  } catch (error) {
    console.error('获取热销商品失败:', error);
    return {
      code: -1,
      message: error.message || '获取热销商品失败',
      data: null,
    };
  }
}

/**
 * 获取今日销售统计
 */
async function getTodayStats() {
  try {
    const now = new Date();
    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      0,
      0,
      0
    );
    const todayEnd = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      23,
      59,
      59
    );

    const result = await ordersCollection
      .where({
        createdAt: _.gte(todayStart).and(_.lte(todayEnd)),
      })
      .get();

    const totalAmount = result.data.reduce(
      (sum, order) => sum + order.totalAmount,
      0
    );
    const orderCount = result.data.length;

    return {
      code: 0,
      message: '获取成功',
      data: {
        totalAmount,
        orderCount,
      },
    };
  } catch (error) {
    console.error('获取今日销售统计失败:', error);
    return {
      code: -1,
      message: error.message || '获取今日销售统计失败',
      data: null,
    };
  }
}

/**
 * 内部函数：获取销售趋势
 */
async function getSalesTrend(days) {
  const result = [];
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dayStart = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      0,
      0,
      0
    );
    const dayEnd = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      23,
      59,
      59
    );

    const ordersResult = await ordersCollection
      .where({
        createdAt: _.gte(dayStart).and(_.lte(dayEnd)),
      })
      .get();

    const totalAmount = ordersResult.data.reduce(
      (sum, order) => sum + order.totalAmount,
      0
    );

    result.push({
      date: date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0'),
      totalAmount,
      orderCount: ordersResult.data.length,
    });
  }

  return result;
}

/**
 * 内部函数：获取热销商品
 */
async function getTopProductsInternal(days, limit) {
  const now = new Date();
  const startDate = new Date(now);
  startDate.setDate(startDate.getDate() - days);
  startDate.setHours(0, 0, 0, 0);

  const result = await ordersCollection
    .where({
      createdAt: _.gte(startDate),
    })
    .get();

  // 统计商品销量
  const productStats = {};
  result.data.forEach((order) => {
    order.items.forEach((item) => {
      if (!productStats[item.productId]) {
        productStats[item.productId] = {
          productId: item.productId,
          productName: item.productName,
          emoji: item.emoji || '📦',
          totalQuantity: 0,
          totalAmount: 0,
        };
      }

      productStats[item.productId].totalQuantity += item.quantity;
      productStats[item.productId].totalAmount += item.price * item.quantity;
    });
  });

  // 排序并取前N个
  return Object.values(productStats)
    .sort(function(a, b) {
      return b.totalQuantity - a.totalQuantity;
    })
    .slice(0, limit);
}

/**
 * 内部函数：按所属人统计销售
 */
async function getSalesByOwnerInternal(days) {
  const now = new Date();
  const startDate = new Date(now);
  startDate.setDate(startDate.getDate() - days);
  startDate.setHours(0, 0, 0, 0);

  const result = await ordersCollection
    .where({
      createdAt: _.gte(startDate),
    })
    .get();

  // 按所属人分组
  const groupedData = {};
  result.data.forEach((order) => {
    order.items.forEach((item) => {
      const ownerKey = item.ownerId || 'unknown';

      if (!groupedData[ownerKey]) {
        groupedData[ownerKey] = {
          ownerId: ownerKey,
          ownerName: item.ownerName || '未知',
          totalAmount: 0,
          orderCount: 0,
        };
      }

      groupedData[ownerKey].totalAmount += item.price * item.quantity;
      groupedData[ownerKey].orderCount++;
    });
  });

  return Object.values(groupedData).sort(function(a, b) {
    return b.totalAmount - a.totalAmount;
  });
}

/**
 * 获取周数
 */
function getWeekNumber(date) {
  const d = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  );
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}
