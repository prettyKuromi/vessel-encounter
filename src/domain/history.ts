import type { Glaze } from './profile'

export type Piece = { template: number; radii: number[]; glaze: Glaze; scale?: number }
type History = { past: Piece[]; current: Piece; future: Piece[] }
type Action = { type: 'edit' | 'start'; piece: Piece } | { type: 'undo' | 'redo' }

export function start(current: Piece): History {
  return { past: [], current, future: [] }
}

export function history({ past, current, future }: History, action: Action): History {
  if (action.type === 'start') return start(action.piece)
  if (action.type === 'undo' && past.length)
    return { past: past.slice(0, -1), current: past.at(-1)!, future: [current, ...future] }
  if (action.type === 'redo' && future.length)
    return { past: [...past, current], current: future[0], future: future.slice(1) }
  if (action.type === 'edit') {
    const next = action.piece
    if (next.glaze !== current.glaze || next.template !== current.template || (next.scale ?? 1) !== (current.scale ?? 1) ||
      next.radii.length !== current.radii.length || next.radii.some((r, i) => r !== current.radii[i]))
      return { past: [...past.slice(-29), current], current: next, future: [] }
  }
  return { past, current, future }
}
