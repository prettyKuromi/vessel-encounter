import { memo, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, Library, Search, X } from 'lucide-react'
import { catalog, collection, museumName, galleryScopes, search, ratioOf, isPlate, participation, type Exhibit } from '../domain/collection'
import { Credit, PhotoLinks, Picture, ScopeFilter } from './Collection'
import Story from './Story'
import './gallery.css'

const shapes = [...new Set(catalog.map(a => a.shape))]
const ratioOnly = catalog.filter(item => !('profile' in item) && ratioOf(item)).length
const readOnly = catalog.length - collection.length - ratioOnly

export function ExhibitDetail({item}: {item: Exhibit}) {
  const d = item.dimensions
  return <div className="gallery-detail">
    <span className="gallery-photo"><Picture item={item} retry/></span>
    <div>
      <h2>{item.titleZh}</h2>
      {'title' in item && item.title !== item.titleZh && <div lang="en">{item.title}</div>}
      <p>{item.periodZh}<br/>{item.mediumZh} · {participation(item)}</p>
      {d && <p>高 {d.height} 厘米
        {d.diameter && ` · 直径 ${d.diameter} 厘米`}{d.width && ` · 宽 ${d.width} 厘米`}
        {ratioOf(item) > 0 && ` · 宽高比 ${ratioOf(item).toFixed(2)}∶1`}</p>}
      <Story artifact={item}/>
      <Credit item={item}/>
      <a href={item.sourceUrl} target="_blank" rel="noreferrer">
        {isPlate(item) ? '查看资料来源' : item.sourceUrl.includes('#page=') ? '馆方导览 · 第 ' + item.sourceUrl.split('#page=')[1] + ' 页' : '馆藏原页'}<ArrowUpRight size={16}/></a>
      <PhotoLinks item={item}/>
    </div>
  </div>
}

export default memo(function Gallery() {
  const dialog = useRef<HTMLDialogElement>(null)
  const origin = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [scope, setScope] = useState('全部')
  const [query, setQuery] = useState('')
  const [shape, setShape] = useState('')
  const [index, select] = useState(-1)
  const items = useMemo(() => open ? search(galleryScopes[scope], query, shape) : [], [open, scope, query, shape])
  const cards = useMemo(() => items.map((a,i) =>
    <button key={a.id} onClick={e => { origin.current = e.currentTarget; select(i) }}>
      <span className="gallery-photo"><Picture item={a} preview/></span>
      <strong>{a.titleZh}</strong>
      <span>{a.periodZh}<br/>{museumName(a)}</span>
      <small>{participation(a)}</small>
    </button>), [items])
  const item = items[index]

  function step(delta: number) {
    select((index + items.length + delta) % items.length)
  }

  function back() {
    select(-1)
    requestAnimationFrame(() => origin.current?.focus({preventScroll:true}))
  }
  return <>
    <button aria-haspopup="dialog" onClick={() => { setOpen(true); dialog.current?.showModal() }}>
      <Library size={18}/>馆藏图鉴 <span>{catalog.length} 件</span>
    </button>
    <dialog ref={dialog} className="gallery" aria-label="馆藏图鉴" onClose={() => { select(-1); setOpen(false) }}
      onKeyDown={e => {
        if (!item || e.altKey || e.metaKey || e.ctrlKey) return
        if (e.key === 'ArrowLeft') step(-1)
        if (e.key === 'ArrowRight') step(1)
      }}
      onCancel={e => { if (item) { e.preventDefault(); back() } }}>
      <div className="gallery-top">
        {item ? <>
          <button autoFocus onClick={back}><ArrowLeft size={18}/>返回图鉴</button>
          <div className="gallery-pager">
            <button aria-label="上一件" disabled={items.length < 2} onClick={() => step(-1)}><ChevronLeft/></button>
            <span role="status" aria-label={item.titleZh}>{index+1} / {items.length}</span>
            <button aria-label="下一件" disabled={items.length < 2} onClick={() => step(1)}><ChevronRight/></button>
          </div>
        </> : <><h2>馆藏图鉴</h2><span role="status">共 {items.length} 件</span></>}
        <button aria-label="关闭图鉴" onClick={() => dialog.current?.close()}><X/></button>
      </div>
      <div className="gallery-filters" hidden={!!item}>
        <ScopeFilter scopes={galleryScopes} value={scope} onChange={setScope}/>
        <label><Search size={18}/><input type="search" aria-label="搜索馆藏" placeholder="馆名、器名、编号、用途或出土地"
          value={query} onChange={e => setQuery(e.target.value)}/></label>
        <select aria-label="器形家族" value={shape} onChange={e => setShape(e.target.value)}>
          <option value="">全部器形</option>
          {shapes.map(name => <option key={name}>{name}</option>)}
        </select>
        <div className="gallery-count">图鉴共 {catalog.length} 件，其中 {collection.length} 件参与轮廓匹配，另有 {ratioOnly} 件仅参与宽高比推荐，{readOnly} 件仅供图鉴查阅。景德镇按产地筛选。</div>
      </div>
      <div className="gallery-grid" hidden={!!item}>
        {cards}
        {!items.length && <div>未找到相关馆藏。<button onClick={() => { setQuery(''); setShape(''); setScope('全部') }}>清除筛选</button></div>}
      </div>
      {item && <ExhibitDetail key={item.id} item={item}/>}
    </dialog>
  </>
})
