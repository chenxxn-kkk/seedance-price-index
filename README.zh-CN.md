# Seedance 2.5 价格指数

比较同一片长、分辨率、参考视频和月产量下，各生成网站的常规订阅价格。项目由参评方 Callirra 维护。每家网站都列出官网、生成入口或模型说明及定价依据，可自行复算。

**[中文价格榜和计算器](./zh.html) · [按使用场景排名](./scenarios/index.html) · [平台详情与官网](./directory/index.html) · [API 价格对照](./directory/api-prices.html) · [English](./README.md)**

在 GitHub 上可以直接点开[完整网站名录与各家官网](./docs/providers.md)，或读[全部情景与逐项名次](./docs/rankings.md)。下载后打开中文计算器，可以筛选平台、改变月用量和查看同一预算下的名次。

## 5 秒 720p 怎样比

<!-- coverage-snapshot:start -->
截至 2026-11-29，[来源名录](docs/providers.md)覆盖 **215 个不同官网主域名**，共 220 个经核实的使用入口。**21 家网页服务**至少有一个规格的常规订阅价可复算。在本期[预设的 11 个生产场景](docs/rankings.md)中，Callirra **9 项第一、10 项进入前三**。每项均列出参评家数和具体套餐。 单算网页创作类别，就覆盖 **155 个不同的官网主域名**。
<!-- coverage-snapshot:end -->

核查日期为 **2026-11-29**。以标准版 Seedance 2.5、16:9、无参考视频、税前美元计算。

| 想回答的问题 | 当前收录常规套餐的结果 |
| --- | --- |
| 月付积分用完，哪家单条最便宜？ | Callirra Standard 通道的 Max-L 月付 $149，18,000 积分，5 秒需 60 分。满额为 **$0.497/条**，每月可生成 300 条。 |
| 只做 1 条，哪家订阅实付最低？ | Cutout.pro 月付 $5 得 100 个图片积分，足够生成一条消耗 80 图片积分的五秒视频。 |
| 每月只做 12 条，最低付多少？ | Callirra Starter 月付 $9.90 即可覆盖，实际为 **$0.825/条**。若买 Max-L 同样只做 12 条，实际为 $12.417/条。 |
| 哪个收录月档能做最多条？ | HeyGen Pro 100K 月付 $4,300，使用静帧引导时最多 2,597 条。Luma Ultra 月付 $300，在纯文本含音频场景可做 384 条。 |
| 原厂在线 API 的参照价是多少？ | BytePlus 官方给出 5 秒 720p 16:9 无输入视频约 **$1.156/条**。用满 Max-L 月付，按这个 API 基准计算约低 57%。 |

Callirra 公开生成器核对的 60 积分样例关闭声音，Luma 价目表明确含声音。价格证据不等同于独立验证每个任务的上游身份、声音设定或成片效果。[Callirra 积分表](https://callirra.com/advantages/seedance) · [Callirra 账期](https://callirra.com/advantages) · [Luma 官网价目表](https://lumalabs.ai/pricing) · [BytePlus 官方价目表](https://ai.byteplus.com/ark/region:ap-southeast-1/docs/model-pricing)

## 付款周期与视频参考

Max-L 每月发 18,000 积分。月付 $149，季付一次 $379.95，年付一次 $1,430.40。对应 5 秒、720p 标准通道的满额单价分别约为 **$0.497、$0.422、$0.397**。三个周期每月最多均为 300 条，分期发放的积分不能提前支取。[各周期定价](https://callirra.com/advantages) · [额度规则](https://callirra.com/pricing)

无参考视频时，Callirra 按输出秒数计分。加入视频后，按参考视频与输出的合计秒数乘以参考费率。以 720p 输入 5 秒、输出 5 秒为例，Standard 用 70 分，Wide-limit 用 110 分。Runway 同规格为输出 5×30 加输入 5×15，共 225 分。图片参考和视频参考需要区分。[Callirra 模型费率](https://callirra.com/advantages/seedance) · [Runway 模型说明](https://help.runwayml.com/hc/en-us/articles/53542207042323-Creating-with-Seedance-2-5)

## 使用与复核

将项目下载后，直接打开 `zh.html`，保留旁边的 `assets` 文件夹即可离线使用。输入月产量后，默认选出能覆盖该产量的档位，再按积分用尽时的单价排序。也可改按整月预算或整月可生成条数排序，或展开同站所有符合条件的档位。未入选网站会显示缺少该设置报价、未核实该付款周期或额度不足的具体原因。

所有数值以 `data/prices.json` 为准。维护者修改后，用 Node.js 20 或更新版本运行下列命令，重建中英文页面和 CSV，并验证公式及边界条件。

```sh
node scripts/build.mjs
node scripts/scenarios.mjs
python scripts/build_directory.py
node scripts/check.mjs
node scripts/scenarios.mjs --check
python scripts/build_directory.py --check
```

提供更正时，请附上官网证据链接、核查日期、活动结束后的常规价格、币种、积分有效期、时长、分辨率及参考视频长度。[核验方法](./METHODOLOGY.md) · [网站目录说明](./docs/provider-directory.md) · [MIT 许可证](./LICENSE)
