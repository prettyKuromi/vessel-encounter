import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const read = name => JSON.parse(readFileSync(new URL('../src/data/' + name + '.json', import.meta.url)))
const stories = read('stories')
const aliases = read('aliases')
const matching = read('artifacts')
const items = [...matching, ...read('gallery')]
const ratioOnly = i => !i.profile && i.dimensions?.height > 0 && (i.dimensions.width > 0 || i.dimensions.diameter > 0)
const ratioCount = items.filter(ratioOnly).length
const names = new Map([
  ['The Metropolitan Museum of Art', '大都会艺术博物馆（美国）'],
  ['克利夫兰艺术博物馆', '克利夫兰艺术博物馆（美国）'],
  ['大英博物馆（英国）', '大英博物馆（英国）'],
  ['故宫博物院（北京）', '故宫博物院（北京）'],
])
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const rows = items.map(i => {
  const story = stories[i.id] ?? i
  const museum = escape(names.get(i.museum) ?? i.museum)
  return `<tr data-museum="${museum}" data-alias="${escape(aliases[i.museum] ?? '')}" data-region="${/^(dpm|cn|nmc)-/.test(i.id) ? 'domestic' : 'abroad'}" data-jdz="${+i.jingdezhen}">
    <td><details><summary>${escape(i.titleZh)}</summary>
    <a href="${escape(i.fullImageUrl || i.imageSourceUrl)}" target="_blank" rel="noreferrer"><img loading="lazy" referrerpolicy="no-referrer" alt="${escape(i.titleZh)}" src="${escape(i.imageSourceUrl)}"></a>
    ${i.photoPage ? '<a href="' + escape(i.photoPage) + '" target="_blank" rel="noreferrer">' + escape(i.creditLine) + '</a>' : ''}
    ${i.photoNote ? '<p>' + escape(i.photoNote) + '</p>' : ''}
    <div>${escape(i.shape)} · ${escape(i.mediumZh)}</div>
    <p><b>看器</b>　${escape(story.detail)}</p><p><b>背景</b>　${escape(story.history)}</p>
    ${i.id.startsWith('bm-') && i.objectNumber !== 'PDF ' + i.id.slice(3).toUpperCase() ? '<p>导览原号 PDF ' + escape(i.id.slice(3).toUpperCase()) + '</p>' : ''}
    ${story.significance ? '<p><b>用途与意义</b>　' + escape(story.significance) + '</p>' : ''}
    ${story.note ? '<p>' + escape(story.note) + '</p>' : ''}
    <a href="${escape(i.sourceUrl)}" target="_blank" rel="noopener">${i.id.startsWith('cn-jdz-') ? '资料来源 · ' + escape(i.creditLine) : '查看馆方资料'} ↗</a>
    <a href="${escape(i.fullImageUrl || i.imageSourceUrl)}" target="_blank" rel="noreferrer">查看原图 ↗</a></details></td>
    <td>${escape(i.periodZh)}</td><td>${museum}<br><span>${escape(i.objectNumber)}</span></td>
    <td>${i.profile ? '轮廓匹配' : ratioOnly(i) ? '仅宽高比推荐' : '仅图鉴'}${i.jingdezhen ? '<small>景德镇</small>' : ''}</td></tr>`
}).join('\n')

const html = `<!doctype html>
<html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>器遇 · 中国陶瓷馆藏目录</title>
<style>
*{box-sizing:border-box}
body{margin:0 auto;padding:5vw 4vw;max-width:1250px;background:#faf7ef;color:#302e26;font:15px/1.7 system-ui,sans-serif}
body,select,output{font-variant-numeric:lining-nums tabular-nums}
img{display:block;max-width:100%;height:240px;object-fit:contain;margin:12px auto}
h1,summary{font-family:"Songti SC",SimSun,serif}
h1{font-size:clamp(24px,4vw,40px);letter-spacing:.05em;margin:0}
p{margin:.6em 0}
header p,span,th{color:#6c665b;font-size:14px}
form{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:28px 0 14px}
input,select,button{font:inherit;color:inherit;accent-color:#235d54}
input[type=search],select,button{padding:8px 12px;border:1px solid #ccc5b6;background:transparent;border-radius:5px}
input[type=search]{flex:1;min-width:200px}
button,summary,label,select{cursor:pointer}
button:hover,tr:hover{background:#f2ede1}
output,a,summary{color:#215c52}
output{font-weight:600}
table{border-collapse:collapse;width:100%;text-align:left;border-top:2px solid #215c52}
th,td{border-bottom:1px solid #ddd6c9;padding:14px 8px;vertical-align:top}
td:first-child{width:39%}td:nth-child(2){width:24%}
summary{font-size:18px;font-weight:bold}
details[open] summary{margin-bottom:10px}
small{display:block;color:#994325}
@media(max-width:760px){
form{gap:10px;margin-top:18px}
input[type=search],select{width:100%;font-size:16px}
output{margin-left:auto}
thead{display:none}
tr:not([hidden]){display:grid;grid-template-columns:1fr auto;padding:14px 0;border-bottom:1px solid #ddd6c9}
td:nth-child(n){border:0;width:auto;padding:2px 0}
td:nth-child(-n+2){grid-column:1/-1}
td:last-child{text-align:right}
}
</style>
<header><h1>器遇 · 中国陶瓷馆藏目录</h1>
<p>共收录 ${items.length} 件，其中 ${matching.length} 件参与轮廓匹配，${ratioCount} 件仅参与宽高比推荐，${items.length - matching.length - ratioCount} 件仅供图鉴查阅。实物照片需联网查看。</p>
<p>海外指收藏地，景德镇按制瓷或制胎地标记。点击器名展开中文展签。官网条目号和图版号用于定位资料。</p></header>
<form>
<input type="search" aria-label="搜索" placeholder="搜索器名、年代、馆号或展签">
<select aria-label="收藏机构"><option value="">全部馆藏</option><option value="domestic">国内馆藏</option><option value="abroad">海外馆藏</option>
${Array.from(new Set(items.map(i => names.get(i.museum) ?? i.museum)), name => '<option>' + escape(name) + '</option>').join('')}</select>
<label><input type="checkbox"> 仅景德镇</label>
<button type="reset">重置</button><output aria-live="polite"></output></form>
<table><thead><tr><th>器名与展签</th><th>年代</th><th>收藏机构与编号</th><th>器遇收录</th></tr></thead>
<tbody>${rows}</tbody></table>
<script>
const form = document.querySelector('form')
const [search, museum, jdz, , count] = form.elements
const normalize = s => s.toLowerCase().replace(/\\s/g, '').replace(/pdf,?([ab]?)\\.?/g, 'pdf$1')
const entries = Array.from(document.querySelectorAll('tbody tr'), row =>
  [row, normalize(row.dataset.alias + ' ' + row.textContent), normalize(row.querySelector('span').textContent)])
const numbers = new Set(entries.map(entry => entry[2]))
const aliases = new Set(entries.map(([row]) => row.dataset.alias).filter(Boolean))
function filter() {
  const query = normalize(search.value)
  const terms = search.value.trim().split(/\\s+/).map(normalize)
  const exact = numbers.has(query)
  let n = 0
  for (const [row, text, number] of entries) {
    const place = row.dataset.museum
    const selected = !museum.value || place === museum.value || row.dataset.region === museum.value
    const match = exact ? number === query : terms.every(term =>
      aliases.has(term) ? row.dataset.alias === term : text.includes(term))
    row.hidden = !selected || (jdz.checked && row.dataset.jdz !== '1') || !match
    if (!row.hidden) n++
  }
  count.value = n ? n + ' 条' : '无匹配记录'
}
form.oninput = filter
form.onreset = () => setTimeout(filter, 0)
form.onsubmit = event => event.preventDefault()
filter()
</script></html>`
const target = process.argv[2] ?? 'catalog.html'
mkdirSync(dirname(target), { recursive: true })
writeFileSync(target, html)
