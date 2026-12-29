import { expect, it } from 'vitest'
import { heights, sampleProfile, templates } from '../../src/domain/profile'
import { pottery, section, floorIndex } from '../../src/domain/pottery'

it('所有控制点极值组合均不越过相邻半径，不翻折', () => {
  for (let mask = 0; mask < 128; mask++) {
    const radii = heights.map((_, i) => mask & (1 << i) ? .45 : .045)
    const profile = sampleProfile(radii)
    expect(profile).toHaveLength(128)
    expect(profile[0]).toBe(radii[0])
    expect(profile[127]).toBeCloseTo(radii[6])
    expect(profile.every((r,j) => {
      const end = heights.findIndex(y => y >= j / 127)
      const left = radii[Math.max(end - 1, 0)]
      const right = radii[end]
      return r >= Math.min(left, right) && r <= Math.max(left, right)
    })).toBe(true)
  }
})

it('拒绝越界、非有限或缺失的控制点', () => {
  for (const value of [.044, .451, NaN, Infinity])
    expect(() => sampleProfile(Array(7).fill(value))).toThrow()
  expect(() => sampleProfile([])).toThrow()
})

it('口沿圆滑开口，内底有厚度，内外法线相反，更新复用缓冲区', () => {
  const profile = sampleProfile(templates[1].radii)
  const points = section(profile)
  expect(points.every(p => p.x > 0)).toBe(true)
  expect(points[132].y).toBeGreaterThan(1)
  expect(points[127].x - points[137].x).toBeCloseTo(.012)
  expect(points.at(-1)?.y).toBe(floorIndex / 127)
  const { geometry, reshape } = pottery(profile)
  const { position, normal } = geometry.attributes
  for (const { radii } of templates) {
    const next = sampleProfile(radii)
    reshape(next)
    expect(position).toBe(geometry.attributes.position)
    expect(position.getZ(76)).toBeCloseTo(next[76])
    expect(normal.getZ(76)).toBeGreaterThan(0)
    expect(normal.getZ(188)).toBeLessThan(0)
    expect(normal.array.every(Number.isFinite)).toBe(true)
  }
  geometry.dispose()
})
