import { expect, it } from 'vitest'
import { sampleProfile, templates } from '../../src/domain/profile'
import { adjust, controls, smooth, stroke } from '../../src/domain/sculpt'
import { history, start } from '../../src/domain/history'

const base = sampleProfile(templates[1].radii)

it('自由捏塑可在两锚点之间落笔，笔宽决定影响范围', () => {
  const fine = stroke(base,55,9)(55,.35)
  const broad = stroke(base,55,23)(55,.35)
  expect(fine[55]).toBeGreaterThan(.33)
  expect(fine[40]).toBe(base[40])
  expect(broad[40]).toBeGreaterThan(base[40])
  expect(sampleProfile(fine)).toEqual(fine)
  expect(smooth(fine)[55]).toBeLessThan(fine[55])
})

it('快速划过连续补点，反向覆盖，端点与半径受限', () => {
  const draw = stroke(base,0,9)
  draw(0,-1)
  const path = draw(127,1)
  expect(path[64]).toBeCloseTo(.25,2)
  expect(draw(35,.06)[64]).toBeLessThan(path[64])
  expect(path.every(r => r >= .045 && r <= .45)).toBe(true)
  expect(() => sampleProfile(Array(128).fill(.46))).toThrow()
})

it('手绘后七点微调不会覆盖远处轮廓，历史可完整恢复两种数据', () => {
  const first = start({template:1, glaze:'celadon', radii:templates[1].radii})
  const drawn = stroke(base,55,9)(55,.34)
  const edited = history(first,{type:'edit',piece:{...first.current,radii:drawn}})
  const moved = adjust(drawn,5,.21)
  expect(controls(moved)[5]).toBe(.21)
  expect(moved.slice(0,90)).toEqual(drawn.slice(0,90))
  const undo = history(edited,{type:'undo'})
  expect(undo.current).toEqual(first.current)
  expect(history(undo,{type:'redo'}).current.radii).toEqual(drawn)
})
