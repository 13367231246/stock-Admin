/**
 * 股票相关API
 * @author: Stock System
 */

import request from '@/config/request.js'

/**
 * 搜索股票
 * @param {string} keyword - 搜索关键词（股票代码或名称）
 */
export function searchStock(keyword) {
  return request({
    url: '/api/stock/search',
    method: 'get',
    params: { keyword }
  })
}

/**
 * 获取股票K线数据
 * @param {string} stockCode - 股票代码
 * @param {string} period - 周期 (daily, weekly, monthly)
 * @param {string} adjust - 复权类型 (qfq-前复权, hfq-后复权, ''不复权)
 */
export function getStockKline(stockCode, period = 'daily', adjust = 'qfq') {
  return request({
    url: '/api/stock/kline',
    method: 'get',
    params: {
      stock_code: stockCode,
      period,
      adjust
    }
  })
}

/**
 * 获取股票实时行情
 * @param {string} stockCode - 股票代码
 */
export function getStockRealtime(stockCode) {
  return request({
    url: '/api/stock/realtime',
    method: 'get',
    params: { stock_code: stockCode }
  })
}

/**
 * 获取股票基本信息
 * @param {string} stockCode - 股票代码
 */
export function getStockInfo(stockCode) {
  return request({
    url: '/api/stock/info',
    method: 'get',
    params: { stock_code: stockCode }
  })
}

/**
 * 获取股票分时数据（实时，后端自动判断交易日）
 * @param {string} stockCode - 股票代码
 */
export function getIntradayData(stockCode) {
  return request({
    url: '/api/stock/intraday',
    method: 'get',
    params: { stock_code: stockCode }
  })
}

/**
 * 获取股票实时报价
 * @param {string} stockCode - 股票代码
 */
export function getRealtimeQuote(stockCode) {
  return request({
    url: '/api/stock/quote',
    method: 'get',
    params: { stock_code: stockCode }
  })
}

/**
 * 实时分时数据流（SSE，后端自动判断交易日）
 * @param {string} stockCode - 股票代码
 * @param {Function} onUpdate - 数据更新回调
 * @param {Function} onQuote - 报价更新回调
 * @param {Function} onError - 错误回调
 * @returns {EventSource} SSE连接实例
 */
export function streamIntradayData(stockCode, onUpdate, onQuote, onError) {
  // 构建查询参数
  const queryParams = new URLSearchParams()
  queryParams.append('stock_code', stockCode)

  // EventSource 需要完整 URL
  const baseURL = import.meta.env.DEV ? 'http://localhost:8080' : window.location.origin
  const url = `${baseURL}/api/stock/intraday/stream?${queryParams.toString()}`

  console.log('[SSE] 开始连接实时分时数据流:', url)

  const eventSource = new EventSource(url)

  eventSource.onopen = () => {
    console.log('[SSE] 连接已建立')
  }

  eventSource.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data)

      if (data.type === 'update') {
        console.log('[SSE] 接收到数据更新，数据条数:', data.data?.length)
        onUpdate && onUpdate(data.data, data.quote)
      } else if (data.type === 'quote') {
        console.log('[SSE] 接收到报价更新')
        onQuote && onQuote(data.quote)
      } else if (data.type === 'complete') {
        console.log('[SSE] 接收到完整数据，数据条数:', data.data?.length)
        onUpdate && onUpdate(data.data, data.quote)
        eventSource.close()
      } else if (data.type === 'heartbeat') {
        // 心跳包，保持连接
        console.log('[SSE] 心跳:', data.timestamp)
      } else if (data.type === 'error') {
        console.error('[SSE] 服务器返回错误:', data.error)
        onError && onError(data.error || '获取分时数据出错')
        eventSource.close()
      }
    } catch (error) {
      console.error('[SSE] 解析数据失败:', error, '原始数据:', event.data)
      onError && onError('解析数据失败')
    }
  }

  eventSource.onerror = (error) => {
    console.error('[SSE] 连接错误:', error, 'readyState:', eventSource.readyState)
    if (eventSource.readyState === EventSource.CLOSED) {
      onError && onError('连接已关闭')
    } else if (eventSource.readyState === EventSource.CONNECTING) {
      console.log('[SSE] 正在重连...')
    } else {
      onError && onError('连接错误，请重试')
      eventSource.close()
    }
  }

  return eventSource
}

/**
 * 获取默认AI分析提示词模板
 */
export function getDefaultAIPrompt() {
  return request({
    url: '/api/stock/ai/prompt',
    method: 'get'
  })
}

/**
 * 获取当前用户的AI提示词
 */
export function getUserAIPrompt() {
  return request({
    url: '/api/stock/ai/prompt/user',
    method: 'get'
  })
}

/**
 * 保存当前用户的AI提示词
 * @param {string} prompt - 提示词内容
 */
export function saveUserAIPrompt(prompt) {
  return request({
    url: '/api/stock/ai/prompt/user',
    method: 'post',
    data: { prompt }
  })
}

/**
 * 重置当前用户的AI提示词为默认
 */
export function resetUserAIPrompt() {
  return request({
    url: '/api/stock/ai/prompt/user/reset',
    method: 'post'
  })
}

/**
 * 获取AI分析缓存
 * @param {string} stockCode - 股票代码
 */
export function getAIAnalysisCache(stockCode) {
  return request({
    url: '/api/stock/ai/cache',
    method: 'get',
    params: { stock_code: stockCode }
  })
}

/**
 * AI分析股票（SSE流式输出）
 * @param {string} stockCode - 股票代码
 * @param {string} stockName - 股票名称
 * @param {string} prompt - 自定义提示词（可选）
 * @param {boolean} forceRefresh - 是否强制刷新（忽略缓存）
 * @param {Function} onStart - 开始回调
 * @param {Function} onContent - 内容更新回调
 * @param {Function} onDone - 完成回调
 * @param {Function} onError - 错误回调
 * @param {Function} onCached - 缓存命中回调
 * @returns {EventSource} SSE连接实例
 */
export function streamAIAnalysis(stockCode, stockName, prompt, forceRefresh, onStart, onContent, onDone, onError, onCached) {
  // 获取token
  const token = localStorage.getItem('token')
  if (!token) {
    onError && onError('未登录，请先登录')
    return null
  }

  // 构建查询参数
  const queryParams = new URLSearchParams()
  queryParams.append('stock_code', stockCode)
  if (stockName) {
    queryParams.append('stock_name', stockName)
  }
  if (prompt) {
    queryParams.append('prompt', prompt)
  }
  if (forceRefresh) {
    queryParams.append('force_refresh', '1')
  }

  // EventSource 不支持自定义 headers，使用 fetch + ReadableStream 实现
  const baseURL = import.meta.env.DEV ? 'http://localhost:8080' : window.location.origin
  const url = `${baseURL}/api/stock/ai/analyze/stream?${queryParams.toString()}`

  console.log('[AI-SSE] 开始连接AI分析流:', url)

  // 使用 fetch + ReadableStream 实现 SSE（支持自定义 headers）
  const controller = new AbortController()

  fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'text/event-stream'
    },
    signal: controller.signal
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      function read() {
        reader
          .read()
          .then(({ done, value }) => {
            if (done) {
              console.log('[AI-SSE] 流结束')
              return
            }

            buffer += decoder.decode(value, { stream: true })
            const lines = buffer.split('\n')
            buffer = lines.pop() || ''

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const dataStr = line.slice(6)
                try {
                  const data = JSON.parse(dataStr)

                  if (data.type === 'start') {
                    console.log('[AI-SSE] 开始分析，提供商:', data.provider)
                    onStart && onStart(data.provider)
                  } else if (data.type === 'content') {
                    onContent && onContent(data.content)
                  } else if (data.type === 'done') {
                    console.log('[AI-SSE] 分析完成')
                    onDone && onDone(data.full_content)
                  } else if (data.type === 'cached') {
                    console.log('[AI-SSE] 使用缓存结果')
                    onCached && onCached(data.content, data.provider)
                  } else if (data.type === 'error') {
                    console.error('[AI-SSE] 服务器返回错误:', data.error)
                    onError && onError(data.error)
                  }
                } catch (e) {
                  console.warn('[AI-SSE] 解析数据失败:', e, dataStr)
                }
              }
            }

            read()
          })
          .catch((error) => {
            if (error.name !== 'AbortError') {
              console.error('[AI-SSE] 读取错误:', error)
              onError && onError('读取流数据失败')
            }
          })
      }

      read()
    })
    .catch((error) => {
      if (error.name !== 'AbortError') {
        console.error('[AI-SSE] 连接错误:', error)
        onError && onError('连接AI分析服务失败')
      }
    })

  // 返回一个对象，包含取消方法
  return {
    close: () => {
      console.log('[AI-SSE] 手动关闭连接')
      controller.abort()
    }
  }
}

/**
 * 获取概念板块数据（前30个）
 * @param {number} limit - 返回的板块数量，默认30
 */
export function getConceptBoards(limit = 30) {
  return request({
    url: '/api/stock/concept-boards',
    method: 'get',
    params: { limit }
  })
}

/**
 * 获取板块个股数据（前20个）
 * @param {string} sectorCode - 板块代码（如 BK0921）
 * @param {number} limit - 返回的个股数量，默认20
 */
export function getBoardStocks(sectorCode, limit = 20) {
  return request({
    url: '/api/stock/board-stocks',
    method: 'get',
    params: { sector_code: sectorCode, limit }
  })
}

/**
 * 获取股票飙升榜排名数据（股票热度-东财）
 */
export function getStockHotRank() {
  return request({
    url: '/api/stock/hot-rank',
    method: 'get'
  })
}

/**
 * 获取游资席位列表
 */
export function getFundFlowSeats() {
  return request({
    url: '/api/stock/fund-flow/seats',
    method: 'get'
  })
}

/**
 * 获取营业部交易明细
 * @param {string} seatCode - 营业部代码（必填）
 */
export function getFundFlowTrends(seatCode = '') {
  return request({
    url: '/api/stock/fund-flow/trends',
    method: 'get',
    params: {
      seat_code: seatCode
    }
  })
}

/**
 * 获取个股龙虎榜数据
 * @param {string} stockCode - 股票代码
 * @param {number} days - 获取最近N天的数据，默认10天
 */
export function getStockLhbDetail(stockCode, days = 10) {
  return request({
    url: '/api/stock/lhb/detail',
    method: 'get',
    params: {
      stock_code: stockCode,
      days
    }
  })
}

/**
 * 获取涨停股票池数据
 */
export function getLimitUpPool() {
  return request({
    url: '/api/stock/limit-up-pool',
    method: 'get'
  })
}

/**
 * 获取热门打板股票数据
 */
export function getHotLimitUpStocks() {
  return request({
    url: '/api/stock/hot-limit-up-stocks',
    method: 'get'
  })
}

/**
 * 刷新热门打板股票数据（强制重新筛选并存入数据库）
 */
export function refreshHotLimitUpStocks() {
  return request({
    url: '/api/stock/hot-limit-up-stocks/refresh',
    method: 'post'
  })
}

/**
 * 清除当日热门打板缓存
 */
export function clearHotLimitUpCache() {
  return request({
    url: '/api/stock/hot-limit-up-stocks/clear-cache',
    method: 'post'
  })
}

/**
 * 获取跌停股票池数据
 */
export function getLimitDownPool() {
  return request({
    url: '/api/stock/limit-down-pool',
    method: 'get'
  })
}

/**
 * 获取炸板股票池数据
 */
export function getExplosiveBoardPool() {
  return request({
    url: '/api/stock/explosive-board-pool',
    method: 'get'
  })
}

/**
 * 获取昨日涨停股票池数据
 */
export function getYesterdayLimitUpPool() {
  return request({
    url: '/api/stock/yesterday-limit-up-pool',
    method: 'get'
  })
}

/**
 * 获取强势股票池数据
 */
export function getStrongStockPool() {
  return request({
    url: '/api/stock/strong-stock-pool',
    method: 'get'
  })
}

/**
 * 获取次新股池数据
 */
export function getNewStockPool() {
  return request({
    url: '/api/stock/new-stock-pool',
    method: 'get'
  })
}

/**
 * 智能选股
 * @param {Object} filters - 筛选条件
 * @param {number} filters.change_min - 最小涨幅
 * @param {number} filters.change_max - 最大涨幅
 * @param {number} filters.volume_ratio_min - 最小量比
 * @param {number} filters.turnover_min - 最小换手率
 * @param {number} filters.turnover_max - 最大换手率
 * @param {boolean} filters.volume_increasing - 成交量持续放大
 * @param {boolean} filters.ma_upward - 短期均线向上
 * @param {boolean} filters.stronger_than_market - 分时图强于大盘
 * @param {boolean} filters.late_new_high - 尾盘创新高
 */
export function smartStockSelection(filters) {
  return request({
    url: '/api/stock/smart-selection',
    method: 'post',
    data: filters
  })
}

/**
 * 获取分类列表
 */
export function getCategoryList() {
  return request({
    url: '/api/stock-selection/categories',
    method: 'get'
  })
}

/**
 * 添加股票到分类
 * @param {number} categoryId - 分类ID
 * @param {Array} stocks - 股票列表
 */
export function addStocksToCategory(categoryId, stocks) {
  return request({
    url: `/api/stock-selection/categories/${categoryId}/stocks`,
    method: 'post',
    data: { stocks }
  })
}