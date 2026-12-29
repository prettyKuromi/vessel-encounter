import { LatheGeometry, Vector2 } from 'three'

const wall = .012
export const floorIndex = 3

export function section(profile: number[]) {
  const points = profile.map((r, i) => new Vector2(r, i / 127))
  const mouth = profile[127] - wall / 2
  for (let i = 1; i <= 10; i++) {
    const a = Math.PI * i / 10
    points.push(new Vector2(mouth + wall / 2 * Math.cos(a), 1 + wall / 2 * Math.sin(a)))
  }
  for (let i = 126; i >= floorIndex; i--)
    points.push(new Vector2(profile[i] - wall, i / 127))
  return points
}

// 重用经线拓扑、索引与 UV。每圈只算一次法线，不为拖动反复上传整套缓冲区。
export function pottery(profile: number[], segments = 64) {
  const geometry = new LatheGeometry(section(profile), segments)
  const { position, normal } = geometry.attributes
  const angles = Array.from({ length: segments + 1 }, (_, i) => {
    const a = 2 * Math.PI * i / segments
    return [Math.sin(a), Math.cos(a)]
  })
  function reshape(next: number[]) {
    const points = section(next)
    points.forEach(({ x, y }, j) => {
      const prev = points[Math.max(j - 1, 0)]
      const after = points[Math.min(j + 1, points.length - 1)]
      const dx = after.x - prev.x
      const dy = after.y - prev.y
      const len = Math.hypot(dx, dy)
      angles.forEach(([sin, cos], i) => {
        const k = i * points.length + j
        position.setXYZ(k, x * sin, y, x * cos)
        normal.setXYZ(k, sin * dy / len, -dx / len, cos * dy / len)
      })
    })
    position.needsUpdate = normal.needsUpdate = true
    geometry.boundingSphere = null
  }
  return { geometry, reshape }
}
