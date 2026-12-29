import { useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, Download, X } from 'lucide-react'
import { type Match, features, rank } from '../domain/match'
import { scopes, galleryScopes, closestRatios, museumName, isPlate, type Exhibit } from '../domain/collection'
import { ExhibitDetail } from './Gallery'
import { Credit, PhotoLinks, Picture, ScopeFilter } from './Collection'
import type { Glaze } from '../domain/profile'
import { exportCard } from '../services/exportCard'
import VesselStage, { type StageHandle } from './VesselStage'
import { outline } from './ProfileEditor'
import Story from './Story'

type Props = { profile: number[]; glaze: Glaze; matches: Match[]; back: () => void }

function Proportions({ratio, scope}: {ratio: number; scope: string}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [selected, select] = useState<Exhibit>()
  const entries = useMemo(() => closestRatios(ratio, galleryScopes[scope]), [ratio, scope])
  if (!entries.length) return null
  return <section className="related" aria-label="比例相近的馆藏">
    <h3>比例相近的馆藏</h3>
    <p>作品宽高比为 {ratio.toFixed(2)}∶1。按当前范围内藏品的最大宽度或直径与器高之比推荐，含无侧面轮廓的器物，独立于轮廓排名。</p>
    <div>
      {entries.map(({item,ratio}) => <button key={item.id} aria-haspopup="dialog"
        onClick={() => { select(item); dialog.current?.showModal() }}>
        <span className="gallery-photo"><Picture item={item} preview/></span>
        <span>{item.titleZh}<br/><span>{museumName(item)} · {ratio.toFixed(2)}∶1</span></span>
      </button>)}
    </div>
    <dialog className="gallery" aria-label="馆藏详情" ref={dialog} onClose={() => select(undefined)}>
      <div className="gallery-top">馆藏详情<button aria-label="关闭详情" onClick={() => dialog.current?.close()}><X/></button></div>
      {selected && <ExhibitDetail item={selected}/>}
    </dialog>
  </section>
}

export default function MatchResult({ profile, glaze, matches: all, back }: Props) {
  const [scope, setScope] = useState('全部')
  const matches = useMemo(() => scope === '全部' ? all : rank(profile, scopes[scope]), [all, profile, scope])
  const [index, select] = useState(0)
  const [split, separate] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const stage = useRef<StageHandle>(null)
  const [fallback, setFallback] = useState(false)
  const match = matches[index]
  const { artifact: a, score, reasons } = match
  const radius = Math.max(55, Math.ceil(100 * Math.max(...profile, ...a.profile)) + 5)
  const offset = split ? radius : 0
  const edge = radius + offset

  async function save() {
    setBusy(true)
    setError('')
    try {
      const blob = await exportCard({ profile, glaze, match, snapshot: stage.current?.capture() ?? null })
      const name = 'vessel-encounter-' + new Date().toISOString().slice(0,10) + '.png'
      const files = [new File([blob],name,{type:'image/png'})]
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({files})) {
        try { await navigator.share({files}); return }
        catch (err) { if (err instanceof Error && err.name === 'AbortError') return }
      }
      const link = document.createElement('a')
      link.download = name
      link.href = URL.createObjectURL(blob)
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    } catch { setError('纪念卡生成失败，请重试。') }
    finally { setBusy(false) }
  }

  return <section className="result reveal">
    <div className="section-title">
      <h1>你的器遇</h1><small>ENCOUNTER</small>
      <div className="tools">
        <button disabled={busy} onClick={back}><ArrowLeft/>继续塑形</button>
        <button className="primary" disabled={busy} onClick={save}><Download/>{busy?'生成中…':'保存纪念卡'}</button>
      </div>
    </div>
    {error && <p role="alert">{error}</p>}
    <ScopeFilter scopes={scopes} value={scope} disabled={busy} onChange={name => { setScope(name); select(0); setError('') }}/>
    <div className="comparison">
      <figure><div className="original"><VesselStage ref={stage} profile={profile} glaze={glaze} onFallback={setFallback}/></div>
        <figcaption>我的作品{fallback && ' · 二维轮廓'}</figcaption></figure>
      <figure><div className="photo"><Picture key={a.id} item={a} retry/></div>
        <figcaption>真实馆藏</figcaption></figure>
      <article>
        <div aria-live="polite"><div className="score">轮廓重合度 <strong>约 {Math.round(score*100)}%</strong></div>
          <h2>{a.titleZh}</h2></div>
        <div>{a.periodZh} · {a.mediumZh}</div>
        <Story artifact={a}/>
        <Credit item={a}/>
        <a href={a.sourceUrl} target="_blank" rel="noreferrer">{isPlate(a) ? '查看资料来源' : '查看馆藏原文'}<ArrowUpRight/></a>　<PhotoLinks item={a}/>
      </article>
    </div>
    <div className="analysis">
      <div className="overlay">
        <div className="switch">
          {['叠加','并列'].map((name,i) => <button key={i} aria-pressed={split===!!i} onClick={() => separate(!!i)}>{name}</button>)}
        </div>
        <svg viewBox={`${-edge} -5 ${2*edge} 110`} role="img" aria-label="同高轮廓对比">
          <path d={`M${-edge} 100H${edge}M${-edge} 0H${edge}`} stroke="#ccc6b8" strokeWidth=".5"/>
          <path d={outline(profile)} transform={`translate(${-offset})`} stroke="#304d42" fill="#304d421c"/>
          <path d={outline(a.profile)} transform={`translate(${offset})`} stroke="#a25039" strokeDasharray="3 2" fill="#ad64511a"/>
        </svg>
        <div className="legend"><span>我的作品</span><span>真实馆藏</span></div>
      </div>
      <div className="notes">
        <h3>轮廓对比</h3>
        {score < .7 && <p>与本次馆藏的轮廓差异较大</p>}
        {reasons.map(r => <div key={r}>{r}</div>)}
        <p>仅比较照片近似轮廓，拍摄角度和器物不对称会影响结果。分数不代表年代或真伪。</p>
        <details><summary>算法说明</summary>
          将器高统一为 1，按 128 层半径计算两轮廓交集与并集的面积比。下列数值依次为作品与馆藏。
          {['最大直径','最宽处高度','口径','足径','颈宽'].map((label,i) =>
            <div key={i}>{label}　{features(profile)[i].toFixed(3)} / {features(a.profile)[i].toFixed(3)}</div>)}
        </details>
      </div>
      <div className="others">
        <h3>相似馆藏</h3>
        {matches.map(({artifact,score},i) => <button key={artifact.id} disabled={busy}
          aria-pressed={index===i} onClick={event => {
            select(i)
            setError('')
            const result = event.currentTarget.closest('.result')
            if (event.detail && result && result.getBoundingClientRect().top < 0) result.scrollIntoView()
          }}>
          <Picture item={artifact}/><span>{artifact.titleZh}</span><i>{Math.round(score*100)}%</i>
        </button>)}
      </div>
    </div>
    <Proportions ratio={2 * Math.max(...profile)} scope={scope}/>
  </section>
}
