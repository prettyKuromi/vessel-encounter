# 《器遇》纽约大都会艺术博物馆首批展签取材说明

其他批次的取材依据见[分馆来源](ATTRIBUTION.md)。

[展签](src/data/stories.json)与[作品档案](src/data/artifacts.json)按大都会艺术博物馆对象 ID 对应。结果页和图鉴沿用档案里的官方链接。下表按此次核查的 44 件藏品列出入口，复核时还可用[馆藏清单](ATTRIBUTION.md)中的馆藏号交叉查询。

## 阅读与复核

- 「看器」结合馆方照片和英文馆藏页的标题、材质、尺寸、说明与款识撰写。色泽、形状和图案位置有部分取自观图，尺寸一律查 Dimensions。旧照片可能为黑白，釉色以 Medium 为准。
- 「流传」交叉核对 Artwork Details 下的 Provenance 与 Overview 中的 Credit Line。馆方的 Signatures, Inscriptions, and Markings、Exhibition History 和 References 分别提供款识、参展和出版线索。表中的展览与图录来自馆方所列记录，并未直接核阅纸本图录。
- 纽约、巴黎等地名对应递藏记录。景德镇等产地或窑系依据馆方分类。上述 44 条馆方记录均未载明实际使用者与出土地点，无法据此判断是否经考古出土。捐赠人、旧藏者、商号、基金及年款中出现的人名均不能证明实际使用。年份依赠与、遗赠或购藏记录书写，登记年份可能不同。
- 42229 的中英文馆藏页页首均标注 1713–22 年，中文详情「创作日期」列为 1662–1722 年，馆方说明则依据款识字形推测为 1678–88 年。不同字段的具体年代有出入，均属清康熙年间。随一组器物发现的描述也没有提供发掘地点。
- 46080 的「新紫」对应馆方说明中的 “new purple”。提及唐英是为了交代釉色背景，不能证明他本人制瓶或用瓶。
- 更换或增加藏品时，重查上述栏目，补写中文展签及下表，运行 `pnpm exec vitest run tests/unit/stories.test.ts`。测试核对档案对应、来源网址、流传年份和展签渲染，史实仍需人工核读。站点运行时无需请求馆方网站。

## 分件索引

| 馆方记录 | 可复核的细节 |
| --- | --- |
| [42190 青花凤纹梅瓶](https://www.metmuseum.org/art/collection/search/42190) | 万历六字款，2009 年明代艺术展，Garbáty 夫人纪念捐赠 |
| [42248 牛血红釉梅瓶](https://www.metmuseum.org/art/collection/search/42248) | 牛血红釉，器高 17.8 厘米 |
| [48267 磁州窑梅瓶](https://www.metmuseum.org/art/collection/search/48267) | Lai-Yuan & Co. 售予馆方，1986 年杜克大学展 |
| [48156 刻莲瓣纹玉壶春瓶](https://www.metmuseum.org/art/collection/search/48156) | Yamanaka & Co. 售予馆方，莲瓣刻纹 |
| [46566 长颈圆腹瓶](https://www.metmuseum.org/art/collection/search/46566) | 器高 10.8 厘米，颜色分界据照片 |
| [46080 蓝釉泛红长颈瓶](https://www.metmuseum.org/art/collection/search/46080) | 唐英与仿钧釉见描述，雍正底款见款识 |
| [51003 铜红釉瓶](https://www.metmuseum.org/art/collection/search/51003) | 四字宣德仿款 |
| [51011 茶叶末釉长颈瓶](https://www.metmuseum.org/art/collection/search/51011) | 成化六字篆书仿款 |
| [52017 蓝釉长颈瓶](https://www.metmuseum.org/art/collection/search/52017) | 2008 年朝鲜半岛屏风展 |
| [46673 豇豆红釉长颈瓶](https://www.metmuseum.org/art/collection/search/46673) | 青花康熙仿款 |
| [51041 月白釉暗花瓶](https://www.metmuseum.org/art/collection/search/51041) | 乾隆款与暗花，Kennedy 的出生地见递藏 |
| [48716 青花缠枝花卉纹瓶](https://www.metmuseum.org/art/collection/search/48716) | 1953 年奥特曼藏瓷图录第 16 页 |
| [42229 豇豆红釉弦纹瓶](https://www.metmuseum.org/art/collection/search/42229) | 宫廷馈赠推测见描述，博登遗藏第 255 号见递藏 |
| [42246 青釉莲瓣纹瓶](https://www.metmuseum.org/art/collection/search/42246) | 康熙款，莲瓣据照片 |
| [42424 浅蓝釉莲瓣纹瓶](https://www.metmuseum.org/art/collection/search/42424) | 底部蓝色六字款，Harkness 遗赠 |
| [45894 铜鎏金口牛血红釉瓶](https://www.metmuseum.org/art/collection/search/45894) | 铜鎏金口沿，器高 49.2 厘米 |
| [46546 绿釉开片撇口瓶](https://www.metmuseum.org/art/collection/search/46546) | 开片绿釉，撇口据照片 |
| [46665 褐斑釉长颈瓶](https://www.metmuseum.org/art/collection/search/46665) | 斑驳褐釉，Moore 遗赠 |
| [46796 磁州窑系绞纹长颈瓶](https://www.metmuseum.org/art/collection/search/46796) | 绞纹装饰，巴黎 Andre Portier 售予馆方 |
| [46957 绿釉开片短颈瓶](https://www.metmuseum.org/art/collection/search/46957) | 足径 5.1 厘米，口径 4.4 厘米 |
| [48580 铜红釉盘口瓶](https://www.metmuseum.org/art/collection/search/48580) | 1953 年奥特曼藏瓷图录第 22 页 |
| [48625 开片釉细颈瓶](https://www.metmuseum.org/art/collection/search/48625) | Rufus E. Moore 遗藏拍卖第 562 号 |
| [49914 青白釉短颈瓶](https://www.metmuseum.org/art/collection/search/49914) | 早期青白瓷的薄釉与淡色见描述 |
| [50884 黄釉开片盘口瓶](https://www.metmuseum.org/art/collection/search/50884) | 开片黄釉，盘口据照片 |
| [42200 青花蝴蝶纹瓶](https://www.metmuseum.org/art/collection/search/42200) | 蝴蝶寓意见描述，宣德仿款见款识 |
| [42241 黄釉葫芦瓶](https://www.metmuseum.org/art/collection/search/42241) | 黄釉，葫芦形见标题 |
| [42250 彩绘花卉纹花觚](https://www.metmuseum.org/art/collection/search/42250) | 透明釉上彩，留白据照片 |
| [42341 青花浮雕玉兰纹瓶](https://www.metmuseum.org/art/collection/search/42341) | 底款双圈，2011 年明遗民艺术展 |
| [42366 釉里红浮雕龙纹瓶](https://www.metmuseum.org/art/collection/search/42366) | 浮雕与釉里红，2010 年清代艺术展 |
| [46044 法华彩镂空仙人葫芦瓶](https://www.metmuseum.org/art/collection/search/46044) | 镂空法华彩，小洛克菲勒遗赠 |
| [47290 孔雀蓝釉葫芦瓶](https://www.metmuseum.org/art/collection/search/47290) | 蓝绿色釉，器高 14.6 厘米 |
| [47319 彩绘浮雕瓜蔓葫芦瓶](https://www.metmuseum.org/art/collection/search/47319) | 浮雕与釉上彩，瓜蔓见标题 |
| [47433 青花描金缠枝莲葫芦瓶](https://www.metmuseum.org/art/collection/search/47433) | 釉下青花与釉上金彩 |
| [47530 褐釉刻龙纹瓶](https://www.metmuseum.org/art/collection/search/47530) | 褐釉下刻纹，康熙青花六字底款 |
| [48284 青花卷草纹葫芦瓶](https://www.metmuseum.org/art/collection/search/48284) | 2020 年 Crossroads 展 |
| [51192 白釉刻花葫芦瓶](https://www.metmuseum.org/art/collection/search/51192) | 白釉刻花，软质瓷 |
| [46331 蓝釉刻龙纹瓶](https://www.metmuseum.org/art/collection/search/46331) | 青花万历仿款 |
| [46521 黄釉刻龙纹瓶](https://www.metmuseum.org/art/collection/search/46521) | 青花康熙底款 |
| [46932 红绿彩龙纹长颈瓶](https://www.metmuseum.org/art/collection/search/46932) | 青花宣德仿款 |
| [48566 孔雀蓝釉刻龙纹瓶](https://www.metmuseum.org/art/collection/search/48566) | 器高 42.5 厘米，直径 14 厘米，Converse 遗赠 |
| [50899 青花龙纹高足瓶](https://www.metmuseum.org/art/collection/search/50899) | 釉下青花，Stewart 遗赠 |
| [50938 青花刻龙纹长颈瓶](https://www.metmuseum.org/art/collection/search/50938) | 刻纹与青花，器高 52.1 厘米 |
| [46425 开片釉束腰瓶](https://www.metmuseum.org/art/collection/search/46425) | 开片釉，束腰据照片 |
| [48594 牛血红釉长颈瓶](https://www.metmuseum.org/art/collection/search/48594) | 1953 年奥特曼藏瓷图录第 22 页 |
