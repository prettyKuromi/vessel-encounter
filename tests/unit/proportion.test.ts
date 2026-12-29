import { expect, test } from 'vitest'
import { catalog, closestRatios, ratioOf } from '../../src/domain/collection'
import { history, start, type Piece } from '../../src/domain/history'
import { features, overlap } from '../../src/domain/match'
import { sampleProfile, scaleProfile, wideForms } from '../../src/domain/profile'
import { stroke } from '../../src/domain/sculpt'

test('七点与自由笔保持归一化半径，匹配使用实际宽高比', () => {
  const plate = sampleProfile(wideForms[2].radii)
  const drawn = stroke(plate, 20, 9)(20, .26)
  expect(scaleProfile(plate)).toBe(plate)
  for (const shape of [plate, drawn]) {
    const scaled = scaleProfile(shape, 12.5)
    expect(features(scaled)[0]).toBeCloseTo(10.5)
    expect(overlap(shape, scaled)).toBeCloseTo(1 / 12.5)
    expect(sampleProfile(shape)).toEqual(shape)
  }
})

test('单独调节比例可撤销、重做，与旧作品的默认比例兼容', () => {
  const piece: Piece = {template:1, radii:wideForms[0].radii, glaze:'clay'}
  const original = start(piece)
  expect(history(original, {type:'edit', piece:{...piece,scale:1}})).toEqual(original)
  const scaled = history(original, {type:'edit', piece:{...piece,scale:14}})
  const back = history(scaled, {type:'undo'})
  expect(back.current).toEqual(piece)
  expect(history(back, {type:'redo'}).current.scale).toBe(14)
})

test('按最大宽高比差值推荐前三件，兼容无轮廓藏品并排除无效尺寸', () => {
  const item = catalog.find(entry => !('profile' in entry))!
  const entries = [
    {...item, dimensions:{height:0, diameter:42}},
    {...item, dimensions:undefined},
    {...item, dimensions:{height:4, width:43, diameter:41}},
    {...item, dimensions:{height:4, diameter:42}},
    {...catalog[0], dimensions:{height:4, width:39}},
    {...item, dimensions:{height:4, width:30}},
  ]
  expect(ratioOf(entries[2])).toBe(10.75)
  expect(closestRatios(10.5, entries).map(entry => entry.ratio)).toEqual([10.5,10.75,9.75])
})
