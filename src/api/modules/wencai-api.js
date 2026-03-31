/**
 * 问财自然语言选股 API
 */
import request from '../py-request.js'

const BASE = '/golden5/wencai'

/** 获取 cookie 配置状态 */
export function getWencaiCookie() {
  return request({ url: `${BASE}/cookie`, method: 'get' })
}

/** 设置 cookie（手动模式） */
export function setWencaiCookie(cookie) {
  return request({ url: `${BASE}/cookie`, method: 'put', data: { cookie } })
}

/** 自动获取 Cookie（浏览器模式） */
export function autoFetchCookie() {
  return request({ url: `${BASE}/auto-cookie`, method: 'post', timeout: 30000 })
}

/** 获取可用的报告 tab 列表 */
export function getWencaiTabs() {
  return request({ url: `${BASE}/tabs`, method: 'get' })
}

/** 自然语言查询 */
export function wencaiQuery(question, { queryType = 'stock', page = 1, perpage = 100, save = true, fetchAll = false, tab = '' } = {}) {
  return request({
    url: `${BASE}/query`,
    method: 'post',
    data: { question, query_type: queryType, page, perpage, save, fetch_all: fetchAll, tab },
  })
}

/** 获取历史查询记录 */
export function getWencaiHistory(limit = 20) {
  return request({ url: `${BASE}/history`, method: 'get', params: { limit } })
}

/** 获取某次查询的结果详情 */
export function getWencaiResults(question) {
  return request({ url: `${BASE}/results`, method: 'get', params: { question } })
}
