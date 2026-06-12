import request from '@/config/request.js'

/**
 * 生成后台行为验证码
 * @param {Object} data - { type? } 默认 SLIDER
 */
export const generateAdminCaptcha = (data = {}) => {
  return request({
    url: '/admin/captcha/generate',
    method: 'post',
    data: {
      type: 'SLIDER',
      ...data
    }
  })
}

/**
 * 校验后台行为验证码
 * @param {Object} data - { id, data, scene?, username? }
 */
export const verifyAdminCaptcha = (data) => {
  return request({
    url: '/admin/captcha/verify',
    method: 'post',
    skipErrorHandler: true,
    data: {
      scene: 'ADMIN_LOGIN',
      ...data
    }
  })
}
