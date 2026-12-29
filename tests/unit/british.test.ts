import { expect, it } from 'vitest'
import photos from '../../scripts/uk-photos.json'
import measured from '../../scripts/uk.json'
import { catalog, collection, galleryScopes, scopes, search } from '../../src/domain/collection'

it('仅有图的英博器物进入图鉴，测绘记录按馆号去重', () => {
  const museum = '大英博物馆（英国）'
  const british = galleryScopes[museum]
  expect(british).toHaveLength(Object.keys(photos).length)
  expect(scopes[museum].map(a => a.id)).toEqual(expect.arrayContaining(measured.map(a => a.record.id)))
  expect(catalog.filter(a => a.id.startsWith('bm-') && !('profile' in a))).toHaveLength(british.length - measured.length)
  expect(galleryScopes.海外馆藏).toEqual(expect.arrayContaining(british))
  expect(galleryScopes.景德镇).toEqual(catalog.filter(a => a.jingdezhen))
  expect(catalog.every(a => a.imageSourceUrl && a.imageSourceUrl !== a.sourceUrl)).toBe(true)
})

it.each(['大英博物馆 PDF,B.613', '英国 B613', '英博 pdf b.613', 'British Museum PDFB613'])('按馆名和馆号定位 %s', query => {
  expect(search(catalog, query, '瓶').map(a => a.id)).toEqual(['bm-b613'])
})

it('大维德双瓶可分别检索，能追溯到同一页导览', () => {
  const pair = search(catalog, '大维德瓶', '')
  expect(pair.map(a => a.objectNumber).sort()).toEqual(['PDF B613', 'PDF B614'])
  expect(pair.every(a => a.sourceUrl.endsWith('#page=3'))).toBe(true)
  expect(search(pair, '大维德瓶', '碗')).toHaveLength(0)
})
