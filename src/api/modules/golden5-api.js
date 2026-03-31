/**
 * 黄金5分钟选股（集合竞价筛选）API
 */

import request from '../py-request.js'

const BASE = '/golden5'

/**
 * 获取所有有筛选结果的日期列表
 */
export function getScreeningDates() {
  return request({ url: `${BASE}/dates`, method: 'get' })
}

/**
 * 获取指定日期的筛选结果
 * @param {string} date - 日期 YYYY-MM-DD
 */
export function getScreeningResults(date) {
  return request({ url: `${BASE}/results`, method: 'get', params: { date } })
}

/**
 * 删除指定日期的筛选结果
 * @param {string} date - 日期 YYYY-MM-DD
 */
export function deleteScreeningResults(date) {
  return request({ url: `${BASE}/results`, method: 'delete', params: { date } })
}

/**
 * 触发重新筛选
 * @param {string} date - 日期 YYYY-MM-DD（可选，不传则使用最新数据日期）
 */
export function rescreenStocks(date) {
  return request({ url: `${BASE}/rescreen`, method: 'post', params: date ? { date } : {} })
}

/**
 * 批量获取日K线数据
 * @param {string[]} codes - 股票代码数组
 * @param {number} days - 最近N个交易日
 */
export function getKlines(codes, days = 60) {
  return request({ url: `${BASE}/klines`, method: 'get', params: { codes: codes.join(','), days } })
}

/**
 * 获取股票所属板块及板块热度排名（实时）
 * @param {string[]} codes - 股票代码数组
 */
export function getStockSectors(codes) {
  return request({ url: `${BASE}/sectors`, method: 'get', params: { codes: codes.join(',') } })
}

export function getProxyConfig() {
  return request({ url: `${BASE}/proxy-config`, method: 'get' })
}

export function saveProxyConfig(config) {
  return request({ url: `${BASE}/proxy-config`, method: 'put', data: config })
}

export function getSchedulerConfig() {
  return request({ url: `${BASE}/scheduler-config`, method: 'get' })
}

export function saveSchedulerConfig(config) {
  return request({ url: `${BASE}/scheduler-config`, method: 'put', data: config })
}

// ---------- golden5.db 数据浏览与增删改查 ----------
export function getDbTables() {
  return request({ url: `${BASE}/db/tables`, method: 'get' })
}

export function getDbTableData(tableName, limit = 500, offset = 0) {
  return request({
    url: `${BASE}/db/table/${encodeURIComponent(tableName)}`,
    method: 'get',
    params: { limit, offset }
  })
}

export function insertDbRow(tableName, row) {
  return request({
    url: `${BASE}/db/table/${encodeURIComponent(tableName)}/row`,
    method: 'post',
    data: row
  })
}

export function updateDbRow(tableName, pkColumn, pkValue, row) {
  return request({
    url: `${BASE}/db/table/${encodeURIComponent(tableName)}/row`,
    method: 'put',
    params: { pk_column: pkColumn, pk_value: String(pkValue) },
    data: row
  })
}

export function deleteDbRow(tableName, pkColumn, pkValue) {
  return request({
    url: `${BASE}/db/table/${encodeURIComponent(tableName)}/row`,
    method: 'delete',
    params: { pk_column: pkColumn, pk_value: String(pkValue) }
  })
}

export function executeDbSql(sql, maxRows = 1000) {
  return request({
    url: `${BASE}/db/execute`,
    method: 'post',
    data: { sql, max_rows: maxRows }
  })
}

// ---------- 龙虎题材 (longhu_theme) ----------
/**
 * 获取龙虎题材平均涨幅（最新快照）
 * @param {number} limit - 返回条数
 */
export function getLonghuAvgGain(limit = 100) {
  return request({ url: `${BASE}/longhu/avg-gain`, method: 'get', params: { limit } })
}

/**
 * 获取指定题材成分股
 * @param {string} themeId - 题材 ID
 */
export function getLonghuThemeStocks(themeId) {
  return request({ url: `${BASE}/longhu/stocks`, method: 'get', params: { theme_id: themeId } })
}

/**
 * 批量获取个股实时涨跌幅
 * @param {string[]} codes - 6位股票代码数组
 */
export function getLonghuRealtimeQuotes(codes) {
  return request({ url: `${BASE}/longhu/realtime-quotes`, method: 'get', params: { codes: codes.join(',') } })
}

/**
 * 批量查询股票所属龙虎题材及实时涨幅
 * @param {string[]} codes - 6位股票代码数组
 */
export function getLonghuStockThemes(codes) {
  return request({ url: `${BASE}/longhu/stock-themes`, method: 'get', params: { codes: codes.join(',') } })
}
