# 南京博物院图鉴数据

`src/data/nanjing5.json` 收录南京博物院官网 283 个典藏条目。按实物材质统计，瓷器 231 条，陶器及陶制模型、紫砂等 52 条。院方分类与实物材质有时不完全重合，例如[唐三彩双鱼瓶](https://www.njmuseum.com/zh/collectionDetails?id=433)列在瓷器检索结果里，本批按三彩釉陶计。另有两件日本制作的候选器物未计入中国陶瓷图鉴。

## 来源和对应关系

- 由[南京博物院典藏文物](https://www.njmuseum.com/zh/collectionList)的陶器、瓷器两类选取，使用网站列表的 `/api/collection/select` 和详情页的 `/api/collection/info/desc` 交叉核对。只收院方典藏记录，列表的 `exhibitSource` 为空，列表和详情的 `outExhibits` 均为 0。未采用展览宣传图片或展览参展单位名单。
- 每条 `sourceUrl` 可直达官网详情。编号沿用详情页查询参数 `id`，例如[悬鼓座](https://www.njmuseum.com/zh/collectionDetails?id=20375)对应 `cn-njm-20375`。该数字仅是网站条目号。馆方照片有的并列展示器物、盖子或多件同类器，仍按单条官网记录计算。
- `imageSourceUrl` 是详情数据的第一张图，统一为官网 HTTPS 地址，路径斜杠按浏览器方式处理。逐条比对标题、编号和首图，逐张解码、查看器物，并对原文件与解码后的 RGB 像素分别计算 SHA-256，均为 283 个不同值。原文件摘要存于 [照片核验清单](evidence/photos-v5.json)。图像由南京博物院官网提供，来源署名不代表获得转载许可。

## 文字与尺度

- 断代、题名、原始尺寸及旧藏记录以院方为据。例如[安成公主随葬梅瓶](https://www.njmuseum.com/zh/collectionDetails?id=405)、[带清宫纸签的弘治黄釉碗](https://www.njmuseum.com/zh/collectionDetails?id=121)、[吴江梅堰出土的江豚形陶壶](https://www.njmuseum.com/zh/collectionDetails?id=440)。只有题名或说明明确提及景德镇才标记 `jingdezhen`。
- 馆方不少条目仅提供年代、尺寸与照片。鉴赏文字据照片、题名及同院实物作比较，补充器类通常用途和图案含义。此类解读不等同于该器的出土记录或实际使用史。照片只见外壁时，器内题材以馆方题名或描述为据。
- 仅对明确标注厘米的资料记录尺寸。`note` 保留口径、底径和残高等细项。结构化高度优先用通高，残高不当作完整器高。瓶、壶等不把口径或足径当作整体宽度。缺少可靠宽度时可以只有高度。
