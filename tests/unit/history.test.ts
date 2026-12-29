import { expect, test } from 'vitest'
import { history, start, type Piece } from '../../src/domain/history'
import { templates } from '../../src/domain/profile'

const initial: Piece = { template: 1, radii: templates[1].radii, glaze: 'celadon' }
const undo = { type: 'undo' } as const
const redo = { type: 'redo' } as const
const edit = (piece: Piece) => ({ type: 'edit', piece } as const)

test('恢复器型、半径和釉色，忽略无变化的提交，新操作清空重做', () => {
  const piece: Piece = { template: 0, radii: templates[0].radii, glaze: 'clay' }
  const state = history(start(initial), edit(piece))
  const back = history(state, undo)
  expect(back.current).toEqual(initial)
  expect(history(back, redo)).toEqual(state)
  expect(history(back, edit({ ...initial, radii: [...initial.radii] }))).toEqual(back)
  expect(history(back, edit({ ...initial, glaze: 'white' })).future).toEqual([])
})

test('仅保留最近三十步，重置同样可撤销', () => {
  let state = start(initial)
  for (let i = 1; i <= 31; i++)
    state = history(state, edit({ ...initial, radii: initial.radii.map(r => r + i / 1000) }))
  expect(state.past).toHaveLength(30)
  expect(history(history(state, edit(initial)), undo).current).toEqual(state.current)
  for (let i = 0; i < 35; i++) state = history(state, undo)
  expect(state.current.radii[0]).toBe(initial.radii[0] + .001)
})
