import { expect, it } from 'vitest'
import { features, overlap, rank, type Artifact } from '../../src/domain/match'

const line = (radius: number) => Array<number>(128).fill(radius)
const fixture = (id: string, profile: number[]) => ({ id, profile } as Artifact)
const a = line(.2)

it('同形为 1，半径减半为 .5，交换轮廓不变，原始像素等比缩放无影响', () => {
  const raw = a.map((_, i) => 20 + i / 5)
  const scaled = raw.map(r => r * 2 / 200)
  const normal = raw.map(r => r / 100)
  expect(overlap(normal, scaled)).toBe(1)
  expect(overlap(normal, normal.map(r => r * 2))).toBe(.5)
  expect(overlap(normal, a)).toBe(overlap(a, normal))
})

it('梯形积分两端权重减半，平台取平均高度', () => {
  const b = a.slice()
  b[0] = b[127] = .4
  expect(overlap(a, b)).toBeCloseTo(127 / 128, 12)
  expect(features(b)[1]).toBe(.5)
  expect(features(a)[1]).toBe(.5)
})

it('无效半径和采样数量既不能查询，也不能参与排名', () => {
  for (const bad of [[], a.slice(1), line(NaN), line(-1), line(0), line(Infinity), new Array(128)]) {
    expect(() => rank(bad, [])).toThrow()
    expect(() => rank(a, [fixture('1', bad)])).toThrow()
  }
})

it('原始得分优先，平分按数字编号稳定排序，只取实有前三名', () => {
  const rows = [fixture('10', a), fixture('2', a), fixture('1', line(.2002)), fixture('11', line(.2001))]
  const result = rank(a, rows)
  expect(result.map(x => x.artifact.id)).toEqual(['2', '10', '11'])
  expect(rank(a, rows.reverse())).toEqual(result)
  expect(rank(a, [])).toEqual([])
  expect(rank(a, rows.slice(1))).toHaveLength(3)
})

// 独立三角形测试夹具，无任何馆藏数据。
const forms = [28, 63, 98].map((peak, i) => fixture(String(i),
  a.map((_, j) => .1 + .2 * Math.max(0, 1 - Math.abs(j - peak) / 40))))

it.each([0, 1, 2])('低、中、高腹夹具 %i 各自匹配，检查瓶口与最宽处方向', i => {
  const custom = forms[i].profile.slice()
  custom[127] += .035
  const results = rank(custom, forms)
  expect(results[0].artifact.id).toBe(String(i))
  expect(results[0].reasons).toContain('你的瓶口比原器更宽')
  expect(results.map(r => r.artifact.id).sort()).toEqual(['0','1','2'])
  for (const { artifact, score, reasons } of results.slice(1)) {
    expect(score).toBe(overlap(custom, artifact.profile))
    expect(reasons).toContain('你的最宽处比原器' + (i > Number(artifact.id) ? '更靠上' : '更靠下'))
  }
})
