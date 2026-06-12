import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { baseRoutes } from '@/router'
import {
  clearTokenPair,
  getAccessToken,
  isLoggedIn,
  setTokenPair
} from '@/utils/auth.js'
import { adminLogin, adminLogout } from '@/api/modules/admin-auth-api.js'
import { getAdminRbacMe } from '@/api/modules/admin-rbac-api.js'

export const useUserStore = defineStore('user-store', () => {
  const token = ref(getAccessToken())
  const adminInfo = ref(null)
  const rbacSnapshot = ref(null)

  const loggedIn = computed(() => Boolean(token.value))
  const menuRoutes = computed(() => baseRoutes)

  async function login(loginForm) {
    const res = await adminLogin(loginForm)
    const tokenPair = res.data || {}
    setTokenPair({
      accessToken: tokenPair.accessToken,
      refreshToken: tokenPair.refreshToken,
      tokenType: tokenPair.tokenType || 'Bearer'
    })
    token.value = tokenPair.accessToken || ''
    await fetchRbacMe()
    return res
  }

  async function fetchRbacMe() {
    const res = await getAdminRbacMe()
    rbacSnapshot.value = res.data || null
    adminInfo.value = res.data || null
    return res
  }

  async function logout() {
    try {
      if (isLoggedIn()) {
        await adminLogout()
      }
    } finally {
      clearTokenPair()
      token.value = ''
      adminInfo.value = null
      rbacSnapshot.value = null
    }
  }

  return {
    token,
    adminInfo,
    rbacSnapshot,
    loggedIn,
    menuRoutes,
    login,
    logout,
    fetchRbacMe
  }
})
