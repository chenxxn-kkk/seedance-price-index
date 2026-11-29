/* Shared Chinese strings for pre-rendered pages and interactive updates. */
(function(root) {
  const pairs = {
    'The web generator quotes 80 image credits for five seconds at 720p with no reference. The published service tariff bills output duration and says references and audio add no separate charge. Two image credits equal one video credit. Only monthly image-credit subscriptions are indexed.':'网页生成器的 720p 五秒无参考报价为 80 图片积分。官方费率按输出时长计算，参考素材与声音不另扣费；2 图片积分相当于 1 视频积分。本表采用图片积分的常规月付套餐。',
    'Published Bandicam examples use 16:9 framing and generated sound. Only the three confirmed duration and resolution combinations are compared. Monthly credit plans and one-time packs have separate prices.':'Bandicam 的官方示例采用 16:9 并生成声音。仅比较有公开报价的三组片长与分辨率。月付套餐与一次性积分包单独定价。',
    'Selects publishes estimated five-second clip charges. Only directly quoted configurations are used. Additional timeline, analysis or editing jobs are outside the sample.':'Selects 公布 5 秒片段的估算消耗。仅比较有相应报价的配置，剪辑、素材分析和其他时间线任务另计。',
    'The text/image-to-video tariff lists 2.5 at 160 credits per second at 720p. Avatar VFX and product-video workflows have separate rates. Existing legacy unlimited plans are excluded.':'JoggAI 的文生/图生费率表列出 720p 每秒 160 分。数字人特效与商品工作流另计；旧无限量套餐未纳入。',
    'The provider publishes approximate ten-second costs at 720p and 1080p and grants all listed plans access to the generators. Five-second prices are unverified.':'平台给出 720p、1080p 十秒样例，各所列档位均可使用生成器。五秒单价留空。',
    'Full Seedance 2.5 is available on Starter and above. Native audio has no additional credit charge. Only ordinary monthly renewals are used; current first-month offers and discounted annual cards are excluded.':'Starter 或以上档位可用，原生音频不额外扣分。这里只取常规月付续费，未计首月优惠与活动年付。',
    'Published model rates are approximate. Only purchased Fast Credits qualify, including the eligible subscription allowance. The provider says audio does not change the charge. Earned Relax Credits and top-ups are excluded.':'公开的是近似费率。仅能使用购买的 Fast Credits，包括相应会员的月度额度。声音开关不改变价格，免费赚取的 Relax Credits 与额外充值未计入。',
    'Monthly Ultra list prices use the published undiscounted amounts. The currently advertised discounted bills and annual plan-only model discounts are excluded. The no-input-video rate matches 6 credits for four seconds and 45 for thirty.':'Ultra 月档取官网列出的折前标价。当前折扣和年付专享模型折扣未计入。无参考视频时，4 秒需 6 分、30 秒需 45 分。',
    'Viggle rounds each clip’s total charge up to the next whole credit. At 720p, a five-second clip costs 13 credits and a 30-second clip costs 77. Video-input charges and the 480p rate are unverified.':'Viggle 将每条视频的总消耗向上取整到整数积分。720p 输出 5 秒需 13 分，30 秒需 77 分；未核实视频参考和 480p 费率。',
    'Frames / references':'静帧 / 参考输入',
    'Explore provider directory ↗':'查看所有网站与详情 ↗','Compare production scenarios ↗':'比较多种制作场景 ↗','Provider details ↗':'网站详情 ↗',
    'Individual US month-to-month plans. Adobe publishes distinct rates for full Seedance 2.5. The Premium unlimited benefit for Adobe’s own Video Model does not cover this partner rate.':'采用美国个人版常规月付。Adobe 按模型收取积分，Premium 的 Adobe 自家视频模型无限权益不适用于该合作模型。',
    'Pro-only B-roll with frames or references, in five-second increments. This no-video-input comparison can use a still frame. Reference video pricing and intermediate Pro tier prices are not included.':'仅 Pro 档可用，采用静帧或参考模式，片长以 5 秒递增。未上传参考视频的情况可使用静帧；视频参考费率和中间档暂未收录。',
    'Ten-second text-to-video examples use no references. Audio does not change the quote. The 480p sample is a draft and charges for reference video are not specified. No five-second quote is derived.':'无参考的 10 秒文生视频样例，声音开关不改变价格。480p 样例是草稿。其他时长及视频输入费率暂未核实。',
    'Published schedule effective November 5, with no uploaded video reference. The documented Elite annual payment is $3,239.88 for 60,000 Lumens monthly. No expired or introductory subscription rate is applied.':'11 月 5 日起的公开费率，适用于无视频参考。Elite 年付 $3,239.88，每月 60,000 积分，未计过期活动和首期优惠。',
    'Monthly capacity':'最大月产量','Highest monthly clip capacity':'最大月产量','Whole clips from the plan allowance.':'全部套餐额度可生成的完整条数。','Directory notes ↗':'网站目录说明 ↗',
    'Seedance 2.5 Price Index — Creator Plan Comparison':'Seedance 2.5 价格指数 · 创作者套餐排行',
    'Skip to calculator':'跳至计算器','Seedance Price Index':'Seedance 价格指数','Rankings':'价格排行','Sources':'来源','Creator subscriptions / USD':'创作者订阅 · 美元','price index':'价格指数',
    'Compare the subscription bill for your monthly output. Change the clip and workload to see which published plans cover it.':'按相同片长、分辨率和月产量比较各站常规订阅。可切换整月预算或满额使用时的单条价格。',
    'Lowest monthly budget':'最低月预算','Lowest full-use clip value':'满额使用时最低单条成本','Per clip at full credit utilization.':'按套餐积分全部用完摊算。','No matching plan':'没有符合条件的套餐','Try a different duration, resolution or term.':'请尝试其他时长、分辨率或付费周期。',
    'Verified':'核查日期','Maintained by':'维护方','a listed provider':'亦为上榜服务商','Calculator':'场景计算器','Compare plans':'比较套餐','Resolution':'输出分辨率','Output length':'输出时长','Reference video':'参考视频时长','None':'无','Clips per month':'每月生成条数','Billing term':'付款周期','Monthly':'月付','Quarterly':'季付','Annual':'年付','Callirra route':'Callirra 通道','Standard':'Standard 标准','Wide-limit':'Wide-limit 宽限','Plans shown':'显示档位','One per provider':'每站一个符合条件的档位','All fitting tiers':'全部符合条件的套餐','Sort by':'排序方式','Monthly budget':'实际月预算','Full-use clip value':'满额使用时的单条成本',
    'Service':'网站','Plan':'套餐','Budget / month':'折合月费','At your volume':'按当前产量','At full use':'满额摊算','USD / clip':'美元 / 条','Capacity':'月容量','clips / month':'条 / 月','Due':'本期实付','Full-use':'满额摊算','At your':'按当前','volume':'月产量','capacity':'可生成条数','Term':'周期','Web':'网页端','Over allowance':'本期额度不足',
    'No audited plan covers this scenario. The exclusions below identify missing quotes and capacity limits.':'没有已核实套餐能按此配置满足月产量。详情请见下方排除项。','16:9 web generation. Full-use value allocates the plan price across all credits. At your volume divides the entire monthly bill by the requested clip count. Audio conditions vary by source. See each provider’s evidence below.':'网页端横屏 16:9。满额单价按全部积分摊算，实际单价用整月费用除以设定条数。声音设置以各站证据说明为准。',
    'Services outside this scenario':'查看未入选网站及原因','No matching published generation quote':'没有该规格的公开生成报价','No audited plan for this billing term':'尚未核实该付款周期的常规套餐','All indexed services have an eligible quote.':'所有收录的网站都有符合条件的套餐。','Enter a whole clip count from 1 to 100,000 to update results.':'请输入 1 至 100,000 的整数条数以更新排行。',
    'Callirra plan detail':'Callirra 套餐明细','Max-L by billing term':'Max-L 各付款周期','Credits reset each month under all three terms. The term charge is payable upfront. The route selector applies only to Callirra.':'三个周期均按月发放并重置积分，费用按所选周期一次付清。通道选择只适用于 Callirra。',
    'Official API benchmark':'官方 API 价格基准','Open official pricing ↗':'查看官方定价 ↗','API inference is billed on tokens. Subscription tiers and their monthly budgets appear in the ranking above.':'API 按视频 token 计价。上表比较创作者网页套餐与月度预算。','Quote required':'需单独询价','BytePlus applies a minimum token charge to video inputs. Use its pricing calculator.':'含输入视频的请求有最低计费 token 数，请查询 BytePlus 官方计算器。',
    'Price evidence':'可核查的价格依据','Sources & coverage':'来源与收录范围','Provider directory ↗':'网站目录 ↗','How to read the index':'如何理解这些价格','Verification method & corrections ↗':'核验方法与勘误 ↗','Website ↗':'官网 ↗','Model / workspace ↗':'模型 / 生成入口 ↗','MIT License':'MIT 许可证',
    'Every row uses full Seedance 2.5, in USD before tax. For each provider the default ranking selects the lowest regular plan bill that covers the requested volume. Comparisons use one subscription, a fresh allocation and the same output target each month.':'全部采用标准版 Seedance 2.5 和税前美元。默认仅保留满足产量的套餐，再按积分用尽时的单条价格排序。计算假定使用一个订阅，当月从满额积分开始，且每月目标产量相同。',
    'The default order compares full-use clip value among regular plans that cover the requested volume. Switch to monthly budget to find the smallest bill for that workload. Each row assumes one subscription, a fresh allocation and the same output target every month.':'默认只比较满足设定产量的常规套餐，按积分用尽时的单条成本排序。切换到实际月预算可找出满足该产量的最低月费。假定使用一个订阅，期初额度完整，每月产量一致。',
    'Samples quoted only for five seconds stay unpriced at other durations. Free trials, sales, volume negotiations, retries and top-ups are outside the calculation. These are published-price comparisons; model routing, output quality and fulfilment have not been independently tested.':'只有 5 秒样例的平台，在其他片长下标为缺少报价。免费试用、限时折扣、议价、重试及额外充值均不参与计算。数据来自公开价格，未独立实测上游路由、成片质量或交付。',
    'JavaScript is required to change settings. The table shows the default five-second 720p scenario.':'更改设置需要启用 JavaScript。当前显示默认 5 秒、720p 的排序。',
    'Maintainer-operated service. Standard and Wide-limit are separate routing options. The 5-second Standard 720p web form quotes 60 credits with audio off. Credits release monthly and usually expire at the monthly reset.':'本站由 Callirra 维护。Standard 与 Wide-limit 有不同费率，标准通道 720p、5 秒、关闭声音的网页报价为 60 积分。套餐积分按月发放，通常在月度重置时到期。',
    'Published regular rates include audio. Video-to-video uses combined input and output seconds at the reference rate. Modify has a separate tariff.':'常规报价包含声音。输入视频参考按输入与输出秒数之和计费。Modify 编辑功能另计。',
    'Pika publishes five-second web quotes. The generator describes 122 credits at 720p as approximate. Other durations and video-reference charges are not inferred.':'Pika 的网页报价给出 5 秒样例，720p 约为 122 积分。其他时长和视频参考不作外推。',
    'Bills output seconds plus a separate input-video charge. Only plans with verified access are represented. Max can roll one month of credits forward. Calculations start with a fresh allocation.':'按输出秒数计价，输入参考视频另加费用。只收录已核实可用的档位。Max 可结转一个月额度，本表从当前月基础额度起算。',
    'Published five-second quote includes audio. The cited article separates the regular model credit rate from a temporary annual discount. Only the regular rate and regular monthly plans are used.':'5 秒公开报价含音频。来源区分模型的常规积分与年付促销，本表仅取常规积分及常规月付金额。',
    'Uses the November 26 plan schedule. An older November 10 article quotes a different Plus allowance. Reference-video charges and unpublished durations are unranked.':'套餐取 11 月 26 日发布的额度，11 月 10 日的文章列有不同 Plus 额度。未公开的片长和视频参考不参与比较。',
    '720p is a direct render. 480p is a draft, and 1080p requires a separate finishing step. Neither is compared to a direct finished render. Reference-edit pricing is a different task.':'720p 可直接生成。480p 为草稿，1080p 需要再生成成片，本表不将这些流程列为直接成片。编辑与参考生成也分开核算。',
    'Annual pool of 240,000 credits. The calculator spreads it across 12 equal production months. Only the explicitly listed regular renewal value is indexed. Conflicting 1080p figures are omitted.':'年度额度 240,000 积分，计算器按 12 个月均匀使用摊算。采用公开列出的常规续费价格，1080p 因报价不一致暂未计入。'
  };
  function translate(value) {
    const t = value.trim(); if (!t) return value;
    let out = pairs[t];
    if (!out) out = t.replace(/^, a listed provider$/, '，亦为上榜网站').replace(/^(\d+) seconds$/, '$1 秒')
      .replace(/^(\d+) of (\d+) services with a fitting plan$/, '$2 家收录网站中有 $1 家符合此场景')
      .replace(/For ([\d,]+) completed clips each month\./, '按每月生成 $1 条计算。')
      .replace(/Allowance covers at most ([\d,]+) clips per month/, '当前已核实档位每月最多 $1 条')
      .replace('Published example','官方样例').replace('Estimate scaled from the five-second example','按官方 5 秒样例等比例估算')
      .replace('no video input','无输入视频').replace(/(\d+)s input video/g,'输入 $1 秒').replace(/(\d+)s output/g,'输出 $1 秒')
      .replace('international online API.','国际站在线 API。').replace(' / clip',' / 条').replace('credits per clip','积分 / 条')
      .replace('credits / clip','积分 / 条').replace('credits issued monthly.','积分按月发放。').replace('credits / mo equiv.','积分 / 月（折合）')
      .replace(' per term',' / 期').replace('Index maintainer · ','维护方 · ');
    return value.replace(t,out);
  }
  function apply(node) {
    const walker = document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
    const nodes = [];
    while(walker.nextNode()) if (!['SCRIPT','STYLE'].includes(walker.currentNode.parentElement?.tagName)) nodes.push(walker.currentNode);
    nodes.forEach(n=>{ n.nodeValue=translate(n.nodeValue); });
  }
  const api={translate,apply};
  root.SeedanceChinese=api;
  if(typeof module!=='undefined' && module.exports) module.exports=api;
})(globalThis);
