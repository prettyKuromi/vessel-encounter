import { type Glaze, validateProfile } from '../domain/profile'
import type { Match } from '../domain/match'
import { museumName, objectLabel, isPlate } from '../domain/collection'
import { outline } from '../components/ProfileEditor'

type Card = { profile: number[]; glaze: Glaze; match: Match; snapshot: string | null }
const song = 'Vessel, "Noto Serif SC", "Songti SC", SimSun, serif'
const sans = '"Microsoft YaHei", "PingFang SC", sans-serif'
const ink = '#272820', green = '#304d42', red = '#a15440', muted = '#646457'
const glazes = { celadon: '青釉', white: '月白', clay: '陶土' }

async function loadImage(src: string | null) {
  if (!src) return null
  const image = new Image()
  image.src = src
  return image.decode().then(() => image, () => null)
}

export async function exportCard({ profile, glaze, match, snapshot }: Card): Promise<Blob> {
  const { artifact: a, score } = match
  validateProfile(profile)
  validateProfile(a.profile)
  if (![a.titleZh, a.periodZh, a.museum, a.objectNumber].every(Boolean) || !(score >= 0 && score <= 1))
    throw new Error('纪念卡信息不完整')

  const [still, photo] = await Promise.all([
    loadImage(snapshot),
    loadImage(a.license === 'CC0' && a.imagePath ? import.meta.env.BASE_URL + a.imagePath.slice(1) : null),
    document.fonts.ready,
  ])
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1440
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.textBaseline = 'middle'
  function label(value: string, x: number, y: number, size: number, color = ink,
    family = sans, align: CanvasTextAlign = 'left', width = 952) {
    ctx.textAlign = align
    ctx.fillStyle = color
    ctx.font = size + 'px ' + family
    ctx.fillText(value, x, y, width)
  }
  function rule(y: number, x = 64, width = 952) {
    ctx.fillStyle = '#cdc7ba'
    ctx.fillRect(x, y, width, 2)
  }
  function contour(radii: number[], x: number, y: number, h: number, color: string, dashed = false) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(h / 100, h / 100)
    const path = new Path2D(outline(radii))
    ctx.fillStyle = color + '1c'
    ctx.fill(path)
    ctx.strokeStyle = color
    ctx.lineWidth = 350 / h
    ctx.lineJoin = 'round'
    if (dashed) ctx.setLineDash([4, 2])
    ctx.stroke(path)
    ctx.restore()
  }

  // 在铺纸前检查瓶身中轴，透明或全黑的渲染帧改用轮廓。
  if (still) ctx.drawImage(still, 0, 0, 32, 32)
  const rendered = still && ctx.getImageData(15, 8, 2, 16).data.some((v, i) => i % 4 !== 3 && v > 15)

  ctx.fillStyle = '#f5f1e9'
  ctx.fillRect(0, 0, 1080, 1440)
  label('器 遇', 60, 131, 118, ink, song)
  ctx.strokeStyle = red
  ctx.lineWidth = 2
  ctx.strokeRect(350, 81, 38, 78)
  label('陶', 369, 104, 26, red, song, 'center')
  label('艺', 369, 136, 26, red, song, 'center')
  label('V E S S E L    E N C O U N T E R', 1016, 90, 21, red, 'Georgia, serif', 'right')
  label('你捏的瓶子，古人也捏过。', 1031, 156, 34, ink, song, 'right')
  rule(240)

  const field = ctx.createLinearGradient(0, 284, 0, 844)
  field.addColorStop(0, '#e2e1d5')
  field.addColorStop(.7, '#efede4')
  field.addColorStop(1, '#e3ded2')
  ctx.fillStyle = field
  ctx.fillRect(64, 284, 464, 560)
  if (still && rendered) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(64, 284, 464, 560)
    ctx.clip()
    const side = Math.max(...profile) > .5 ? 464 : 560
    ctx.drawImage(still, 296 - side / 2, 564 - side / 2, side, side)
    ctx.restore()
  } else {
    const h = Math.min(440, 208 / Math.max(...profile))
    contour(profile, 296, 564 - h / 2, h, green)
  }
  ctx.fillRect(552, 284, 464, 560)
  if (photo) {
    const scale = Math.min(464 / photo.width, 560 / photo.height)
    const w = photo.width * scale, h = photo.height * scale
    ctx.drawImage(photo, 784 - w / 2, 564 - h / 2, w, h)
  } else {
    const h = Math.min(440, 208 / Math.max(...a.profile))
    contour(a.profile, 784, 564 - h / 2, h, red, true)
  }
  function legend(x: number, color: string, title: string, dashed: boolean) {
    ctx.strokeStyle = color
    ctx.lineWidth = 4
    ctx.setLineDash(dashed ? [12, 6] : [])
    ctx.beginPath()
    ctx.moveTo(x, 900)
    ctx.lineTo(x + 56, 900)
    ctx.stroke()
    ctx.setLineDash([])
    label(title, x + 76, 900, 28, color, sans, 'left', 388)
  }
  legend(64, green, '我的作品 · ' + glazes[glaze] + (rendered ? '' : ' · 二维轮廓'), false)
  legend(552, red, photo ? '真实馆藏' : a.license !== 'CC0' ? '真实馆藏 · 照片测绘' : '真实馆藏 · 馆藏图片暂不可用', true)
  rule(958)
  label(a.titleZh, 64, 1048, 46, ink, song, 'left', 426)
  label(a.periodZh, 64, 1120, 26, muted, sans, 'left', 426)
  label(objectLabel(a), 64, 1174, 26, muted, sans, 'left', 426)
  const height = Math.min(200, 106 / Math.max(...profile, ...a.profile))
  const top = 1110 - height / 2
  rule(top, 520, 220)
  rule(top + height, 520, 220)
  contour(profile, 630, top, height, green)
  contour(a.profile, 630, top, height, red, true)
  label('轮廓重合度', 1016, 1056, 30, green, song, 'right')
  label('约 ' + Math.round(score * 100) + '%', 1016, 1148, 72, green, song, 'right', 248)
  rule(1262)
  const source = isPlate(a) ? '资料来源  ' + a.creditLine : photo ? 'CC0' : '据实物照片测绘'
  label((photo ? '原图来源  ' : '馆藏来源  ') + museumName(a) + '   ·   ' + source, 64, 1316, 28)
  label((score < .7 ? '轮廓差异较大。' : '') + '仅比较同高的二维近似轮廓，不能据此判断年代或真伪。', 64, 1372, 24, muted)
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG 编码失败')), 'image/png')
  })
}
