# 克利夫兰艺术博物馆中国瓷器

本批收录 117 件，43 件有景德镇依据。每件的馆方条目、原图和馆藏号见 `scripts/cleveland.json`。照片来自[馆方开放数据接口](https://openaccess-api.clevelandart.org/api/artworks/?culture=China&type=Ceramic&has_image=1&cc0=1&limit=1000) 的 `images.web.url`，仅保留 `share_license_status` 明示 CC0 的记录。授权范围见[馆方开放获取说明](https://www.clevelandart.org/open-access)。

## 标注与复核

从 161 张候选图中选择主体接近回转体、口足可辨的照片。主体相似的成对器物只取一件。通过图像边缘辅助确定器壁，人工选择口足、肩颈转折和受遮挡部位，逐件查看叠线并调整。每件保留 21 组原图像素坐标，依次为行号、左界和右界。为减小透视、阴影和局部装饰影响，左右界按估计中轴对称取值。耳、座、浮雕等可能超出线外，侧耳挡住的器壁参照上下相邻处估计。宽口器从口沿两侧取点。照片轮廓只用于形状比较，不能还原实物三维尺寸。

[叠线复核图](scripts/cleveland-review.jpg) 每格左上角先列候选序号，再列馆方数字 ID。检查时核对过每件的 21 行互异，标注高度均超过图高的 47%。这一比例仅描述本批照片。

## 年代与流传

中文名和看器说明依据馆方题名、工艺、说明及图像编写。年代优先参照文化分类，原样保留 `creation_date`。馆藏 1989.303 和 1989.302 的年代栏起年与文化分类不一致，另有 1964.179 的年代栏跨越明清，均在展签附注说明。外销瓶 1955.97 按约 1800 年归清代。

42 件的文化分类明确出现景德镇，另有[郎窑红釉瓶 1940.942](https://clevelandart.org/art/1940.942) 的馆方说明指向景德镇御窑。没有仅据文献题名、釉色或朝代推断窑口。未标记代表本次没有足够依据。

流传文字见 `src/data/cleveland-stories.json`，依据馆方 `provenance`、`creditline` 和 `accession_date`。登记日期与捐赠或交易日期有时不同。来源空缺时只写可核实的入藏信息，不补写离境过程。

运行 `node scripts/import.mjs cma-` 可联网逐件核对元数据、下载照片并校验 SHA-256。运行 `node scripts/trace.mjs` 合并各批数据，随后运行 `node scripts/validate.mjs` 检查本地数据和照片。
