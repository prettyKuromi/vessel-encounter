# 纽约大都会艺术博物馆藏景德镇瓷器

本批新增 68 件。仅采用 [The Met 馆藏 API](https://metmuseum.github.io/) 的对象记录中 `culture` 为 China、`medium` 明记 Jingdezhen、`isPublicDomain` 为 true 的作品。景德镇是馆方的窑系归属，不能据此确定作坊、使用者或发掘地点。照片和基本数据依据 [The Met Open Access](https://www.metmuseum.org/hubs/open-access) 的 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 条款使用。

[原始标注与来源](scripts/jingdezhen.json) 逐件列出官网对象页、原图和小图链接，`objectNumber` 对应馆藏号 `accessionNumber`。本地 JPEG 为 `primaryImageSmall` 原始字节，以 SHA-256 留档。馆方接口可能临时限流，离线核验可直接使用本地文件。

[中文展签](src/data/jingdezhen-stories.json) 的颜色、工艺、器名、尺寸、年代与入藏信息依据馆方对象记录，器形观察参照照片，中文名为本项目编写。黑白照片的釉色据文字记录。流传年份取自 `creditLine`，与 `accessionYear` 不同处另列登记年份，不能把这些年份当作烧造年代。46746 的英文年号括注有疑义，中文采用该记录的十七世纪末。官网可能更新，未逐条取得网页上的扩展递藏段落。

在等比例高 200 像素的参考图上选择口沿、颈、肩、腹、足的轮廓转折，补点至每件至少 16 行。映回原图后在参考坐标约 ±4 像素内按横向色差辅助定位两侧边界，逐件核对[轮廓叠线图](scripts/jingdezhen-review.jpg)。开口取左右端点附近的宽度，足底避开阴影和托座，带盖的 46746、50026 以器身为准。45923、46918、48591、51223 等足部受托座遮挡，47366 的拍摄角度稍高。轮廓为正面近似，不能当作三维实测结果。

| 馆方对象页 | 馆藏号 | 器形 | 入藏记录与照片 |
| --- | --- | --- | --- |
| [42208 黑釉扁腹瓶](https://www.metmuseum.org/art/collection/search/42208) | 14.40.34 | 扁腹 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/DP-14605-099.jpg) |
| [42251 红地彩绘花卉纹花觚](https://www.metmuseum.org/art/collection/search/42251) | 14.40.232 | 花觚 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/DP-14605-049.jpg) |
| [42417 黄釉丰肩罐](https://www.metmuseum.org/art/collection/search/42417) | 66.206.6 | 圆肩 | [Gift of Edwin C. Vogel, 1966](https://images.metmuseum.org/CRDImages/as/web-large/66_206_6.jpg) |
| [42425 豇豆红釉撇口柳叶瓶](https://www.metmuseum.org/art/collection/search/42425) | 66.206.8 | 柳叶 | [Gift of Edwin C. Vogel, 1966](https://images.metmuseum.org/CRDImages/as/web-large/66_206_8.jpg) |
| [42428 豇豆红釉小柳叶瓶](https://www.metmuseum.org/art/collection/search/42428) | 66.206.7 | 柳叶 | [Gift of Edwin C. Vogel, 1966](https://images.metmuseum.org/CRDImages/as/web-large/66_206_7_186313.jpg) |
| [42479 青白釉小罐](https://www.metmuseum.org/art/collection/search/42479) | 26.292.47 | 鼓腹 | [Gift of Mrs. Samuel T. Peters, 1926](https://images.metmuseum.org/CRDImages/as/web-large/ASA212.jpg) |
| [42490 青花莲池图瓶](https://www.metmuseum.org/art/collection/search/42490) | 1991.253.33 | 梨形 | [Gift of Stanley Herzman, in memory of Adele Herzman, 1991](https://images.metmuseum.org/CRDImages/as/web-large/1991_253_33.jpg) |
| [45882 开片绿釉罐](https://www.metmuseum.org/art/collection/search/45882) | 14.40.338 | 圆肩 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/LC-14_40_338_whs-002.jpg) |
| [45938 绿釉梨形瓶](https://www.metmuseum.org/art/collection/search/45938) | 91.1.425 | 梨形 | [Edward C. Moore Collection, Bequest of Edward C. Moore, 1891](https://images.metmuseum.org/CRDImages/as/web-large/91_1_425_S1_sf.jpg) |
| [46003 刻龙纹长颈梨形瓶](https://www.metmuseum.org/art/collection/search/46003) | 14.40.151 | 梨形 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/20792.jpg) |
| [46024 蓝地浮雕龙纹瓶](https://www.metmuseum.org/art/collection/search/46024) | 79.2.364 | 梨形 | [Purchase by subscription, 1879](https://images.metmuseum.org/CRDImages/as/web-large/79_2_364_O1_sf.jpg) |
| [46057 青花缠枝莲葫芦瓶](https://www.metmuseum.org/art/collection/search/46057) | 14.40.266 | 葫芦 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/20601.jpg) |
| [46059 釉上彩莲花纹大瓶](https://www.metmuseum.org/art/collection/search/46059) | 14.40.164 | 高肩 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/14_40_164_O1.jpg) |
| [46146 黄釉束颈圆腹瓶](https://www.metmuseum.org/art/collection/search/46146) | 14.40.326 | 圆腹 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/LC-14_40_326_whs-002.jpg) |
| [46163 牛血红釉白口瓶](https://www.metmuseum.org/art/collection/search/46163) | 14.40.412 | 高肩 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/14_40_412_O1_sf.jpg) |
| [46435 黄釉蒜头口瓶](https://www.metmuseum.org/art/collection/search/46435) | 17.120.162 | 圆腹 | [Mr. and Mrs. Isaac D. Fletcher Collection, Bequest of Isaac D. Fletcher, 1917](https://images.metmuseum.org/CRDImages/as/web-large/36698.jpg) |
| [46530 蓝釉球腹瓶](https://www.metmuseum.org/art/collection/search/46530) | 14.40.18 | 圆腹 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/14_40_18_O1.jpg) |
| [46547 黄褐釉长颈瓶](https://www.metmuseum.org/art/collection/search/46547) | 14.40.175 | 圆腹 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/LC-14_40_175_whs-002.jpg) |
| [46559 透明釉刻花梨形瓶](https://www.metmuseum.org/art/collection/search/46559) | 14.40.153 | 梨形 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/20817.jpg) |
| [46563 铜红釉直颈小瓶](https://www.metmuseum.org/art/collection/search/46563) | 14.40.127 | 圆腹 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/LC-14_40_127_whs-002.jpg) |
| [46564 铜红釉撇口圆腹瓶](https://www.metmuseum.org/art/collection/search/46564) | 14.40.125 | 圆腹 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/LC-14_40_125_whs-002.jpg) |
| [46565 铜红釉深腹瓶](https://www.metmuseum.org/art/collection/search/46565) | 14.40.105 | 高肩 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/LC-14_40_105_whs-002.jpg) |
| [46679 黑釉撇口梨形瓶](https://www.metmuseum.org/art/collection/search/46679) | 91.1.419 | 梨形 | [Edward C. Moore Collection, Bequest of Edward C. Moore, 1891](https://images.metmuseum.org/CRDImages/as/web-large/LC-91_1_419_whs-002.jpg) |
| [46840 白釉开片浮雕瓶](https://www.metmuseum.org/art/collection/search/46840) | 79.2.492 | 高肩 | [Purchase by subscription, 1879](https://images.metmuseum.org/CRDImages/as/web-large/79_2_492_S1_sf.jpg) |
| [46918 开片绿釉葫芦瓶](https://www.metmuseum.org/art/collection/search/46918) | 14.40.341 | 葫芦 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/LC-14_40_341_whs-002.jpg) |
| [47234 褐斑釉宽口瓶](https://www.metmuseum.org/art/collection/search/47234) | 79.2.1348 | 鼓腹 | [Purchase by subscription, 1879](https://images.metmuseum.org/CRDImages/as/web-large/79_2_1348_S1_sf.jpg) |
| [47350 黄釉开片折肩瓶](https://www.metmuseum.org/art/collection/search/47350) | 79.2.813 | 折肩 | [Purchase by subscription, 1879](https://images.metmuseum.org/CRDImages/as/web-large/29428.jpg) |
| [47407 开片釉长卵形瓶](https://www.metmuseum.org/art/collection/search/47407) | 29.100.292 | 卵形 | [H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929](https://images.metmuseum.org/CRDImages/as/web-large/LC-29_100_292_whs-002.jpg) |
| [47497 青花花卉纹葫芦瓶](https://www.metmuseum.org/art/collection/search/47497) | 79.2.370 | 葫芦 | [Purchase by subscription, 1879](https://images.metmuseum.org/CRDImages/as/web-large/28244.jpg) |
| [47633 透明釉浮雕长颈瓶](https://www.metmuseum.org/art/collection/search/47633) | 14.40.136 | 圆腹 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/LC-14_40_136_whs-002.jpg) |
| [48305 浮雕龙纹长颈瓶](https://www.metmuseum.org/art/collection/search/48305) | 65.86.50 | 圆腹 | [Alfred W. Hoyt Collection, Bequest of Rosina H. Hoppin, 1965](https://images.metmuseum.org/CRDImages/as/web-large/LC-65_86_50_whs-002.jpg) |
| [48343 黄釉开片小葫芦瓶](https://www.metmuseum.org/art/collection/search/48343) | 65.86.47 | 葫芦 | [Alfred W. Hoyt Collection, Bequest of Rosina H. Hoppin, 1965](https://images.metmuseum.org/CRDImages/as/web-large/LC-65_86_47_whs-002.jpg) |
| [48516 乳白釉刻花葫芦瓶](https://www.metmuseum.org/art/collection/search/48516) | 29.100.253 | 葫芦 | [H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929](https://images.metmuseum.org/CRDImages/as/web-large/75851.jpg) |
| [48591 牛血红釉束足瓶](https://www.metmuseum.org/art/collection/search/48591) | 66.206.1 | 高肩 | [Gift of Edwin C. Vogel, 1966](https://images.metmuseum.org/CRDImages/as/web-large/66_206_1_O1.jpg) |
| [48602 绿釉直颈圆腹瓶](https://www.metmuseum.org/art/collection/search/48602) | 79.2.126 | 圆腹 | [Purchase by subscription, 1879](https://images.metmuseum.org/CRDImages/as/web-large/79_2_126_O1_sf.jpg) |
| [48624 堆彩花卉纹葫芦瓶](https://www.metmuseum.org/art/collection/search/48624) | 39.65.14a, b | 葫芦 | [Bequest of Jacob Ruppert, 1939](https://images.metmuseum.org/CRDImages/as/web-large/118152.jpg) |
| [48635 乌金釉描金长颈瓶](https://www.metmuseum.org/art/collection/search/48635) | 14.40.23 | 圆腹 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/LC-14_40_23_whs-002.jpg) |
| [48686 软质瓷葫芦瓶](https://www.metmuseum.org/art/collection/search/48686) | 29.100.251 | 葫芦 | [H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929](https://images.metmuseum.org/CRDImages/as/web-large/75840.jpg) |
| [49836 刻龙纹梅瓶](https://www.metmuseum.org/art/collection/search/49836) | 79.2.509 | 梅瓶 | [Purchase by subscription, 1879](https://images.metmuseum.org/CRDImages/as/web-large/79_2_509_O1_sf.jpg) |
| [50026 青花分瓣葫芦瓶](https://www.metmuseum.org/art/collection/search/50026) | 79.2.1080 | 葫芦 | [Purchase by subscription, 1879](https://images.metmuseum.org/CRDImages/as/web-large/28894.jpg) |
| [50463 青花缠枝莲长颈瓶](https://www.metmuseum.org/art/collection/search/50463) | 67.43.3 | 梨形 | [Gift of Paul E. Manheim, 1967](https://images.metmuseum.org/CRDImages/as/web-large/67_43_3_S1_sf.jpg) |
| [50735 洒蓝釉筒腹瓶](https://www.metmuseum.org/art/collection/search/50735) | 65.86.48 | 筒腹 | [Alfred W. Hoyt Collection, Bequest of Rosina H. Hoppin, 1965](https://images.metmuseum.org/CRDImages/as/web-large/65_86_48_182517.jpg) |
| [50944 青花龙纹梅瓶](https://www.metmuseum.org/art/collection/search/50944) | 79.2.368 | 梅瓶 | [Purchase by subscription, 1879](https://images.metmuseum.org/CRDImages/as/web-large/28164.jpg) |
| [51223 豇豆红釉细足瓶](https://www.metmuseum.org/art/collection/search/51223) | 91.1.417 | 柳叶 | [Edward C. Moore Collection, Bequest of Edward C. Moore, 1891](https://images.metmuseum.org/CRDImages/as/web-large/34679.jpg) |
| [52019 月白釉撇足小瓶](https://www.metmuseum.org/art/collection/search/52019) | 14.40.29 | 高肩 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/20987.jpg) |
| [52026 铜红釉敞口瓶](https://www.metmuseum.org/art/collection/search/52026) | 14.40.115 | 高肩 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/20871.jpg) |
| [52049 豇豆红釉微型柳叶瓶](https://www.metmuseum.org/art/collection/search/52049) | 14.40.372 | 柳叶 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/DP307773.jpg) |
| [52711 釉里红龙纹小瓶](https://www.metmuseum.org/art/collection/search/52711) | 19.95.2 | 束腰 | [Rogers Fund, 1919](https://images.metmuseum.org/CRDImages/as/web-large/19_95_2_O2_sf.jpg) |
| [52906 浮雕莲池图瓶](https://www.metmuseum.org/art/collection/search/52906) | 24.80.275 | 梨形 | [Bequest of Mary Clark Thompson, 1923](https://images.metmuseum.org/CRDImages/as/web-large/24_80_275_O1_sf.jpg) |
| [45923 胭脂粉釉瓶](https://www.metmuseum.org/art/collection/search/45923) | 14.40.109 | 高肩 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/14_40_109_S1_sf.jpg) |
| [45994 黄釉圆肩罐](https://www.metmuseum.org/art/collection/search/45994) | 91.1.364 | 圆肩 | [Edward C. Moore Collection, Bequest of Edward C. Moore, 1891](https://images.metmuseum.org/CRDImages/as/web-large/LC-91_1_364_whs-002.jpg) |
| [46029 孔雀蓝釉罐](https://www.metmuseum.org/art/collection/search/46029) | 17.120.147 | 鼓腹 | [Mr. and Mrs. Isaac D. Fletcher Collection, Bequest of Isaac D. Fletcher, 1917](https://images.metmuseum.org/CRDImages/as/web-large/17_120_147_O1_sf.jpg) |
| [46150 绿釉开片高罐](https://www.metmuseum.org/art/collection/search/46150) | 14.40.337 | 高肩 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/DP318741.jpg) |
| [46544 青花束颈小罐](https://www.metmuseum.org/art/collection/search/46544) | 14.40.352 | 束颈 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/LC-14_40_352_whs-003.jpg) |
| [46711 豇豆红釉扁圆罐](https://www.metmuseum.org/art/collection/search/46711) | 29.100.333 | 扁腹 | [H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929](https://images.metmuseum.org/CRDImages/as/web-large/76013.jpg) |
| [46746 紫褐釉康熙款罐](https://www.metmuseum.org/art/collection/search/46746) | 91.1.426a, b | 圆肩 | [Edward C. Moore Collection, Bequest of Edward C. Moore, 1891](https://images.metmuseum.org/CRDImages/as/web-large/91_1_426_S2_sf.jpg) |
| [46893 褐釉大口罐](https://www.metmuseum.org/art/collection/search/46893) | 29.100.273 | 高肩 | [H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929](https://images.metmuseum.org/CRDImages/as/web-large/76098.jpg) |
| [46920 开片绿釉束颈罐](https://www.metmuseum.org/art/collection/search/46920) | 14.40.345 | 束颈 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/LC-14_40_345_whs-002.jpg) |
| [46925 绿釉撇口罐](https://www.metmuseum.org/art/collection/search/46925) | 14.40.348 | 圆肩 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/LC-14_40_348_whs-002.jpg) |
| [46929 绿釉小口罐](https://www.metmuseum.org/art/collection/search/46929) | 14.40.342 | 鼓腹 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/LC-14_40_342_whs-001.jpg) |
| [46941 开片绿釉广腹罐](https://www.metmuseum.org/art/collection/search/46941) | 14.40.355 | 扁腹 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/LC-14_40_355_whs-002.jpg) |
| [46950 大开片釉罐](https://www.metmuseum.org/art/collection/search/46950) | 67.245.3 | 圆肩 | [Gift of Edwin C. Vogel, 1967](https://images.metmuseum.org/CRDImages/as/web-large/188267.jpg) |
| [46965 开片绿釉撇口小罐](https://www.metmuseum.org/art/collection/search/46965) | 14.40.349 | 鼓腹 | [Bequest of Benjamin Altman, 1913](https://images.metmuseum.org/CRDImages/as/web-large/LC-14_40_349_whs-002.jpg) |
| [47088 黑釉圆罐](https://www.metmuseum.org/art/collection/search/47088) | 29.100.276 | 圆腹 | [H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929](https://images.metmuseum.org/CRDImages/as/web-large/LC-29_100_276_whs-003.jpg) |
| [47366 青花玲珑罐](https://www.metmuseum.org/art/collection/search/47366) | 79.2.957 | 扁腹 | [Purchase by subscription, 1879](https://images.metmuseum.org/CRDImages/as/web-large/79_2_957_S2_sf.jpg) |
| [48639 牛血红釉束腰罐](https://www.metmuseum.org/art/collection/search/48639) | 91.1.387 | 束腰 | [Edward C. Moore Collection, Bequest of Edward C. Moore, 1891](https://images.metmuseum.org/CRDImages/as/web-large/13554.jpg) |
| [51187 道光款黄釉罐](https://www.metmuseum.org/art/collection/search/51187) | 79.2.1215 | 圆肩 | [Purchase by subscription, 1879](https://images.metmuseum.org/CRDImages/as/web-large/29692.jpg) |
| [53773 铁锈釉卵形罐](https://www.metmuseum.org/art/collection/search/53773) | 17.120.178 | 卵形 | [Mr. and Mrs. Isaac D. Fletcher Collection, Bequest of Isaac D. Fletcher, 1917](https://images.metmuseum.org/CRDImages/as/web-large/17_120_178_S1_sf.jpg) |
