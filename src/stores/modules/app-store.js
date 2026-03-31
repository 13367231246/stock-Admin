import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const VISITED_VIEWS_KEY = 'visited-views'

/**
 * @description 应用 Store
 */
export const useAppStore = defineStore('app-store', () => {
  const sidebarCollapsed = ref(false)

  // 从 localStorage 恢复访问视图
  const loadVisitedViews = () => {
    try {
      const stored = localStorage.getItem(VISITED_VIEWS_KEY)
      if (stored) {
        return JSON.parse(stored)
      }
    } catch (error) {
      console.error('Failed to load visited views from localStorage:', error)
    }
    return []
  }

  const visitedViews = ref(loadVisitedViews())

  // 缓存组件名称列表（用于 keep-alive 的 include）
  const cachedViews = ref([])

  // 已关闭的股票详情页路径列表（用于判断是否需要刷新数据）
  const closedStockDetailPaths = ref([])

  // 保存访问视图到 localStorage
  const saveVisitedViews = () => {
    try {
      localStorage.setItem(VISITED_VIEWS_KEY, JSON.stringify(visitedViews.value))
    } catch (error) {
      console.error('Failed to save visited views to localStorage:', error)
    }
  }

  // 监听 visitedViews 变化，自动保存
  watch(
    visitedViews,
    () => {
      saveVisitedViews()
    },
    { deep: true }
  )

  // 切换侧边栏
  const toggleSidebar = () => {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  // 设置侧边栏状态
  const setSidebarCollapsed = (collapsed) => {
    sidebarCollapsed.value = collapsed
  }
  // 添加访问视图
  const addVisitedView = (view) => {
    const existingView = visitedViews.value.find((v) => v.path === view.path)
    if (existingView) {
      // 如果视图已存在，更新标题（用于股票详情页动态更新标题）
      if (view.meta?.title) {
        existingView.title = view.meta.title
      }
      return
    }
    visitedViews.value.push({
      title: view.meta?.title || '未命名',
      path: view.path,
      name: view.name,
      icon: view.meta?.icon || 'Grid',
      fixed: view.fixed || false
    })
    // 保存到 localStorage（watch 会自动触发，但这里显式调用确保同步）
    saveVisitedViews()
  }

  // 更新视图标题
  const updateViewTitle = (path, title) => {
    const view = visitedViews.value.find((v) => v.path === path)
    if (view) {
      view.title = title
      saveVisitedViews()
    }
  }

  // 移除访问视图
  const removeVisitedView = (path) => {
    const index = visitedViews.value.findIndex((v) => v.path === path)
    if (index > -1) {
      visitedViews.value.splice(index, 1)
      // 保存到 localStorage
      saveVisitedViews()
    }
  }

  // 切换固定状态
  const toggleFixedView = (path) => {
    const view = visitedViews.value.find((v) => v.path === path)
    if (view) {
      view.fixed = !view.fixed
      saveVisitedViews()
    }
  }

  // 关闭其他标签页
  const closeOtherViews = (path) => {
    const view = visitedViews.value.find((v) => v.path === path)
    if (view) {
      // 保留当前标签页、固定标签页和默认页
      visitedViews.value = visitedViews.value.filter((v) => v.path === path || v.fixed || v.path === '/dashboard')
      saveVisitedViews()
    }
  }

  // 关闭左侧标签页
  const closeLeftViews = (path) => {
    const index = visitedViews.value.findIndex((v) => v.path === path)
    if (index > -1) {
      // 保留固定标签页、默认页和当前标签页及其右侧的标签页
      visitedViews.value = visitedViews.value.filter((v, i) => {
        return v.fixed || v.path === '/dashboard' || i >= index
      })
      saveVisitedViews()
    }
  }

  // 关闭右侧标签页
  const closeRightViews = (path) => {
    const index = visitedViews.value.findIndex((v) => v.path === path)
    if (index > -1) {
      // 保留固定标签页和当前标签页及其左侧的标签页
      visitedViews.value = visitedViews.value.filter((v, i) => {
        return v.fixed || i <= index
      })
      saveVisitedViews()
    }
  }

  // 关闭全部标签页
  const closeAllViews = () => {
    // 只保留固定标签页和默认页
    visitedViews.value = visitedViews.value.filter((v) => v.fixed || v.path === '/dashboard')
    saveVisitedViews()
  }

  // 更新标签顺序
  const updateViewsOrder = (newOrder) => {
    visitedViews.value = newOrder
    saveVisitedViews()
  }

  // 添加缓存组件名称
  const addCachedView = (name) => {
    if (name && !cachedViews.value.includes(name)) {
      cachedViews.value.push(name)
    }
  }

  // 移除缓存组件名称
  const removeCachedView = (name) => {
    const index = cachedViews.value.indexOf(name)
    if (index > -1) {
      cachedViews.value.splice(index, 1)
    }
  }

  // 清除所有缓存
  const clearAllCachedViews = () => {
    cachedViews.value = []
  }

  // 添加已关闭的股票详情页路径
  const addClosedStockDetailPath = (path) => {
    if (path && !closedStockDetailPaths.value.includes(path)) {
      closedStockDetailPaths.value.push(path)
    }
  }

  // 检查并移除已关闭的股票详情页路径（用于判断是否需要刷新）
  const checkAndRemoveClosedPath = (path) => {
    const index = closedStockDetailPaths.value.indexOf(path)
    if (index > -1) {
      closedStockDetailPaths.value.splice(index, 1)
      return true // 返回 true 表示该路径之前被关闭过，需要刷新
    }
    return false
  }

  return {
    sidebarCollapsed,

    visitedViews,
    cachedViews,
    closedStockDetailPaths,
    toggleSidebar,
    setSidebarCollapsed,

    addVisitedView,
    updateViewTitle,
    removeVisitedView,
    toggleFixedView,
    closeOtherViews,
    closeLeftViews,
    closeRightViews,
    closeAllViews,
    updateViewsOrder,
    addCachedView,
    removeCachedView,
    clearAllCachedViews,
    addClosedStockDetailPath,
    checkAndRemoveClosedPath
  }
})
