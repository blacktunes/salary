export const formatNum = (num: number) => {
  if (isNaN(num) || num === null) return '0.00'
  const isNegative = num < 0
  const absNum = Math.abs(num)
  const str = absNum.toString()
  const [intPart, decPart = ''] = str.split('.')

  // 无小数
  if (!decPart) {
    return isNegative ? `-${intPart}.00` : `${intPart}.00`
  }

  // 原始小数长度 ≤2，固定保留两位小数
  if (decPart.length <= 2) {
    const fixed = absNum.toFixed(2)
    return isNegative ? `-${fixed}` : fixed
  }

  // 找第一个非0下标
  let startIdx = 0
  while (startIdx < decPart.length && decPart[startIdx] === '0') {
    startIdx++
  }

  // 小数全部是0
  if (startIdx >= decPart.length) {
    return isNegative ? `-${intPart}.00` : `${intPart}.00`
  }

  // 放大倍数：第一个非0位置 + 需要保留2位
  const pow = startIdx + 2
  const multiple = Math.pow(10, pow)
  // 四舍五入
  const rounded = Math.round(absNum * multiple) / multiple

  // 转字符串处理，防止科学计数法
  let resStr = rounded.toFixed(pow)
  // 去掉末尾多余的0（pow位里尾部多余的），但保留到小数点
  resStr = resStr.replace(/(\.\d*?[1-9])0+$/, '$1')

  return isNegative ? `-${resStr}` : resStr
}

export const formatTime = (s: number) => {
  const h = String(Math.floor(s / 3600)).padStart(2, '0')
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0')
  const sec = String(s % 60).padStart(2, '0')
  return `${h}:${m}:${sec}`
}
