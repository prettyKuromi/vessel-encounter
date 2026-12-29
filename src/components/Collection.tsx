import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { museumName, objectLabel, regions, isPlate, type Exhibit } from '../domain/collection'

type FilterProps = { scopes: Record<string, Exhibit[]>; value: string; onChange: (name: string) => void; disabled?: boolean }
export function ScopeFilter({ scopes, value, onChange, disabled }: FilterProps) {
  return <div className="scopes" role="group" aria-label="馆藏范围">
    {regions.filter(name => scopes[name].length).map(name => <button key={name} disabled={disabled} onClick={() => onChange(name)}
      aria-pressed={value === name}>{name}<span>{scopes[name].length}</span></button>)}
    <select aria-label="收藏机构" value={regions.includes(value) ? '' : value} disabled={disabled}
      onChange={e => onChange(e.target.value || '全部')}>
      <option value="">按收藏机构筛选</option>
      {Object.keys(scopes).filter(name => !regions.includes(name)).map(name =>
        <option key={name} value={name}>{name} · {scopes[name].length} 件</option>)}
    </select>
  </div>
}

export function Credit({ item }: {item: Exhibit}) {
  return <p className="credit">{museumName(item)} · {objectLabel(item)}
    {isPlate(item) && <><br/>资料来源 · {item.creditLine}</>}
    {item.photoPage && <><br/>{item.creditLine} · <a href={item.photoPage} target="_blank" rel="noreferrer">照片出处</a></>}
    {item.photoNote && <><br/>{item.photoNote}</>}
  </p>
}

const local = typeof location !== 'undefined' && ['localhost','127.0.0.1','[::1]'].includes(location.hostname)
const files: string[] = local
  ? await fetch('/local-photos/index.json').then(r => r.json()).catch(() => [])
  : []
const cache = new Map(files.map(file => [file.slice(0,-4), '/local-photos/' + file]))

export function PhotoLinks({ item }: {item: Exhibit}) {
  const cached = cache.get(item.id)
  return <>
    <a href={item.fullImageUrl || item.imageSourceUrl} target="_blank" rel="noreferrer">查看原图<ArrowUpRight size={16}/></a>
    {cached && <button className="local-photo" onClick={() => window.open(cached, '_blank', 'noopener,noreferrer')}>本机原图<ArrowUpRight size={16}/></button>}
  </>
}

export function Picture({ item, preview = false, retry = false }: {item: Exhibit; preview?: boolean; retry?: boolean}) {
  const [failed, setFailed] = useState(false)
  const [remote, setRemote] = useState(false)
  const src = 'imagePath' in item && item.imagePath.startsWith('/')
    ? import.meta.env.BASE_URL + item.imagePath.slice(1) : item.imageSourceUrl
  if (failed) return <span>馆藏图片暂不可用{retry && <button onClick={() => setFailed(false)}>重试图片</button>}</span>
  const file = remote ? undefined : cache.get(item.id)
  return <img srcSet={file} src={src} alt={preview ? '' : item.titleZh}
    referrerPolicy="no-referrer" loading={preview ? 'lazy' : 'eager'} decoding="async"
    onError={() => file ? setRemote(true) : setFailed(true)}/>
}
