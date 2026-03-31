/**
 * K线形态识别工具
 * @author: Stock System
 */

// 判断是否是阳线
const isUpCandle = (candle) => candle.close > candle.open

// 判断是否是阴线
const isDownCandle = (candle) => candle.close < candle.open

// 获取实体大小
const getBodySize = (candle) => Math.abs(candle.close - candle.open)

// 获取振幅
const getRange = (candle) => candle.high - candle.low

// 获取上影线长度
const getUpperShadow = (candle) => candle.high - Math.max(candle.open, candle.close)

// 获取下影线长度
const getLowerShadow = (candle) => Math.min(candle.open, candle.close) - candle.low

/**
 * 识别K线形态
 * @param {Array} data - K线数据
 * @param {Boolean} showSellPatterns - 是否显示卖出形态（上升受阻、双针探顶、高位吊线）
 */
export function identifyPatterns(data, showSellPatterns = true) {
  const markers = []

  if (data.length < 30) return markers

  // 只分析最近30根K线
  const startIndex = Math.max(4, data.length - 30)

  for (let i = startIndex; i < data.length; i++) {
    // 买入信号形态

    // 1. 三阴不破阳
    if (i >= 4 && isThreeBlackNotBreak(data, i)) {
      markers.push({
        time: data[i - 1].date,
        position: 'belowBar',
        color: '#ef5350',
        shape: 'arrowDown',
        text: '三阴不破阳【易涨】'
      })
    }

    // 2. 一阳吞三阴
    if (i >= 3 && isOneWhiteSwallowThreeBlack(data, i)) {
      markers.push({
        time: data[i].date,
        position: 'belowBar',
        color: '#ef5350',
        shape: 'arrowDown',
        text: '一阳吞三阴【买入】'
      })
    }

    // 3. 两阳夹一阴
    if (i >= 2 && isTwoWhiteSandwichOneBlack(data, i)) {
      markers.push({
        time: data[i].date,
        position: 'belowBar',
        color: '#ef5350',
        shape: 'arrowDown',
        text: '两阳夹一阴【买入】'
      })
    }

    // 4. 底部三连阳
    if (i >= 22 && isBottomThreeWhite(data, i)) {
      markers.push({
        time: data[i].date,
        position: 'belowBar',
        color: '#ef5350',
        shape: 'arrowDown',
        text: '底部三连阳【买入】'
      })
    }

    // 5. 底部启明星
    if (i >= 12 && isBottomMorningStar(data, i)) {
      markers.push({
        time: data[i].date,
        position: 'belowBar',
        color: '#ef5350',
        shape: 'arrowDown',
        text: '底部启明星【买入】'
      })
    }

    // 卖出信号形态

    // 1. 三阳不过阴
    if (i >= 4 && isThreeWhiteNotBreak(data, i)) {
      markers.push({
        time: data[i - 1].date,
        position: 'aboveBar',
        color: '#26a69a',
        shape: 'arrowUp',
        text: '三阳不过阴【易跌】'
      })
    }

    // 2. 一阴吞三阳
    if (i >= 3 && isOneBlackSwallowThreeWhite(data, i)) {
      markers.push({
        time: data[i].date,
        position: 'aboveBar',
        color: '#26a69a',
        shape: 'arrowUp',
        text: '一阴吞三阳【卖出】'
      })
    }

    // 3. 两阴夹一阳
    if (i >= 2 && isTwoBlackSandwichOneWhite(data, i)) {
      markers.push({
        time: data[i].date,
        position: 'aboveBar',
        color: '#26a69a',
        shape: 'arrowUp',
        text: '两阴夹一阳【卖出】'
      })
    }

    // 4. 上升受阻
    if (showSellPatterns && i >= 22 && isRisingResistance(data, i)) {
      markers.push({
        time: data[i].date,
        position: 'aboveBar',
        color: '#26a69a',
        shape: 'arrowDown',
        text: '上升受阻【卖出】'
      })
    }

    // 5. 双针探顶
    if (showSellPatterns && i >= 21 && isDoubleTop(data, i)) {
      markers.push({
        time: data[i].date,
        position: 'aboveBar',
        color: '#26a69a',
        shape: 'arrowDown',
        text: '双针探顶【卖出】'
      })
    }

    // 6. 高位吊线
    if (showSellPatterns && i >= 20 && isHighHangingMan(data, i)) {
      markers.push({
        time: data[i].date,
        position: 'aboveBar',
        color: '#26a69a',
        shape: 'arrowDown',
        text: '高位吊线【卖出】'
      })
    }
  }

  return markers
}

// 三阴不破阳
function isThreeBlackNotBreak(data, i) {
  const candle1 = data[i - 4]
  const candle2 = data[i - 3]
  const candle3 = data[i - 2]
  const candle4 = data[i - 1]

  if (!isUpCandle(candle1)) return false
  if (!isDownCandle(candle2) || !isDownCandle(candle3) || !isDownCandle(candle4)) return false

  const avgBlackBody = (getBodySize(candle2) + getBodySize(candle3) + getBodySize(candle4)) / 3

  return candle2.low > candle1.low && candle3.low > candle1.low && candle4.low > candle1.low && getBodySize(candle1) > avgBlackBody * 1.5
}

// 一阳吞三阴
function isOneWhiteSwallowThreeBlack(data, i) {
  const candle1 = data[i - 3]
  const candle2 = data[i - 2]
  const candle3 = data[i - 1]
  const candle4 = data[i]

  if (!isDownCandle(candle1) || !isDownCandle(candle2) || !isDownCandle(candle3)) return false
  if (!isUpCandle(candle4)) return false

  const minClose = Math.min(candle1.close, candle2.close, candle3.close)
  const maxOpen = Math.max(candle1.open, candle2.open, candle3.open)

  return candle4.open <= minClose && candle4.close >= maxOpen
}

// 两阳夹一阴
function isTwoWhiteSandwichOneBlack(data, i) {
  const candle1 = data[i - 2]
  const candle2 = data[i - 1]
  const candle3 = data[i]

  if (!isUpCandle(candle1) || !isDownCandle(candle2) || !isUpCandle(candle3)) return false

  return candle3.close > candle1.close && candle2.high < Math.max(candle1.high, candle3.high)
}

// 底部三连阳
function isBottomThreeWhite(data, i) {
  const candle1 = data[i - 2]
  const candle2 = data[i - 1]
  const candle3 = data[i]

  if (!isUpCandle(candle1) || !isUpCandle(candle2) || !isUpCandle(candle3)) return false
  if (candle2.close <= candle1.close || candle3.close <= candle2.close) return false

  // 计算前20日平均中间价
  let avgMid = 0
  for (let j = i - 22; j < i - 2; j++) {
    avgMid += (data[j].high + data[j].low) / 2
  }
  avgMid /= 20

  return candle1.close < avgMid
}

// 底部启明星
function isBottomMorningStar(data, i) {
  const candle1 = data[i - 2]
  const candle2 = data[i - 1]
  const candle3 = data[i]

  if (!isDownCandle(candle1) || !isUpCandle(candle3)) return false

  const body1 = getBodySize(candle1)
  const body2 = getBodySize(candle2)
  const body3 = getBodySize(candle3)
  const range2 = getRange(candle2)

  // 中间是小K线或十字星
  const isSmallBody = body2 < body1 * 0.3 && body2 < body3 * 0.3
  const isDoji = body2 < range2 * 0.3

  if (!isSmallBody && !isDoji) return false

  // 大阳线收盘价高于星线最高价
  if (candle3.close <= candle2.high) return false

  // 判断是否在底部
  let avgClose = 0
  for (let j = i - 12; j < i - 2; j++) {
    avgClose += data[j].close
  }
  avgClose /= 10

  return candle1.close < avgClose
}

// 三阳不过阴
function isThreeWhiteNotBreak(data, i) {
  const candle1 = data[i - 4]
  const candle2 = data[i - 3]
  const candle3 = data[i - 2]
  const candle4 = data[i - 1]

  if (!isDownCandle(candle1)) return false
  if (!isUpCandle(candle2) || !isUpCandle(candle3) || !isUpCandle(candle4)) return false

  const avgWhiteBody = (getBodySize(candle2) + getBodySize(candle3) + getBodySize(candle4)) / 3

  return candle2.high < candle1.high && candle3.high < candle1.high && candle4.high < candle1.high && getBodySize(candle1) > avgWhiteBody * 1.5
}

// 一阴吞三阳
function isOneBlackSwallowThreeWhite(data, i) {
  const candle1 = data[i - 3]
  const candle2 = data[i - 2]
  const candle3 = data[i - 1]
  const candle4 = data[i]

  if (!isUpCandle(candle1) || !isUpCandle(candle2) || !isUpCandle(candle3)) return false
  if (!isDownCandle(candle4)) return false

  const maxClose = Math.max(candle1.close, candle2.close, candle3.close)
  const minOpen = Math.min(candle1.open, candle2.open, candle3.open)

  return candle4.open >= maxClose && candle4.close <= minOpen
}

// 两阴夹一阳
function isTwoBlackSandwichOneWhite(data, i) {
  const candle1 = data[i - 2]
  const candle2 = data[i - 1]
  const candle3 = data[i]

  if (!isDownCandle(candle1) || !isUpCandle(candle2) || !isDownCandle(candle3)) return false

  return candle3.close < candle1.close && candle2.low > Math.min(candle1.low, candle3.low)
}

// 上升受阻
function isRisingResistance(data, i) {
  const candle1 = data[i - 2]
  const candle2 = data[i - 1]
  const candle3 = data[i]

  if (!isUpCandle(candle1) || !isUpCandle(candle2) || !isUpCandle(candle3)) return false

  const shadow1 = getUpperShadow(candle1)
  const shadow2 = getUpperShadow(candle2)
  const shadow3 = getUpperShadow(candle3)
  const body3 = getBodySize(candle3)

  if (shadow2 <= shadow1 || shadow3 <= shadow2) return false
  if (shadow3 <= body3 * 0.5) return false

  // 判断是否在高位
  let avgClose = 0
  for (let j = i - 22; j < i; j++) {
    avgClose += data[j].close
  }
  avgClose /= 20

  return candle3.close > avgClose
}

// 双针探顶
function isDoubleTop(data, i) {
  const prevCandle = data[i - 1]
  const currCandle = data[i]

  const prevBody = getBodySize(prevCandle)
  const currBody = getBodySize(currCandle)
  const prevShadow = getUpperShadow(prevCandle)
  const currShadow = getUpperShadow(currCandle)

  if (prevShadow <= prevBody || currShadow <= currBody) return false

  const diff = Math.abs(prevCandle.high - currCandle.high) / prevCandle.high
  if (diff > 0.02) return false

  // 判断是否在高位
  let avgClose = 0
  for (let j = i - 21; j < i; j++) {
    avgClose += data[j].close
  }
  avgClose /= 20

  return currCandle.high > avgClose * 1.05
}

// 高位吊线
function isHighHangingMan(data, i) {
  const candle = data[i]

  const body = getBodySize(candle)
  const range = getRange(candle)
  const lowerShadow = getLowerShadow(candle)
  const upperShadow = getUpperShadow(candle)

  if (lowerShadow <= body * 2) return false
  if (body >= range * 0.3) return false
  if (upperShadow >= body) return false

  // 判断是否在高位
  let avgClose = 0
  let maxHigh = 0
  for (let j = i - 20; j < i; j++) {
    avgClose += data[j].close
    if (data[j].high > maxHigh) maxHigh = data[j].high
  }
  avgClose /= 20

  return candle.high > avgClose * 1.05 || candle.high > maxHigh * 0.95
}

/**
 * 识别买点标记
 */
export function identifyBuyPoints(data, ma5Data, ma10Data, showBuyPoint1, showBuyPoint2) {
  const markers = []

  if (data.length < 100 || ma5Data.length === 0 || ma10Data.length === 0) return markers

  const startIndex = Math.max(10, data.length - 100)
  const buyPoint1Dates = new Set()

  for (let i = startIndex; i < data.length; i++) {
    const date = data[i].date

    // 找到对应的MA5和MA10值
    const ma5Index = ma5Data.findIndex((item) => item.time === date)
    const ma10Index = ma10Data.findIndex((item) => item.time === date)

    if (ma5Index < 1 || ma10Index < 1) continue

    const currMa5 = ma5Data[ma5Index].value
    const prevMa5 = ma5Data[ma5Index - 1].value
    const currMa10 = ma10Data[ma10Index].value
    const prevMa10 = ma10Data[ma10Index - 1].value

    // 买点1：5日线上穿10日线
    if (showBuyPoint1) {
      // 上穿判断
      if (prevMa5 <= prevMa10 && currMa5 > currMa10) {
        // 趋势验证
        const ma5Rising = currMa5 > prevMa5
        const ma10Rising = currMa10 > prevMa10
        const priceAboveMa5 = data[i].close > currMa5
        const priceAboveMa10 = data[i].close > currMa10

        // 长期趋势验证
        let longTermTrend = true
        if (i >= 5) {
          longTermTrend = data[i].close > data[i - 5].close
        }

        if (ma5Rising && priceAboveMa5 && priceAboveMa10 && (ma10Rising || longTermTrend)) {
          markers.push({
            time: date,
            position: 'belowBar',
            color: '#ef5350',
            shape: 'arrowUp',
            text: '买点【5日线上穿10日线】'
          })
          buyPoint1Dates.add(date)
        }
      }
    }

    // 买点2：回调至5日线
    if (showBuyPoint2 && !buyPoint1Dates.has(date)) {
      // 确认上升趋势
      const ma5Rising = currMa5 > prevMa5
      const ma10Rising = currMa10 > prevMa10

      // 检查之前是否有价格在MA5上方运行
      let hasBeenAboveMa5 = false
      for (let j = Math.max(0, i - 3); j < i; j++) {
        const jMa5Index = ma5Data.findIndex((item) => item.time === data[j].date)
        if (jMa5Index >= 0 && data[j].close > ma5Data[jMa5Index].value * 1.02) {
          hasBeenAboveMa5 = true
          break
        }
      }

      const inUpTrend = ma5Rising && (ma10Rising || hasBeenAboveMa5)

      if (inUpTrend) {
        // 回调判断
        const deviation = Math.abs(data[i].close - currMa5) / currMa5
        if (deviation <= 0.02) {
          // 确认是回调
          const notTooHigh = data[i].close <= currMa5 * 1.02
          const notTooLow = data[i].close >= currMa5 * 0.98

          let priceWasHigher = false
          if (i >= 2) {
            priceWasHigher = data[i - 1].close > data[i].close || data[i - 2].close > data[i].close
          }

          if (notTooHigh && notTooLow && priceWasHigher) {
            markers.push({
              time: date,
              position: 'belowBar',
              color: '#FFA726',
              shape: 'arrowUp',
              text: '买点【回调至5日线】'
            })
          }
        }
      }
    }
  }

  return markers
}
