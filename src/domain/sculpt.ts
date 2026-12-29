import { heights } from './profile'

const limit = (r: number) => Math.max(.045, Math.min(.45, r))
const anchors = heights.map(y => Math.round(y * 127))
export const controls = (radii: number[]) => radii.length === 7 ? radii : anchors.map(i => radii[i])

// 七点模式下只移动相邻锚点之间的区域，保留已有手绘细节。
export function adjust(radii: number[], index: number, radius: number) {
  const target = limit(Math.round(radius * 1000) / 1000)
  if (radii.length === 7) return radii.map((r,i) => i === index ? target : r)
  const center = anchors[index]
  return radii.map((r,i) => {
    if (i === center) return target
    const end = anchors[index + (i < center ? -1 : 1)]
    const t = Math.min(1, (i - center) / (end - center))
    return limit(r + (target - radii[center]) * (1 - t*t*(3 - 2*t)))
  })
}

function average(values: number[], i: number, width: number) {
  let sum = 0
  for (let k = -width; k <= width; k++)
    sum += values[Math.min(127, Math.max(0, i+k))] * (width + 1 - Math.abs(k))
  return sum / (width + 1) ** 2
}

export function smooth(profile: number[]) {
  return profile.map((_,i) => i === 0 || i === 127 ? profile[i] : limit(average(profile,i,7)))
}

// 每笔只记经过的高度，跨帧补线。以落笔前的轮廓为基准，避免事件频率改变力度。
export function stroke(profile: number[], start: number, width: number) {
  let low = start, high = start, previous = start
  const delta = Array<number>(128).fill(0)
  return (row: number, radius: number) => {
    const from = profile[previous] + delta[previous]
    const to = limit(radius)
    const steps = Math.abs(row - previous)
    for (let j = 1; j < steps; j++) {
      const i = previous + Math.sign(row - previous) * j
      delta[i] = from + (to - from) * j / steps - profile[i]
    }
    delta[row] = to - profile[row]
    previous = row
    low = Math.min(low,row)
    high = Math.max(high,row)
    const spread = delta.map((_,i) => {
      const edge = Math.min(high, Math.max(low, i))
      const distance = Math.abs(edge - i) / width
      return distance >= 1 ? 0 : delta[edge] * (.5 + .5 * Math.cos(Math.PI * distance))
    })
    return profile.map((r,i) => limit(r + average(spread,i,Math.round(width / 4))))
  }
}
