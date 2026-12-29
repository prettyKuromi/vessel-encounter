import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { useMemo, useReducer, useRef, useState } from 'react'
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Rotate3D, RotateCcw, Undo2, Redo2, Scan, X } from 'lucide-react'
import { history, start, type Piece } from './domain/history'
import { sampleProfile, scaleProfile, templates, wideForms, type Glaze } from './domain/profile'
import { rank, type Match } from './domain/match'
import { catalog, collection, museums } from './domain/collection'
import VesselStage, { type StageHandle } from './components/VesselStage'
import { ProfileEditor, outline } from './components/ProfileEditor'
import MatchResult from './components/MatchResult'
import Gallery from './components/Gallery'
import './style.css'

const glazes = { celadon: '青釉', white: '月白', clay: '陶土' }
const forms = [...templates.map(form => ({...form, scale:1})), ...wideForms]
function preset(template: number): Piece {
  const form = forms[template]
  return { template, radii: form.radii, scale: form.scale, glaze: 'celadon' }
}

function App() {
  const [page, setPage] = useState(0)
  const [index, setIndex] = useState(1)
  const [started, setStarted] = useState(false)
  const [brush, setBrush] = useState(0)
  const [state, dispatch] = useReducer(history, 1, i => start(preset(i)))
  const [draft, preview] = useState<number[]>()
  const [draftScale, setDraftScale] = useState<number>()
  const [fallback, setFallback] = useState(false)
  const stage = useRef<StageHandle>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const main = useRef<HTMLElement>(null)
  const [result, setResult] = useState<{ matches: Match[]; profile: number[]; glaze: Glaze }>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const locked = busy || !!draft || draftScale !== undefined
  const resume = started && index === state.current.template
  const piece = page || resume ? state.current : preset(index)
  const radii = draft ?? piece.radii
  const scale = draftScale ?? piece.scale ?? 1
  const editable = useMemo(() => sampleProfile(radii), [radii])
  const profile = useMemo(() => scaleProfile(editable, scale), [editable, scale])
  const ratio = (2 * Math.max(...profile)).toFixed(2)

  function finishScale() {
    if (draftScale === undefined) return
    edit({scale: draftScale})
    setDraftScale(undefined)
  }

  function change(next: number) {
    if (next === 0 && page) setIndex(state.current.template)
    setPage(next)
    setError('')
    if (next !== 2) setResult(undefined)
    window.scrollTo(0,0)
    main.current?.focus({preventScroll: true})
  }
  function edit(patch: Partial<Piece>) {
    if (busy) return
    dispatch({ type: 'edit', piece: { ...piece, ...patch } })
    setError('')
  }
  async function find() {
    if (locked) return
    const snapshot = { profile: [...profile], glaze: piece.glaze }
    flushSync(() => setBusy(true))
    try {
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
      const matches = rank(snapshot.profile, collection)
      if (!matches.length) throw new Error()
      setResult({ ...snapshot, matches })
      change(2)
    } catch {
      setError('暂时没有可用的馆藏资料，请稍后重试。')
    } finally { setBusy(false) }
  }
  return <div className={'museum page'+page}>
    <header>
      <button className="brand" aria-label="返回入馆" disabled={locked} onClick={() => change(0)}><img src="./vase.svg" alt=""/>器遇<small>VESSEL<br/>ENCOUNTER</small></button>
      <nav aria-label="体验进度">{['入馆','塑形','相遇'].map((name,i) =>
        <span key={i} aria-current={page===i?'step':undefined}><i>0{i+1}</i>{name}</span>)}</nav>
      <div className="header-actions">
        <Gallery/>
        <button onClick={() => dialog.current?.showModal()}><BookOpen size={18}/>关于器遇</button>
      </div>
    </header>
    <main ref={main} tabIndex={-1}>
    {page===0 && <section className="entry reveal">
      <div className="copy">
        <div className="kicker">数字陶艺馆</div>
        <h1>器遇<span>陶艺</span></h1>
        <p>你捏的瓶子，古人也捏过。</p>
        <div className="intro">亲手塑造一件陶器，<br/>在真实馆藏中，寻找与它相似的轮廓。</div>
        <button className="primary" onClick={() => {
          if (!resume) dispatch({type: started ? 'edit' : 'start', piece:preset(index)})
          setStarted(true)
          change(1)
        }}>{resume ? '继续塑形' : index < templates.length ? '开始捏一只瓶' : '开始塑形'} <ArrowRight/></button>
      </div>
      <div className="exhibit">
        <div className="moon"/>
        <div className="hero-visual"><VesselStage profile={profile} glaze={piece.glaze} autoRotate onFallback={setFallback}/></div>
        <div className="caption"><button aria-label="上一器型" onClick={() => setIndex((index+forms.length-1)%forms.length)}><ChevronLeft/></button>
          <span>{glazes[piece.glaze]} · {resume ? '我的作品' : forms[index].name}</span>
          <button aria-label="下一器型" onClick={() => setIndex((index+1)%forms.length)}><ChevronRight/></button></div>
      </div>
    </section>}
    {page===1 && <section className="studio reveal" inert={busy}>
      <div className="section-title"><h1>塑形</h1><small>SHAPING</small>
        <div className="tools">
          <button disabled={locked || !state.past.length} onClick={() => dispatch({type:'undo'})}><Undo2/>撤销</button>
          <button disabled={locked || !state.future.length} onClick={() => dispatch({type:'redo'})}><Redo2/>重做</button>
          <button disabled={locked} onClick={() => edit(preset(piece.template))}><RotateCcw/>重置</button>
        </div>
      </div>
      <div className="workbench">
        <div className="preview">
          <VesselStage ref={stage} profile={profile} glaze={piece.glaze} onFallback={setFallback}/>
          {fallback ? <span>二维轮廓预览</span> : <>
            <span><Rotate3D/>拖动旋转 · 双指缩放</span>
            <button onClick={() => stage.current?.reset()}><Scan/>回正视角</button></>}
        </div>
        <ProfileEditor brush={brush} setBrush={setBrush} radii={radii} profile={editable} scale={scale} disabled={draftScale !== undefined}
          onPreview={preview} commit={next => { preview(undefined); edit({radii: next}) }}/>
        <div className="proportions">
          <label>器身比例
            <input type="range" min="0.6" max="14" step="0.01" value={scale} disabled={!!draft}
              aria-label="器身比例" aria-valuetext={`宽高比 ${ratio} 比 1`}
              onPointerDown={e => {
                e.currentTarget.setPointerCapture(e.pointerId)
                setDraftScale(scale)
              }}
              onChange={e => {
                const value = e.target.valueAsNumber
                if (draftScale === undefined) edit({scale:value})
                else setDraftScale(value)
              }}
              onLostPointerCapture={finishScale} onBlur={finishScale}/>
            <span>宽高 {ratio}∶1</span>
          </label>
          <fieldset disabled={locked}>
            {wideForms.map(({name},i) => <button key={name} aria-pressed={piece.template===templates.length+i}
              onClick={() => edit({...preset(templates.length+i), glaze:piece.glaze})}>{name}</button>)}
          </fieldset>
        </div>
      </div>
      <div className="controls">
        <fieldset className="templates" disabled={locked}>
          <legend>起始器型</legend>
          {templates.map(({name,radii},i) => <button key={name} aria-pressed={piece.template===i}
            onClick={() => edit({template:i, radii, scale:1})}>
            <svg viewBox="-50 -3 100 106" width="28" aria-hidden="true"><path d={outline(sampleProfile(radii))} stroke="currentColor" strokeWidth="4" fill="none"/></svg>{name}</button>)}
        </fieldset>
        <fieldset disabled={locked}>
          <legend>釉色</legend>
          {(Object.keys(glazes) as Glaze[]).map(glaze => <button key={glaze} aria-pressed={piece.glaze===glaze}
            onClick={() => edit({glaze})}><b className={glaze}/>{glazes[glaze]}</button>)}
        </fieldset>
        <button className="primary" disabled={locked} onClick={find}>{busy?'正在匹配…':'找到我的器遇'}<ArrowRight/></button>
      </div>
      {error && <p role="alert">{error}</p>}
    </section>}
    {page===2 && result && <MatchResult {...result} back={() => change(1)}/>}
    </main>
    <dialog ref={dialog} aria-labelledby="about">
      <button aria-label="关闭" onClick={() => dialog.current?.close()}><X/></button>
      <h2 id="about">关于器遇</h2>
      <p>选一款器型，拖动圆点收口、展肩，或切到自由捏塑，沿任意一侧画出新的轮廓。拖动器身比例滑条，调整整件器物的宽度。画板始终等高展开，预览显示实际比例。</p>
      <p>图鉴收录{museums.join('、')}的 {catalog.length} 件器物，其中 {collection.length} 件有测绘轮廓，参与匹配。部分馆藏照片需联网查看。</p>
      <p>景德镇指产地，可与馆藏地点重叠。海外馆藏按现藏机构划分。</p>
      <p>我们将你的作品与实物照片测得的近似轮廓等高对齐。轮廓重合度仅用于比较形状，不能用于文物鉴定。</p>
      <p>作品和纪念卡只在本机生成，刷新后创作将重置。</p>
    </dialog>
  </div>
}

createRoot(document.getElementById('root')!).render(<App/>)
