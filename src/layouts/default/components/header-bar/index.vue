<template>
  <div class="header-bar" :class="{ 'layout-top': themeStore.layout === 'top' }">
    <div class="header-left">
      <div v-if="themeStore.layout === 'top'" class="top-menu-container">
        <div class="top-logo-container">
          <div class="logo">
            <svg class="vue-logo" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" fill="#8b5cf6" />
            </svg>
          </div>
        </div>
        <AppMenu
          mode="horizontal"
          :items="flatMenuList"
          :selected-key="activeMenu"
          menu-theme="dark"
          class="top-menu"
        />
      </div>

      <div v-else class="breadcrumb-container">
        <SvgIcon
          v-if="themeStore.layout !== 'left'"
          name="fold-up"
          :size="16"
          :class="{ 'fold-icon--collapsed': appStore.sidebarCollapsed }"
          class="fold-icon"
          use-current-color
          @click="handleToggleSidebar"
        />
        <a-breadcrumb separator="/" class="breadcrumb-nav">
          <a-breadcrumb-item v-for="(item, index) in breadcrumbList" :key="item.path">
            <router-link v-if="index < breadcrumbList.length - 1" :to="item.path">{{ item.title }}</router-link>
            <span v-else class="breadcrumb-current">{{ item.title }}</span>
          </a-breadcrumb-item>
        </a-breadcrumb>
      </div>
    </div>

    <div class="header-right">
      <div class="search-input" :style="searchInputStyle" @click="handleSearchClick">
        <SearchOutlined class="search-icon" />
        <span class="search-text">搜索股票</span>
      </div>

      <div class="theme-toggle-wrapper" @click="handleThemeToggle">
        <BulbOutlined v-if="themeStore.isDark" class="theme-icon" :class="{ 'ripple-active': themeRippleActive }" />
        <BgColorsOutlined v-else class="theme-icon" :class="{ 'ripple-active': themeRippleActive }" />
        <span v-if="themeRippleActive" class="ripple"></span>
      </div>

      <SvgIcon name="deepseek" :size="20" style="cursor: pointer" />
      <SvgIcon name="skin" class="skin-icon" style="cursor: pointer" :size="18" color="var(--text-color-primary)" @click="handleOpenThemeConfig" />
      <SvgIcon name="fullscreen" style="cursor: pointer" :size="14" color="var(--text-color-primary)" @click="togglePageFullscreen" />
    </div>

    <a-modal
      v-model:open="searchDialogVisible"
      title="搜索股票"
      :width="600"
      :mask-closable="false"
      :footer="null"
      destroy-on-close
      class="ai-search-dialog"
      @cancel="handleDialogClose"
    >
      <div class="search-dialog-content">
        <div class="search-input-wrapper">
          <a-input
            ref="searchInputRef"
            v-model:value="searchKeyword"
            placeholder="输入股票代码或名称（如：600000 或 浦发银行）"
            class="dialog-search-input"
            allow-clear
            @input="handleSearchInput"
            @press-enter="handleSelectFirst"
            @keydown.esc="handleDialogClose"
            @keydown.up.prevent="handleKeyUp"
            @keydown.down.prevent="handleKeyDown"
          >
            <template #prefix><SearchOutlined /></template>
          </a-input>
        </div>

        <div v-if="searchLoading" class="search-loading">
          <LoadingOutlined spin />
          <span>搜索中...</span>
        </div>

        <div v-else-if="searchResults.length > 0" class="search-results">
          <div
            v-for="(stock, index) in searchResults"
            :key="stock.code"
            class="result-item"
            :class="{ selected: selectedIndex === index }"
            @click="handleSelectStock(stock)"
            @mouseenter="selectedIndex = index"
          >
            <div class="stock-code">{{ stock.code }}</div>
            <div class="stock-name">{{ stock.name }}</div>
            <ArrowRightOutlined class="arrow-icon" />
          </div>
        </div>

        <a-empty v-else-if="searchKeyword && !searchLoading && hasSearched" description="未找到相关股票" />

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
    </a-modal>

    <ThemeConfig v-model="themeConfigVisible" />
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowRightOutlined, BgColorsOutlined, BulbOutlined, LoadingOutlined, SearchOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { searchStock } from '@/api/modules/stock-api.js'
import AppMenu from '@/components/app-menu/index.vue'
import SvgIcon from '@/components/SvgIcon/index.vue'
import ThemeConfig from '@/components/theme-config/index.vue'
import { useAppStore } from '@/stores/modules/app-store'
import { useThemeStore } from '@/stores/modules/theme-store'
import { useUserStore } from '@/stores/modules/user-store'
import { flattenMenuList, generateMenuFromRoutes, generateSimpleMenuFromRoutes } from '@/utils/menu.js'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const themeStore = useThemeStore()
const appStore = useAppStore()

const activeMenu = computed(() => route.path)
const menuList = computed(() => generateMenuFromRoutes(userStore.menuRoutes))
const flatMenuList = computed(() => flattenMenuList(menuList.value))
const simpleMenuList = computed(() => generateSimpleMenuFromRoutes(userStore.menuRoutes))

const searchDialogVisible = ref(false)
const searchKeyword = ref('')
const searchInputRef = ref(null)
const themeRippleActive = ref(false)
const themeConfigVisible = ref(false)
const searchResults = ref([])
const searchLoading = ref(false)
const selectedIndex = ref(0)
const hasSearched = ref(false)
const isPageFullscreen = ref(false)
let searchTimer = null

const hexToRgba = (hex, alpha = 1) => {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

const lightenColor = (hex, percent = 10) => {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgb(${Math.min(255, Math.floor(r + (255 - r) * (percent / 100)))}, ${Math.min(255, Math.floor(g + (255 - g) * (percent / 100)))}, ${Math.min(255, Math.floor(b + (255 - b) * (percent / 100)))})`
}

const darkenColor = (hex, percent = 10) => {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgb(${Math.max(0, Math.floor(r * (1 - percent / 100)))}, ${Math.max(0, Math.floor(g * (1 - percent / 100)))}, ${Math.max(0, Math.floor(b * (1 - percent / 100)))})`
}

const searchInputStyle = computed(() => {
  const primaryColor = themeStore.primaryColor
  return {
    background: `linear-gradient(180deg, ${lightenColor(primaryColor, 8)} 0%, ${primaryColor} 50%, ${darkenColor(primaryColor, 5)} 100%)`,
    boxShadow: `0 4px 12px ${hexToRgba(primaryColor, 0.25)}`
  }
})

const findMainMenuByPath = (path) => {
  for (const item of simpleMenuList.value) {
    if (item.path === path) return item
    if (item.children) {
      for (const child of item.children) {
        if (child.path === path || path.startsWith(`${child.path}/`)) return item
        if (child.children) {
          for (const grandchild of child.children) {
            if (grandchild.path === path) return item
          }
        }
      }
    }
  }
  return null
}

const breadcrumbList = computed(() => {
  const mainMenu = findMainMenuByPath(route.path)
  const mainMenuBreadcrumb = mainMenu ? [{ title: mainMenu.title, path: mainMenu.path }] : []
  const matched = route.matched.filter((item) => item.meta?.title)
  const routeBreadcrumbs = matched.map((item) => ({ title: item.meta.title, path: item.path }))
  const combined = [...mainMenuBreadcrumb]
  routeBreadcrumbs.forEach((item) => {
    if (combined.length > 0 && combined[0].path === item.path) return
    combined.push(item)
  })
  return combined
})

const handleSearchClick = () => {
  searchDialogVisible.value = true
  nextTick(() => {
    searchInputRef.value?.focus?.()
  })
}

const handleDialogClose = () => {
  searchDialogVisible.value = false
  searchKeyword.value = ''
  searchResults.value = []
  selectedIndex.value = 0
  hasSearched.value = false
}

const handlePageFullscreenChange = () => {
  const fullscreenEl = document.fullscreenElement || document.webkitFullscreenElement
  isPageFullscreen.value = fullscreenEl === document.documentElement || fullscreenEl === document.body
}

const togglePageFullscreen = async () => {
  try {
    if (!isPageFullscreen.value) {
      const element = document.documentElement
      await (element.requestFullscreen?.() || element.webkitRequestFullscreen?.())
      isPageFullscreen.value = true
    } else {
      await (document.exitFullscreen?.() || document.webkitExitFullscreen?.())
      isPageFullscreen.value = false
    }
  } catch {
    message.warning('浏览器不支持全屏功能或操作被拒绝')
  }
}

const handleSearchInput = () => {
  if (!searchKeyword.value.trim()) {
    searchResults.value = []
    hasSearched.value = false
    return
  }

  if (searchTimer) clearTimeout(searchTimer)

  searchTimer = setTimeout(async () => {
    searchLoading.value = true
    selectedIndex.value = 0
    hasSearched.value = true
    try {
      const response = await searchStock(searchKeyword.value.trim())
      searchResults.value = response.data || []
    } catch {
      searchResults.value = []
    } finally {
      searchLoading.value = false
    }
  }, 300)
}

const handleSelectStock = (stock) => {
  router.push({ path: '/stock-detail', query: { code: stock.code, name: stock.name } })
  handleDialogClose()
}

const handleSelectFirst = () => {
  if (searchResults.value.length > 0) {
    handleSelectStock(searchResults.value[selectedIndex.value])
  }
}

const handleKeyUp = () => {
  if (selectedIndex.value > 0) selectedIndex.value--
}

const handleKeyDown = () => {
  if (selectedIndex.value < searchResults.value.length - 1) selectedIndex.value++
}

const handleThemeToggle = () => {
  themeRippleActive.value = true
  themeStore.toggleTheme()
  setTimeout(() => {
    themeRippleActive.value = false
  }, 600)
}

const handleOpenThemeConfig = () => {
  themeConfigVisible.value = true
}

const handleToggleSidebar = () => {
  appStore.toggleSidebar()
}

onMounted(() => {
  const savedFontSize = localStorage.getItem('fontSize')
  if (savedFontSize) {
    document.documentElement.style.fontSize = `${savedFontSize}px`
    document.documentElement.style.setProperty('--base-font-size', `${savedFontSize}px`)
  }

  document.addEventListener('fullscreenchange', handlePageFullscreenChange)
  document.addEventListener('webkitfullscreenchange', handlePageFullscreenChange)
  handlePageFullscreenChange()
})

onUnmounted(() => {
  document.removeEventListener('fullscreenchange', handlePageFullscreenChange)
  document.removeEventListener('webkitfullscreenchange', handlePageFullscreenChange)
})

watch(searchDialogVisible, (visible) => {
  if (visible) {
    nextTick(() => searchInputRef.value?.focus?.())
  }
})
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
