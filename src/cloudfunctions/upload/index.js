// 云函数入口文件
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV,
});

const db = cloud.database();
const productsCollection = db.collection('products');

// 云函数入口函数
exports.main = async (event, context) => {
  const { action, data } = event;
  const wxContext = cloud.getWXContext();

  switch (action) {
    case 'parseExcel':
      return await parseExcel(data, wxContext);
    case 'getUploadUrl':
      return await getUploadUrl(data);
    default:
      return {
        code: -1,
        message: '未知操作',
        data: null,
      };
  }
};

/**
 * 解析Excel并导入商品
 */
async function parseExcel(data, wxContext) {
  try {
    const { fileID, ownerId, ownerName } = data;

    // 下载文件
    const fileResult = await cloud.downloadFile({
      fileID,
    });

    const fileBuffer = fileResult.fileContent;

    // 这里需要使用xlsx库解析Excel
    // 由于云函数环境限制，建议在小程序端解析Excel后上传数据
    // 这里只做简单的数据接收和处理

    return {
      code: -1,
      message: '请在小程序端解析Excel后调用批量添加接口',
      data: null,
    };
  } catch (error) {
    console.error('解析Excel失败:', error);
    return {
      code: -1,
      message: error.message || '解析Excel失败',
      data: null,
    };
  }
}

/**
 * 获取文件上传URL
 */
async function getUploadUrl(data) {
  try {
    const { filename } = data;

    const result = await cloud.getTempFileURL({
      fileList: [filename],
    });

    return {
      code: 0,
      message: '获取成功',
      data: result.fileList[0],
    };
  } catch (error) {
    console.error('获取上传URL失败:', error);
    return {
      code: -1,
      message: error.message || '获取上传URL失败',
      data: null,
    };
  }
}
