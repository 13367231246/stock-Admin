import request from '@/config/request.js'

/**
 * 后台账号密码登录
 * @param {Object} data - { username, password, deviceId? }
 */
export const adminLogin = (data) => {
  return request({
    url: '/admin/auth/login',
    method: 'post',
    data: {
      deviceId: 'web-admin',
      ...data
    }
  })
}

/**
 * 刷新后台登录令牌
 * @param {Object} data - { refreshToken, deviceId? }
 */
export const adminRefreshToken = (data) => {
  return request({
    url: '/admin/auth/refresh',
    method: 'post',
    data: {
      deviceId: 'web-admin',
      ...data
    }
  })
}

/**
 * 后台退出登录
 */
export const adminLogout = () => {
  return request({
    url: '/admin/auth/logout',
    method: 'post'
  })
}
