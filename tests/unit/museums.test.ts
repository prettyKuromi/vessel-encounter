import { expect, it } from 'vitest'
import national from '../../src/data/national5.json'
import shanghai from '../../src/data/shanghai5.json'
import nanjing from '../../src/data/nanjing5.json'
import jingbo from '../../src/data/jingbo5.json'
import traces from '../../scripts/traces5.json'
import { catalog, galleryScopes, scopes, search, objectLabel, participation, storyFor, ratioOf, closestRatios } from '../../src/domain/collection'
import { rank } from '../../src/domain/match'

const measured = new Set(traces.map(t => t.id))
it.each([
  ['国博', national], ['上博', shanghai], ['南博', nanjing], ['景博', jingbo],
] as const)('%s 按馆别收录全部展签，仅测绘记录进入轮廓匹配', (alias, batch) => {
  const museum = batch[0].museum
  const entries = galleryScopes[museum]
  const ids = entries.map(a => a.id)
  expect(ids.sort()).toEqual(batch.map(a => a.id).sort())
  expect(search(catalog, alias, '').map(a => a.id).sort()).toEqual(ids)
  expect(entries.every(a => galleryScopes.国内馆藏.includes(a))).toBe(true)
  expect(search(entries, 'British Museum', '')).toEqual([])
  const matched = scopes[museum] ?? []
  expect(matched.map(a => a.id).sort()).toEqual(ids.filter(id => measured.has(id)))
  if (matched.length) expect(rank(matched[0].profile, matched)[0].score).toBe(1)
  const originals = new Map(batch.map(a => [a.id, a]))
  for (const a of entries) {
    const {detail, history, significance, ...original} = originals.get(a.id)!
    expect(a).toMatchObject({imageSourceUrl: original.imageSourceUrl, sourceUrl: original.sourceUrl})
    expect(a.dimensions).toEqual('dimensions' in original ? original.dimensions : undefined)
    expect(objectLabel(a)).toBe(original.objectNumber)
    expect(storyFor(a)).toMatchObject({detail, history, significance})
    expect(participation(a)).toBe(measured.has(a.id) ? '轮廓匹配' : ratioOf(a) ? '仅宽高比推荐' : '仅图鉴')
  }
  const ratios = closestRatios(1, entries)
  expect(ratios.length).toBe(Math.min(3, entries.filter(ratioOf).length))
  expect(ratios.every(({item}) => item.museum === museum)).toBe(true)
})

it('同时检索简称、出土地点和用途', () => {
  expect(search(catalog, '南博 邱承墩 立柱', '').map(a => a.id)).toContain('cn-njm-20375')
  expect(search(catalog, '国博 太平庄 1958', '').map(a => a.id)).toContain('cn-nmc-247248')
  expect(search(catalog, '景博 图版号 96461160', '').map(a => a.id)).toEqual(['cn-jdz-96461160'])
})
