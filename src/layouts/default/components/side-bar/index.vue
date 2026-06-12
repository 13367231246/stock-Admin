<template>
  <div class="sidebar-container" :class="{ collapsed: appStore.sidebarCollapsed && themeStore.layout !== 'left', 'layout-left': themeStore.layout === 'left' }">
    <div v-if="themeStore.layout === 'left'" class="single-menu">
      <div class="logo-container">
        <div class="logo">
          <svg class="vue-logo" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" fill="#8b5cf6" />
          </svg>
        </div>
      </div>
      <div class="menu-scroll">
        <AppMenu
          mode="inline"
          :items="flatMenuList"
          :selected-key="activeMenu"
          :default-open-keys="defaultOpeneds"
          menu-theme="dark"
        />
      </div>
    </div>

    <template v-else>
      <div class="main-menu">
        <div class="logo-container">
          <div class="logo">
            <svg class="vue-logo" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" fill="#8b5cf6" />
            </svg>
          </div>
        </div>
        <div class="menu-scroll">
          <div class="main-menu-list">
            <div
              v-for="item in menuList"
              :key="item.path"
              class="main-menu-item"
              :class="{ active: activeMainMenu === item.path }"
              @click="handleMainMenuClick(item)"
            >
              <component :is="item.icon" v-if="item.icon" class="menu-icon" />
              <span class="main-menu-title">{{ item.title }}</span>
            </div>
          </div>
        </div>
        <div v-if="themeStore.layout !== 'left'" class="sidebar-footer">
          <a-button
            type="text"
            class="arrow-button"
            :class="{ 'arrow-button--rotated': appStore.sidebarCollapsed }"
            @click="appStore.toggleSidebar()"
          >
            <template #icon><ArrowLeftOutlined /></template>
          </a-button>
        </div>
      </div>

      <div v-if="currentSubMenu" class="sub-menu" :class="{ 'sub-menu--hidden': appStore.sidebarCollapsed }">
        <div class="sub-menu-header">
          <span class="sub-menu-title">智能选股系统</span>
        </div>
        <div class="menu-scroll">
          <AppMenu
            mode="inline"
            :items="subMenuItems"
            :selected-key="activeMenu"
            :default-open-keys="subMenuOpeneds"
            menu-theme="dark"
          />
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeftOutlined } from '@ant-design/icons-vue'
import AppMenu from '@/components/app-menu/index.vue'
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

const menuList = computed(() => generateMenuFromRoutes(userStore.menuRoutes))
const flatMenuList = computed(() => flattenMenuList(menuList.value))

const subMenuItems = computed(() => currentSubMenu.value?.children || [])

const defaultOpeneds = computed(() => {
  const openeds = []
  menuList.value.forEach((item) => {
    if (item.children?.length) {
      openeds.push(item.path)
    }
  })
  return openeds
})

const subMenuOpeneds = computed(() => {
  const openeds = []
  currentSubMenu.value?.children?.forEach((child) => {
    if (child.children?.length) {
      openeds.push(child.path)
    }
  })
  return openeds
})

const findMainMenuByPath = (path) => {
  for (const item of menuList.value) {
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

watch(
  () => route.path,
  (newPath) => {
    const mainMenu = findMainMenuByPath(newPath)
    if (mainMenu) {
      activeMainMenu.value = mainMenu.path
      currentSubMenu.value = mainMenu.children?.length ? mainMenu : null
    } else {
      activeMainMenu.value = '/'
      currentSubMenu.value = menuList.value[0] || null
    }
  },
  { immediate: true }
)

const handleMainMenuClick = (item) => {
  activeMainMenu.value = item.path
  if (item.children?.length) {
    currentSubMenu.value = item
    router.push(item.children[0].path)
  } else {
    currentSubMenu.value = null
    router.push(item.path)
  }
}
</script>

<style lang="scss" scoped>
@import './index.scss';

.menu-scroll {
  flex: 1;
  overflow: auto;
}

.menu-icon {
  font-size: 18px;
}
</style>
