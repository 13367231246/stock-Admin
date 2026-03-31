# 路由说明文档

本文档详细说明了 Vue3 Element Admin 项目的路由配置。

## 路由概览

项目使用 Vue Router 进行路由管理，采用嵌套路由结构，主要分为两个模块：

- **主模块** (`/`)：包含首页、看板、自选股、选股、板块排名等功能
- **系统模块** (`/system`)：包含系统设置相关功能

## 路由配置

### 路由结构树

```
/
├── / (首页)
├── /dashboard (看板)
├── /self-selected-stocks (自选股)
├── /stock-selection (选股)
│   └── tail-selection (尾盘选股)
└── /sector-ranking (板块涨幅排名)

/system (系统设置)
└── ai-config (AI配置)
```

---

## 详细路由信息

### 主模块 (`/`)

#### 1. 首页路由

| 属性         | 值                            |
| ------------ | ----------------------------- |
| **路径**     | `/`                           |
| **路由名称** | `Home`                        |
| **组件**     | `@/views/home/index.vue`      |
| **布局**     | `@/layouts/default/index.vue` |
| **标题**     | 首页                          |
| **图标**     | `House`                       |
| **缓存**     | ✅ 是 (`keepAlive: true`)     |

**说明**：应用的主页，使用默认布局，支持页面缓存。

---

#### 2. 看板路由

| 属性         | 值                            |
| ------------ | ----------------------------- |
| **路径**     | `/dashboard`                  |
| **路由名称** | `Dashboard`                   |
| **组件**     | `@/views/dashboard/index.vue` |
| **布局**     | `@/layouts/default/index.vue` |
| **标题**     | 看板                          |
| **图标**     | `Monitor`                     |
| **缓存**     | ✅ 是 (`keepAlive: true`)     |

**说明**：数据看板页面，展示各类数据统计和图表，支持页面缓存。

---

#### 3. 自选股路由

| 属性         | 值                                            |
| ------------ | --------------------------------------------- |
| **路径**     | `/self-selected-stocks`                       |
| **路由名称** | `SelfSelectedStocks`                          |
| **组件**     | `@/views/home/self-selected-stocks/index.vue` |
| **布局**     | `@/layouts/default/index.vue`                 |
| **标题**     | 自选股                                        |
| **图标**     | `Plus`                                        |
| **缓存**     | ❌ 否 (`keepAlive: false`)                    |

**说明**：用户自选股票管理页面，每次进入都会重新加载数据。

---

#### 4. 选股路由（父路由）

| 属性         | 值                                |
| ------------ | --------------------------------- |
| **路径**     | `/stock-selection`                |
| **路由名称** | `StockSelection`                  |
| **组件**     | 无（重定向路由）                  |
| **布局**     | `@/layouts/default/index.vue`     |
| **重定向**   | `/stock-selection/tail-selection` |
| **标题**     | 选股                              |
| **图标**     | `Grid`                            |

**说明**：选股功能的父路由，默认重定向到"尾盘选股"页面。

##### 4.1 尾盘选股（子路由）

| 属性         | 值                                                      |
| ------------ | ------------------------------------------------------- |
| **路径**     | `/stock-selection/tail-selection`                       |
| **路由名称** | `TailSelection`                                         |
| **组件**     | `@/views/home/stock-selection/tail-selection/index.vue` |
| **标题**     | 尾盘选股                                                |
| **缓存**     | ❌ 否 (`keepAlive: false`)                              |

**说明**：尾盘选股功能页面，用于筛选尾盘股票。

---

#### 5. 板块涨幅排名路由

| 属性         | 值                                      |
| ------------ | --------------------------------------- |
| **路径**     | `/sector-ranking`                       |
| **路由名称** | `SectorRanking`                         |
| **组件**     | `@/views/home/sector-ranking/index.vue` |
| **布局**     | `@/layouts/default/index.vue`           |
| **标题**     | 板块涨幅排名                            |
| **图标**     | `Monitor`                               |
| **缓存**     | ❌ 否 (`keepAlive: false`)              |

**说明**：展示各板块涨幅排名信息，数据实时更新，不进行缓存。

---

### 系统模块 (`/system`)

#### 系统设置路由（父路由）

| 属性         | 值                            |
| ------------ | ----------------------------- |
| **路径**     | `/system`                     |
| **路由名称** | `System`                      |
| **组件**     | `@/layouts/default/index.vue` |
| **重定向**   | `/system/ai-config`           |
| **标题**     | 系统设置                      |
| **图标**     | `Setting`                     |

**说明**：系统设置模块的父路由，默认重定向到"AI 配置"页面。

##### AI 配置（子路由）

| 属性         | 值                                   |
| ------------ | ------------------------------------ |
| **路径**     | `/system/ai-config`                  |
| **路由名称** | `AiConfig`                           |
| **组件**     | `@/views/system/ai-config/index.vue` |
| **标题**     | AI 配置                              |
| **缓存**     | ❌ 否 (`keepAlive: false`)           |

**说明**：AI 相关配置管理页面，用于配置 AI 相关参数。

---

## 路由元信息说明

### Meta 字段说明

| 字段        | 类型      | 说明                              | 是否必需 |
| ----------- | --------- | --------------------------------- | -------- |
| `title`     | `string`  | 路由标题，用于菜单显示            | ✅ 是    |
| `icon`      | `string`  | 路由图标名称（Element Plus 图标） | ⚠️ 可选  |
| `keepAlive` | `boolean` | 是否启用页面缓存                  | ⚠️ 可选  |

### 页面缓存策略

- **启用缓存** (`keepAlive: true`)：页面切换时保留组件状态，适用于数据展示类页面

  - 首页 (`Home`)
  - 看板 (`Dashboard`)

- **不启用缓存** (`keepAlive: false`)：页面切换时重新加载，适用于需要实时数据的页面
  - 自选股 (`SelfSelectedStocks`)
  - 尾盘选股 (`TailSelection`)
  - 板块涨幅排名 (`SectorRanking`)
  - AI 配置 (`AiConfig`)

---

## 路由导航守卫

当前路由配置了全局前置守卫 `beforeEach`，目前仅执行 `next()` 放行所有路由。

```javascript
router.beforeEach((to, from, next) => {
  next()
})
```

**扩展建议**：可以在此处添加：

- 权限验证
- 登录状态检查
- 路由元信息处理
- 页面标题设置

---

## 路由使用示例

### 编程式导航

```javascript
// 使用路由名称导航
this.$router.push({ name: 'Home' })
this.$router.push({ name: 'Dashboard' })
this.$router.push({ name: 'SelfSelectedStocks' })

// 使用路径导航
this.$router.push('/')
this.$router.push('/dashboard')
this.$router.push('/self-selected-stocks')
```

### 声明式导航

```vue
<template>
  <router-link to="/">首页</router-link>
  <router-link :to="{ name: 'Dashboard' }">看板</router-link>
  <router-link to="/self-selected-stocks">自选股</router-link>
</template>
```

---

## 注意事项

1. **路由路径**：所有路由路径均以 `/` 开头（绝对路径）
2. **嵌套路由**：选股和系统设置模块使用了嵌套路由结构
3. **重定向**：父路由设置了默认重定向，确保访问父路由时自动跳转到子路由
4. **布局组件**：所有路由都使用 `@/layouts/default/index.vue` 作为布局组件
5. **动态导入**：所有组件都使用动态导入（懒加载），提升首屏加载性能

---

## 更新日志

- 初始版本：包含主模块和系统模块的基础路由配置

---

## 相关文件

- 路由配置文件：`src/router/index.js`
- 布局组件：`src/layouts/default/index.vue`
- 视图组件：`src/views/`
