import request from '../request.js';

/**
 * 获取AI配置
 * @returns {Promise} AI配置
 */
export const getAIConfig = () => {
  return request({
    url: '/ai-config',
    method: 'get'
  });
};

/**
 * 保存AI配置
 * @param {Object} data - AI配置数据
 * @returns {Promise} 保存结果
 */
export const saveAIConfig = (data) => {
  return request({
    url: '/ai-config',
    method: 'post',
    data
  });
};

