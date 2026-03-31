<template>
  <div class="app-container">
    <sidebar v-if="!isMobile && themeStore.layout !== 'top'" />
    <div class="main-container" :class="{
      'sidebar-collapsed': appStore.sidebarCollapsed && themeStore.layout !== 'left',
      'header-fixed': themeStore.fixedHeader,
      'tags-hidden': !themeStore.showTags,
      'layout-left': themeStore.layout === 'left',
      'layout-top': themeStore.layout === 'top'
    }">
      <header-bar />
      <div v-if="themeStore.showTags" class="tabs-container">
        <!-- 首页标签，不可拖拽 -->
        <div v-for="view in homeViews" :key="view.path" class="tab-item"
          :class="{ active: view.path === currentPath, fixed: view.fixed }" @click="handleTabClick(view.path)"
          @contextmenu.prevent="handleContextMenu($event, view.path)">
          <el-icon>
            <component :is="getIcon(view.icon)" />
          </el-icon>
          <span>{{ view.title }}</span>
          <el-icon v-if="view.fixed" class="fixed-icon" title="已固定">
            <Lock />
          </el-icon>
        </div>
        <!-- 其他标签，可拖拽 -->
        <draggable v-model="draggableViews" :disabled="!themeStore.tagDraggable" :animation="200" item-key="path"
          class="draggable-tabs" @end="handleDragEnd">
          <template #item="{ element: view }">
            <div class="tab-item" :class="{
              active: view.path === currentPath,
              fixed: view.fixed
            }" @click="handleTabClick(view.path)" @contextmenu.prevent="handleContextMenu($event, view.path)">
              <el-icon>
                <component :is="getIcon(view.icon)" />
              </el-icon>
              <span>{{ view.title }}</span>
              <el-icon v-if="view.fixed" class="fixed-icon" title="已固定">
                <Lock />
              </el-icon>
              <el-icon v-if="!view.fixed" class="close-icon" @click.stop="closeTab(view.path)">
                <Close />
              </el-icon>
            </div>
          </template>
        </draggable>
      </div>
      <div class="app-main">
        <router-view v-slot="{ Component }">
          <transition :name="themeStore.pageTransition || ''" mode="out-in">
            <keep-alive :include="appStore.cachedViews" :max="50">
              <component :is="Component" :key="route.fullPath" />
            </keep-alive>
          </transition>
        </router-view>
      </div>
    </div>
    <!-- 右键菜单 -->
    <div v-if="contextMenuVisible" class="context-menu" :style="{ left: contextMenuX + 'px', top: contextMenuY + 'px' }"
      @click.stop>
      <div class="menu-item" @click="handleRefresh">
        <el-icon>
          <Refresh />
        </el-icon>
        <span>刷新</span>
      </div>
      <div class="menu-item" @click="handleToggleFixed">
        <el-icon>
          <Lock />
        </el-icon>
        <span>{{ currentContextView?.fixed ? '取消固定' : '开启固定' }}</span>
      </div>
      <div class="menu-item" @click="handleCloseOthers">
        <el-icon>
          <Close />
        </el-icon>
        <span>关闭其他</span>
      </div>
      <div class="menu-item" @click="handleCloseLeft">
        <el-icon>
          <ArrowLeft />
        </el-icon>
        <span>关闭左侧</span>
      </div>
      <div class="menu-item" @click="handleCloseRight">
        <el-icon>
          <ArrowRight />
        </el-icon>
        <span>关闭右侧</span>
      </div>
      <div class="menu-item" @click="handleCloseAll">
        <el-icon>
          <Close />
        </el-icon>
        <span>关闭全部</span>
      </div>
    </div>
    <!-- 遮罩层，点击后关闭菜单 -->
    <div v-if="contextMenuVisible" class="context-menu-overlay" @click="closeContextMenu"></div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Close, Grid, Refresh, Lock, ArrowLeft, ArrowRight } from '@element-plus/icons-vue'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import draggable from 'vuedraggable'
import Sidebar from './components/side-bar/index.vue'
import HeaderBar from './components/header-bar/index.vue'
import { useAppStore } from '@/stores/modules/app-store'
import { useThemeStore } from '@/stores/modules/theme-store'

// 获取图标组件（动态从 ElementPlusIconsVue 中获取）
const getIcon = (iconName) => {
  if (!iconName) return Grid
  // 从 ElementPlusIconsVue 中获取对应的图标组件
  return ElementPlusIconsVue[iconName] || Grid
}

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const themeStore = useThemeStore()
const isMobile = computed(() => window.innerWidth < 768)
// 对于股票详情页，使用 fullPath 作为当前路径标识
const currentPath = computed(() => (route.name === 'StockDetail' ? route.fullPath : route.path))

// 默认页标签列表（不可拖拽）- Dashboard 作为默认页
const homeViews = computed(() => {
  return appStore.visitedViews.filter((v) => v.path === '/dashboard')
})

// 可拖拽的标签列表（排除默认页）
const draggableViews = computed({
  get: () => {
    return appStore.visitedViews.filter((v) => v.path !== '/dashboard')
  },
  set: (newViews) => {
    // 合并默认页和其他标签，确保默认页始终在第一位
    const homeView = appStore.visitedViews.find((v) => v.path === '/dashboard')
    const orderedViews = homeView ? [homeView, ...newViews] : newViews
    appStore.updateViewsOrder(orderedViews)
  }
})

// 右键菜单相关
const contextMenuVisible = ref(false)
const contextMenuX = ref(0)
const contextMenuY = ref(0)
const currentContextPath = ref('')
const currentContextView = computed(() => {
  return appStore.visitedViews.find((v) => v.path === currentContextPath.value)
})

// 获取路由图标（如果当前路由没有图标，从父路由继承）
const getRouteIcon = (route) => {
  if (route.meta?.icon) {
    return route.meta.icon
  }
  // 从父路由中查找图标
  const matched = route.matched || []
  for (let i = matched.length - 1; i >= 0; i--) {
    if (matched[i].meta?.icon) {
      return matched[i].meta.icon
    }
  }
  return 'Grid' // 默认图标
}

// 添加访问视图的函数
const addView = (route) => {
  // 只添加有 title 的路由
  if (route.meta?.title) {
    // 对于股票详情页，使用 fullPath 作为唯一标识，支持同时打开多个
    const isStockDetail = route.name === 'StockDetail'
    const viewPath = isStockDetail ? route.fullPath : route.path

    // 动态生成标题：股票详情页使用"股票名称 - 股票详情"
    let viewTitle = route.meta.title
    if (isStockDetail && route.query?.name) {
      viewTitle = `${route.query.name} - ${route.meta.title}`
    }

    appStore.addVisitedView({
      path: viewPath,
      name: route.name,
      meta: {
        ...route.meta,
        title: viewTitle,
        icon: getRouteIcon(route)
      }
    })

    // 根据 keepAlive 配置管理缓存
    if (route.meta?.keepAlive) {
      if (isStockDetail) {
        // 股票详情页：将组件 name 添加到缓存列表（用于 keep-alive 的 include）
        // 由于使用了 :key="route.fullPath"，每个不同的 fullPath 会创建不同的缓存实例
        if (route.name && !appStore.cachedViews.includes(route.name)) {
          appStore.addCachedView(route.name)
        }
      } else if (route.name) {
        // 其他页面使用 name 作为缓存标识
        appStore.addCachedView(route.name)
      }
    } else if (route.name && !isStockDetail) {
      // 如果路由配置了 keepAlive 为 false，则从缓存列表中移除
      appStore.removeCachedView(route.name)
    }
  }
}

// 监听路由变化，自动添加新的标签页
// 对于股票详情页，需要监听 fullPath 以支持不同股票代码
watch(
  () => (route.name === 'StockDetail' ? route.fullPath : route.path),
  () => {
    addView(route)
  },
  { immediate: true }
)

const closeTab = (path) => {
  const view = appStore.visitedViews.find((v) => v.path === path)
  // 固定标签页不能通过点击关闭按钮关闭
  if (view?.fixed) {
    return
  }

  // 如果该视图在缓存中，清除对应的缓存
  if (view?.name) {
    if (view.name === 'StockDetail') {
      // 记录已关闭的股票详情页路径，用于下次打开时判断是否需要刷新
      appStore.addClosedStockDetailPath(path)
      // 对于股票详情页，检查是否还有其他股票详情页标签
      const hasOtherStockDetail = appStore.visitedViews.some((v) => v.name === 'StockDetail' && v.path !== path)
      // 如果没有其他股票详情页标签，从缓存列表中移除组件 name
      if (!hasOtherStockDetail) {
        appStore.removeCachedView(view.name)
      }
    } else {
      // 其他页面直接移除缓存
      appStore.removeCachedView(view.name)
    }
  }

  appStore.removeVisitedView(path)
  if (path === (route.name === 'StockDetail' ? route.fullPath : route.path) && appStore.visitedViews.length > 0) {
    router.push(appStore.visitedViews[appStore.visitedViews.length - 1].path)
  }
}

const handleTabClick = (path) => {
  router.push(path)
}

// 拖拽结束处理
const handleDragEnd = () => {
  // 拖拽结束后，确保首页始终在第一位（通过 computed setter 已经处理）
  // 这里可以添加额外的逻辑，比如保存到 localStorage 等
}

// 右键菜单处理
const handleContextMenu = (event, path) => {
  currentContextPath.value = path
  // 确保菜单不超出屏幕边界
  const menuWidth = 160
  const menuHeight = 240
  let x = event.clientX
  let y = event.clientY

  if (x + menuWidth > window.innerWidth) {
    x = window.innerWidth - menuWidth - 10
  }
  if (y + menuHeight > window.innerHeight) {
    y = window.innerHeight - menuHeight - 10
  }

  contextMenuX.value = x
  contextMenuY.value = y
  contextMenuVisible.value = true
}

const closeContextMenu = () => {
  contextMenuVisible.value = false
}

// 刷新当前标签页（整页刷新）
const handleRefresh = () => {
  closeContextMenu()
  window.location.reload()
}

// 切换固定状态
const handleToggleFixed = () => {
  appStore.toggleFixedView(currentContextPath.value)
  closeContextMenu()
}

// 关闭其他标签页
const handleCloseOthers = () => {
  const currentView = appStore.visitedViews.find((v) => v.path === currentContextPath.value)
  const viewsToClose = appStore.visitedViews.filter((v) => v.path !== currentContextPath.value && !v.fixed && v.path !== '/dashboard')

  // 清除要关闭的视图的缓存
  const stockDetailViewsToClose = []
  viewsToClose.forEach((view) => {
    if (view.name) {
      if (view.name === 'StockDetail') {
        stockDetailViewsToClose.push(view.path)
      } else {
        appStore.removeCachedView(view.name)
      }
    }
  })

  appStore.closeOtherViews(currentContextPath.value)

  // 检查关闭后是否还有股票详情页标签，如果没有则移除缓存
  if (stockDetailViewsToClose.length > 0) {
    const hasOtherStockDetail = appStore.visitedViews.some((v) => v.name === 'StockDetail')
    if (!hasOtherStockDetail) {
      appStore.removeCachedView('StockDetail')
    }
  }
  // 如果当前路由被关闭，跳转到固定标签页或第一个标签页
  if (currentContextPath.value === (route.name === 'StockDetail' ? route.fullPath : route.path)) {
    const remainingViews = appStore.visitedViews
    if (remainingViews.length > 0) {
      router.push(remainingViews[remainingViews.length - 1].path)
    }
  }
  closeContextMenu()
}

// 关闭左侧标签页
const handleCloseLeft = () => {
  const currentIndex = appStore.visitedViews.findIndex((v) => v.path === currentContextPath.value)
  const viewsToClose = appStore.visitedViews.filter((v, i) => {
    return i < currentIndex && !v.fixed && v.path !== '/dashboard'
  })

  // 清除要关闭的视图的缓存
  const stockDetailViewsToClose = []
  viewsToClose.forEach((view) => {
    if (view.name) {
      if (view.name === 'StockDetail') {
        stockDetailViewsToClose.push(view.path)
      } else {
        appStore.removeCachedView(view.name)
      }
    }
  })

  appStore.closeLeftViews(currentContextPath.value)

  // 检查关闭后是否还有股票详情页标签，如果没有则移除缓存
  if (stockDetailViewsToClose.length > 0) {
    const hasOtherStockDetail = appStore.visitedViews.some((v) => v.name === 'StockDetail')
    if (!hasOtherStockDetail) {
      appStore.removeCachedView('StockDetail')
    }
  }
  // 如果当前路由被关闭，跳转到当前标签页
  if ((route.name === 'StockDetail' ? route.fullPath : route.path) !== currentContextPath.value) {
    router.push(currentContextPath.value)
  }
  closeContextMenu()
}

// 关闭右侧标签页
const handleCloseRight = () => {
  const currentIndex = appStore.visitedViews.findIndex((v) => v.path === currentContextPath.value)
  const viewsToClose = appStore.visitedViews.filter((v, i) => {
    return i > currentIndex && !v.fixed
  })

  // 清除要关闭的视图的缓存
  const stockDetailViewsToClose = []
  viewsToClose.forEach((view) => {
    if (view.name) {
      if (view.name === 'StockDetail') {
        stockDetailViewsToClose.push(view.path)
      } else {
        appStore.removeCachedView(view.name)
      }
    }
  })

  appStore.closeRightViews(currentContextPath.value)

  // 检查关闭后是否还有股票详情页标签，如果没有则移除缓存
  if (stockDetailViewsToClose.length > 0) {
    const hasOtherStockDetail = appStore.visitedViews.some((v) => v.name === 'StockDetail')
    if (!hasOtherStockDetail) {
      appStore.removeCachedView('StockDetail')
    }
  }
  closeContextMenu()
}

// 关闭全部标签页
const handleCloseAll = () => {
  // 清除所有非固定标签页的缓存
  const viewsToClose = appStore.visitedViews.filter((v) => !v.fixed && v.path !== '/dashboard')
  const hasStockDetail = viewsToClose.some((v) => v.name === 'StockDetail')

  viewsToClose.forEach((view) => {
    if (view.name && view.name !== 'StockDetail') {
      appStore.removeCachedView(view.name)
    }
  })

  appStore.closeAllViews()

  // 如果关闭的标签中有股票详情页，且关闭后没有其他股票详情页，则移除缓存
  if (hasStockDetail) {
    const hasOtherStockDetail = appStore.visitedViews.some((v) => v.name === 'StockDetail')
    if (!hasOtherStockDetail) {
      appStore.removeCachedView('StockDetail')
    }
  }

  const remainingViews = appStore.visitedViews
  if (remainingViews.length > 0) {
    router.push(remainingViews[remainingViews.length - 1].path)
  } else {
    // 如果没有标签页了，跳转到默认页
    router.push('/dashboard')
  }
  closeContextMenu()
}

const handleResize = () => {
  if (window.innerWidth < 768) {
    appStore.setSidebarCollapsed(true)
  }
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
  // 点击其他地方关闭右键菜单
  document.addEventListener('click', closeContextMenu)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  document.removeEventListener('click', closeContextMenu)
})
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
