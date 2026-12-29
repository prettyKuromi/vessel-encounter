# 大英博物馆第 95 厅 · 景德镇瓷器选录

[src/data/british.json](src/data/british.json) 按大维德藏品编号收录 70 条，元代 4 条、明代 40 条、清代 26 条。每条均为景德镇瓷器。清宫瓷胎画珐琅在景德镇制胎、北京加彩，产地标记依据瓷胎。70 条都有实物照片。47 条可用侧面轮廓匹配，另 23 条仅按馆方尺寸比较比例。

## 查证方式

器名和赏析据大英博物馆[第 95 厅中国陶瓷大字版导览](https://www.britishmuseum.org/sites/default/files/2021-05/large_print_guide_room_95_chinese_ceramics.pdf)整理。中文题名为编者概括。编号以馆藏数据为准。下列五处保留旧导览号作为检索别名，内部 ID 保持不变。链接锚点取电子文件中该段说明的起始页。以下跨页条目的编号在后一页。

| 导览编号 | 说明页 |
| --- | --- |
| PDF A562 | 84–85 |
| PDF A696 | 85–86 |
| PDF A808 | 125–126 |
| PDF 827、PDF 828 | 128–129 |
| PDF 653 | 132–133 |
| PDF A840 | 150–151 |

## 照片、尺寸与测绘

[scripts/uk-photos.json](scripts/uk-photos.json) 以展品 ID 记录大英博物馆媒体库的预览图、放大图、藏品页与厘米尺寸。图片版权归大英博物馆受托人所有，页面在线引用馆方图片，未将照片打包分发。70 条记录对应 69 张不同的预览图，PDF 827 和 828 共用一张合影。预览图均已解码验证，放大图均由 Chrome 检查原始像素尺寸。离线或馆方链接失效时，图片可能无法显示。

数据交叉核对使用 [British Museum Collection Dataset v1.0](https://github.com/hayeah/british-museum-dataset/releases/tag/v1.0) 中的馆藏号、图像、尺寸、描述及馆员注释。数据集为第三方整理，网页与图片指向馆方。原始毫米数除以 10 转为厘米。宽度与直径分别保留，遇多个直径取最大值。PDF 601、688、784、797、795、579 只有高度，未补造宽度。这六件均有侧面轮廓。其余 64 件可用直径或最大宽度与器高比较。

[scripts/uk.json](scripts/uk.json) 在馆方预览图坐标系下保存 47 件人工测绘的逐行边界。沿器身选取 12 至 24 个高度，避开壶把、长流及耳部，按可见主体估计中轴和左右边缘。拍摄角度、对称化和遮挡会影响结果。扁壶、抱月瓶的轮廓只代表正面投影。俯视、器底视图、五峰笔架、扁长文具盒、长方盒及方形香盒仅作尺寸比较。组合照的取样位置写在 photoNote 中。墨梅碗左右与馆号的对应关系未确认，分别用两侧轮廓作同组参考。

## 导览编号勘误

按英文器名、图案、年代和馆藏照片核对。同号异物以馆方数据库描述区分，原导览号仍保存在展签注释中。

| 导览页 | 导览号 | 馆藏数据库 | 比对依据 |
| --- | --- | --- | --- |
| 87 | PDF A614 | [PDF A612](https://www.britishmuseum.org/collection/object/A_PDF-A-612) | 云形耳、扁圆身、花鸟纹抱月瓶。A614 为双鸟纹玉壶春瓶。 |
| 97 | PDF B697 | [PDF 697](https://www.britishmuseum.org/collection/object/A_PDF-697) | 万历十一子婴戏盘。B697 为宣德青花碗。 |
| 115 | PDF A784 | [PDF 784](https://www.britishmuseum.org/collection/object/A_PDF-784) | 双夔龙纹天字罐。A784 为清代花卉盘。 |
| 117 | PDF A797 | [PDF 797](https://www.britishmuseum.org/collection/object/A_PDF-797) | 山茶、蝴蝶及三色山石纹罐。A797 为清代鱼纹盘。 |
| 136 | PDF A386 | [PDF A836](https://www.britishmuseum.org/collection/object/A_PDF-A-836) | 荷塘、双鸭、鹡鸰，盘沿万寿无疆，康熙六旬庆典用盘。 |

## 单件与成组记录

- [大维德瓶，第 3 页](https://www.britishmuseum.org/sites/default/files/2021-05/large_print_guide_room_95_chinese_ceramics.pdf#page=3)的原文并列 PDF B613 and B614。两条按编号区分，铭文、象首耳、成对供奉和重聚等信息据两瓶合述。墨梅题诗碗 PDF 827 与 PDF 828 同理。PDF 815 十二月酒杯整套共用一号，合录一条。
- [成化鸡缸杯，第 114 页](https://www.britishmuseum.org/sites/default/files/2021-05/large_print_guide_room_95_chinese_ceramics.pdf#page=114)的编号与绘饰来自导览。[馆方 2024 年新闻稿第 3 页](https://www.britishmuseum.org/sites/default/files/2024-11/British_Museum_receive_%C2%A31bn_collection_gift_from_The_Sir_Percival_David_Foundation.pdf#page=3)称大维德藏品中一只鸡缸杯曾为成化皇帝盛酒。该段没有列号，无法单凭此文认定就是 PDF A748，亦无从确认皇帝亲自用杯。
- 具体流传记录包括 PDF 780 借展、墨梅诗碗购藏、PDF B510 所在批次的捐赠。其他条目按资料说明同类器用途、制作背景或窑址对照。订烧者、同类器使用者、同批物件的损伤均不直接推及单件。
- [英国慈善委员会 2025 年 3 月 31 日公告](https://www.gov.uk/government/news/1bn-gift-transfer-to-british-museum-given-green-light)说明，大维德基金会于 2024 年 11 月宣布拟永久捐赠中国陶瓷收藏，委员会随后书面许可修改基金会治理文件，以便永久转交大英博物馆。公告日期仅指监管许可，不能据此确定每件器物的入藏或产权交割日期。

