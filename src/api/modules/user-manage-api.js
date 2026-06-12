import request from '@/config/request.js'

/**
 * 分页查询 App 用户列表
 * @param {Object} params - { keyword?, status?, pageNo?, pageSize? }
 */
export const getUserList = (params) => {
  return request({
    url: '/admin/users',
    method: 'get',
    params
  })
}

/**
 * 查询 App 用户详情
 * @param {Number|String} userId - 用户 ID
 */
export const getUserDetail = (userId) => {
  return request({
    url: `/admin/users/${userId}`,
    method: 'get'
  })
}

/**
 * 修改 App 用户账号状态
 * @param {Number|String} userId - 用户 ID
 * @param {Object} data - { status } 1 正常，0 禁用
 */
export const updateUserStatus = (userId, data) => {
  return request({
    url: `/admin/users/${userId}/status`,
    method: 'put',
    data
  })
}
