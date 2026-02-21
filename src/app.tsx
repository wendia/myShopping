import { PropsWithChildren, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { useLaunch } from '@tarojs/taro';
import './app.scss';

function App({ children }: PropsWithChildren<any>) {
  useLaunch(() => {
    // 初始化云开发环境
    if (process.env.TARO_ENV === 'weapp') {
      try {
        Taro.cloud.init({
          env: 'cloud1-5g9umqm76a845010', // 替换为你的云开发环境ID
          traceUser: true,
        });
        console.log('云开发环境初始化成功');
      } catch (error) {
        console.error('云开发环境初始化失败:', error);
      }
    }
  });

  return children;
}

export default App;
