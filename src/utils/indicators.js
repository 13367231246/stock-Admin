/**
 * 技术指标计算工具
 * @author: Stock System
 */

/**
 * 计算EMA(指数移动平均)
 */
export function calculateEMA(data, period) {
  const k = 2 / (period + 1)
  const emaData = []
  
  if (data.length < period) return emaData
  
  // 第一个EMA使用SMA
  let sum = 0
  for (let i = 0; i < period; i++) {
    sum += data[i].close
  }
  let ema = sum / period
  emaData.push({ time: data[period - 1].date, value: ema })
  
  // 后续使用EMA公式
  for (let i = period; i < data.length; i++) {
    ema = data[i].close * k + ema * (1 - k)
    emaData.push({ time: data[i].date, value: ema })
  }
  
  return emaData
}

/**
 * 计算MACD指标
 */
export function calculateMACD(data) {
  if (data.length < 26) return { macd: [], dif: [], dea: [] }
  
  // 计算EMA12和EMA26
  const ema12 = calculateEMA(data, 12)
  const ema26 = calculateEMA(data, 26)
  
  // 计算DIF
  const difData = []
  const startIndex = 26 - 1
  for (let i = 0; i < ema26.length; i++) {
    const dif = ema12[i + (12 - 1)].value - ema26[i].value
    difData.push({
      time: ema26[i].time,
      value: dif
    })
  }
  
  // 计算DEA (DIF的9日EMA)
  const k = 2 / 10
  const deaData = []
  if (difData.length < 9) return { macd: [], dif: difData, dea: [] }
  
  // 第一个DEA使用DIF的9日均值
  let sum = 0
  for (let i = 0; i < 9; i++) {
    sum += difData[i].value
  }
  let dea = sum / 9
  deaData.push({ time: difData[8].time, value: dea })
  
  // 后续使用EMA公式
  for (let i = 9; i < difData.length; i++) {
    dea = difData[i].value * k + dea * (1 - k)
    deaData.push({ time: difData[i].time, value: dea })
  }
  
  // 计算MACD柱
  const macdData = []
  for (let i = 0; i < deaData.length; i++) {
    const difIndex = i + 8
    const macdValue = (difData[difIndex].value - deaData[i].value) * 2
    macdData.push({
      time: deaData[i].time,
      value: macdValue,
      color: macdValue >= 0 ? '#ef5350' : '#26a69a'
    })
  }
  
  return { macd: macdData, dif: difData, dea: deaData }
}

/**
 * 计算KDJ指标
 */
export function calculateKDJ(data, period = 9) {
  if (data.length < period) return { k: [], d: [], j: [] }
  
  const kData = []
  const dData = []
  const jData = []
  
  let prevK = 50
  let prevD = 50
  
  for (let i = period - 1; i < data.length; i++) {
    // 计算RSV
    let highest = data[i].high
    let lowest = data[i].low
    
    for (let j = 0; j < period; j++) {
      if (data[i - j].high > highest) highest = data[i - j].high
      if (data[i - j].low < lowest) lowest = data[i - j].low
    }
    
    let rsv = 50
    if (highest !== lowest) {
      rsv = ((data[i].close - lowest) / (highest - lowest)) * 100
    }
    
    // 计算K值
    const k = (2 / 3) * prevK + (1 / 3) * rsv
    prevK = k
    
    // 计算D值
    const d = (2 / 3) * prevD + (1 / 3) * k
    prevD = d
    
    // 计算J值
    const j = 3 * k - 2 * d
    
    kData.push({ time: data[i].date, value: k })
    dData.push({ time: data[i].date, value: d })
    jData.push({ time: data[i].date, value: j })
  }
  
  return { k: kData, d: dData, j: jData }
}

/**
 * 计算RSI指标
 */
export function calculateRSI(data, period) {
  if (data.length < period + 1) return []
  
  const rsiData = []
  let avgGain = 0
  let avgLoss = 0
  
  // 计算第一个周期的平均涨幅和跌幅
  for (let i = 1; i <= period; i++) {
    const change = data[i].close - data[i - 1].close
    if (change > 0) {
      avgGain += change
    } else {
      avgLoss += Math.abs(change)
    }
  }
  avgGain /= period
  avgLoss /= period
  
  // 计算第一个RSI值
  let rs = avgLoss === 0 ? 100 : avgGain / avgLoss
  let rsi = 100 - (100 / (1 + rs))
  rsiData.push({ time: data[period].date, value: rsi })
  
  // 计算后续RSI值
  for (let i = period + 1; i < data.length; i++) {
    const change = data[i].close - data[i - 1].close
    let gain = 0
    let loss = 0
    
    if (change > 0) {
      gain = change
    } else {
      loss = Math.abs(change)
    }
    
    avgGain = (avgGain * (period - 1) + gain) / period
    avgLoss = (avgLoss * (period - 1) + loss) / period
    
    rs = avgLoss === 0 ? 100 : avgGain / avgLoss
    rsi = 100 - (100 / (1 + rs))
    rsiData.push({ time: data[i].date, value: rsi })
  }
  
  return rsiData
}

/**
 * 计算MTM指标
 */
export function calculateMTM(data, period = 12, maPeriod = 6) {
  if (data.length < period) return { mtm: [], mtmma: [] }
  
  const mtmData = []
  
  // 计算MTM值
  for (let i = period; i < data.length; i++) {
    const mtm = data[i].close - data[i - period].close
    mtmData.push({ time: data[i].date, value: mtm })
  }
  
  // 计算MTMMA
  const mtmmaData = []
  for (let i = maPeriod - 1; i < mtmData.length; i++) {
    let sum = 0
    for (let j = 0; j < maPeriod; j++) {
      sum += mtmData[i - j].value
    }
    mtmmaData.push({
      time: mtmData[i].time,
      value: sum / maPeriod
    })
  }
  
  return { mtm: mtmData, mtmma: mtmmaData }
}

/**
 * 计算LWR指标
 */
export function calculateLWR(data, period1 = 9, period2 = 12) {
  const lwr1Data = []
  const lwr2Data = []
  
  // 计算LWR1
  if (data.length >= period1) {
    for (let i = period1 - 1; i < data.length; i++) {
      let highest = data[i].high
      let lowest = data[i].low
      
      for (let j = 0; j < period1; j++) {
        if (data[i - j].high > highest) highest = data[i - j].high
        if (data[i - j].low < lowest) lowest = data[i - j].low
      }
      
      let lwr1 = -50
      if (highest !== lowest) {
        lwr1 = ((highest - data[i].close) / (highest - lowest)) * (-100)
      }
      
      lwr1Data.push({ time: data[i].date, value: lwr1 })
    }
  }
  
  // 计算LWR2
  if (data.length >= period2) {
    for (let i = period2 - 1; i < data.length; i++) {
      let highest = data[i].high
      let lowest = data[i].low
      
      for (let j = 0; j < period2; j++) {
        if (data[i - j].high > highest) highest = data[i - j].high
        if (data[i - j].low < lowest) lowest = data[i - j].low
      }
      
      let lwr2 = -50
      if (highest !== lowest) {
        lwr2 = ((highest - data[i].close) / (highest - lowest)) * (-100)
      }
      
      lwr2Data.push({ time: data[i].date, value: lwr2 })
    }
  }
  
  return { lwr1: lwr1Data, lwr2: lwr2Data }
}

/**
 * 计算BBI指标
 */
export function calculateBBI(data) {
  const bbiData = []
  
  if (data.length < 24) return bbiData
  
  for (let i = 23; i < data.length; i++) {
    // 计算3日、6日、12日、24日均价
    const ma3 = (data[i].close + data[i-1].close + data[i-2].close) / 3
    
    let sum6 = 0
    for (let j = 0; j < 6; j++) sum6 += data[i-j].close
    const ma6 = sum6 / 6
    
    let sum12 = 0
    for (let j = 0; j < 12; j++) sum12 += data[i-j].close
    const ma12 = sum12 / 12
    
    let sum24 = 0
    for (let j = 0; j < 24; j++) sum24 += data[i-j].close
    const ma24 = sum24 / 24
    
    const bbi = (ma3 + ma6 + ma12 + ma24) / 4
    bbiData.push({ time: data[i].date, value: bbi })
  }
  
  return bbiData
}

/**
 * 计算六脉神剑信号
 */
export function calculateSixSwordSignals(data) {
  const signals = {
    bbi: [],
    macd: [],
    mtm: [],
    kdj: [],
    rsi: [],
    lwr: []
  }
  
  if (data.length < 30) return signals
  
  // 计算各指标
  const bbiData = calculateBBI(data)
  const macdData = calculateMACD(data)
  const mtmData = calculateMTM(data)
  const kdjData = calculateKDJ(data)
  const rsi6 = calculateRSI(data, 6)
  const rsi24 = calculateRSI(data, 24)
  const lwrData = calculateLWR(data)
  
  // 生成六脉神剑信号
  for (let i = 0; i < data.length; i++) {
    const date = data[i].date
    let signal = {}
    
    // BBI信号
    const bbiIndex = bbiData.findIndex(item => item.time === date)
    if (bbiIndex >= 0) {
      signal.bbi = data[i].close > bbiData[bbiIndex].value ? 1 : -1
    }
    
    // MACD信号
    const macdIndex = macdData.macd.findIndex(item => item.time === date)
    if (macdIndex >= 0) {
      signal.macd = macdData.macd[macdIndex].value > 0 ? 1 : -1
    }
    
    // MTM信号
    const mtmIndex = mtmData.mtm.findIndex(item => item.time === date)
    const mtmmaIndex = mtmData.mtmma.findIndex(item => item.time === date)
    if (mtmIndex >= 0 && mtmmaIndex >= 0) {
      signal.mtm = mtmData.mtm[mtmIndex].value > mtmData.mtmma[mtmmaIndex].value ? 1 : -1
    }
    
    // KDJ信号
    const kdjIndex = kdjData.k.findIndex(item => item.time === date)
    if (kdjIndex >= 0) {
      signal.kdj = kdjData.k[kdjIndex].value > kdjData.d[kdjIndex].value ? 1 : -1
    }
    
    // RSI信号
    const rsi6Index = rsi6.findIndex(item => item.time === date)
    const rsi24Index = rsi24.findIndex(item => item.time === date)
    if (rsi6Index >= 0 && rsi24Index >= 0) {
      signal.rsi = rsi6[rsi6Index].value > rsi24[rsi24Index].value ? 1 : -1
    }
    
    // LWR信号
    const lwr1Index = lwrData.lwr1.findIndex(item => item.time === date)
    const lwr2Index = lwrData.lwr2.findIndex(item => item.time === date)
    if (lwr1Index >= 0 && lwr2Index >= 0) {
      signal.lwr = lwrData.lwr1[lwr1Index].value > lwrData.lwr2[lwr2Index].value ? 1 : -1
    }
    
    if (Object.keys(signal).length > 0) {
      signals.bbi.push({ time: date, signal: signal.bbi || 0 })
      signals.macd.push({ time: date, signal: signal.macd || 0 })
      signals.mtm.push({ time: date, signal: signal.mtm || 0 })
      signals.kdj.push({ time: date, signal: signal.kdj || 0 })
      signals.rsi.push({ time: date, signal: signal.rsi || 0 })
      signals.lwr.push({ time: date, signal: signal.lwr || 0 })
    }
  }
  
  return signals
}

