<template>
  <div class="sidebar-container" :class="{ collapsed: appStore.sidebarCollapsed && themeStore.layout !== 'left', 'layout-left': themeStore.layout === 'left' }">
    <!-- 布局为 left 时：单菜单栏 -->
    <div v-if="themeStore.layout === 'left'" class="single-menu">
      <div class="logo-container">
        <div class="logo">
          <svg class="vue-logo" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" fill="#8b5cf6" />
          </svg>
        </div>
      </div>
      <el-scrollbar>
        <el-menu :default-active="activeMenu" :default-openeds="defaultOpeneds" background-color="transparent" :text-color="themeStore.isDark ? '#cfd3dc' : '#666'" :active-text-color="themeStore.primaryColor" router>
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
      </el-scrollbar>
    </div>

    <!-- 默认布局：左侧主路由栏 + 右侧子路由栏 -->
    <template v-else>
      <!-- 左侧主路由栏 -->
      <div class="main-menu">
        <div class="logo-container">
          <div class="logo">
            <svg class="vue-logo" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" fill="#8b5cf6" />
            </svg>
          </div>
        </div>
        <el-scrollbar>
          <div class="main-menu-list">
            <div v-for="item in menuList" :key="item.path" class="main-menu-item" :class="{ active: activeMainMenu === item.path }" @click="handleMainMenuClick(item)">
              <el-icon v-if="item.icon">
                <component :is="item.icon" />
              </el-icon>
              <span class="main-menu-title">{{ item.title }}</span>
            </div>
          </div>
        </el-scrollbar>
        <div v-if="themeStore.layout !== 'left'" class="sidebar-footer">
          <el-button :icon="ArrowLeft" :class="{ 'arrow-button--rotated': appStore.sidebarCollapsed }" class="arrow-button" @click="appStore.toggleSidebar()" />
        </div>
      </div>

      <!-- 右侧子路由栏 -->
      <div v-if="currentSubMenu" class="sub-menu" :class="{ 'sub-menu--hidden': appStore.sidebarCollapsed }">
        <div class="sub-menu-header">
          <span class="sub-menu-title">智能选股系统</span>
        </div>
        <el-scrollbar>
          <el-menu :default-active="activeMenu" :default-openeds="subMenuOpeneds" background-color="transparent" :text-color="themeStore.isDark ? '#cfd3dc' : '#666'" :active-text-color="themeStore.primaryColor" router>
            <template v-for="child in currentSubMenu.children" :key="child.path">
              <!-- 子路由：有子路由的，才使用折叠 -->
              <el-sub-menu v-if="child.children && child.children.length > 0" :index="child.path">
                <template #title>
                  <el-icon v-if="child.icon" class="sub-menu-icon">
                    <component :is="child.icon" />
                  </el-icon>
                  <span>{{ child.title }}</span>
                  <span v-if="child.badge" class="menu-badge">{{ child.badge }}</span>
                  <span v-if="child.dot" class="menu-dot" :class="child.dot"></span>
                </template>
                <el-menu-item v-for="grandchild in child.children" :key="grandchild.path" :index="grandchild.path">
                  {{ grandchild.title }}
                </el-menu-item>
              </el-sub-menu>
              <!-- 子路由：没有子路由的直接显示 -->
              <el-menu-item v-else :index="child.path">
                <el-icon v-if="child.icon" class="sub-menu-icon">
                  <component :is="child.icon" />
                </el-icon>
                <span>{{ child.title }}</span>
                <span v-if="child.badge" class="menu-badge">{{ child.badge }}</span>
                <span v-if="child.dot" class="menu-dot" :class="child.dot"></span>
              </el-menu-item>
            </template>
          </el-menu>
        </el-scrollbar>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, ref, watch, markRaw } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Hide } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/modules/app-store'
import { useThemeStore } from '@/stores/modules/theme-store'
import { useUserStore } from '@/stores/modules/user-store'
import { generateMenuFromRoutes, flattenMenuList } from '@/utils/menu.js'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const themeStore = useThemeStore()
const userStore = useUserStore()

const activeMenu = computed(() => route.path)
const activeMainMenu = ref('/')
const currentSubMenu = ref(null)

// 从用户 store 中获取权限过滤后的路由来生成菜单
const menuList = computed(() => generateMenuFromRoutes(userStore.menuRoutes))

// 扁平化菜单列表（用于 left 布局）
const flatMenuList = computed(() => flattenMenuList(menuList.value))

// 默认展开的菜单项（用于 left 布局）- 自动展开所有有子菜单的项
const defaultOpeneds = computed(() => {
  const openeds = []
  if (menuList.value && Array.isArray(menuList.value)) {
    menuList.value.forEach((item) => {
      if (item.children && item.children.length > 0) {
        openeds.push(item.path)
      }
    })
  }
  return openeds
})

// 默认展开的子菜单项（用于右侧子路由栏）- 自动展开所有有三级路由的项
const subMenuOpeneds = computed(() => {
  const openeds = []
  if (currentSubMenu.value && currentSubMenu.value.children && Array.isArray(currentSubMenu.value.children)) {
    currentSubMenu.value.children.forEach((child) => {
      if (child.children && child.children.length > 0) {
        openeds.push(child.path)
      }
    })
  }
  return openeds
})
// 根据当前路由找到对应的主菜单
const findMainMenuByPath = (path) => {
  if (!menuList.value || !Array.isArray(menuList.value)) {
    return null
  }

  for (const item of menuList.value) {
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

// 监听路由变化，自动切换主菜单
watch(
  () => route.path,
  (newPath) => {
    const mainMenu = findMainMenuByPath(newPath)
    if (mainMenu) {
      activeMainMenu.value = mainMenu.path
      currentSubMenu.value = mainMenu.children && mainMenu.children.length > 0 ? mainMenu : null
    } else {
      // 如果找不到匹配的主菜单，默认显示首页
      activeMainMenu.value = '/'
      currentSubMenu.value = menuList.value && Array.isArray(menuList.value) && menuList.value.length > 0 ? menuList.value[0] : null
    }
  },
  { immediate: true }
)

// 处理主菜单点击
const handleMainMenuClick = (item) => {
  activeMainMenu.value = item.path
  if (item.children && item.children.length > 0) {
    currentSubMenu.value = item
    // 如果有子路由，跳转到第一个子路由
    router.push(item.children[0].path)
  } else {
    currentSubMenu.value = null
    router.push(item.path)
  }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
