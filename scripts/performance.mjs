// 先启动生产预览，再执行 node scripts/performance.mjs [URL]
import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'

const url = process.argv[2] ?? 'http://127.0.0.1:4297/'
const browser = await chromium.launch({ channel: 'chrome', headless: false })

// 只保存计数与最近的相机矩阵，避免持有已卸载的画布或 WebGL 资源。
function probe() {
  const stats = window.stats = { created: 0, lost: 0, pending: 0, draws: 0, moves: 0 }
  const seen = new WeakSet()
  const get = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (...args) {
    const gl = get.apply(this, args)
    if (gl && args[0] === 'webgl2' && !seen.has(gl)) {
      seen.add(gl)
      stats.created++
      this.addEventListener('webglcontextlost', () => stats.lost++, { once: true })
    }
    return gl
  }
  const gl = WebGL2RenderingContext.prototype
  const names = new WeakMap()
  const { getUniformLocation, uniformMatrix4fv, drawElements } = gl
  gl.getUniformLocation = function (program, name) {
    const loc = getUniformLocation.call(this, program, name)
    if (loc) names.set(loc, name)
    return loc
  }
  gl.uniformMatrix4fv = function (loc, transpose, data, ...rest) {
    const key = names.get(loc)
    if (key === 'projectionMatrix' || key === 'viewMatrix') stats[key] = Array.from(data, n => +n.toFixed(5))
    return uniformMatrix4fv.call(this, loc, transpose, data, ...rest)
  }
  gl.drawElements = function (...args) {
    stats.draws++
    return drawElements.apply(this, args)
  }
  const raf = window.requestAnimationFrame
  const cancel = window.cancelAnimationFrame
  const ids = new Set()
  window.requestAnimationFrame = fn => {
    const id = raf(t => {
      ids.delete(id)
      stats.pending = ids.size
      fn(t)
    })
    ids.add(id)
    stats.pending = ids.size
    return id
  }
  window.cancelAnimationFrame = id => {
    ids.delete(id)
    stats.pending = ids.size
    cancel(id)
  }
  document.addEventListener('pointermove', e => { if (e.buttons) stats.moves++ })
  window.startSample = () => {
    const times = []
    const { draws, moves } = stats
    function sample(t) {
      times.push(t)
      id = raf(sample)
    }
    let id = raf(sample)
    window.stopSample = () => {
      cancel(id)
      return { times, draws: stats.draws - draws, moves: stats.moves - moves }
    }
  }
}

async function run(touch) {
  const viewport = touch ? { width: 390, height: 844 } : { width: 1440, height: 900 }
  const page = await browser.newPage({ viewport, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 3 : 1 })
  const cdp = await page.context().newCDPSession(page)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error' || /too many active/i.test(m.text())) errors.push(m.text()) })
  await page.addInitScript(probe)
  await page.goto(url)
  await page.locator('.entry .primary').click()
  const canvas = page.locator('.preview canvas')
  const belly = page.getByRole('slider', { name: '腹部半径', exact: true })
  const values = () => page.getByRole('slider').evaluateAll(all => all.map(e => e.ariaValueNow))
  const state = () => page.evaluate(() => window.stats)
  const center = el => el.evaluate(e => {
    const b = e.getBoundingClientRect()
    return { x: Math.round(b.x + b.width / 2), y: Math.round(b.y + b.height / 2) }
  })
  const fingers = (type, ...points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map((p,id) => ({ ...p, id })) })
  async function drag(el, steps, offset) {
    await el.scrollIntoViewIfNeeded()
    const {x,y} = await center(el)
    if (touch) await fingers('touchStart', {x,y})
    else {
      await page.mouse.move(x,y)
      await page.mouse.down()
    }
    for (let i = 1; i <= steps; i++) {
      const [dx,dy] = offset(i)
      if (touch) await fingers('touchMove', { x: x+dx, y: y+dy })
      else await page.mouse.move(x+dx,y+dy)
    }
    if (touch) await fingers('touchEnd')
    else await page.mouse.up()
  }
  await canvas.waitFor()
  await page.waitForTimeout(450)
  const gpu = await canvas.evaluate(el => {
    const gl = el.getContext('webgl2')
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
  })
  console.log(browser.version(), viewport, touch ? '模拟触屏' : '桌面', gpu)
  const before = await values()
  const base = await state()
  assert(base.viewMatrix && base.projectionMatrix)
  await drag(canvas, 10, i => [i*6,i*4])
  await page.waitForTimeout(120)
  assert.notDeepEqual((await state()).viewMatrix, base.viewMatrix)
  if (touch) {
    const { x,y } = await center(canvas)
    for (let d=40; d<=70; d+=5) await fingers(d===40 ? 'touchStart' : 'touchMove', {x:x-d,y}, {x:x+d,y})
    await fingers('touchEnd')
  } else await page.mouse.wheel(0,-220)
  await page.waitForTimeout(150)
  assert.notDeepEqual((await state()).projectionMatrix, base.projectionMatrix)
  await page.locator('.preview button').click()
  await page.waitForTimeout(120)
  const reset = await state()
  assert.deepEqual(reset.viewMatrix, base.viewMatrix)
  assert.deepEqual(reset.projectionMatrix, base.projectionMatrix)
  assert.deepEqual(await values(), before)
  console.log('旋转、缩放、回正、半径不变均通过')

  await belly.scrollIntoViewIfNeeded()
  await drag(belly, 8, i => [-i,0])
  await page.evaluate(() => window.startSample())
  await drag(belly, 180, i => [Math.round(30*Math.sin(i*.18)),0])
  const { times, draws, moves } = await page.evaluate(() => window.stopSample())
  const dt = times.slice(1).map((t,i) => +(t-times[i]).toFixed(2)).sort((a,b) => a-b)
  const target = touch ? 33 : 16.7
  console.log({ moves, draws, frames: dt.length, p50: dt[Math.floor(dt.length*.5)], p95: dt[Math.floor(dt.length*.95)],
    max: dt.at(-1), target, withinPercent: +(100*dt.filter(t => t<=target).length/dt.length).toFixed(1) })
  assert(moves > 50 && draws > 50 && dt.length > 50)
  assert.notDeepEqual(await values(), before)

  const samples = []
  for (let round=0; round<=30; round++) {
    if (round) {
      const prev = await values()
      await drag(belly, 3, i => [i*(round%2 ? -3 : 3),0])
      assert.notDeepEqual(await values(), prev)
      await page.locator('.studio .primary').click()
      await page.locator('.result canvas').waitFor()
      await page.getByRole('button', { name: '继续塑形' }).click()
      await canvas.waitFor()
    }
    if (round%5 === 0) {
      await page.waitForTimeout(350)
      await cdp.send('HeapProfiler.collectGarbage')
      const { usedSize, backingStorageSize } = await cdp.send('Runtime.getHeapUsage')
      const { nodes, jsEventListeners } = await cdp.send('Memory.getDOMCounters')
      const { created, lost, pending } = await state()
      samples.push({ round, heapMiB: +(usedSize/1048576).toFixed(2), backingKiB: Math.round(backingStorageSize/1024), nodes, jsEventListeners, created, lost, pending })
    }
  }
  console.table(samples)
  assert(samples.every(s => s.created-s.lost === 1 && s.pending === 0))
  assert.deepEqual(errors, [])
  await page.close()
}

try {
  await run(false)
  await run(true)
} finally { await browser.close() }
