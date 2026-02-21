# 摆摊销售管理系统 (Street Vendor Sales Management System)

A sales management system designed for street vendors, supporting product display, inventory management, and sales data analysis.

## Technology Stack

- **Frontend Framework**: Taro 3.6 (React syntax)
- **Backend**: WeChat Cloud Development (Cloud Functions + Cloud Database)
- **State Management**: Zustand
- **Styling**: SCSS with Apple Design System (Glass Morphism)
- **Language**: TypeScript

## Build Commands

```bash
# Install dependencies
npm install

# Development - WeChat Mini Program
npm run dev:weapp

# Development - H5
npm run dev:h5

# Production Build - WeChat Mini Program
npm run build:weapp

# Production Build - H5
npm run build:h5

# Linting
npm run lint
npm run lint:fix
```

## Project Structure

```
myShopping/
├── config/                     # Taro configuration
│   ├── dev.ts                  # Development config
│   ├── prod.ts                 # Production config
│   └── index.ts                # Main config
├── src/
│   ├── app.config.ts           # Global app config
│   ├── app.tsx                 # App entry point
│   ├── app.scss                # Global styles
│   ├── index.html              # H5 entry
│   │
│   ├── pages/                  # Pages
│   │   ├── index/              # Home page
│   │   ├── products/           # Products page (customer view)
│   │   ├── inventory/          # Inventory management (vendor view)
│   │   ├── analytics/          # Data analytics
│   │   ├── cart/               # Shopping cart
│   │   └── login/              # Login page
│   │
│   ├── components/             # Reusable components
│   │   ├── GlassCard/          # Glass morphism card
│   │   ├── ProductCard/        # Product card
│   │   ├── SearchBar/          # Search bar
│   │   ├── FilterPanel/        # Filter panel
│   │   └── TabBar/             # Custom tab bar
│   │
│   ├── cloudfunctions/         # Cloud functions
│   │   ├── product/            # Product CRUD
│   │   ├── order/              # Order management
│   │   ├── analytics/          # Data analytics
│   │   ├── upload/             # File upload
│   │   └── user/               # User management
│   │
│   ├── models/                 # Data models
│   │   └── types.ts            # TypeScript type definitions
│   │
│   ├── services/               # Service layer
│   │   ├── productService.ts   # Product service
│   │   ├── orderService.ts     # Order service
│   │   └── analyticsService.ts # Analytics service
│   │
│   ├── store/                  # State management (Zustand)
│   │   ├── useUserStore.ts     # User state
│   │   ├── useCartStore.ts     # Cart state
│   │   └── useProductStore.ts  # Product state
│   │
│   ├── utils/                  # Utility functions
│   │   ├── request.ts          # Cloud function wrapper
│   │   └── xlsx.ts             # Excel parsing
│   │
│   └── assets/                 # Static assets
│       └── icons/              # SVG icons
│
├── project.config.json         # Mini program config
├── tsconfig.json               # TypeScript config
└── package.json
```

## Database Schema

### users
```typescript
{
  _id: string,
  openid: string,
  role: 'vendor' | 'customer',
  nickname: string,
  avatar: string,
  createdAt: Date
}
```

### products
```typescript
{
  _id: string,
  name: string,
  emoji: string,          // Image placeholder emoji
  price: number,
  stock: number,
  ownerId: string,
  ownerName: string,
  tags: string[],
  status: 'onSale' | 'offSale',
  description: string,
  createdAt: Date,
  updatedAt: Date
}
```

### orders
```typescript
{
  _id: string,
  customerId: string,
  items: [{
    productId: string,
    productName: string,
    price: number,
    quantity: number
  }],
  totalAmount: number,
  paymentMethod: string,
  createdAt: Date
}
```

### tags
```typescript
{
  _id: string,
  name: string,
  color: string,
  ownerId: string,
  createdAt: Date
}
```

## Cloud Functions

### product
- `list`: Get product list (with filtering/pagination)
- `get`: Get product details
- `add`: Add product
- `update`: Update product
- `delete`: Delete product
- `batchAdd`: Batch add products
- `toggleStatus`: Toggle on/off sale status
- `updateStock`: Update stock quantity
- `search`: Search products

### order
- `create`: Create order/sales record
- `list`: Get order list
- `get`: Get order details
- `getByDate`: Query by date
- `getTodayOrders`: Get today's orders
- `delete`: Delete order (with stock restoration)

### analytics
- `getDashboard`: Get dashboard data
- `salesByDate`: Sales statistics by date
- `salesByOwner`: Sales statistics by owner
- `getTopProducts`: Get top-selling products
- `getTodayStats`: Get today's statistics

### user
- `login`: User login/register
- `getUserInfo`: Get user info
- `updateUserInfo`: Update user info

## UI Design System

### Design Tokens
```scss
$primary-color: #007AFF;    // Apple Blue
$success-color: #34C759;    // Green
$warning-color: #FF9500;    // Orange
$danger-color: #FF3B30;     // Red

$text-primary: #1d1d1f;
$text-secondary: #86868b;
$text-tertiary: #aeaeb2;

$glass-bg: rgba(255, 255, 255, 0.72);
$glass-blur: blur(20px);
$glass-border: rgba(255, 255, 255, 0.3);

$radius-sm: 8px;
$radius-md: 12px;
$radius-lg: 16px;
$radius-xl: 24px;
```

### Glass Morphism Components
- Use `GlassCard` component for card containers
- Apply `.glass` class for glass morphism effect
- All cards use rounded corners with subtle shadows

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Cloud Environment
1. Open WeChat Developer Tools
2. Create a new cloud development environment
3. Update `src/app.tsx` with your cloud environment ID:
   ```typescript
   Taro.cloud.init({
     env: 'your-cloud-env-id',
     traceUser: true,
   });
   ```

### 3. Create Database Collections
Create the following collections in your cloud database:
- `users`
- `products`
- `orders`
- `tags`

### 4. Deploy Cloud Functions
1. Right-click each folder in `src/cloudfunctions/`
2. Select "Upload and Deploy: Cloud Functions"

### 5. Add TabBar Icons (Optional)
To enable the tabBar:
1. Create PNG icon files (81x81 px) in `src/assets/icons/`:
   - home.png, home-active.png
   - product.png, product-active.png
   - cart.png, cart-active.png
   - inventory.png, inventory-active.png
   - chart.png, chart-active.png
2. Uncomment the `tabBar` section in `src/app.config.ts`

### 6. Run the Project
```bash
# For WeChat Mini Program
npm run dev:weapp
# Then open in WeChat Developer Tools

# For H5
npm run dev:h5
```

## User Roles

### Vendor (摊主)
- Manage products (add, edit, delete)
- View inventory and stock alerts
- Create sales records
- View sales analytics and reports

### Customer (顾客)
- Browse products
- Search and filter products
- Add to cart
- View product details

## Key Features

1. **Glass Morphism UI**: Modern Apple-style design with frosted glass effects
2. **Emoji Placeholders**: Use emojis as product image placeholders
3. **Real-time Stock Management**: Track inventory levels with alerts
4. **Sales Analytics**: Visual charts for sales trends and top products
5. **Multi-owner Support**: Track sales by different vendors
6. **Excel Import**: Bulk import products via Excel files

## Notes

- The app uses emojis as image placeholders instead of actual images
- Cloud functions are written in JavaScript (not TypeScript) for compatibility
- Cart data is persisted locally using Taro storage
- The project supports both WeChat Mini Program and H5 platforms
