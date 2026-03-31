/**
 * @description 加密工具函数
 */

/**
 * 使用 Base64 加密密码
 * @param {string} password - 原始密码
 * @returns {string} 加密后的密码
 */
export const encryptPassword = (password) => {
  return btoa(password);
};

/**
 * 解密 Base64 密码
 * @param {string} encryptedPassword - 加密后的密码
 * @returns {string} 解密后的密码
 */
export const decryptPassword = (encryptedPassword) => {
  return atob(encryptedPassword);
};

