import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const STORAGE_KEY = 'theme-config'

/**
 * @description 主题 Store
 */
export const useThemeStore = defineStore('theme-store', () => {
  // 基础配置
  const isDark = ref(false)
  const baseFontSize = ref(14)

  // 布局配置
  const layout = ref('default') // default, top, mix, etc.

  // 主题风格
  const themeStyle = ref('concise') // default, concise, tech

  // 配色
  const primaryColor = ref('#409eff')
  const colorScheme = ref('')

  // 快捷配色选项
  const quickColors = ['#409eff', '#722ed1', '#52c41a', '#13c2c2', '#eb2f96', '#fa8c16', '#f5222d']

  // 主菜单栏背景色
  const sidebarBgColor = ref('#001529')
  // 主菜单栏背景色预设选项
  const sidebarBgColorOptions = [
    { label: '深蓝', value: '#001529', name: '深蓝' },
    { label: '深灰', value: '#1a1a1a', name: '深灰' },
    { label: '深紫', value: '#1a0d2e', name: '深紫' },
    { label: '深绿', value: '#0d2818', name: '深绿' },
    { label: '深红', value: '#2d0d0d', name: '深红' },
    { label: '深橙', value: '#2d1a0d', name: '深橙' },
    { label: '深青', value: '#0d1a2d', name: '深青' }
  ]

  // 菜单宽度
  const menuWidth = ref(266)

  // 开关配置
  const showTags = ref(true)
  const tagDraggable = ref(true)
  const showFooter = ref(true)
  const fixedHeader = ref(false)

  // 页面切换动画
  const pageTransition = ref('fade-in-linear') // 默认动画：fade-in-linear, fade-in, zoom-in-center, zoom-in-top, zoom-in-bottom, 或 '' 表示无动画

  // 从 localStorage 加载配置
  const loadConfig = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const config = JSON.parse(saved)
        isDark.value = config.isDark ?? false
        baseFontSize.value = config.baseFontSize ?? 14
        layout.value = config.layout ?? 'default'
        themeStyle.value = config.themeStyle ?? 'concise'
        primaryColor.value = config.primaryColor ?? '#409eff'
        colorScheme.value = config.colorScheme ?? ''
        sidebarBgColor.value = config.sidebarBgColor ?? '#001529'
        menuWidth.value = config.menuWidth ?? 266
        showTags.value = config.showTags ?? true
        tagDraggable.value = config.tagDraggable ?? true
        showFooter.value = config.showFooter ?? true
        fixedHeader.value = config.fixedHeader ?? false
        pageTransition.value = config.pageTransition ?? 'fade-in-linear'
      } else {
        // 检测系统主题
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
        isDark.value = prefersDark
      }
    } catch (error) {
      console.error('Failed to load theme config:', error)
    }
  }

  // 保存配置到 localStorage
  const saveConfig = () => {
    try {
      const config = {
        isDark: isDark.value,
        baseFontSize: baseFontSize.value,
        layout: layout.value,
        themeStyle: themeStyle.value,
        primaryColor: primaryColor.value,
        colorScheme: colorScheme.value,
        sidebarBgColor: sidebarBgColor.value,
        menuWidth: menuWidth.value,
        showTags: showTags.value,
        tagDraggable: tagDraggable.value,
        showFooter: showFooter.value,
        fixedHeader: fixedHeader.value,
        pageTransition: pageTransition.value
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
    } catch (error) {
      console.error('Failed to save theme config:', error)
    }
  }

  // 初始化主题
  const initTheme = () => {
    loadConfig()
    applyTheme()
    applyFontSize()
    applyPrimaryColor()
    applySidebarBgColor()
    applyMenuWidth()
  }

  // 切换主题
  const toggleTheme = () => {
    isDark.value = !isDark.value
    applyTheme()
    saveConfig()
  }

  // 应用主题
  const applyTheme = () => {
    const root = document.documentElement
    if (isDark.value) {
      root.setAttribute('data-theme', 'dark')
      root.classList.add('dark')
    } else {
      root.removeAttribute('data-theme')
      root.classList.remove('dark')
    }
  }

  // 设置字体大小
  const setFontSize = (size) => {
    baseFontSize.value = size
    applyFontSize()
    saveConfig()
  }

  // 应用字体大小
  const applyFontSize = () => {
    document.documentElement.style.setProperty('--base-font-size', `${baseFontSize.value}px`)
  }

  // 设置布局
  const setLayout = (layoutType) => {
    layout.value = layoutType
    saveConfig()
  }

  // 设置主题风格
  const setThemeStyle = (style) => {
    themeStyle.value = style
    saveConfig()
  }

  // 设置主色
  const setPrimaryColor = (color) => {
    primaryColor.value = color
    applyPrimaryColor()
    saveConfig()
  }

  // 将 hex 颜色转换为 RGB 值（用于 CSS 变量）
  const hexToRgb = (hex) => {
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    return `${r}, ${g}, ${b}`
  }

  // 生成较亮或较暗的颜色（用于 hover 效果）
  const lightenColor = (hex, percent = 10) => {
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    let newR, newG, newB
    if (percent > 0) {
      // 变亮
      newR = Math.min(255, Math.floor(r + (255 - r) * (percent / 100)))
      newG = Math.min(255, Math.floor(g + (255 - g) * (percent / 100)))
      newB = Math.min(255, Math.floor(b + (255 - b) * (percent / 100)))
    } else {
      // 变暗
      newR = Math.max(0, Math.floor(r * (1 + percent / 100)))
      newG = Math.max(0, Math.floor(g * (1 + percent / 100)))
      newB = Math.max(0, Math.floor(b * (1 + percent / 100)))
    }
    return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`
  }

  // 应用主色
  const applyPrimaryColor = () => {
    document.documentElement.style.setProperty('--primary-color', primaryColor.value)
    document.documentElement.style.setProperty('--el-color-primary', primaryColor.value)
    // 添加 RGB 值用于 rgba() 函数
    document.documentElement.style.setProperty('--primary-color-rgb', hexToRgb(primaryColor.value))
    // 添加 hover 颜色（比主色亮 10%）
    const hoverColor = lightenColor(primaryColor.value, 10)
    document.documentElement.style.setProperty('--primary-color-hover', hoverColor)
    // 更新 Element Plus 的主题色变量（用于按钮 hover 等效果）
    document.documentElement.style.setProperty('--el-color-primary-light-3', hoverColor)
    document.documentElement.style.setProperty('--el-color-primary-light-5', lightenColor(primaryColor.value, 20))
    document.documentElement.style.setProperty('--el-color-primary-light-8', lightenColor(primaryColor.value, 80))
    document.documentElement.style.setProperty('--el-color-primary-light-9', lightenColor(primaryColor.value, 90))
    document.documentElement.style.setProperty('--el-color-primary-dark-2', lightenColor(primaryColor.value, -10))
  }

  // 设置菜单宽度
  const setMenuWidth = (width) => {
    menuWidth.value = width
    applyMenuWidth()
    saveConfig()
  }

  // 设置主菜单栏背景色
  const setSidebarBgColor = (color) => {
    sidebarBgColor.value = color
    applySidebarBgColor()
    saveConfig()
  }

  // 应用主菜单栏背景色
  const applySidebarBgColor = () => {
    document.documentElement.style.setProperty('--sidebar-bg-color', sidebarBgColor.value)
  }

  // 应用菜单宽度
  const applyMenuWidth = () => {
    document.documentElement.style.setProperty('--sub-menu-width', `${menuWidth.value}px`)
    // 更新侧边栏总宽度：主菜单64px + 子菜单宽度
    document.documentElement.style.setProperty('--sidebar-width', `${64 + menuWidth.value}px`)
  }

  // 设置页面切换动画
  const setPageTransition = (transition) => {
    pageTransition.value = transition
    saveConfig()
  }

  // 监听配置变化，自动保存
  watch(
    [isDark, baseFontSize, layout, themeStyle, primaryColor, colorScheme, sidebarBgColor, menuWidth, showTags, tagDraggable, showFooter, fixedHeader, pageTransition],
    () => {
      saveConfig()
    },
    { deep: true }
  )

  // 监听主题变化
  watch(isDark, () => {
    applyTheme()
  })

  return {
    // 基础配置
    isDark,
    baseFontSize,
    // 布局和风格
    layout,
    themeStyle,
    // 配色
    primaryColor,
    colorScheme,
    quickColors,
    // 主菜单栏背景色
    sidebarBgColor,
    sidebarBgColorOptions,
    // 尺寸
    menuWidth,
    // 开关配置
    showTags,
    tagDraggable,
    showFooter,
    fixedHeader,
    // 页面切换动画
    pageTransition,
    // 方法
    initTheme,
    toggleTheme,
    applyTheme,
    setFontSize,
    setLayout,
    setThemeStyle,
    setPrimaryColor,
    setSidebarBgColor,
    setMenuWidth,
    setPageTransition
  }
})
