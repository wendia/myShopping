// 云函数入口文件
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV,
});

const db = cloud.database();
const usersCollection = db.collection('users');

// 云函数入口函数
exports.main = async (event, context) => {
  const { action, data } = event;
  const wxContext = cloud.getWXContext();

  switch (action) {
    case 'login':
      return await login(data, wxContext);
    case 'getUserInfo':
      return await getUserInfo(wxContext);
    case 'updateUserInfo':
      return await updateUserInfo(data, wxContext);
    default:
      return {
        code: -1,
        message: '未知操作',
        data: null,
      };
  }
};

/**
 * 用户登录
 */
async function login(data, wxContext) {
  try {
    const { role } = data;
    const openid = wxContext.OPENID;
    const now = new Date();

    // 查找用户
    const userResult = await usersCollection
      .where({
        openid,
      })
      .get();

    if (userResult.data.length > 0) {
      // 用户已存在，更新信息
      const user = userResult.data[0];
      await usersCollection.doc(user._id).update({
        data: {
          role: role || user.role,
          updatedAt: now,
        },
      });

      return {
        code: 0,
        message: '登录成功',
        data: {
          ...user,
          role: role || user.role,
          updatedAt: now,
        },
      };
    }

    // 创建新用户
    const newUser = {
      openid,
      role: 'vendor',  // Always vendor
      nickname: '摊主',
      avatar: '',
      createdAt: now,
      updatedAt: now,
    };

    const result = await usersCollection.add({
      data: newUser,
    });

    return {
      code: 0,
      message: '注册成功',
      data: {
        _id: result._id,
        ...newUser,
      },
    };
  } catch (error) {
    console.error('登录失败:', error);
    return {
      code: -1,
      message: error.message || '登录失败',
      data: null,
    };
  }
}

/**
 * 获取用户信息
 */
async function getUserInfo(wxContext) {
  try {
    const openid = wxContext.OPENID;

    const userResult = await usersCollection
      .where({
        openid,
      })
      .get();

    if (userResult.data.length === 0) {
      return {
        code: -1,
        message: '用户不存在',
        data: null,
      };
    }

    return {
      code: 0,
      message: '获取成功',
      data: userResult.data[0],
    };
  } catch (error) {
    console.error('获取用户信息失败:', error);
    return {
      code: -1,
      message: error.message || '获取用户信息失败',
      data: null,
    };
  }
}

/**
 * 更新用户信息
 */
async function updateUserInfo(data, wxContext) {
  try {
    const openid = wxContext.OPENID;
    const { nickname, avatar } = data;

    const userResult = await usersCollection
      .where({
        openid,
      })
      .get();

    if (userResult.data.length === 0) {
      return {
        code: -1,
        message: '用户不存在',
        data: null,
      };
    }

    const user = userResult.data[0];
    const updateData = {
      updatedAt: new Date(),
    };

    if (nickname) updateData.nickname = nickname;
    if (avatar) updateData.avatar = avatar;

    await usersCollection.doc(user._id).update({
      data: updateData,
    });

    return {
      code: 0,
      message: '更新成功',
      data: {
        ...user,
        ...updateData,
      },
    };
  } catch (error) {
    console.error('更新用户信息失败:', error);
    return {
      code: -1,
      message: error.message || '更新用户信息失败',
      data: null,
    };
  }
}
