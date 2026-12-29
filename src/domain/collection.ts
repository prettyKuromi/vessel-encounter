import data from '../data/artifacts.json'
import extras from '../data/gallery.json'
import stories from '../data/stories.json'
import aliases from '../data/aliases.json'
import type { Artifact } from './match'

export const collection = data as Artifact[]
type Label = {detail: string; history: string; note?: string; significance?: string}
type GalleryEntry = Label & Pick<Artifact, 'id'|'titleZh'|'mediumZh'|'periodZh'|'objectNumber'|'jingdezhen'|'shape'|'museum'|
  'sourceUrl'|'imageSourceUrl'|'creditLine'|'dimensions'|'fullImageUrl'|'photoPage'|'photoNote'>
export type Exhibit = Artifact | GalleryEntry
export const catalog: Exhibit[] = [...collection, ...extras as GalleryEntry[]]
const labels: Record<string, Label> = stories
const nicknames: Record<string, string> = aliases
const shortNames = new Set(Object.values(aliases))
export const storyFor = (a: Exhibit) => 'detail' in a ? a : labels[a.id]

export function ratioOf({ dimensions: d }: Exhibit) {
  if (!d || !(d.height > 0)) return 0
  const ratio = Math.max(d.width ?? 0, d.diameter ?? 0) / d.height
  return Number.isFinite(ratio) && ratio > 0 ? ratio : 0
}

export function closestRatios(ratio: number, items = catalog) {
  return items.map(item => ({ item, ratio: ratioOf(item) }))
    .filter(entry => entry.ratio)
    .sort((a,b) => Math.abs(a.ratio - ratio) - Math.abs(b.ratio - ratio))
    .slice(0,3)
}
export function museumName(a: Exhibit) {
  return a.museum === 'The Metropolitan Museum of Art' ? '纽约大都会艺术博物馆' : a.museum
}
export const museums = [...new Set(catalog.map(museumName))]
export const objectLabel = (a: Exhibit) => /^(官网条目号|图版号)/.test(a.objectNumber) ? a.objectNumber : '馆藏号 ' + a.objectNumber
export const isPlate = (a: Exhibit) => a.id.startsWith('cn-jdz-')
export const participation = (a: Exhibit) => 'profile' in a ? '轮廓匹配' : ratioOf(a) ? '仅宽高比推荐' : '仅图鉴'
const domestic = (a: Exhibit) => /^(dpm|cn|nmc)-/.test(a.id)
const institution = (a: Exhibit) => a.id.startsWith('dpm-') ? '北京故宫' : museumName(a)
export const regions = ['全部','国内馆藏','海外馆藏','景德镇']
function group<T extends Exhibit>(items: T[]): Record<string,T[]> {
  const groups: Record<string,T[]> = {
    全部: items, 国内馆藏: items.filter(domestic), 海外馆藏: items.filter(a => !domestic(a)),
    景德镇: items.filter(a => a.jingdezhen),
  }
  for (const item of items) (groups[institution(item)] ??= []).push(item)
  return groups
}
export const scopes = group(collection)
export const galleryScopes = group(catalog)

const compact = (text: string) => text.replace(/[\s.,，。-]/g, '').toLowerCase()

export function search(items: Exhibit[], query: string, shape: string) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
  return items.filter(a => {
    if (shape && a.shape !== shape) return false
    if (!terms.length) return true
    const number = compact(a.objectNumber) + (a.id.startsWith('bm-') ? ' pdf' + a.id.slice(3) : '')
    const {detail, history, note, significance} = storyFor(a)
    const text = [a.titleZh, a.periodZh, a.mediumZh, a.objectNumber, a.shape,
      'title' in a ? [a.title, a.period, a.dateLabel, a.medium].join(' ') : '',
      a.museum, museumName(a), institution(a), a.id, nicknames[a.museum], participation(a),
      a.jingdezhen ? '景德镇' : '', domestic(a) ? '国内馆藏' : '海外馆藏',
    ].join(' ').toLowerCase()
    const story = [detail, history, note, significance].join(' ').toLowerCase()
    return terms.every(term => {
      if (shortNames.has(term)) return nicknames[a.museum] === term
      const code = compact(term)
      return text.includes(term) || (!!code && number.includes(code)) ||
        (!/^[a-z]+\d+$/.test(code) && story.includes(term))
    })
  })
}
