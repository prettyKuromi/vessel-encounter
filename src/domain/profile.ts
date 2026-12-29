export type Glaze = 'celadon' | 'white' | 'clay'

export const heights = [0, .12, .32, .55, .72, .88, 1]
export const templates = [
  { name: '梅瓶', radii: [.165, .161, .197, .265, .292, .093, .085] },
  { name: '玉壶春式', radii: [.133, .222, .255, .155, .092, .075, .139] },
  { name: '长颈圆腹式', radii: [.148, .263, .307, .129, .079, .075, .079] },
  { name: '葫芦瓶', radii: [.136, .24, .263, .103, .18, .093, .063] },
  { name: '蒜头瓶', radii: [.144, .255, .274, .077, .059, .125, .074] },
  { name: '直筒瓶', radii: [.166, .185, .185, .185, .185, .16, .179] },
  { name: '敞口尊', radii: [.191, .17, .193, .137, .145, .211, .337] },
  { name: '扁腹瓶', radii: [.199, .357, .411, .275, .114, .104, .135] },
]

export const wideForms = [
  { name: '圆罐', radii: [.24, .32, .39, .4, .37, .24, .23], scale: 1.5 },
  { name: '敞口碗', radii: [.15, .16, .27, .34, .38, .405, .42], scale: 3 },
  { name: '浅盘', radii: [.19, .19, .28, .34, .37, .4, .42], scale: 9 },
]

export function scaleProfile(profile: number[], scale = 1) {
  return scale === 1 ? profile : profile.map(r => r * scale)
}

export function validateProfile(profile: number[]) {
  if (profile.length !== 128 || !Array.from(profile).every(r => Number.isFinite(r) && r > 0))
    throw new RangeError('轮廓须由 128 个正有限半径组成')
}

// 同向割线取 Steffen 限幅斜率，转折点切线水平，端点采用限幅单侧斜率。
function endpoint(h: number, h1: number, d: number, d1: number) {
  const slope = d + h * (d - d1) / (h + h1)
  return Math.sign(d) * Math.min(3 * Math.abs(d), Math.max(0, slope * Math.sign(d)))
}

export function sampleProfile(radii: number[]): number[] {
  if (radii.length === 128) {
    validateProfile(radii)
    if (radii.some(r => r < .045 || r > .45)) throw new RangeError('半径越界')
    return radii
  }
  if (radii.length !== heights.length || !heights.every((_, i) => radii[i] >= .045 && radii[i] <= .45))
    throw new RangeError('七个控制点的半径需在 0.045 到 0.45 之间')
  const h = heights.slice(1).map((y, i) => y - heights[i])
  const d = h.map((dy, i) => (radii[i + 1] - radii[i]) / dy)
  const slopes = heights.map((_, i) => {
    if (i === 0) return endpoint(h[0], h[1], d[0], d[1])
    if (i === 6) return endpoint(h[5], h[4], d[5], d[4])
    if (d[i - 1] * d[i] <= 0) return 0
    const slope = (d[i-1] * h[i] + d[i] * h[i-1]) / (h[i] + h[i-1])
    return Math.sign(slope) * Math.min(Math.abs(slope), 2 * Math.abs(d[i-1]), 2 * Math.abs(d[i]))
  })

  let i = 0
  return Array.from({ length: 128 }, (_, j) => {
    const y = j / 127
    while (y > heights[i + 1]) i++
    const t = (y - heights[i]) / h[i]
    const value = radii[i] + (radii[i + 1] - radii[i]) * t * t * (3 - 2 * t)
      + h[i] * t * (1 - t) * ((1 - t) * slopes[i] - t * slopes[i + 1])
    return Math.max(.045, Math.min(.45, value))
  })
}
