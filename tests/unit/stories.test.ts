import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import Story from '../../src/components/Story'
import artifacts from '../../src/data/artifacts.json'
import stories from '../../src/data/stories.json'
import original from '../../scripts/initial-stories.json'
import type { Artifact } from '../../src/domain/match'

test('每件馆藏的展签、馆方网页、流传年份相符', () => {
  expect(Object.keys(stories).sort()).toEqual(artifacts.map(a => a.id).sort())
  expect(new Set(Object.values(stories).map(s => s.detail)).size).toBe(artifacts.length)
  const sources = readFileSync('STORIES.md', 'utf8')
  for (const artifact of artifacts as Artifact[]) {
    const story: {detail:string; history:string; note?:string; significance?:string} = stories[artifact.id as keyof typeof stories]
    if (Object.hasOwn(original, artifact.id)) {
      expect(sources).toContain(`[${artifact.id} ${artifact.titleZh}](${artifact.sourceUrl})`)
      expect(story.history).toContain(artifact.creditLine.slice(-4))
      expect(story.note).toContain('未载明实际使用者及出土地点')
    }
    const html = renderToStaticMarkup(createElement(Story, { artifact }))
    for (const text of [story.detail, story.history, story.note, story.significance]) {
      if (text) expect(html).toContain(renderToStaticMarkup(text))
    }
    expect(html.includes('story-note')).toBe(Boolean(story.note))
  }
})
