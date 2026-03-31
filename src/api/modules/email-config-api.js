import request from '../request.js';

/**
 * 获取邮箱配置
 * @returns {Promise} 邮箱配置
 */
export const getEmailConfig = () => {
  return request({
    url: '/email-config',
    method: 'get'
  });
};

/**
 * 保存邮箱配置
 * @param {Object} data - 邮箱配置数据
 * @returns {Promise} 保存结果
 */
export const saveEmailConfig = (data) => {
  return request({
    url: '/email-config',
    method: 'post',
    data
  });
};

/**
 * 测试邮箱配置
 * @param {Object} data - 邮箱配置数据
 * @returns {Promise} 测试结果
 */
export const testEmailConfig = (data) => {
  return request({
    url: '/email-config/test',
    method: 'post',
    data
  });
};

