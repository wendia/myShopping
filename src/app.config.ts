export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/order/index',
    'pages/products/index',
    'pages/inventory/index',
    'pages/analytics/index',
    'pages/cart/index',
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#fff',
    navigationBarTitleText: '摆摊助手',
    navigationBarTextStyle: 'black',
    backgroundColor: '#f5f5f7',
  },
  // Note: To use tabBar, you need to add PNG icon files (81x81 px recommended)
  // to src/assets/icons/ directory with the following names:
  // home.png, home-active.png, product.png, product-active.png,
  // cart.png, cart-active.png, inventory.png, inventory-active.png,
  // chart.png, chart-active.png
  // Then uncomment the tabBar configuration below:

  // tabBar: {
  //   color: '#86868b',
  //   selectedColor: '#007AFF',
  //   backgroundColor: '#ffffff',
  //   borderStyle: 'white',
  //   list: [
  //     {
  //       pagePath: 'pages/index/index',
  //       text: '首页',
  //       iconPath: 'assets/icons/home.png',
  //       selectedIconPath: 'assets/icons/home-active.png',
  //     },
  //     {
  //       pagePath: 'pages/products/index',
  //       text: '商品',
  //       iconPath: 'assets/icons/product.png',
  //       selectedIconPath: 'assets/icons/product-active.png',
  //     },
  //     {
  //       pagePath: 'pages/cart/index',
  //       text: '购物车',
  //       iconPath: 'assets/icons/cart.png',
  //       selectedIconPath: 'assets/icons/cart-active.png',
  //     },
  //     {
  //       pagePath: 'pages/inventory/index',
  //       text: '库存',
  //       iconPath: 'assets/icons/inventory.png',
  //       selectedIconPath: 'assets/icons/inventory-active.png',
  //     },
  //     {
  //       pagePath: 'pages/analytics/index',
  //       text: '数据',
  //       iconPath: 'assets/icons/chart.png',
  //       selectedIconPath: 'assets/icons/chart-active.png',
  //     },
  //   ],
  // },
});
