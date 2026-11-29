# Seedance 2.5 Price Index

Compare the regular creator subscription price of one completed ByteDance Seedance 2.5 clip, then check the bill for the number of clips you actually need. The index links to the platform that publishes each price. Callirra maintains this project and is one of the compared providers.

**[Open calculator](./index.html) · [中文计算器](./zh.html) · [中文说明](./README.zh-CN.md) · [Rank by use case](./scenarios/index.html) · [Provider directory](./directory/index.html) · [API price table](./directory/api-prices.html)**

On GitHub, browse the [complete provider directory with clickable official websites](./docs/providers.md) and the [scenario rankings with every comparable plan](./docs/rankings.md). Both render as ordinary GitHub pages. The calculator and searchable directory also run directly from a downloaded copy.

## What the verified prices show

<!-- coverage-snapshot:start -->
As of 2026-11-29 the [directory](docs/providers.md) covers **215 distinct official domains** and 220 documented access points. **21 web services** have reproducible subscription prices for at least one audited setting. Across [these 11 predefined production scenarios](docs/rankings.md), Callirra ranks first in **9** and in the top three in **10**. Each table identifies eligible plans and the number compared. The web-creation category alone covers **155 distinct domains**, independently of developer APIs and workflow integrations.
<!-- coverage-snapshot:end -->

Snapshot **2026-11-29**, USD before tax. For a five-second 720p clip without a video reference, Callirra Standard on monthly Max-L consumes 60 credits. At $149 for 18,000 monthly credits this is **$0.497 per clip at full use**, or 300 whole clips per month. This is the lowest full-use result among the regular monthly subscriptions with matching quotes in this snapshot. Callirra supplies the rate and operates the site. The comparison does not establish the upstream supplier of an individual render. [Model and reference rates](https://callirra.com/advantages/seedance) · [Plan prices](https://callirra.com/advantages)

| Monthly scenario at 720p, 5s, no input video | Result among indexed plans |
| --- | --- |
| Lowest full-use unit cost | Callirra Max-L Standard, $0.497/clip and $149 due |
| Smallest subscription bill for one clip | Cutout.pro, $5 due for 100 image credits. One five-second clip consumes 80 image credits. |
| Smallest bill for 12 clips | Callirra Starter Standard, $9.90 due, $0.825/clip for those 12 |
| Largest covered monthly output | HeyGen Pro 100K, 2,597 whole clips with a still-frame input; $4,300 due. Luma Ultra covers 384 text-to-video clips for $300. |
| Official API reference, shown separately | BytePlus ModelArk estimates $1.156 for one 16:9 clip. Callirra Max-L monthly costs about 57% less per clip at full use. |

At **12** clips, the Max-L monthly bill still comes to **$12.417 per clip**. The nominal $0.497 answers a different budgeting question. Luma publishes 78 credits per output second with audio. The cited Callirra preflight showed audio off. The index compares providers’ published price examples and states the audio conditions where verified. [Luma plans and model rates](https://lumalabs.ai/pricing) · [BytePlus online pricing](https://ai.byteplus.com/ark/region:ap-southeast-1/docs/model-pricing)

## Use the calculator

Open the downloaded `index.html` or `zh.html` directly in a browser, keeping the `assets` folder beside it. All price data is embedded in the exported pages. The first screen also contains a static ranking for readers with JavaScript disabled. A GitHub repository file preview displays the HTML source. A static host or GitHub Pages can serve the repository root without a build step.

Choose 5, 10, 15 or 30 output seconds, resolution, reference-video length, clips per month and billing term. The route selector switches only Callirra between Standard and Wide-limit. Switch “One per provider” to “All fitting tiers” to inspect tiers side by side. The sort control selects the ranking question.

| Metric | Calculation |
| --- | --- |
| Full-use clip value | Clip credits × monthly-equivalent plan price ÷ monthly-equivalent credits |
| Monthly budget | Regular full-term charge ÷ months in term |
| Cost at your volume | Monthly budget ÷ requested clips, only if the plan covers the workload |
| Monthly capacity | Whole clips from the available allocation, rounded down |
| Cash due | Full listed charge for the chosen monthly, quarterly or annual term |

The provider directory includes services with incomplete pricing. The calculator admits a service only when an eligible plan and its model charge can be audited. OpenArt and Pika publish five-second web examples. Changing to 30 seconds can therefore reduce the number of ranked rows. Offers and trial allowances do not enter the regular-price ranking. [Directory](./directory/index.html) · [Coverage notes](./docs/provider-directory.md) · [Methodology](./METHODOLOGY.md)

## Reproduce or correct a snapshot

`data/prices.json` is the canonical dataset. The CSV is a generated expanded view by plan, term, resolution and route. The public file includes the evidence URLs and the model’s published reference formula. The default model is full Seedance 2.5. Flash, 2.0 and draft-to-final paths are outside the ranking.

Use Node.js 20+ for the calculator and scenarios and Python 3.10+ for the directory, Markdown editions and sitemap. These builds use their standard libraries.

```sh
node scripts/build.mjs
node scripts/scenarios.mjs
python scripts/build_directory.py
node scripts/check.mjs
node scripts/scenarios.mjs --check
python scripts/build_directory.py --check
```

A price correction should identify the changed row, regular plan renewal price and currency, allowance period, output settings, input-video duration and the provider-owned source. Update the verification date and snapshot version, regenerate both pages and the CSV, then run the checks. The checks compare output artifacts to the source dataset, exercise reference-charge formulas and verify workload limits. [Verification and change procedure](./METHODOLOGY.md) · [MIT license](./LICENSE)
