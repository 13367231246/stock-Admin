import request from '../request.js';

/**
 * 获取用户列表
 * @param {Object} params - 查询参数
 * @returns {Promise} 用户列表数据
 */
export const getUserList = (params) => {
  return request({
    url: '/user/list',
    method: 'get',
    params
  });
};

/**
 * 获取用户详情
 * @param {Number} id - 用户 ID
 * @returns {Promise} 用户详情
 */
export const getUserDetail = (id) => {
  return request({
    url: `/user/${id}`,
    method: 'get'
  });
};

/**
 * 更新用户信息
 * @param {Number} id - 用户 ID
 * @param {Object} data - 用户数据
 * @returns {Promise} 更新结果
 */
export const updateUser = (id, data) => {
  return request({
    url: `/user/${id}`,
    method: 'put',
    data
  });
};

/**
 * 封禁用户
 * @param {Number} id - 用户 ID
 * @returns {Promise} 封禁结果
 */
export const banUser = (id) => {
  return request({
    url: `/user/${id}/ban`,
    method: 'post'
  });
};

/**
 * 解封用户
 * @param {Number} id - 用户 ID
 * @returns {Promise} 解封结果
 */
export const unbanUser = (id) => {
  return request({
    url: `/user/${id}/unban`,
    method: 'post'
  });
};

/**
 * 删除用户
 * @param {Number} id - 用户 ID
 * @returns {Promise} 删除结果
 */
export const deleteUser = (id) => {
  return request({
    url: `/user/${id}`,
    method: 'delete'
  });
};

