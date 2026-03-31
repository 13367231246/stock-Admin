<template>
  <div class="header-bar" :class="{ 'layout-top': themeStore.layout === 'top' }">
    <div class="header-left">
      <!-- top 布局：logo + 菜单栏 -->
      <div v-if="themeStore.layout === 'top'" class="top-menu-container">
        <div class="top-logo-container">
          <div class="logo">
            <svg class="vue-logo" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" fill="#8b5cf6" />
            </svg>
          </div>
        </div>
        <el-menu
          :default-active="activeMenu"
          :default-openeds="defaultOpeneds"
          mode="horizontal"
          background-color="transparent"
          :text-color="themeStore.isDark ? '#cfd3dc' : '#666'"
          :active-text-color="themeStore.primaryColor"
          popper-class="top-menu-popup"
          router
        >
          <template v-for="item in flatMenuList" :key="item.path">
            <!-- 有子菜单的项 -->
            <el-sub-menu v-if="item.children && item.children.length > 0" :index="item.path">
              <template #title>
                <el-icon v-if="item.icon">
                  <component :is="item.icon" />
                </el-icon>
                <span>{{ item.title }}</span>
              </template>
              <template v-for="child in item.children" :key="child.path">
                <!-- 子菜单项：有三级路由的，使用嵌套的 el-sub-menu -->
                <el-sub-menu v-if="child.children && child.children.length > 0" :index="child.path">
                  <template #title>
                    <el-icon v-if="child.icon">
                      <component :is="child.icon" />
                    </el-icon>
                    <span>{{ child.title }}</span>
                  </template>
                  <el-menu-item v-for="grandchild in child.children" :key="grandchild.path" :index="grandchild.path">
                    {{ grandchild.title }}
                  </el-menu-item>
                </el-sub-menu>
                <!-- 子菜单项：没有三级路由的直接显示 -->
                <el-menu-item v-else :index="child.path">
                  <el-icon v-if="child.icon">
                    <component :is="child.icon" />
                  </el-icon>
                  <span>{{ child.title }}</span>
                </el-menu-item>
              </template>
            </el-sub-menu>
            <!-- 没有子菜单的项 -->
            <el-menu-item v-else :index="item.path">
              <el-icon v-if="item.icon">
                <component :is="item.icon" />
              </el-icon>
              <span>{{ item.title }}</span>
            </el-menu-item>
          </template>
        </el-menu>
      </div>
      <!-- 默认布局：面包屑导航 -->
      <div v-else class="breadcrumb-container">
        <SvgIcon v-if="themeStore.layout !== 'left'" name="fold-up" :size="16" :class="{ 'fold-icon--collapsed': appStore.sidebarCollapsed }" class="fold-icon" use-current-color @click="handleToggleSidebar" />

        <el-breadcrumb separator="/" class="breadcrumb-nav">
          <el-breadcrumb-item v-for="(item, index) in breadcrumbList" :key="index" :to="index < breadcrumbList.length - 1 ? item.path : undefined">
            <span v-if="index === breadcrumbList.length - 1" class="breadcrumb-current">{{ item.title }}</span>
            <span v-else>{{ item.title }}</span>
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>
    </div>
    <div class="header-right">
      <div class="search-input" :style="searchInputStyle" @click="handleSearchClick">
        <el-icon class="search-icon">
          <Search />
        </el-icon>
        <span class="search-text">搜索股票</span>
      </div>
      <div class="theme-toggle-wrapper" @click="handleThemeToggle">
        <el-icon size="22" v-if="themeStore.isDark" class="theme-icon" :class="{ 'ripple-active': themeRippleActive }">
          <Sunny />
        </el-icon>
        <el-icon size="20" v-else class="theme-icon" :class="{ 'ripple-active': themeRippleActive }">
          <Moon />
        </el-icon>
        <span class="ripple" v-if="themeRippleActive"></span>
      </div>
      <SvgIcon name="deepseek" :size="20" style="cursor: pointer" />

      <SvgIcon name="skin" class="skin-icon" style="cursor: pointer" :size="18" color="var(--text-color-primary)" @click="handleOpenThemeConfig" />
      <SvgIcon name="fullscreen" style="cursor: pointer" :size="14" color="var(--text-color-primary)" @click="togglePageFullscreen" />
    </div>

    <!-- 搜索股票弹窗 -->
    <el-dialog
      v-model="searchDialogVisible"
      title="搜索股票"
      :width="600"
      :close-on-click-modal="false"
      :close-on-press-escape="true"
      :show-close="false"
      class="ai-search-dialog"
      :style="{ '--el-bg-color': 'var(--bg-color)' }"
      @close="handleDialogClose"
      ref="dialogRef"
    >
      <template #header="{ close, titleId, titleClass }">
        <div class="dialog-header">
          <span :id="titleId" :class="titleClass">搜索股票</span>
          <div class="dialog-header-actions">
            <el-icon class="header-icon" @click="toggleMaximize">
              <FullScreen v-if="!isMaximized" />
              <Rank v-else />
            </el-icon>
            <el-icon class="header-icon" @click="close">
              <Close />
            </el-icon>
          </div>
        </div>
      </template>

      <div class="search-dialog-content">
        <div class="search-input-wrapper">
          <el-input
            v-model="searchKeyword"
            placeholder="输入股票代码或名称（如：600000 或 浦发银行）"
            class="dialog-search-input"
            :prefix-icon="Search"
            @input="handleSearchInput"
            @keydown.enter="handleSelectFirst"
            @keydown.esc="handleDialogClose"
            @keydown.up.prevent="handleKeyUp"
            @keydown.down.prevent="handleKeyDown"
            ref="searchInputRef"
            clearable
          />
        </div>

        <!-- 搜索结果列表 -->
        <div v-if="searchLoading" class="search-loading">
          <el-icon class="is-loading">
            <Loading />
          </el-icon>
          <span>搜索中...</span>
        </div>

        <div v-else-if="searchResults.length > 0" class="search-results">
          <div v-for="(stock, index) in searchResults" :key="stock.code" class="result-item" :class="{ selected: selectedIndex === index }" @click="handleSelectStock(stock)" @mouseenter="selectedIndex = index">
            <div class="stock-code">{{ stock.code }}</div>
            <div class="stock-name">{{ stock.name }}</div>
            <el-icon class="arrow-icon">
              <ArrowRight />
            </el-icon>
          </div>
        </div>

        <div v-else-if="searchKeyword && !searchLoading && hasSearched" class="empty-result">
          <el-empty description="未找到相关股票" :image-size="80" />
        </div>

        <div v-else class="keyboard-shortcuts">
          <div class="shortcut-item">
            <span class="shortcut-key">Enter</span>
            <span class="shortcut-desc">选择第一项</span>
          </div>
          <div class="shortcut-item">
            <span class="shortcut-key">Esc</span>
            <span class="shortcut-desc">关闭弹框</span>
          </div>
          <div class="shortcut-item">
            <span class="shortcut-key">↑↓</span>
            <span class="shortcut-desc">选择项目</span>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 主题配置抽屉 -->
    <ThemeConfig v-model="themeConfigVisible" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch, markRaw } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Search, ArrowRight, Sunny, Moon, Notification, Close, FullScreen, Rank, Brush, DataBoard, Monitor, User, Guide, House, ShoppingBag, QuestionFilled, Loading } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { searchStock } from '@/api/modules/stock-api.js'
import { useUserStore } from '@/stores/modules/user-store'
import { useThemeStore } from '@/stores/modules/theme-store'
import { useAppStore } from '@/stores/modules/app-store'
import SvgIcon from '@/components/SvgIcon/index.vue'
import ThemeConfig from '@/components/theme-config/index.vue'
import { generateMenuFromRoutes, flattenMenuList, generateSimpleMenuFromRoutes } from '@/utils/menu.js'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const themeStore = useThemeStore()
const appStore = useAppStore()

// 当前激活的菜单
const activeMenu = computed(() => route.path)

// 从用户 store 中获取权限过滤后的路由来生成菜单
const menuList = computed(() => generateMenuFromRoutes(userStore.menuRoutes))

// 扁平化菜单列表（用于 top 布局）
const flatMenuList = computed(() => flattenMenuList(menuList.value))

// 默认展开的菜单项（用于 top 布局）- 水平菜单不默认展开
const defaultOpeneds = computed(() => {
  return []
})

const searchDialogVisible = ref(false)
const searchKeyword = ref('')
const isMaximized = ref(false)
const searchInputRef = ref(null)
const dialogRef = ref(null)
const dialogElementRef = ref(null)
const isPageFullscreen = ref(false)
const themeRippleActive = ref(false)
const themeConfigVisible = ref(false)

// 股票搜索相关
const searchResults = ref([])
const searchLoading = ref(false)
const selectedIndex = ref(0)
const hasSearched = ref(false)
let searchTimer = null

// 字体大小选项
const fontSizes = ['13', '13.5', '14', '15', '15.5', '16']
const currentFontSize = ref('16')

// 将 hex 颜色转换为 rgba
const hexToRgba = (hex, alpha = 1) => {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

// 生成较亮的颜色（用于渐变）
const lightenColor = (hex, percent = 10) => {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const newR = Math.min(255, Math.floor(r + (255 - r) * (percent / 100)))
  const newG = Math.min(255, Math.floor(g + (255 - g) * (percent / 100)))
  const newB = Math.min(255, Math.floor(b + (255 - b) * (percent / 100)))
  return `rgb(${newR}, ${newG}, ${newB})`
}

// 生成较暗的颜色（用于渐变）
const darkenColor = (hex, percent = 10) => {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const newR = Math.max(0, Math.floor(r * (1 - percent / 100)))
  const newG = Math.max(0, Math.floor(g * (1 - percent / 100)))
  const newB = Math.max(0, Math.floor(b * (1 - percent / 100)))
  return `rgb(${newR}, ${newG}, ${newB})`
}

// 搜索股票输入框样式（使用主题配色，创建明显的渐变色）
const searchInputStyle = computed(() => {
  const primaryColor = themeStore.primaryColor
  // 创建渐变：从较亮的颜色（顶部）到较暗的颜色（底部）
  const lightColor = lightenColor(primaryColor, 8) // 顶部更亮
  const darkColor = darkenColor(primaryColor, 5) // 底部稍暗
  const shadowColor = hexToRgba(primaryColor, 0.25)

  return {
    background: `linear-gradient(180deg, ${lightColor} 0%, ${primaryColor} 50%, ${darkColor} 100%)`,
    boxShadow: `0 4px 12px ${shadowColor}`
  }
})

// 简化的菜单列表（用于面包屑导航，不需要图标）
const simpleMenuList = computed(() => generateSimpleMenuFromRoutes(userStore.menuRoutes))

// 根据当前路由找到对应的主菜单
const findMainMenuByPath = (path) => {
  if (!simpleMenuList.value || !Array.isArray(simpleMenuList.value)) {
    return null
  }

  for (const item of simpleMenuList.value) {
    if (item.path === path) {
      return item
    }
    if (item.children) {
      for (const child of item.children) {
        if (child.path === path || path.startsWith(child.path + '/')) {
          return item
        }
        if (child.children) {
          for (const grandchild of child.children) {
            if (grandchild.path === path) {
              return item
            }
          }
        }
      }
    }
  }
  return null
}

// 生成面包屑导航
const breadcrumbList = computed(() => {
  // 找到对应的主菜单
  const mainMenu = findMainMenuByPath(route.path)
  const mainMenuBreadcrumb = mainMenu ? [{ title: mainMenu.title, path: mainMenu.path }] : []

  // 获取路由匹配的项
  const matched = route.matched.filter((item) => item.meta && item.meta.title)
  const routeBreadcrumbs = matched.map((item) => ({
    title: item.meta.title,
    path: item.path
  }))

  // 合并主菜单和路由面包屑，避免重复
  const combined = [...mainMenuBreadcrumb]
  routeBreadcrumbs.forEach((item) => {
    // 如果主菜单路径和第一个路由路径相同，跳过
    if (combined.length > 0 && combined[0].path === item.path) {
      return
    }
    combined.push(item)
  })

  return combined
})

const handleSearchClick = () => {
  searchDialogVisible.value = true
  // 弹窗打开后聚焦到输入框并保存 dialog 元素引用
  setTimeout(() => {
    if (searchInputRef.value) {
      searchInputRef.value.focus()
    }
    // 保存 dialog 元素引用
    const dialogEl = document.querySelector('.ai-search-dialog .el-dialog') || document.querySelector('.el-dialog:last-of-type')
    if (dialogEl) {
      dialogElementRef.value = dialogEl
    }
  }, 200)
}

const handleDialogClose = () => {
  searchDialogVisible.value = false
  searchKeyword.value = ''
  searchResults.value = []
  selectedIndex.value = 0
  hasSearched.value = false
  dialogElementRef.value = null
  // 如果处于全屏状态，退出全屏
  if (isMaximized.value) {
    if (document.exitFullscreen) {
      document.exitFullscreen()
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen()
    } else if (document.mozCancelFullScreen) {
      document.mozCancelFullScreen()
    } else if (document.msExitFullscreen) {
      document.msExitFullscreen()
    }
    isMaximized.value = false
  }
}

const toggleMaximize = async () => {
  await nextTick()

  // 优先使用保存的元素引用
  let dialogElement = dialogElementRef.value

  // 如果引用不存在，尝试查找
  if (!dialogElement) {
    // 方式1: 通过类名查找
    dialogElement = document.querySelector('.ai-search-dialog .el-dialog')

    // 方式2: 如果方式1失败，尝试查找所有 el-dialog
    if (!dialogElement) {
      const dialogs = document.querySelectorAll('.el-dialog')
      // 找到最后一个（通常是当前打开的）
      if (dialogs.length > 0) {
        dialogElement = dialogs[dialogs.length - 1]
      }
    }

    // 保存引用以便下次使用
    if (dialogElement) {
      dialogElementRef.value = dialogElement
    }
  }

  if (!dialogElement) {
    console.error('无法找到弹窗元素')
    ElMessage.warning('无法找到弹窗元素，请稍后重试')
    return
  }

  try {
    if (!isMaximized.value) {
      // 进入全屏
      if (dialogElement.requestFullscreen) {
        await dialogElement.requestFullscreen()
      } else if (dialogElement.webkitRequestFullscreen) {
        await dialogElement.webkitRequestFullscreen()
      } else if (dialogElement.mozRequestFullScreen) {
        await dialogElement.mozRequestFullScreen()
      } else if (dialogElement.msRequestFullscreen) {
        await dialogElement.msRequestFullscreen()
      }
      isMaximized.value = true
    } else {
      // 退出全屏
      if (document.exitFullscreen) {
        await document.exitFullscreen()
      } else if (document.webkitExitFullscreen) {
        await document.webkitExitFullscreen()
      } else if (document.mozCancelFullScreen) {
        await document.mozCancelFullScreen()
      } else if (document.msExitFullscreen) {
        await document.msExitFullscreen()
      }
      isMaximized.value = false
    }
  } catch (error) {
    console.error('全屏操作失败:', error)
    ElMessage.warning('浏览器不支持全屏功能或操作被拒绝')
  }
}

// 监听全屏状态变化（弹窗全屏）
const handleFullscreenChange = () => {
  const fullscreenEl = document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement
  // 只有当全屏元素是 dialog 时才更新 isMaximized
  if (fullscreenEl && fullscreenEl.classList.contains('el-dialog')) {
    isMaximized.value = true
  } else if (!fullscreenEl) {
    isMaximized.value = false
  }
}

// 监听页面全屏状态变化
const handlePageFullscreenChange = () => {
  const fullscreenEl = document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement
  // 如果全屏元素是 document.documentElement 或 body，说明是页面全屏
  if (fullscreenEl === document.documentElement || fullscreenEl === document.body) {
    isPageFullscreen.value = true
  } else if (!fullscreenEl) {
    // 退出全屏时
    isPageFullscreen.value = false
  }
}

// 切换页面全屏
const togglePageFullscreen = async () => {
  try {
    if (!isPageFullscreen.value) {
      // 进入全屏
      const element = document.documentElement
      if (element.requestFullscreen) {
        await element.requestFullscreen()
      } else if (element.webkitRequestFullscreen) {
        await element.webkitRequestFullscreen()
      } else if (element.mozRequestFullScreen) {
        await element.mozRequestFullScreen()
      } else if (element.msRequestFullscreen) {
        await element.msRequestFullscreen()
      }
      isPageFullscreen.value = true
    } else {
      // 退出全屏
      if (document.exitFullscreen) {
        await document.exitFullscreen()
      } else if (document.webkitExitFullscreen) {
        await document.webkitExitFullscreen()
      } else if (document.mozCancelFullScreen) {
        await document.mozCancelFullScreen()
      } else if (document.msExitFullscreen) {
        await document.msExitFullscreen()
      }
      isPageFullscreen.value = false
    }
  } catch (error) {
    console.error('页面全屏操作失败:', error)
    ElMessage.warning('浏览器不支持全屏功能或操作被拒绝')
  }
}

// 在组件挂载时添加全屏监听
onMounted(() => {
  // 从 localStorage 恢复字体大小
  const savedFontSize = localStorage.getItem('fontSize')
  if (savedFontSize && fontSizes.includes(savedFontSize)) {
    currentFontSize.value = savedFontSize
    document.documentElement.style.fontSize = `${savedFontSize}px`
    document.documentElement.style.setProperty('--base-font-size', `${savedFontSize}px`)
  } else {
    // 设置默认字体大小
    document.documentElement.style.setProperty('--base-font-size', '16px')
  }

  // 监听弹窗打开，动态设置背景色
  watch(searchDialogVisible, (visible) => {
    if (visible) {
      nextTick(() => {
        setTimeout(() => {
          const dialogEl = document.querySelector('.ai-search-dialog .el-dialog')
          if (dialogEl) {
            const bgColor = getComputedStyle(document.documentElement).getPropertyValue('--bg-color').trim()
            dialogEl.style.setProperty('background-color', bgColor || 'var(--bg-color)', 'important')
            dialogEl.style.setProperty('--el-bg-color', bgColor || 'var(--bg-color)', 'important')
            const header = dialogEl.querySelector('.el-dialog__header')
            const body = dialogEl.querySelector('.el-dialog__body')
            const footer = dialogEl.querySelector('.el-dialog__footer')
            const dialogHeader = dialogEl.querySelector('.dialog-header')
            const titleSpan = dialogEl.querySelector('.dialog-header span')
            const inputWrapper = dialogEl.querySelector('.search-input-wrapper')
            const inputInner = dialogEl.querySelector('.dialog-search-input .el-input__inner')
            const inputWrapperEl = dialogEl.querySelector('.dialog-search-input .el-input__wrapper')

            if (header) {
              header.style.setProperty('background-color', bgColor || 'var(--bg-color)', 'important')
              header.style.setProperty('--el-bg-color', bgColor || 'var(--bg-color)', 'important')
            }
            if (dialogHeader) {
              const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-color-primary').trim()
              dialogHeader.style.setProperty('color', textColor || 'var(--text-color-primary)', 'important')
            }
            if (titleSpan) {
              const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-color-primary').trim()
              titleSpan.style.setProperty('color', textColor || 'var(--text-color-primary)', 'important')
            }
            if (inputWrapperEl) {
              const pageBgColor = getComputedStyle(document.documentElement).getPropertyValue('--bg-color-page').trim()
              inputWrapperEl.style.setProperty('background-color', pageBgColor || 'var(--bg-color-page)', 'important')
              inputWrapperEl.style.setProperty('--el-bg-color', pageBgColor || 'var(--bg-color-page)', 'important')
            }
            if (inputInner) {
              const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-color-primary').trim()
              inputInner.style.setProperty('color', textColor || 'var(--text-color-primary)', 'important')
            }
            if (body) {
              body.style.setProperty('background-color', bgColor || 'var(--bg-color)', 'important')
              body.style.setProperty('--el-bg-color', bgColor || 'var(--bg-color)', 'important')
            }
            if (footer) {
              footer.style.setProperty('background-color', bgColor || 'var(--bg-color)', 'important')
              footer.style.setProperty('--el-bg-color', bgColor || 'var(--bg-color)', 'important')
            }
          }
        }, 100)
      })
    }
  })

  document.addEventListener('fullscreenchange', handleFullscreenChange)
  document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
  document.addEventListener('mozfullscreenchange', handleFullscreenChange)
  document.addEventListener('MSFullscreenChange', handleFullscreenChange)

  // 页面全屏监听
  document.addEventListener('fullscreenchange', handlePageFullscreenChange)
  document.addEventListener('webkitfullscreenchange', handlePageFullscreenChange)
  document.addEventListener('mozfullscreenchange', handlePageFullscreenChange)
  document.addEventListener('MSFullscreenChange', handlePageFullscreenChange)

  // 初始化全屏状态
  handlePageFullscreenChange()
})

onUnmounted(() => {
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
  document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
  document.removeEventListener('mozfullscreenchange', handleFullscreenChange)
  document.removeEventListener('MSFullscreenChange', handleFullscreenChange)

  // 移除页面全屏监听
  document.removeEventListener('fullscreenchange', handlePageFullscreenChange)
  document.removeEventListener('webkitfullscreenchange', handlePageFullscreenChange)
  document.removeEventListener('mozfullscreenchange', handlePageFullscreenChange)
  document.removeEventListener('MSFullscreenChange', handlePageFullscreenChange)
})

// 搜索输入处理（防抖）
const handleSearchInput = () => {
  if (!searchKeyword.value.trim()) {
    searchResults.value = []
    hasSearched.value = false
    return
  }

  // 防抖处理
  if (searchTimer) {
    clearTimeout(searchTimer)
  }

  searchTimer = setTimeout(async () => {
    searchLoading.value = true
    selectedIndex.value = 0
    hasSearched.value = true

    try {
      const response = await searchStock(searchKeyword.value.trim())
      searchResults.value = response.data || []
    } catch (error) {
      console.error('搜索股票失败:', error)
      searchResults.value = []
    } finally {
      searchLoading.value = false
    }
  }, 300)
}

// 选择股票
const handleSelectStock = (stock) => {
  // 跳转到股票详情页
  router.push({
    path: '/stock-detail',
    query: {
      code: stock.code,
      name: stock.name
    }
  })
  handleDialogClose()
}

// 选择第一项
const handleSelectFirst = () => {
  if (searchResults.value.length > 0) {
    handleSelectStock(searchResults.value[selectedIndex.value])
  }
}

// 键盘上下选择
const handleKeyUp = () => {
  if (selectedIndex.value > 0) {
    selectedIndex.value--
  }
}

const handleKeyDown = () => {
  if (selectedIndex.value < searchResults.value.length - 1) {
    selectedIndex.value++
  }
}

const handleConfirmSearch = () => {
  handleSelectFirst()
}

// 主题切换处理，添加涟漪动画
const handleThemeToggle = () => {
  // 触发涟漪动画
  themeRippleActive.value = true
  // 切换主题
  themeStore.toggleTheme()
  // 动画结束后重置
  setTimeout(() => {
    themeRippleActive.value = false
  }, 600)
}

// 打开主题配置面板
const handleOpenThemeConfig = () => {
  themeConfigVisible.value = true
}

// 切换菜单栏展开/收起
const handleToggleSidebar = () => {
  appStore.toggleSidebar()
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
