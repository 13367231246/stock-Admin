import axios from 'axios'
import { message } from 'ant-design-vue'
import router from '@/router'
import {
  clearTokenPair,
  getAuthorizationHeader,
  getRefreshToken,
  setTokenPair
} from '@/utils/auth.js'

const SUCCESS_CODES = ['SUCCESS', '0', '200', 0, 200]

const AUTH_WHITE_LIST = [
  '/admin/auth/login',
  '/admin/captcha/generate',
  '/admin/captcha/verify'
]

const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 60000
})

let isRefreshing = false
let refreshQueue = []

function isBusinessSuccess(code) {
  return SUCCESS_CODES.includes(code)
}

function getErrorMessage(payload, fallback = '请求失败') {
  return payload?.message || payload?.msg || fallback
}

function isAuthWhiteList(url = '') {
  return AUTH_WHITE_LIST.some((path) => url.includes(path))
}

function flushRefreshQueue(error, token = null) {
  refreshQueue.forEach(({ resolve, reject, config }) => {
    if (error) {
      reject(error)
      return
    }
    if (token) {
      config.headers.Authorization = token
    }
    resolve(service(config))
  })
  refreshQueue = []
}

async function refreshAccessToken() {
  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    throw new Error('登录已过期，请重新登录')
  }

  const response = await axios.post(
    `${import.meta.env.VITE_API_BASE_URL || '/api'}/admin/auth/refresh`,
    {
      refreshToken,
      deviceId: 'web-admin'
    }
  )

  const result = response.data
  if (!isBusinessSuccess(result?.code)) {
    throw new Error(getErrorMessage(result, '刷新登录状态失败'))
  }

  const tokenPair = result.data || {}
  setTokenPair({
    accessToken: tokenPair.accessToken,
    refreshToken: tokenPair.refreshToken,
    tokenType: tokenPair.tokenType || 'Bearer'
  })

  return getAuthorizationHeader()
}

function redirectToLogin() {
  clearTokenPair()
  const currentPath = router.currentRoute.value.fullPath
  if (currentPath !== '/login') {
    router.replace({
      path: '/login',
      query: currentPath && currentPath !== '/' ? { redirect: currentPath } : undefined
    })
  }
}

service.interceptors.request.use(
  (config) => {
    if (!config._skipAuth && !isAuthWhiteList(config.url)) {
      const authorization = getAuthorizationHeader()
      if (authorization) {
        config.headers.Authorization = authorization
      }
    }
    return config
  },
  (error) => Promise.reject(error)
)

service.interceptors.response.use(
  (response) => {
    const res = response.data

    if (response.config.responseType === 'blob' || response.config.rawResponse) {
      return res
    }

    if (!isBusinessSuccess(res?.code)) {
      const errorMessage = getErrorMessage(res)
      if (!response.config?.skipErrorHandler) {
        message.error(errorMessage)
      }
      return Promise.reject(new Error(errorMessage))
    }

    return res
  },
  async (error) => {
    const { response, config } = error
    const status = response?.status
    const businessMessage = getErrorMessage(response?.data)

    if (status === 401 && config && !config._retry && !isAuthWhiteList(config.url)) {
      if (config.url?.includes('/admin/auth/refresh')) {
        redirectToLogin()
        return Promise.reject(error)
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          refreshQueue.push({ resolve, reject, config })
        })
      }

      config._retry = true
      isRefreshing = true

      try {
        const authorization = await refreshAccessToken()
        flushRefreshQueue(null, authorization)
        config.headers.Authorization = authorization
        return service(config)
      } catch (refreshError) {
        flushRefreshQueue(refreshError)
        message.error(getErrorMessage(refreshError.response?.data, refreshError.message))
        redirectToLogin()
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    if (status === 401) {
      message.error(businessMessage || '未授权访问')
      redirectToLogin()
      return Promise.reject(error)
    }

    if (status === 403) {
      message.error(businessMessage || '无权限访问')
      return Promise.reject(error)
    }

    if (!config?.skipErrorHandler) {
      message.error(businessMessage || error.message || '网络错误')
    }
    return Promise.reject(error)
  }
)

export default service
