import { validateProfile } from './profile'

export type Artifact = {
  id: string
  title: string
  titleZh: string
  period: string
  periodZh: string
  dateLabel: string
  culture: string
  medium: string
  mediumZh: string
  museum: string
  objectNumber: string
  sourceUrl: string
  imagePath: string
  imageSourceUrl: string
  fullImageUrl?: string
  license: 'CC0' | 'outline' | 'external'
  photoPage?: string
  photoNote?: string
  dimensions?: {height: number; diameter?: number; width?: number}
  shape: string
  jingdezhen: boolean
  creditLine: string
  profile: number[]
  trace: {
    method: 'manual' | 'assisted'
    sourceImageWidth: number
    sourceImageHeight: number
    sampledPoints: { y: number; radius: number }[]
    quality: 'approximate-frontal'
  }
}
export type Match = { artifact: Artifact; score: number; reasons: string[] }

export function overlap(a: number[], b: number[]) {
  validateProfile(a)
  validateProfile(b)
  let intersection = 0
  let union = 0
  for (let i = 0; i < 128; i++) {
    const w = i === 0 || i === 127 ? .5 : 1
    intersection += w * Math.min(a[i], b[i])
    union += w * Math.max(a[i], b[i])
  }
  if (!Number.isFinite(union)) throw new RangeError('轮廓数值过大')
  return intersection / union
}

export function features(profile: number[]) {
  validateProfile(profile)
  const max = Math.max(...profile)
  const peaks = profile.flatMap((r, i) => r === max ? [i] : [])
  const height = peaks.reduce((sum, i) => sum + i, 0) / peaks.length / 127
  return [2 * max, height, 2 * profile[127], 2 * profile[0], 2 * profile[Math.round(.88 * 127)]]
}

function explain(a: number[], b: number[]) {
  const names = ['最大直径', '最宽处', '瓶口', '足径', '颈部']
  const ref = features(b)
  const differences = features(a).map((value, i) => ({ i, diff: value - ref[i] }))
  differences.sort((x, y) => Math.abs(x.diff) - Math.abs(y.diff))
  return [differences[0], differences[4]].map(({ i, diff }) => {
    const near = Math.abs(diff) <= (i === 1 ? .06 : .04) + 1e-10
    if (near) return ['最大直径接近', '最宽处高度接近', '瓶口宽度接近', '足径接近', '颈部宽度接近'][i]
    const direction = i === 1 ? (diff > 0 ? '更靠上' : '更靠下') : (diff > 0 ? '更宽' : '更窄')
    return '你的' + names[i] + '比原器' + direction
  })
}

export function rank(profile: number[], artifacts: Artifact[]): Match[] {
  validateProfile(profile)
  return artifacts
    .map(artifact => ({ artifact, score: overlap(profile, artifact.profile) }))
    .sort((a, b) => b.score - a.score || a.artifact.id.localeCompare(b.artifact.id, 'en', { numeric: true }))
    .slice(0, 3)
    .map(match => ({ ...match, reasons: explain(profile, match.artifact.profile) }))
}
