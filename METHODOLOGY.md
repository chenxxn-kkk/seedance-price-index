# Scope and verification

**Snapshot 2026-11-29.** Callirra maintains the dataset and competes in the comparison. Evidence comes from each vendor’s own pricing page, model documentation, published generation quote or billing guide. The price index evaluates published USD creator subscription economics. The directory can include additional providers whose prices are not comparable. Neither list proves that a submitted render used a particular upstream model. [Canonical data and per-provider source links](./data/prices.json) · [Provider directory](./directory/index.html)

## Comparison contract

- Full ByteDance Seedance 2.5, fixed duration and 16:9 output. Web prices refer to the platform’s matching published output configuration. Audio, reference support and finish workflows differ across vendors. The site’s source notes identify those differences. We have not run paid jobs to verify fulfillment.
- Regular published plan prices, one account, one plan, fresh allocation and constant monthly workload. USD before taxes. A standing annual price can be included when a regular term price or renewal amount is documented. Credits are not equal across providers.
- Exclude flash sales, first-month pricing, free generations, promotional model rates, bulk contracts, volume rebates, optional top-ups, carry-in credits, unused promotional seconds and a second subscription. Exclude draft output and multi-pass finishing from direct-render comparisons. Missing annual or quarterly terms mean unknown within this snapshot.
- Only standard 2.5 model identity is ranked. Callirra’s Standard and Wide-limit are provider-specific routes on the named model. The route selector changes its fee schedule, not the resolution, aspect ratio or another provider’s moderation behavior.
- Samples tied to one clip length (including Pika and OpenArt) stay missing at other lengths. This avoids extrapolating non-linear price schedules or reproducing a different configuration. Higgsfield has a small set of exactly published durations. API benchmarks remain outside the subscription ranking. A provider counts once by default.

## Arithmetic

Let `D` be the entire billing-term USD charge, `M` months in that term, `C` the monthly-equivalent credit allocation, `q` credits per clip and `N` requested clips per month. The UI reports `D/M` as the monthly budget, `q × D/(M × C)` as the clip’s full-utilization value, and `floor(C/q)` as monthly clip capacity. A plan qualifies if capacity is at least `N`. At the selected volume, the actual cost is `D/(M × N)`. Complete one clip on a $149 monthly plan with no other usage and the entire bill is $149. Unused credits, integer clip capacity, paid taxes and discarded takes can raise actual costs.

For plans with an annual credit pool the allocation is divided by twelve to compare a repeated monthly workload. For monthly grant plans, an annual purchase still grants only one month’s credits at a time. The index never assumes overages can be paid at a plan’s credit value. Cash charged at purchase is always shown. Display rounding happens after sorting. Very similar displayed rates can sort differently due to underlying precision.

Sorting by full-use cost selects the cheapest eligible marginal credit value within each service. Sorting by monthly budget selects its least expensive eligible full plan. At a fixed volume the latter also minimizes cost at that volume. Capacity sorting selects the greatest published whole-clip allowance; the full bill is still visible. Ties resolve by lower monthly spend, then provider and plan name. Selecting all tiers preserves every fitting product.

## Credit rules

- `output` is a published per-output-second rate. A missing video-input rate makes the reference scenario unavailable.
- `rounded-output` rounds the full per-clip charge up to a whole credit after multiplying the published per-second rate by the selected duration. For Viggle at 720p this gives 13 credits for 5 seconds, 26 for 10 and 77 for 30.
- `sample` is a provider-published price for an exact output length and resolution. No interpolation. Pika’s five-second quote is an estimate displayed by its generator.
- `combined` uses output seconds × ordinary rate without video, or (input + output seconds) × reference rate with video. Used by Callirra and Luma.
- `additive` bills output seconds × output rate plus input seconds × the separate input rate. Runway charges for input seconds. Cutout.pro explicitly lists zero additional cost for reference inputs in normal generation and quotes the output in image credits.
- BytePlus publishes rounded, five-second, no-video-input examples for international online inference. Other no-input durations are shown as approximate linear equivalents from those examples. Reference-video token minimums can change its billing. The UI sends reference scenarios to BytePlus’s pricing page instead of inventing an estimate.

## Price change procedure

The [complete directory](./directory/index.html) uses one record per product channel. A separately billed web app and API may share a brand. A gateway or integration may route to an upstream already in the directory. The count is the number of verified access points in this snapshot. The denominator on each [scenario ranking](./scenarios/index.html) is the number with a suitable, documented plan for that scenario. The [API table](./directory/api-prices.html) ranks only matching usage-based USD quotes. Model identity and pricing come from the operating provider; the scope of verification is public documentation, not independent inspection of upstream contracts.

The calculator reads [web rates and plans](./data/prices.json). Provider profiles combine these figures with operator-specific evidence from [the directory dataset](./data/provider-directory.json). Complete [scenario results](./scenarios/results.json) include individual ranks, assumptions and exclusions. Rebuild the directory with Python 3.10+ and the calculator and scenarios with Node.js 20+. Each build supports an accompanying check as shown in the README.

For the domain coverage figure, each homepage is reduced to its registrable domain (public suffix plus one label). Localized pages and subdomains of the same site count once. Separate brands can share a parent company. A documented integration can require an upstream provider’s account. The directory covers documented access, the evidence table shows what can be priced, and each economic ranking states its own denominator. [Human-readable source records](./docs/providers.md) · [Pricing evidence table](./directory/coverage.html)

1. Open the provider’s model and billing pages. Record the model version, consumer or API channel, currency, duration, resolution, aspect ratio, audio setting, input media and fee type. For a plan verify cash due, term length, renewal amount, credit pool and grant schedule.
2. Prefer the live public quote and current first-party tariff. Preserve a precise direct URL to each price claim and the verification date. Distinguish the excerpt that establishes a regular credit charge from sale-only subscription pricing. If two first-party prices conflict, date them and omit a price when the conflict changes its meaning. Do not turn an unverified feature into zero cost.
3. Edit the provider record in `data/prices.json`. Bump `version` (date plus revision), update verification dates after checking active records, and update the bilingual summaries if a published conclusion has changed. Record the change in version control; retain older snapshots in release tags or commits.
4. Run `node scripts/build.mjs` and `node scripts/check.mjs`. Open both generated pages locally and exercise affected controls. Verify that the CSV and embedded price payload match the canonical JSON.
5. Publish only after the changes are reviewed. Corrections from any provider use the same evidence requirements. Logos, brands and linked provider material remain their respective owners’ property.
