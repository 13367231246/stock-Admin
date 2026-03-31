import request from '../request.js';

/**
 * 用户登录
 * @param {Object} data - 登录数据
 * @returns {Promise} 登录结果
 */
export const login = (data) => {
  return request({
    url: '/auth/login',
    method: 'post',
    data
  });
};

/**
 * 用户注册
 * @param {Object} data - 注册数据
 * @returns {Promise} 注册结果
 */
export const register = (data) => {
  return request({
    url: '/auth/register',
    method: 'post',
    data
  });
};

/**
 * 发送邮箱验证码
 * @param {Object} data - 邮箱和类型
 * @returns {Promise} 发送结果
 */
export const sendEmailCode = (data) => {
  return request({
    url: '/auth/send-email-code',
    method: 'post',
    data
  });
};

/**
 * 获取当前用户信息
 * @returns {Promise} 用户信息
 */
export const getUserInfo = () => {
  return request({
    url: '/auth/user-info',
    method: 'get'
  });
};

/**
 * 用户登出
 * @returns {Promise} 登出结果
 */
export const logout = () => {
  return request({
    url: '/auth/logout',
    method: 'post'
  });
};

/**
 * 更新当前用户个人信息
 * @param {Object} data - 用户数据
 * @returns {Promise} 更新结果
 */
export const updateProfile = (data) => {
  return request({
    url: '/user/profile',
    method: 'put',
    data
  });
};

/**
 * 修改当前用户密码
 * @param {Object} data - 密码数据 { oldPassword, newPassword }
 * @returns {Promise} 修改结果
 */
export const changePassword = (data) => {
  return request({
    url: '/user/change-password',
    method: 'post',
    data
  });
};

/**
 * 修改当前用户邮箱
 * @param {Object} data - 邮箱数据 { email, emailCode }
 * @returns {Promise} 修改结果
 */
export const changeEmail = (data) => {
  return request({
    url: '/user/change-email',
    method: 'post',
    data
  });
};
