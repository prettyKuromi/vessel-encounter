import {writeFileSync} from 'node:fs'
import artifacts from '../src/data/artifacts.json' with { type: 'json' }
import british from '../src/data/british.json' with { type: 'json' }
const text = '器遇你捏的瓶子，古人也过。塑形相我的作品真实馆藏轮廓重合度关于入一只青釉梅玉壶春式长颈圆腹月白陶土始起调色观察图对比其他艺似约0123456789%二维' + artifacts.map(a => a.titleZh).join('')
const subset = [...new Set(text + '北京故宫景德镇海外馆藏照片测绘大英博物馆英国展签图鉴' + british.map(a => a.titleZh + a.shape).join(''))].join('')
const css = await (await fetch('https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@600&text='+encodeURIComponent(subset),{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'}})).text()

for(const [name,url] of [['serif.woff2',css.match(/url\(([^)]+)\)/)[1]],['OFL.txt','https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/notoserifsc/OFL.txt']]){
 const res = await fetch(url)
 if(!res.ok) throw Error(res.status)
 writeFileSync('public/'+name,new Uint8Array(await res.arrayBuffer()))
}
