import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { sources, dataPath, trace, stories, storyPath, gallery, galleryPath, corrections, additions } from './trace.mjs'

const items = JSON.parse(readFileSync(dataPath))
const required = [
  'title', 'titleZh', 'period', 'periodZh', 'dateLabel', 'culture', 'medium',
  'mediumZh', 'museum', 'objectNumber', 'creditLine', 'shape',
]
assert(items.length >= 44 && items.length === sources.length)
assert.deepEqual(JSON.parse(readFileSync(storyPath)), stories, '展签与源数据不符')
assert.deepEqual(Object.keys(stories).sort(), items.map(a => a.id).sort())
assert.equal(new Set(Object.values(stories).map(s => s.detail)).size, items.length, '看器说明重复')
assert(new Set(items.map(item => item.shape)).size >= 3)
const catalog = [...items, ...gallery]
const unique = catalog.filter(a => !a.id.startsWith('bm-'))
for (const key of ['sourceUrl', 'imageSourceUrl']) {
  const values = unique.map(item => key === 'sourceUrl' && item.id.startsWith('cn-jdz-')
    ? item.sourceUrl + '#' + item.objectNumber : item[key])
  assert.equal(new Set(values).size, unique.length, '重复字段 ' + key)
}
assert.equal(new Set(catalog.map(s => s.museum + ':' + s.objectNumber)).size, catalog.length, '馆藏号重复')
for (const item of additions) {
  const {id, dimensions} = item
  assert.match(id, /^cn-(nmc|shm|njm|jdz)-[A-Za-z0-9]+$/)
  assert.equal(item.objectNumber, (id.startsWith('cn-jdz-') ? '图版号 ' : '官网条目号 ') + id.split('-')[2])
  assert.notEqual(item.sourceUrl, item.imageSourceUrl)
  assert.equal(typeof item.jingdezhen, 'boolean')
  for (const key of ['profile', 'imagePath', 'trace']) assert(!(key in item), id)
  for (const key of ['titleZh','periodZh','mediumZh','shape','museum','creditLine','detail','history','significance'])
    assert.match(item[key], /\S/, id + ' 缺少 ' + key)
  if ('note' in item) assert.match(item.note, /\S/, id)
  if (dimensions) {
    assert(dimensions.height > 0, id)
    for (const value of Object.values(dimensions)) assert(Number.isFinite(value) && value > 0, id)
  }
}
const photos = sources.filter(s => s.record.license === 'CC0')
assert.equal(new Set(photos.map(s => s.sha256)).size, photos.length, '照片重复')
assert.equal(new Set(items.map(s => s.profile.join(','))).size, items.length, '轮廓重复')
for (const [index, item] of items.entries()) {
  const source = sources[index]
  const {id, imagePath, profile} = item
  const story = stories[id]
  assert.match(story.detail, /\S/, id)
  assert.match(story.history, /\S/, id)
  if ('note' in story) assert.match(story.note, /\S/, id)
  for (const field of required) assert.match(item[field], /\S/, id + ' 缺少 ' + field)
  assert.equal(profile.length, 128)
  assert(profile.every(x => Number.isFinite(x) && x > 0))
  assert.deepEqual(item, trace(source), id + ' 与原始标注不一致')
  if ('significance' in story) assert.match(story.significance, /\S/, id)
  if (/^bm-/.test(id)) {
    assert.equal(item.license, 'external')
    assert.equal(item.imageSourceUrl, imagePath)
    continue
  }
  if (/^(dpm|cn|nmc)-/.test(id)) {
    if (id.startsWith('dpm-')) {
      assert.equal(item.museum, '故宫博物院（北京）')
      assert.equal(item.sourceUrl, 'https://www.dpm.org.cn/collection/ceramic/' + id.slice(4) + '.html')
    }
    assert.equal(item.license, 'outline')
    assert.notEqual(item.sourceUrl, item.imageSourceUrl)
    assert(!imagePath || imagePath === item.imageSourceUrl)
    continue
  }
  assert.equal(source.isPublicDomain, true)
  assert.equal(item.license, 'CC0')
  if (/^cma-\d+$/.test(id)) {
    assert.equal(item.museum, '克利夫兰艺术博物馆')
    assert.equal(item.sourceUrl.replace('://www.', '://'), 'https://clevelandart.org/art/' + item.objectNumber)
    assert.equal(new URL(item.imageSourceUrl).origin, 'https://openaccess-cdn.clevelandart.org')
    assert.match(new URL(item.imageSourceUrl).pathname, /\.jpe?g$/i)
  } else {
    assert.match(id, /^\d+$/)
    assert.equal(item.museum, 'The Metropolitan Museum of Art')
    assert.equal(item.sourceUrl, 'https://www.metmuseum.org/art/collection/search/' + id)
    for (const url of [item.imageSourceUrl, source.primaryImage]) {
      assert.equal(new URL(url).origin, 'https://images.metmuseum.org')
      assert.match(new URL(url).pathname, /\.jpe?g$/i)
    }
  }
  assert.equal(imagePath, '/artifacts/' + id + '.jpg')
  const image = readFileSync(new URL('../public' + imagePath, import.meta.url))
  assert.equal(createHash('sha256').update(image).digest('hex'), source.sha256, id + ' 图片有变化')
}
const guide = 'https://www.britishmuseum.org/sites/default/files/2021-05/large_print_guide_room_95_chinese_ceramics.pdf'
assert.deepEqual(JSON.parse(readFileSync(galleryPath)), gallery, '请重新生成图鉴')
for (const item of catalog) {
  assert.match(item.imageSourceUrl, /^https?:\/\//, item.id)
  assert.match(item.sourceUrl, /^https?:\/\//, item.id)
}
const british = catalog.filter(a => a.id.startsWith('bm-'))
assert.equal(new Set(catalog.map(a => a.id)).size, catalog.length, '图鉴编号重复')
for (const item of british) {
  assert.equal(item.museum, '大英博物馆（英国）')
  assert.match(item.objectNumber, /^PDF [A-Z]?\d+$/)
  assert.equal(item.objectNumber, 'PDF ' + (corrections[item.id] ?? item.id.slice(3).toUpperCase()))
  assert.match(item.photoPage, /^https?:\/\//, item.id)
  assert.match(item.creditLine, /\S/, item.id)
  if ('profile' in item) continue
  const url = new URL(item.sourceUrl)
  assert.match(url.hash, /^#page=[1-9]\d*$/, item.id)
  assert.equal(item.sourceUrl, guide + url.hash)
  assert.equal(typeof item.jingdezhen, 'boolean')
  for (const key of ['titleZh', 'periodZh', 'mediumZh', 'shape', 'detail', 'history'])
    assert.match(item[key], /\S/, item.id + ' 缺少 ' + key)
  if ('note' in item) assert.match(item.note, /\S/, item.id)
  for (const key of ['profile', 'imagePath', 'trace']) assert(!(key in item), item.id + ' 仅限图鉴')
}
console.log('图鉴共 ' + catalog.length + ' 件，其中 ' + items.length + ' 件参与匹配，含 ' + photos.length + ' 张本地照片。大英博物馆展签 ' + british.length + ' 件。')
