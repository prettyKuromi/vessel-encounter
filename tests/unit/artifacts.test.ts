import { execFileSync } from 'node:child_process'
import { expect, it } from 'vitest'
import items from '../../src/data/artifacts.json'
import { existsSync, readFileSync } from 'node:fs'
import original from '../../scripts/sources.json'
import measurements from '../../scripts/traces5.json'
import { scopes, search } from '../../src/domain/collection'

const sources = ['beijing','jingdezhen','cleveland','china','national','uk'].reduce((all, name) => {
  const file = 'scripts/' + name + '.json'
  return existsSync(file) ? all.concat(JSON.parse(readFileSync(file,'utf8'))) : all
}, original as {record:{id:string}; rows:number[][]; method?:string}[])
for (const {id, ...source} of measurements) sources.push({...source, record:{id}})

it('产地与馆别独立筛选，搜索可组合馆名和编号', () => {
  expect(scopes.国内馆藏.length + scopes.海外馆藏.length).toBe(items.length)
  expect(scopes.景德镇.map(a => a.id)).toEqual(items.filter(a => a.jingdezhen).map(a => a.id))
  expect(search(scopes.海外馆藏, '大都会 1979.109', '').map(a => a.id)).toContain('42190')
  for (const item of items.filter(a => /^\d+$/.test(a.id))) {
    expect(item.jingdezhen).toBe(/\bJingdezhen\b/i.test(item.medium))
  }
})

it('离线校验馆藏、许可、图片哈希及轮廓', () => {
  expect(() => execFileSync(process.execPath, ['scripts/validate.mjs'])).not.toThrow()
})

it('保留原馆藏及新增器型，区分手工和辅助标注', () => {
  expect(items.length).toBeGreaterThanOrEqual(44)
  expect(items.length).toBe(sources.length)
  expect(new Set(items.map(item => item.shape)).size).toBeGreaterThanOrEqual(10)
  for (const source of sources) {
    const item = items.find(i => i.id === source.record.id)!
    expect(item.trace.method).toBe(source.method ?? 'manual')
  }
})

it.each(items)('$id 以底为零，按器高保留每行的半宽', item => {
  const source = sources.find(s => s.record.id === item.id)!
  const bottom = source.rows.at(-1)![0]
  const height = bottom - source.rows[0][0]
  const points = item.trace.sampledPoints
  expect(points).toHaveLength(source.rows.length)
  for (const [i, [row, left, right]] of source.rows.entries()) {
    const point = points[points.length - 1 - i]
    expect(point.y).toBeCloseTo((bottom - row) / height, 6)
    expect(point.radius).toBeCloseTo((right - left) / (2 * height), 6)
  }
  expect(item.profile[0]).toEqual(points[0].radius)
  expect(item.profile.at(-1)).toEqual(points.at(-1)!.radius)
})
