import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const file = name => new URL(name + '.json', import.meta.url)
const read = name => JSON.parse(readFileSync(file(name)))
export const sources = read('sources')
export const stories = read('initial-stories')
export const storyPath = file('../src/data/stories')
for (const name of ['beijing', 'jingdezhen', 'cleveland', 'china', 'national']) {
  const storyFile = '../src/data/' + name + '-stories'
  if (!existsSync(file(name)) && !existsSync(file(storyFile))) continue
  const batch = read(name)
  const labels = read(storyFile)
  assert.deepEqual(Object.keys(labels).sort(), batch.map(s => s.record.id).sort(), name + ' 展签不匹配')
  for (const id of Object.keys(labels)) assert(!Object.hasOwn(stories, id), '重复展签 ' + id)
  sources.push(...batch)
  Object.assign(stories, labels)
}
const meaning = read('meaning')
export const galleryPath = file('../src/data/gallery')
export const gallery = []
const photos = read('uk-photos')
export const corrections = {'bm-a614':'A612','bm-a784':'784','bm-a797':'797','bm-b697':'697','bm-a386':'A836'}
const uk = new Map(read('uk').map(source => [source.record.id, source]))
for (const item of read('../src/data/british')) {
  const id = item.id
  const photo = photos[id] ?? photos['bm-' + corrections[id]?.toLowerCase()]
  if (!photo) continue
  if (corrections[id]) item.objectNumber = 'PDF ' + corrections[id]
  const measured = uk.get(id)
  if (measured) {
    assert.equal(measured.record.imageSourceUrl, photo.imageSourceUrl, id)
    Object.assign(measured.record, photo, {objectNumber: item.objectNumber})
    sources.push(measured)
    const {detail, history, note, significance} = item
    stories[id] = {detail, history, ...(note && {note}), ...(significance && {significance})}
    uk.delete(id)
  } else gallery.push({...item, ...photo})
}
assert.equal(uk.size, 0, '英博测绘缺少图源或展签')
const measurements = new Map()
for (const {id, ...measurement} of read('traces5')) {
  assert(!measurements.has(id), '重复测绘 ' + id)
  measurements.set(id, measurement)
}
export const additions = []
for (const name of ['national5', 'shanghai5', 'nanjing5', 'jingbo5']) {
  for (const item of read('../src/data/' + name)) {
    additions.push(item)
    const {detail, history, note, significance, ...record} = item
    const {id, titleZh, periodZh, mediumZh} = record
    if (!measurements.has(id)) {
      gallery.push(item)
      continue
    }
    assert(!Object.hasOwn(stories, id), '重复展签 ' + id)
    stories[id] = {detail, history, ...(note && {note}), ...(significance && {significance})}
    sources.push({...measurements.get(id), record: {
      ...record, title: titleZh, period: periodZh, dateLabel: periodZh,
      culture: 'China', medium: mediumZh, imagePath: '', license: 'outline',
    }})
    measurements.delete(id)
  }
}
assert.equal(measurements.size, 0, '测绘缺少展签 ' + [...measurements.keys()].join(', '))
for (const [id, text] of Object.entries(meaning)) {
  assert.match(text, /\S/, id)
  stories[id].significance = text
}
export const dataPath = new URL('../src/data/artifacts.json', import.meta.url)
const round = x => Number(x.toFixed(7))

export function trace({record, width, height, rows, method = 'manual'}) {
  assert(Number.isInteger(width) && Number.isInteger(height) && width > 0 && height > 0)
  assert(method === 'manual' || method === 'assisted')
  const top = rows[0][0]
  const base = rows.at(-1)[0]
  const H = base - top
  assert(rows.length >= 12 && rows.length <= 24 && H > 0)
  const sampledPoints = rows.slice().reverse().map(([row, left, right], i) => {
    assert(row >= 0 && row < height && left >= 0 && right < width && left < right)
    assert(!i || row < rows[rows.length - i][0])
    return { y: round((base - row) / H), radius: round((right - left) / (2 * H)) }
  })
  // Preserve measured radii with linear interpolation between adjacent rows.
  let j = 1
  const profile = Array.from({length: 128}, (_, i) => {
    const y = i / 127
    while (sampledPoints[j].y < y) j++
    const a = sampledPoints[j - 1], b = sampledPoints[j]
    return round(a.radius + (b.radius - a.radius) * (y - a.y) / (b.y - a.y))
  })
  const jingdezhen = /^\d+$/.test(record.id) ? /\bJingdezhen\b/i.test(record.medium) : record.jingdezhen
  assert.equal(typeof jingdezhen, 'boolean', record.id)
  if ('jingdezhen' in record) assert.equal(record.jingdezhen, jingdezhen, record.id)
  return {...record, jingdezhen, profile, trace: {
    method, sourceImageWidth: width, sourceImageHeight: height,
    sampledPoints, quality: 'approximate-frontal',
  }}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  assert.deepEqual(Object.keys(stories).sort(), sources.map(s => s.record.id).sort())
  writeFileSync(dataPath, JSON.stringify(sources.map(trace), null, 2) + '\n')
  writeFileSync(storyPath, JSON.stringify(stories, null, 2) + '\n')
  writeFileSync(galleryPath, JSON.stringify(gallery, null, 2) + '\n')
}
