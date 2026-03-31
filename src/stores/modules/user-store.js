import { defineStore } from 'pinia'
import { computed } from 'vue'
import { baseRoutes } from '@/router'

/**
 * @description 用户 Store - 简化版，仅提供菜单路由
 */
export const useUserStore = defineStore('user-store', () => {
  // 菜单路由（直接使用静态路由）
  const menuRoutes = computed(() => baseRoutes)

  return {
    menuRoutes
  }
})
