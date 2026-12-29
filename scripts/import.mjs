import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { sources } from './trace.mjs'

function get(url) {
  // 每次重试使用独立输出，避免把中断的 JPEG 前缀拼入下一次响应。
  for (let attempt = 1; ; attempt++) {
    try {
      return execFileSync('curl', ['-fsSL', '--max-time', '25', '--proto', '=https', url], {maxBuffer: 8 * 1024 * 1024})
    } catch (error) {
      if (attempt === 3) throw error
    }
  }
}

function verify({record, primaryImage}) {
  const {id, title, period, culture, medium, creditLine} = record
  assert.equal(record.license, 'CC0')
  if (/^cma-\d+$/.test(id)) {
    const {data} = JSON.parse(get('https://openaccess-api.clevelandart.org/api/artworks/' + id.slice(4)))
    assert.equal(data.id, Number(id.slice(4)))
    assert.equal(data.share_license_status, 'CC0')
    assert.equal(data.accession_number, record.objectNumber)
    assert.equal(data.url.replace('://www.', '://'), record.sourceUrl.replace('://www.', '://'))
    assert.equal(data.title, title)
    assert.equal(data.creation_date, record.dateLabel)
    assert.equal(data.technique, medium)
    assert.equal(data.creditline, creditLine)
    assert.equal(data.images.web.url, record.imageSourceUrl)
    assert.equal(new URL(record.imageSourceUrl).origin, 'https://openaccess-cdn.clevelandart.org')
    return
  }
  assert.match(id, /^\d+$/)
  const data = JSON.parse(get('https://collectionapi.metmuseum.org/public/collection/v1/objects/' + id))
  const fields = {
    objectID: Number(id), isPublicDomain: true, primaryImage,
    primaryImageSmall: record.imageSourceUrl, objectURL: record.sourceUrl,
    accessionNumber: record.objectNumber, title, period, culture, medium, creditLine,
  }
  for (const [key, value] of Object.entries(fields)) {
    assert.equal(data[key], value, id + ' 请复核馆方字段 ' + key)
  }
  assert.equal(data.objectDate || data.period, record.dateLabel)
  assert.equal(new URL(data.primaryImageSmall).origin, 'https://images.metmuseum.org')
}

const dir = new URL('../public/artifacts/', import.meta.url)
mkdirSync(dir, {recursive: true})
for (const source of sources) {
  const {record, sha256} = source
  const {id} = record
  if (process.argv[2] && !id.startsWith(process.argv[2])) continue
  if (record.license === 'outline') {
    assert.equal(record.imagePath, '')
    console.log('仅测绘轮廓，跳过照片下载', id)
    continue
  }
  verify(source)
  const image = get(record.imageSourceUrl)
  assert.equal(createHash('sha256').update(image).digest('hex'), sha256, id + ' 照片有变化，请重新标注')
  writeFileSync(new URL(id + '.jpg', dir), image)
  console.log('已核验', id)
}
