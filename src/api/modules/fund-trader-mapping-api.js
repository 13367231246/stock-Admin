/**
 * 游资映射表相关API
 * @author: Stock System
 */

import request from '../request.js'

/**
 * 获取所有映射关系
 */
export function getFundTraderMappings() {
  return request({
    url: '/api/fund-trader-mapping',
    method: 'get'
  })
}

/**
 * 根据ID获取映射关系
 * @param {number} id - 映射ID
 */
export function getFundTraderMappingById(id) {
  return request({
    url: `/api/fund-trader-mapping/${id}`,
    method: 'get'
  })
}

/**
 * 创建映射关系
 * @param {Object} data - 映射关系数据 {seat_name, fund_trader_name}
 */
export function createFundTraderMapping(data) {
  return request({
    url: '/api/fund-trader-mapping',
    method: 'post',
    data
  })
}

/**
 * 更新映射关系
 * @param {Object} data - 映射关系数据 {id, seat_name?, fund_trader_name?}
 */
export function updateFundTraderMapping(data) {
  return request({
    url: '/api/fund-trader-mapping',
    method: 'put',
    data
  })
}

/**
 * 删除映射关系
 * @param {number} id - 映射ID
 */
export function deleteFundTraderMapping(id) {
  return request({
    url: `/api/fund-trader-mapping/${id}`,
    method: 'delete'
  })
}

/**
 * 批量创建映射关系
 * @param {Array} mappings - 映射关系列表 [{seat_name, fund_trader_name}, ...]
 */
export function batchCreateFundTraderMappings(mappings) {
  return request({
    url: '/api/fund-trader-mapping/batch',
    method: 'post',
    data: { mappings }
  })
}

