import { expect, test, type Locator, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import artifacts from '../../src/data/artifacts.json' with { type: 'json' }
import type { Exhibit } from '../../src/domain/collection'
import extras from '../../src/data/gallery.json' with { type: 'json' }
import { rank, type Artifact } from '../../src/domain/match'
import { templates, sampleProfile, wideForms, scaleProfile } from '../../src/domain/profile'
import stories from '../../src/data/stories.json' with { type: 'json' }

const collection = artifacts as Artifact[]
const catalog: Exhibit[] = [...collection, ...extras]
const museum = (a: Exhibit) => a.museum === 'The Metropolitan Museum of Art' ? '纽约大都会艺术博物馆' : a.museum
const domestic = (a: Exhibit) => /^(cn|nmc|dpm)-/.test(a.id)
function groups<T extends Exhibit>(items: T[]) {
  const result: Record<string,T[]> = {
    国内馆藏: items.filter(domestic),
    景德镇: items.filter(a => a.jingdezhen),
    海外馆藏: items.filter(a => !domestic(a)),
    全部: items,
  }
  for (const a of items) (result[a.id.startsWith('dpm-') ? '北京故宫' : museum(a)] ??= []).push(a)
  return result
}
const scopes = groups(collection)
const plate = (a: Exhibit) => a.objectNumber.startsWith('图版号 ')
async function checkSource(article: Locator, a: Exhibit) {
  const name = plate(a) ? '查看资料来源' : '查看馆藏原文'
  await expect(article.getByRole('link',{name,exact:true})).toHaveAttribute('href',a.sourceUrl)
  if (plate(a)) await expect(article.locator('.credit')).toContainText('资料来源 · '+a.creditLine)
}
const imageURL = (a: Exhibit) => 'imagePath' in a && a.imagePath.startsWith('/') ? '.' + a.imagePath : a.imageSourceUrl
const institution = (page: Page) => page.getByRole('combobox',{name:'收藏机构'})
async function filterScope(page: Page, name: string, total: number) {
  if (['国内馆藏','海外馆藏','景德镇','全部'].includes(name)) {
    const filter = scopeButton(page,name)
    await expect(filter).toContainText(String(total))
    await filter.click()
    await expect(filter).toHaveAttribute('aria-pressed','true')
    await expect(institution(page)).toHaveValue('')
  } else {
    await institution(page).selectOption(name)
    await expect(institution(page).locator('option:checked')).toHaveText(name+' · '+total+' 件')
  }
}

const scopeButton = (page: Page, name: string) => page.getByRole('group',{name:'馆藏范围'})
  .getByRole('button',{name:new RegExp('^'+name)})
const fits = async (page: Page) => expect(await page.evaluate(() =>
  document.documentElement.scrollWidth <= innerWidth)).toBe(true)

async function checkStory(container: Locator, a: Artifact) {
  const section = container.getByLabel(a.titleZh+'的故事')
  const story = stories[a.id as keyof typeof stories]
  await expect(section).toBeVisible()
  await expect(section).toContainText(story.detail)
  await expect(section).toContainText(story.history)
  expect(story.significance).toBeTruthy()
  await expect(section).toContainText(story.significance)
}

const button = (page: Page, name: string) => page.getByRole('button', {name, exact: true})
const click = (page: Page, name: string) => button(page,name).click()
const value = (point: Locator) => point.getAttribute('aria-valuenow')
async function center(element: Locator) {
  await element.scrollIntoViewIfNeeded()
  const box = (await element.boundingBox())!
  return { x: box.x + box.width/2, y: box.y + box.height/2 }
}

const testImage = {contentType:'image/gif', body:Buffer.from('R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==','base64')}
test.beforeEach(async ({page}) => {
  await page.route('**/local-photos/index.json', route => route.fulfill({json:[]}))
  // 外站图片另做联网校验，遍历图鉴只核对每张图的地址，避免重复请求馆方服务器。
  await page.route('https://**/*', route => route.request().resourceType() === 'image'
    ? route.fulfill(testImage)
    : route.continue())
  await page.goto('/')
})

test.afterEach(async ({page}) => {
  expect(await page.pageErrors()).toEqual([])
  const errors = (await page.consoleMessages()).filter(m => m.type() === 'error')
  const missing = test.info().title.includes('缺图')
  expect(errors.filter(m => !(missing && m.location().url.includes('/artifacts/'))).map(m => m.text())).toEqual([])
})

test('QY-01/02/04 拖出画板、边界、旋转和编辑历史', async ({page}) => {
  const canvas = page.locator('canvas')
  await expect(canvas).toBeVisible()
  await page.screenshot({path:test.info().outputPath('entry.png')})
  await click(page,'开始捏一只瓶')
  const belly = page.locator('.board').getByRole('slider').nth(2)
  const initial = await value(belly)
  const before = await canvas.screenshot()
  const {x,y} = await center(belly)
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+130,y,{steps:5})
  await expect(belly).toHaveAttribute('aria-valuenow','0.45')
  expect((await canvas.screenshot()).equals(before)).toBe(false)
  await page.mouse.move(10,y,{steps:6})
  await page.mouse.up()
  await expect(belly).toHaveAttribute('aria-valuenow','0.045')
  await click(page,'撤销')
  expect(await value(belly)).toBe(initial)
  await expect(button(page,'撤销')).toBeDisabled()
  await click(page,'重做')
  expect(await value(belly)).toBe('0.045')
  await click(page,'陶土')
  await click(page,'重置')
  expect(await value(belly)).toBe(initial)
  await click(page,'撤销')
  expect(await value(belly)).toBe('0.045')
  await expect(button(page,'陶土')).toHaveAttribute('aria-pressed','true')
  await click(page,'梅瓶')
  await expect(button(page,'重做')).toBeDisabled()
  await page.mouse.move(0,0)
  const image = await canvas.screenshot()
  const c = await center(canvas)
  await page.mouse.move(c.x,c.y)
  await page.mouse.down()
  await page.mouse.move(c.x+70,c.y+80,{steps:6})
  await page.mouse.up()
  expect((await canvas.screenshot()).equals(image)).toBe(false)
  expect(Number(await value(belly))).toBe(templates[0].radii[2])
  await page.screenshot({path:test.info().outputPath('rim.png')})
  await click(page,'回正视角')
  await page.mouse.move(0,0)
  await expect.poll(async () => (await canvas.screenshot()).equals(image)).toBe(true)
})

test('QY-03 失焦可继续编辑，Tab 和方向键可操作七点', async ({page}) => {
  await click(page,'开始捏一只瓶')
  const points = page.locator('.board').getByRole('slider')
  const {x,y} = await center(points.first())
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+20,y)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await expect(button(page,'找到我的器遇')).toBeEnabled()
  await page.mouse.up()
  await points.first().focus()
  for (let i=0; i<7; i++) {
    const point = points.nth(i)
    await expect(point).toBeFocused()
    const radius = Number(await value(point))
    await page.keyboard.press('ArrowRight')
    expect(Number(await value(point))).toBeCloseTo(radius+.002,4)
    await page.keyboard.press('Shift+ArrowLeft')
    expect(Number(await value(point))).toBeCloseTo(radius-.018,4)
    await page.keyboard.press('Tab')
  }
})

test('QY-05 三种釉色改变材质，排名和分数保持一致', async ({page}) => {
  await click(page,'开始捏一只瓶')
  const images = new Set<string>()
  const rankings = new Set<string>()
  for (const glaze of ['青釉','月白','陶土']) {
    await click(page,glaze)
    images.add((await page.locator('canvas').screenshot()).toString('base64'))
    await click(page,'找到我的器遇')
    rankings.add(await page.locator('.others').innerText())
    await click(page,'继续塑形')
  }
  expect(images.size).toBe(3)
  expect(rankings.size).toBe(1)
})

test('自由捏塑保留笔触，七点、历史、匹配和卡片共用同一轮廓', async ({page}) => {
  await click(page,'开始捏一只瓶')
  await click(page,'自由捏塑')
  const free = page.getByRole('slider',{name:'自由捏塑半径'})
  const shape = async () => (await page.locator('.board path').last().getAttribute('d'))!
  const original = await shape()
  const {x,y} = await center(free)
  const stroke = async (side: number) => {
    await page.mouse.move(x+side*65,y+24)
    await page.mouse.down()
    await page.mouse.move(x+side*114,y+24,{steps:6})
    await page.mouse.up()
    const points = (await shape()).split(' ').slice(0,128)
    const baseline = original.split(' ')
    return points.filter((p,i) => p !== baseline[i]).length
  }
  await click(page,'细笔')
  const fine = await stroke(-1)
  expect(fine).toBeGreaterThan(0)
  await click(page,'撤销')
  expect(await shape()).toBe(original)
  await click(page,'宽笔')
  expect(await stroke(1)).toBeGreaterThan(fine)
  const drawn = await shape()
  await click(page,'抚平')
  expect(await shape()).not.toBe(drawn)
  await click(page,'撤销')
  await click(page,'七点')
  expect(await shape()).toBe(drawn)
  await page.locator('.board').getByRole('slider').first().press('ArrowRight')
  expect(await shape()).not.toBe(drawn)
  await click(page,'撤销')
  await click(page,'自由捏塑')
  expect(await shape()).toBe(drawn)
  await free.press('Shift+ArrowUp')
  await free.press('Shift+ArrowRight')
  const final = await shape()
  expect(final).not.toBe(drawn)
  await click(page,'重置')
  expect(await shape()).toBe(original)
  await click(page,'撤销')
  await click(page,'找到我的器遇')
  await expect(page.getByLabel('同高轮廓对比').locator('path').nth(1)).toHaveAttribute('d',final)
  const paths: string[] = []
  await page.exposeFunction('recordPath',(d: string) => paths.push(d))
  await page.evaluate(() => {
    window.Path2D = new Proxy(Path2D, { construct(target,args) {
      Reflect.get(window,'recordPath')(args[0])
      return Reflect.construct(target,args)
    }})
  })
  await save(page)
  expect(paths).toContain(final)
  await click(page,'继续塑形')
  expect(await shape()).toBe(final)
  await expect(free).toBeVisible()
})

test('QY-06/07/08 八种模板、候选展签和叠加，修改后低分提示', async ({page}) => {
  test.setTimeout(60000)
  expect(templates).toHaveLength(8)
  await click(page,'开始捏一只瓶')
  const candidates = page.locator('.others button')
  const paths = page.getByLabel('同高轮廓对比').locator('path')
  for (const {name, radii} of templates) {
    await click(page,name)
    await click(page,'找到我的器遇')
    await expect(candidates).toHaveCount(3)
    const matches = rank(sampleProfile(radii), artifacts as Artifact[])
    for (const [i,{artifact:a,score,reasons}] of matches.entries()) {
      await candidates.nth(i).click()
      await expect(candidates.nth(i)).toHaveAttribute('aria-pressed','true')
      const article = page.getByRole('article')
      await checkStory(article,a)
      for (const field of [a.titleZh,a.periodZh,a.mediumZh,museum(a),a.objectNumber,Math.round(score*100)+'%'])
        await expect(article).toContainText(field)
      await checkSource(article,a)
      await expect(article.getByRole('link',{name:'查看原图'})).toHaveAttribute('href',a.fullImageUrl || a.imageSourceUrl)
      const image = page.locator('.photo img')
      await expect(image).toHaveAttribute('src', imageURL(a))
      await expect(image).toHaveAttribute('alt', a.titleZh)
      await image.evaluate((img: HTMLImageElement) => img.decode())
      await expect(page.locator('.notes > div')).toHaveText(reasons)
      const widths = await paths.last().evaluate((path: SVGPathElement) =>
        path.getAttribute('d')!.slice(1).split(' ').slice(0,128).map(p => -parseFloat(p)))
      expect(widths).toEqual(a.profile.map(r => r*100))
    }
    await click(page,'并列')
    const offset = Math.max(55,Math.ceil(100*Math.max(...sampleProfile(radii),...matches[2].artifact.profile))+5)
    await expect(paths.nth(1)).toHaveAttribute('transform','translate(-'+offset+')')
    await expect(paths.last()).toHaveAttribute('transform','translate('+offset+')')
    await click(page,'叠加')
    await expect(paths.nth(1)).toHaveAttribute('transform','translate(0)')
    await expect(paths.last()).toHaveAttribute('transform','translate(0)')
    await click(page,'继续塑形')
    await expect(page.locator('.score')).toHaveCount(0)
  }
  for (const point of await page.locator('.board').getByRole('slider').all()) {
    while (Number(await value(point)) > .045) await point.press('Shift+ArrowLeft')
  }
  await click(page,'找到我的器遇')
  await expect(page.getByText('与本次馆藏的轮廓差异较大')).toBeVisible()
})

test('宽器预设和器身比例可撤销，匹配采用缩放后的轮廓', async ({page}) => {
  await click(page,'开始捏一只瓶')
  const ratio = page.getByRole('slider',{name:'器身比例'})
  for (const {name,radii,scale} of wideForms) {
    await click(page,name)
    await expect(ratio).toHaveValue(String(scale))
    await ratio.press('ArrowRight')
    await expect(ratio).toHaveValue((scale+.01).toFixed(2))
    await click(page,'撤销')
    await expect(ratio).toHaveValue(String(scale))
    await click(page,'找到我的器遇')
    const profile = scaleProfile(sampleProfile(radii),scale)
    const [best] = rank(profile,collection)
    await checkSource(page.getByRole('article'),best.artifact)
    await expect(page.locator('article strong')).toHaveText('约 '+Math.round(best.score*100)+'%')
    const target = 2 * Math.max(...profile)
    const closest = catalog.flatMap(a => {
      const d = a.dimensions
      const ratio = d && Math.max(d.diameter ?? 0, d.width ?? 0) / d.height
      return ratio ? [{a,ratio}] : []
    }).sort((x,y) => Math.abs(x.ratio-target) - Math.abs(y.ratio-target)).slice(0,3)
    const related = page.getByRole('region',{name:'比例相近的馆藏'}).getByRole('button')
    await expect(related).toHaveCount(closest.length)
    for (const [i,{a,ratio}] of closest.entries()) {
      await expect(related.nth(i)).toContainText(a.titleZh)
      await expect(related.nth(i)).toContainText(ratio.toFixed(2)+'∶1')
    }
    await related.first().click()
    const dialog = page.getByRole('dialog',{name:'馆藏详情'})
    await expect(dialog.locator('h2')).toHaveText(closest[0].a.titleZh)
    await expect(dialog.locator('img')).toHaveAttribute('src',imageURL(closest[0].a))
    await click(page,'关闭详情')
    await fits(page)
    await click(page,'继续塑形')
    await expect(ratio).toHaveValue(String(scale))
  }
  await click(page,'梅瓶')
  await expect(ratio).toHaveValue('1')
})

test('QY-08 同帧点击匹配和切换模板，分数与作品仍对应匹配时的快照', async ({page}) => {
  await click(page,'开始捏一只瓶')
  await click(page,'玉壶春式')
  const original = await page.locator('.board path').last().getAttribute('d')
  const [best] = rank(sampleProfile(templates[1].radii), artifacts as Artifact[])
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'))
    buttons.find(b => b.textContent === '找到我的器遇')!.click()
    buttons.find(b => b.textContent === '梅瓶')!.click()
  })
  await expect(page.locator('article strong')).toHaveText('约 '+Math.round(best.score*100)+'%')
  await expect(page.getByLabel('同高轮廓对比').locator('path').nth(1)).toHaveAttribute('d',original!)
})

test('QY-11 WebGL 上下文丢失后保留编辑，刷新可恢复', async ({page}) => {
  await click(page,'开始捏一只瓶')
  await page.locator('canvas').evaluate((c: HTMLCanvasElement) =>
    c.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext())
  await expect(page.getByLabel('作品二维轮廓')).toBeVisible()
  await page.locator('.board').getByRole('slider').first().press('ArrowRight')
  await click(page,'找到我的器遇')
  await expect(page.getByRole('article')).toBeVisible()
  await page.reload()
  await expect(page.locator('canvas')).toBeVisible()
})

async function save(page: Page) {
  const pending = page.waitForEvent('download')
  await click(page,'保存纪念卡')
  const file = await pending
  expect(file.suggestedFilename()).toMatch(/^vessel-encounter-\d{4}-\d{2}-\d{2}\.png$/)
  const path = test.info().outputPath('card.png')
  await file.saveAs(path)
  const png = await readFile(path)
  expect(png.toString('ascii',1,4)).toBe('PNG')
  expect([png.readUInt32BE(16),png.readUInt32BE(20)]).toEqual([1080,1440])
}

async function recordLabels(page: Page) {
  const labels: string[] = []
  await page.exposeFunction('recordLabel',(text: string) => labels.push(text))
  await page.evaluate(() => {
    const proto = CanvasRenderingContext2D.prototype
    const draw = proto.fillText
    proto.fillText = function(...args) {
      Reflect.get(window,'recordLabel')(args[0])
      draw.apply(this,args)
    }
  })
  return labels
}

test('切换地区与机构重排候选，纪念卡按授权标明图源', async ({page}) => {
  await click(page,'开始捏一只瓶')
  await click(page,'玉壶春式')
  await click(page,'找到我的器遇')
  const labels = await recordLabels(page)
  const candidates = page.locator('.others button')
  test.setTimeout(90000)
  const checked = new Set<string>()
  for (const [name, items] of Object.entries(scopes)) {
    await filterScope(page,name,items.length)
    await expect(candidates.first()).toHaveAttribute('aria-pressed','true')
    const matches = rank(sampleProfile(templates[1].radii),items)
    await expect(candidates).toHaveCount(matches.length)
    for (const [i,{artifact,score}] of matches.entries()) {
      await candidates.nth(i).click()
      await checkSource(page.getByRole('article'),artifact)
      await expect(page.locator('.photo img')).toHaveAttribute('src',imageURL(artifact))
      await checkStory(page.getByRole('article'),artifact)
      await expect(page.locator('article strong')).toHaveText('约 '+Math.round(score*100)+'%')
    }
    const a = matches.at(-1)!.artifact
    const source = plate(a) ? '资料来源  '+a.creditLine : a.license === 'CC0' ? 'CC0' : '据实物照片测绘'
    const key = plate(a) ? source : a.license
    if (checked.has(key)) continue
    checked.add(key)
    labels.length = 0
    await save(page)
    expect(labels).toContain(a.titleZh)
    expect(labels.join('')).toContain(a.objectNumber)
    expect(labels.join('')).toContain(museum(a))
    expect(labels).toContain((a.license === 'CC0' ? '原图来源  ' : '馆藏来源  ')+museum(a)+'   ·   '+source)
    expect(labels).toContain(a.license === 'CC0' ? '真实馆藏' : '真实馆藏 · 照片测绘')
    expect(labels.join('').includes('CC0')).toBe(a.license === 'CC0')
  }
  expect(checked).toContain('CC0')
  expect([...checked].some(key => key.startsWith('资料来源  '))).toBe(true)
})

test('QY-09 导出失败可重试，下载对应当前候选的 PNG', async ({page}) => {
  await click(page,'开始捏一只瓶')
  await click(page,'找到我的器遇')
  await page.locator('.others button').nth(1).click()
  await page.evaluate(() => {
    const proto = HTMLCanvasElement.prototype
    const encode = proto.toBlob
    proto.toBlob = function(done) { proto.toBlob = encode; done(null) }
  })
  await click(page,'保存纪念卡')
  await expect(page.getByRole('alert')).toContainText('重试')
  const labels = await recordLabels(page)
  await save(page)
  await expect(page.getByRole('alert')).toHaveCount(0)
  expect(labels).toContain(await page.locator('article h2').innerText())
  expect(labels).toContain(await page.locator('article strong').innerText())
  expect(labels.join('')).not.toContain('二维轮廓')
})

test('QY-11 无 WebGL 和缺图仍能塑形、溯源并导出轮廓卡', async ({page}) => {
  await page.addInitScript(() => {
    const proto = HTMLCanvasElement.prototype
    proto.getContext = new Proxy(proto.getContext, {
      apply: (fn,self,args) => args[0] === 'webgl2' ? null : Reflect.apply(fn,self,args),
    })
  })
  await page.route('**/artifacts/*.jpg', route => route.abort())
  await page.reload()
  await click(page,'开始捏一只瓶')
  await expect(page.getByLabel('作品二维轮廓')).toBeVisible()
  await page.locator('.board').getByRole('slider').nth(3).press('ArrowRight')
  await click(page,'找到我的器遇')
  await institution(page).selectOption('纽约大都会艺术博物馆')
  await expect(page.locator('.photo')).toContainText('馆藏图片暂不可用')
  const href = await page.getByRole('article').getByRole('link',{name:'查看馆藏原文'}).getAttribute('href')
  const selected = scopes.海外馆藏.find(a => a.sourceUrl === href)!
  await expect(page.locator('article .credit')).toContainText(selected.objectNumber)
  const labels = await recordLabels(page)
  await save(page)
  expect(labels.join('')).toContain('二维轮廓')
  expect(labels.join('')).toContain('馆藏图片暂不可用')
  expect(labels.join('')).not.toContain('CC0')
})

for (const [width,height] of [[360,800],[390,844],[768,1024],[844,390],[1440,900]]) {
  test.describe(width+'×'+height, () => {
    const mobile = width < 1000
    test.use({ viewport: {width,height}, hasTouch: mobile, isMobile: mobile })
    test('QY-03/10 布局、手势和主操作', async ({page}) => {
      await fits(page)
      await click(page,'开始捏一只瓶')
      await fits(page)
      const point = page.locator('.board').getByRole('slider').nth(2)
      const rect = (await point.boundingBox())!
      expect(Math.min(rect.width,rect.height)).toBeGreaterThanOrEqual(44)
      if (mobile) {
        const cdp = await page.context().newCDPSession(page)
        const drag = async (element: Locator, dx: number, dy: number, cancel = false) => {
          const {x,y} = await center(element)
          await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
          await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy}]})
          await cdp.send('Input.dispatchTouchEvent',{type:cancel?'touchCancel':'touchEnd',touchPoints:[]})
        }
        const radius = await value(point)
        await drag(point,28,0,true)
        await expect(point).not.toHaveAttribute('aria-valuenow',radius!)
        await click(page,'撤销')
        expect(await value(point)).toBe(radius)
        await drag(point,-20,0)
        await expect(point).not.toHaveAttribute('aria-valuenow',radius!)
        const canvas = page.locator('canvas')
        const before = await canvas.screenshot()
        await drag(canvas,55,50)
        const rotated = await canvas.screenshot()
        expect(rotated.equals(before)).toBe(false)
        if (width === 390) {
          const {x,y} = await center(canvas)
          const pair = (dx: number) => [{x:x-dx,y},{x:x+dx,y}]
          await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pair(40)})
          await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:pair(60)})
          await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
          expect((await canvas.screenshot()).equals(rotated)).toBe(false)
          await click(page,'回正视角')
          const scroll = () => page.evaluate(() => scrollY)
          const top = await scroll()
          await drag(page.locator('.board'),0,-100)
          await expect.poll(scroll).toBeGreaterThan(top)
        }
        if (width === 360) {
          await click(page,'自由捏塑')
          const path = page.locator('.board path').last()
          const before = await path.getAttribute('d')
          await drag(page.locator('.board .free'),95,-56)
          await expect(path).not.toHaveAttribute('d',before!)
          await click(page,'撤销')
          await expect(path).toHaveAttribute('d',before!)
          await click(page,'重做')
          await expect(path).not.toHaveAttribute('d',before!)
        }
      } else await point.press('ArrowRight')
      await page.screenshot({fullPage:true,path:test.info().outputPath('editor.png')})
      await click(page,'找到我的器遇')
      await expect(page.getByRole('article')).toBeVisible()
      await fits(page)
      await page.screenshot({fullPage:true,path:test.info().outputPath('result.png')})
      for (const name of ['国内馆藏','海外馆藏']) {
        await scopeButton(page,name).click()
        await fits(page)
      }
      if (width === 390) {
        await page.evaluate(() => { navigator.canShare = () => false })
        await save(page)
      }
      await click(page,'继续塑形')
      await expect(page.getByRole('heading',{name:'塑形'})).toBeVisible()
      if (width === 360) {
        await page.getByRole('button',{name:/馆藏图鉴/}).click()
        await expect(page.getByRole('dialog')).toBeVisible()
        await institution(page).selectOption('北京故宫')
        await expect(page.locator('.gallery-grid strong')).toHaveCount(groups(catalog).北京故宫.length)
      }
    })
    if (mobile) {
      test('触屏图鉴按馆方条目检索实物，列表与详情无横向溢出', async ({page}) => {
        await page.getByRole('button',{name:/馆藏图鉴/}).tap()
        const dialog = page.getByRole('dialog')
        await expect(dialog).toBeVisible()
        const checkWidth = async () => expect(await dialog.evaluate(el =>
          [el,...el.querySelectorAll('.gallery-filters,.gallery-grid,.gallery-detail')]
            .every(node => node.scrollWidth <= node.clientWidth))).toBe(true)
        await checkWidth()
        const sample = catalog.find(a => a.id.startsWith('cn-'))!
        await institution(page).selectOption(museum(sample))
        const query = dialog.getByLabel('搜索馆藏')
        await query.fill(sample.objectNumber)
        const card = dialog.locator('.gallery-grid strong')
        await expect(card).toHaveText([sample.titleZh])
        await card.tap()
        await expect(dialog.locator('.gallery-detail img')).toHaveAttribute('src',imageURL(sample))
        await checkWidth()
        await expect(button(page,'下一件')).toBeDisabled()
        await page.screenshot({path:test.info().outputPath('domestic.png')})
        await button(page,'返回图鉴').tap()
        await expect(query).toHaveValue(sample.objectNumber)
        await button(page,'关闭图鉴').tap()
        await expect(dialog).toBeHidden()
      })
    }
  })
}

const fourMuseums = {国博:'中国国家博物馆',上博:'上海博物馆',南博:'南京博物院',景博:'景德镇中国陶瓷博物馆'}

test('四馆简称只命中本馆，叠加馆别和参与方式继续筛选', async ({page}) => {
  await page.getByRole('button',{name:/馆藏图鉴/}).click()
  const search = page.getByLabel('搜索馆藏')
  const cards = page.locator('.gallery-grid strong')
  for (const [short,name] of Object.entries(fourMuseums)) {
    const items = catalog.filter(a => a.museum === name)
    expect(items.length).toBeGreaterThan(0)
    await search.fill(short)
    await expect(cards).toHaveText(items.map(a => a.titleZh))
    await filterScope(page,name,items.length)
    await search.fill(short+' 轮廓匹配')
    await expect(cards).toHaveText(items.filter(a => 'profile' in a).map(a => a.titleZh))
    await search.fill(short === '景博' ? '南博' : '景博')
    await expect(cards).toHaveCount(0)
    await click(page,'清除筛选')
  }
})

test('四馆实物详情核对宽高比、馆方原页、景博访谈与展览图版', async ({page}) => {
  await page.getByRole('button',{name:/馆藏图鉴/}).click()
  const detail = page.locator('.gallery-detail')
  const {景博,...official} = fourMuseums
  const samples = [
    ...Object.values(official).map(name => catalog.find(a => a.museum === name && !('profile' in a)
      && a.dimensions?.height && (a.dimensions.width || a.dimensions.diameter))!),
    ...['访谈','展览'].map(text => catalog.find(a => a.museum === 景博 && a.creditLine.includes(text))!),
  ]
  expect(new Set(samples.map(a => a.sourceUrl)).size).toBe(samples.length)
  for (const a of samples) {
    await page.getByLabel('搜索馆藏').fill(a.id)
    await page.locator('.gallery-grid strong').first().click()
    await expect(detail.locator('h2')).toHaveText(a.titleZh)
    await expect(detail.locator('.credit')).toContainText(a.museum+' · '+a.objectNumber)
    const img = detail.getByRole('img')
    await expect(img).toHaveAttribute('src',imageURL(a))
    await expect(img).not.toHaveAttribute('srcset',/.+/)
    await expect(button(page,'本机原图')).toHaveCount(0)
    await expect(img).toHaveAttribute('alt',a.titleZh)
    await img.evaluate((el: HTMLImageElement) => el.decode())
    await expect(detail.getByRole('link',{name:'查看原图'})).toHaveAttribute('href',a.fullImageUrl || a.imageSourceUrl)
    const name = a.museum === 景博 ? '查看资料来源' : '馆藏原页'
    await expect(detail.getByRole('link',{name})).toHaveAttribute('href',a.sourceUrl)
    if (a.museum === 景博) {
      await expect(detail).toContainText('资料来源 · '+a.creditLine)
      await expect(detail).not.toContainText('宽高比')
    } else {
      const d = a.dimensions!
      const ratio = Math.max(d.width ?? 0,d.diameter ?? 0)/d.height
      await expect(detail).toContainText('仅宽高比推荐')
      await expect(detail).toContainText('宽高比 '+ratio.toFixed(2)+'∶1')
    }
    await click(page,'返回图鉴')
  }
})

test('四馆本机原图优先显示，同时保留公开原图链接', async ({page}) => {
  const a = catalog.find(a => a.museum === fourMuseums.上博)!
  const file = a.id+'.jpg'
  const path = '/local-photos/'+file
  await page.route('**/local-photos/index.json', route => route.fulfill({json:[file]}))
  await page.route('**'+path, route => route.fulfill(testImage))
  await page.reload()
  await page.getByRole('button',{name:/馆藏图鉴/}).click()
  await page.getByLabel('搜索馆藏').fill(a.id)
  await page.locator('.gallery-grid strong').first().click()
  const detail = page.locator('.gallery-detail')
  const img = detail.getByRole('img')
  await expect(img).toHaveAttribute('src',imageURL(a))
  await expect(img).toHaveAttribute('srcset',path)
  expect(await img.evaluate(async (el: HTMLImageElement) => {
    await el.decode()
    return new URL(el.currentSrc).pathname
  })).toBe(path)
  await expect(detail.getByRole('link',{name:'查看原图'})).toHaveAttribute('href',a.fullImageUrl || a.imageSourceUrl)
  const opened = page.context().waitForEvent('page')
  await click(page,'本机原图')
  const photo = await opened
  await expect(photo).toHaveURL(path)
  await photo.close()
})

test('图鉴检索与逐件浏览，故事、原页和原图对应，关闭后保留作品', async ({page}) => {
  test.setTimeout(180000)
  await click(page,'开始捏一只瓶')
  const belly = page.locator('.board').getByRole('slider').nth(2)
  await belly.press('Shift+ArrowRight')
  const radius = await value(belly)
  await page.getByRole('button',{name:/馆藏图鉴/}).click()
  const dialog = page.getByRole('dialog')
  const cards = dialog.locator('.gallery-grid strong')
  const query = dialog.getByLabel('搜索馆藏')
  await expect(dialog.locator('.gallery-count')).toContainText('图鉴共 '+catalog.length+' 件，其中 '+collection.length+' 件参与轮廓匹配')
  for (const [name, items] of Object.entries(groups(catalog))) {
    await filterScope(page,name,items.length)
    await expect(cards).toHaveCount(items.length)
    expect((await cards.allTextContents()).sort()).toEqual(items.map(a => a.titleZh).sort())
  }
  await filterScope(page,'全部',catalog.length)
  const first = collection.find(a => a.id === '42190')!
  await dialog.getByLabel('器形家族').selectOption(first.shape)
  expect((await cards.allTextContents()).sort()).toEqual(catalog.filter(a => a.shape===first.shape).map(a=>a.titleZh).sort())
  await query.fill(first.objectNumber)
  await expect(cards).toHaveText([first.titleZh])
  await query.fill('不存在的器物')
  await click(page,'清除筛选')
  await expect(cards).toHaveCount(catalog.length)
  const titles = await cards.allTextContents()
  await cards.first().click()
  const unseen = new Map(catalog.map(a => [a.id,a]))
  expect(unseen.size).toBe(catalog.length)
  const detail = dialog.locator('.gallery-detail')
  for (const [i,title] of titles.entries()) {
    const a = catalog[i]
    const row = await detail.evaluate(async el => {
      const img = el.querySelector('img')!
      if (img.getAttribute('src')?.startsWith('./')) await img.decode()
      const story = el.querySelector<HTMLElement>('.artifact-story')!
      return {
        title: el.querySelector('h2')!.innerText,
        text: (el as HTMLElement).innerText,
        credit: el.querySelector<HTMLElement>('.credit')!.innerText,
        visible: !!story.offsetHeight && !!story.offsetWidth,
        story: story.innerText,
        label: story.getAttribute('aria-label'),
        links: Array.from(el.querySelectorAll('a'), a => a.getAttribute('href')),
        image: [img.getAttribute('src'), img.alt, img.referrerPolicy],
      }
    })
    expect(unseen.delete(a.id)).toBe(true)
    expect(row.credit).toContain(a.objectNumber)
    expect(row.title).toBe(title)
    expect(row.title).toBe(a.titleZh)
    expect(row.credit).toContain(museum(a))
    expect(row.text).toContain(a.periodZh)
    expect(row.text).toContain(a.mediumZh)
    const story = 'detail' in a ? a : stories[a.id as keyof typeof stories]
    expect(row.label).toBe(a.titleZh+'的故事')
    expect(row.visible).toBe(true)
    expect(row.story).toContain(story.detail)
    expect(row.story).toContain(story.history)
    if ('note' in story && story.note) expect(row.story).toContain(story.note)
    expect(story.significance).toBeTruthy()
    expect(row.story).toContain(story.significance)
    expect(row.links).toEqual([...(a.photoPage ? [a.photoPage] : []),a.sourceUrl,a.fullImageUrl || a.imageSourceUrl])
    expect(row.text).toContain('查看原图')
    expect(row.image).toEqual([imageURL(a),a.titleZh,'no-referrer'])
    if (i === 0) await click(page,'下一件')
    else await page.keyboard.press('ArrowRight')
  }
  expect(unseen.size).toBe(0)
  await expect(dialog.locator('h2')).toHaveText(titles[0])
  await click(page,'上一件')
  await expect(dialog.locator('h2')).toHaveText(titles.at(-1)!)
  await page.keyboard.press('Escape')
  await expect(query).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  expect(await value(belly)).toBe(radius)
})

test.describe('手机分享', () => {
  test.use({ viewport:{width:390,height:844}, hasTouch:true, isMobile:true })
  test('QY-09 分享 PNG，取消后不报错、不重复下载', async ({page}) => {
    await button(page,'开始捏一只瓶').tap()
    await button(page,'找到我的器遇').tap()
    const downloads: string[] = []
    page.on('download',file => downloads.push(file.suggestedFilename()))
    const shared: string[] = []
    await page.exposeFunction('recordShare',(file: string) => shared.push(file))
    await page.evaluate(() => {
      navigator.canShare = () => true
      navigator.share = async (data) => {
        const file = data!.files![0]
        const image = await createImageBitmap(file)
        await Reflect.get(window,'recordShare')([file.type,image.width,image.height].join(' '))
        throw new DOMException('取消','AbortError')
      }
    })
    await button(page,'保存纪念卡').tap()
    await expect.poll(() => shared).toEqual(['image/png 1080 1440'])
    await expect(button(page,'保存纪念卡')).toBeEnabled()
    await expect(page.getByRole('alert')).toHaveCount(0)
    expect(downloads).toEqual([])
  })
})
