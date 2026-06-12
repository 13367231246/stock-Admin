import request from '@/config/request.js'

/**
 * 查询当前管理员权限快照
 */
export const getAdminRbacMe = () => {
  return request({
    url: '/admin/rbac/me',
    method: 'get'
  })
}

/**
 * 查询当前管理员资源树
 */
export const getAdminRbacResources = () => {
  return request({
    url: '/admin/rbac/resources',
    method: 'get'
  })
}

/**
 * 查询后台权限字典
 */
export const getAdminRbacPermissions = () => {
  return request({
    url: '/admin/rbac/permissions',
    method: 'get'
  })
}
