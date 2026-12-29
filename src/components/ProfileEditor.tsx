import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { PenLine, SlidersHorizontal, Waves } from 'lucide-react'
import { heights } from '../domain/profile'
import { adjust, controls, smooth, stroke } from '../domain/sculpt'

export function outline(profile: number[]) {
  const side = (scale: number) => profile.map((r, i) => [r * scale, 100 - i * 100 / 127].join(','))
  return 'M' + [...side(-100), ...side(100).reverse()].join(' ') + 'Z'
}

const labels = ['足', '下腹', '腹', '肩', '颈根', '颈', '口']
const rowAt = (y: number) => Math.max(0, Math.min(127, Math.round(y * 127)))

type Props = {
  disabled: boolean
  scale: number
  brush: number
  setBrush: (size: number) => void
  radii: number[]
  profile: number[]
  onPreview: (radii: number[]) => void
  commit: (radii: number[]) => void
}

export function ProfileEditor({ radii, profile, commit, onPreview, brush, setBrush, disabled, scale }: Props) {
  const drag = useRef<{ id: number; draw: (x:number, y:number) => number[]; draft: number[] } | null>(null)
  const [active, setActive] = useState(-1)
  const [touched, setTouched] = useState(false)
  const [row, setRow] = useState(54)
  const points = controls(radii)

  function begin(e: PointerEvent, i: number) {
    if (drag.current || e.button !== 0) return
    const { top, left, width } = e.currentTarget.parentElement!.getBoundingClientRect()
    const x0 = e.clientX
    const side = x0 < left + width/2 ? -1 : 1
    const start = rowAt(1 - (e.clientY - top)/width)
    const paint = brush ? stroke(profile, start, brush) : null
    const distance = Math.abs((x0-left)/width - .5)
    const initial = Math.abs(distance - profile[start]) * width < 22 ? profile[start] : distance
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id:e.pointerId, draft:radii, draw(x,y) {
      const dx = (x-x0) / width
      if (!paint) return adjust(radii, i, points[i] + dx)
      const next = rowAt(1 - (y-top)/width)
      setRow(next)
      return paint(next, initial + side*dx)
    }}
    setRow(start)
    setActive(i)
    onPreview(radii)
  }

  function move(e: PointerEvent) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    d.draft = d.draw(e.clientX,e.clientY)
    if (!brush) setTouched(true)
    onPreview(d.draft)
  }

  function end(e: PointerEvent) {
    if (drag.current?.id === e.pointerId) finish()
  }
  const events = { onLostPointerCapture:end, onPointerCancel:end, onPointerUp:end }

  function finish() {
    if (!drag.current) return
    const { draft } = drag.current
    drag.current = null
    setActive(-1)
    commit(draft)
  }
  useEffect(() => {
    window.addEventListener('blur', finish)
    return () => window.removeEventListener('blur', finish)
  })

  return <div className="drawing" inert={disabled}>
    <div className="brushes" role="group" aria-label="塑形方式">
      <button disabled={active >= 0} aria-pressed={!brush} onClick={() => setBrush(0)}><SlidersHorizontal/>七点</button>
      <button disabled={active >= 0} aria-pressed={!!brush} onClick={() => setBrush(brush || 23)}><PenLine/>自由捏塑</button>
      {!!brush && <>
        <button disabled={active >= 0} aria-pressed={brush === 9} onClick={() => setBrush(9)}>细笔</button>
        <button disabled={active >= 0} aria-pressed={brush === 23} onClick={() => setBrush(23)}>宽笔</button>
        <button disabled={active >= 0} onClick={() => commit(smooth(profile))}><Waves/>抚平</button>
      </>}
    </div>
    <div className="board">
      <svg viewBox="-50 0 100 100" aria-hidden="true">
        {heights.map(h => <path key={h} d={`M-50 ${100-h*100}h100`} stroke="#d7d1c4" strokeWidth=".25" strokeDasharray="1 1"/>)}
        <path d="M0 -4V104" stroke="#9c978a" strokeWidth=".32" strokeDasharray="2 1"/>
        <path d={outline(profile)} fill="#304d4210" stroke="#304d42" strokeWidth=".55" />
        {!!brush && [-1,1].map(sign => <g key={sign} transform={`translate(${sign*profile[row]*100} ${100-row*100/127})`}>
          <circle r={brush*100/127} fill="#ad645114" stroke="#ad64518c" strokeWidth=".3" strokeDasharray="1 1"/>
          <circle r="1.45" fill="#a15440" stroke="#f5f1e9" strokeWidth=".45"/>
        </g>)}
      </svg>
      <span className="mouth">器口</span><span className="axis">{scale === 1 ? '中心轴' : '等高编辑 · 横向 ×' + scale}</span><span className="foot">器底</span>
      {brush ? <div className="free" role="slider" tabIndex={0} aria-label="自由捏塑半径" aria-describedby="keys"
        aria-valuemin={.045} aria-valuemax={.45} aria-valuenow={profile[row]}
        aria-valuetext={`高度 ${Math.round(row/127*100)}%，半径 ${profile[row].toFixed(3)}`}
        onPointerDown={e => begin(e,7)} {...events}
        onPointerMove={e => {
          if (drag.current) move(e)
          else if (e.pointerType === 'mouse') {
            const rect = e.currentTarget.getBoundingClientRect()
            setRow(rowAt(1 - (e.clientY - rect.top) / rect.height))
          }
        }}
        onKeyDown={e => {
          if (drag.current || !['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)) return
          e.preventDefault()
          const step = (e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1)
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') setRow(rowAt((row+step)/127))
          else commit(stroke(profile,row,brush)(row,profile[row]+step*.002))
        }}/> : heights.map((h,i) => <button type="button" role="slider" key={h}
        className={'handle' + (active === i ? ' moving' : '')}
        aria-label={labels[i] + '部半径'} aria-valuemin={.045} aria-valuemax={.45}
        aria-valuenow={points[i]} aria-describedby="keys"
        style={{ left: (50+points[i]*100)+'%', top: (100-h*100)+'%' }}
        onPointerDown={e => begin(e,i)} onPointerMove={move} {...events}
        onKeyDown={e => {
          if (drag.current || !['ArrowRight','ArrowLeft'].includes(e.key)) return
          e.preventDefault()
          setTouched(true)
          const step = (e.shiftKey ? .02 : .002) * (e.key === 'ArrowRight' ? 1 : -1)
          commit(adjust(radii,i,points[i]+step))
        }}><span>{labels[i]} · {points[i].toFixed(3)}</span></button>)}
    </div>
    <div id="keys">{brush ? '↑ ↓ 选高度 · ← → 调半径 · Shift 加速' : '← → 微调半径 · Shift 加速 · 范围 0.045 – 0.45'}</div>
    <div className={'hint' + (touched && !brush ? ' hidden' : '')}>{brush ? '按住任一侧推拉，沿器身滑动可画出轮廓' : '拖动圆点调整器身，或切到自由捏塑'}</div>
  </div>
}
