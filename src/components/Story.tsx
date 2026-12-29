import { storyFor, type Exhibit } from '../domain/collection'
import './story.css'

export default function Story({ artifact }: { artifact: Exhibit }) {
  const story = storyFor(artifact)
  if (!story) return null
  return <section className="artifact-story" aria-label={artifact.titleZh + '的故事'}>
    <p><b>看器</b>{story.detail}</p>
    <p><b>{/^(cn|dpm|nmc)-/.test(artifact.id) ? '背景' : '流传'}</b>{story.history}</p>
    {story.significance && <p><b>用途与意义</b>{story.significance}</p>}
    {story.note && <p className="story-note">{story.note}</p>}
  </section>
}
