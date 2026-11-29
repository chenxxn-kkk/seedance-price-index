import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { quote, planCost, months } = require('../assets/engine.js');
const root = new URL('../', import.meta.url);
const get = (path) => new URL(path, root);
const db = JSON.parse(await readFile(get('data/prices.json'), 'utf8'));
const pair = (en, zh) => ({ en, zh });

const definitions = [
  ['monthly-unit', 'Full-use cost per clip', '满额使用时的单条成本', 'unit', {}],
  ['monthly-capacity', 'Most clips on $150 a month', '每月 150 美元能做多少条', 'capacity', { budget: 150 }],
  ['monthly-100', 'Monthly bill for 100 clips', '每月做 100 条的完整账单', 'bill', { volume: 100 }],
  ['monthly-10', 'Monthly bill for 10 clips', '每月做 10 条的完整账单', 'bill', { volume: 10 }],
  ['monthly-one', 'Bill for a single clip', '只做一条时的完整月账单', 'bill', { volume: 1 }],
  ['monthly-capacity-300', 'Most clips on $300 a month', '每月 300 美元能做多少条', 'capacity', { budget: 300 }],
  ['monthly-1080', 'Ten-second 1080p clips on $150', '150 美元可做多少条 10 秒 1080p 视频', 'capacity', { resolution: 1080, seconds: 10, budget: 150 }],
  ['monthly-reference', 'Monthly bill for 30 reference clips', '每月做 30 条参考视频的完整账单', 'bill', { reference: 5, volume: 30 }],
  ['annual-unit', 'Full-use cost on an annual plan', '年付套餐满额使用时的单条成本', 'unit', { term: 'annual' }],
  ['annual-100', 'Annual bill for 100 clips each month', '每月 100 条时的全年账单', 'bill', { term: 'annual', volume: 100 }],
  ['monthly-300', 'Monthly bill for 300 clips', '每月做 300 条的完整账单', 'bill', { volume: 300 }],
];
const formulas = {
  unit: pair('Term charge ÷ months in term × credits per clip ÷ monthly credit allowance. Assumes every credit is used.',
    '周期账单 ÷ 周期月数 × 每条积分 ÷ 月度积分。假设所有积分均被用完。'),
  capacity: pair('Among plans within the budget, take each provider’s largest whole number of clips: floor(monthly credits ÷ credits per clip).',
    '在预算内，为每家选出可生成整条视频数最多的套餐：月度积分 ÷ 每条积分后向下取整。'),
  bill: pair('Keep plans where floor(monthly credits ÷ credits per clip) covers the target. Select the lowest complete charge for the billing term.',
    '月度积分 ÷ 每条积分后向下取整，先筛出可覆盖产量的套餐，再取完整计费周期账单最低者。'),
};
const qualifications = {
  quote: pair('No matching published generation quote', '没有匹配的公开生成报价'),
  term: pair('No verified price for this billing term', '没有该付款周期的已核价格'),
  budget: pair('No eligible plan within budget', '没有符合预算的套餐'),
  volume: pair('Indexed plans do not cover the target', '已核套餐额度不足以覆盖目标产量'),
};
const rounded = (number, places = 8) => Number(number.toFixed(places));
const bands = { unit: 4, capacity: 0, bill: 2 };
function specRow(def) {
  const [id, en, zh, metric, options] = def;
  return { id, title: pair(en, zh), metric, term: 'monthly', resolution: 720, seconds: 5, reference: 0, volume: 1, budget: null, ...options };
}
function creditExpression(route, spec) {
  const rate = route.rates.find(r => r.resolution === spec.resolution);
  if (spec.reference) return route.billing === 'combined' ?
    `(${spec.seconds} + ${spec.reference}) × ${rate.reference}` :
    `${spec.seconds} × ${rate.output} + ${spec.reference} × ${rate.reference}`;
  if (route.billing === 'sample') return `${rate.samples[spec.seconds]} (${spec.seconds}s quote)`;
  const raw = `${spec.seconds} × ${rate.output}`;
  return route.billing === 'rounded-output' ? `ceil(${raw})` : raw;
}
function compareMetric(a, b, metric) {
  const direction = metric === 'capacity' ? -1 : 1;
  return direction * (a.value - b.value) || a.termChargeUSD - b.termChargeUSD ||
    a.provider.localeCompare(b.provider, 'en') || a.plan.localeCompare(b.plan, 'en');
}
function rankOne(spec) {
  const rows = [];
  const excluded = [];
  for (const provider of db.providers) {
    const route = provider.routes.find(r => r.id === (provider.id === 'callirra' ? 'standard' : 'default'));
    const credits = route && quote(route, spec);
    const omit = (reason) => excluded.push({ providerId: provider.id, provider: provider.name, reason, description: qualifications[reason] });
    if (!(credits > 0)) { omit('quote'); continue; }
    const plans = provider.plans.map(plan => ({ plan, cost: planCost(plan, spec.term, credits, spec.volume) })).filter(p => p.cost);
    if (!plans.length) { omit('term'); continue; }
    const eligible = plans.filter(({ cost }) => cost.fits && (spec.budget === null || cost.monthly <= spec.budget));
    if (!eligible.length) { omit(spec.budget !== null ? 'budget' : 'volume'); continue; }
    const entries = eligible.map(({plan, cost}) => {
      const value = spec.metric === 'capacity' ? cost.capacity : spec.metric === 'unit' ? cost.full : cost.due;
      return { providerId: provider.id, provider: provider.name, plan: plan.name, route: route.name,
        value: rounded(value, bands[spec.metric]), monthlyCredits: plan.credits, creditsPerClip: rounded(credits),
        creditCalculation: creditExpression(route, spec), capacity: cost.capacity, termChargeUSD: cost.due,
        monthlyEquivalentUSD: rounded(cost.monthly), fullUseUSD: rounded(cost.full),
        spendPerUsedClipUSD: spec.metric === 'bill' ? rounded(cost.monthly / spec.volume) : null,
        details: '../directory/' + provider.id + '.html', official: provider.home,
        sources: provider.sources.map(source => ({ label: source.label, url: source.url })) };
    });
    rows.push(entries.sort((a,b) => compareMetric(a,b,spec.metric))[0]);
  }
  rows.sort((a,b) => compareMetric(a,b,spec.metric));
  for (let i = 0; i < rows.length; i++) rows[i].rank = i && rows[i-1].value === rows[i].value ? rows[i-1].rank : i+1;
  const callirra = rows.find(r => r.providerId === 'callirra');
  return { ...spec, formula: formulas[spec.metric], rankingPrecision: bands[spec.metric], participantCount: rows.length,
    callirraRank: callirra?.rank ?? null, callirraTied: callirra ? rows.filter(r => r.rank === callirra.rank).length > 1 : false,
    rows, excluded };
}

const output = {
  schemaVersion: 1, model: db.model, date: db.asOf, sourceVersion: db.version, currency: db.currency,
  source: '../data/prices.json', engine: '../assets/engine.js', maintainer: db.maintainer,
  contract: pair('Full Seedance 2.5 creator subscriptions, 16:9, USD before tax, one plan per provider. Standard Callirra route. Excludes top-ups, promotions and API charges.',
    '完整 Seedance 2.5 创作者订阅，16:9，税前美元，每家一个套餐，Callirra 使用标准路线。剔除额外充值、促销和 API 费。'),
  ranking: pair('Competition rank: equal displayed primary metrics share a place. Unit cost rounds to four decimals, bills to cents, and capacity to whole clips. Tied entries display in order of lower term charge, then name.',
    '并列名次按相同展示精度判断：单价四位小数，账单两位小数，产量取整。并列按完整账单较低、名称顺序展示。'),
  scenarios: definitions.map(def => rankOne(specRow(def))),
};

function check() {
  assert.equal(new Set(output.scenarios.map(s => s.id)).size, definitions.length);
  for (const s of output.scenarios) {
    const ids = [...s.rows, ...s.excluded].map(r => r.providerId);
    assert.equal(ids.length, db.providers.length);
    assert.equal(new Set(ids).size, db.providers.length);
    assert.equal(s.rows.length, s.participantCount);
    for (const [i,row] of s.rows.entries()) {
      const p = db.providers.find(x => x.id === row.providerId);
      const route = p.routes.find(x => x.name === row.route);
      const plan = p.plans.find(x => x.name === row.plan);
      const q = quote(route,s);
      assert.equal(rounded(q), row.creditsPerClip);
      assert.equal(Math.floor(plan.credits / q), row.capacity);
      assert.ok(row.capacity >= s.volume && (s.budget === null || row.monthlyEquivalentUSD <= s.budget));
      const v = s.metric === 'unit' ? plan.termUSD[s.term] / months[s.term] * q / plan.credits :
        s.metric === 'bill' ? plan.termUSD[s.term] : Math.floor(plan.credits / q);
      assert.equal(row.value, rounded(v, bands[s.metric]));
      assert.equal(row.rank, 1 + s.rows.filter(x => s.metric === 'capacity' ? x.value > row.value : x.value < row.value).length);
      if (i) assert.ok(compareMetric(s.rows[i-1],row,s.metric) <= 0);
    }
    assert.equal(s.callirraRank, s.rows.find(r => r.providerId === 'callirra')?.rank ?? null);
  }
}
function esc(value) {
  return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function bi(en, zh) {
  return `<span lang="en">${esc(en)}</span><span lang="zh-CN">${esc(zh)}</span>`;
}
const both = (v) => bi(v.en,v.zh);
const money = (v,p=2) => '$' + v.toLocaleString('en-US',{ minimumFractionDigits:p, maximumFractionDigits:p });
function formatted(value,s) {
  return s.metric === 'capacity' ? String(value) : money(value,bands[s.metric]);
}
function displayRank(s) {
  if (!s.callirraRank) return bi('Outside this comparison','未参评');
  return `<strong>#${s.callirraRank}</strong> / ${s.participantCount}${s.callirraTied ? ' · ' + bi('tie','并列') : ''}`;
}
function description(s) {
  const core = `${s.resolution}p · ${s.seconds}s`;
  const input = s.reference ? bi(`${s.reference}s video input`,`${s.reference} 秒视频输入`) : bi('no video input','无视频输入');
  const term = s.term === 'annual' ? bi('annual payment','年付') : bi('monthly payment','月付');
  const workload = s.metric === 'bill' ? bi(`${s.volume} clips/month`,`每月 ${s.volume} 条`) :
    s.metric === 'capacity' ? bi(`up to ${money(s.budget,0)}/month`,`月预算 ${money(s.budget,0)}`) : bi('full utilization','额度全部用完');
  return `${core} · ${input} · ${term} · ${workload}`;
}
function heading(s) {
  if (s.metric === 'capacity') return bi('Clips/month','条/月');
  if (s.metric === 'unit') return bi('USD/clip','美元/条');
  return s.term === 'annual' ? bi('USD/year','美元/年') : bi('USD/month','美元/月');
}
function tableRows(s) {
  return s.rows.map(r => `<tr><td>#${r.rank}</td><th scope="row"><a href="${esc(r.details)}">${esc(r.provider)}</a><small><a href="${esc(r.official)}">${bi('Official site','官网')} ↗</a></small></th><td>${esc(r.plan)}<small>${esc(r.route)}</small></td><td class="num"><b>${formatted(r.value,s)}</b></td><td class="num">${money(r.termChargeUSD)}<small>${bi(s.term === 'annual' ? 'per year' : 'per month',s.term === 'annual' ? '每年' : '每月')}</small></td><td class="num">${r.monthlyCredits.toLocaleString('en-US')} / ${r.creditsPerClip}<small>${esc(r.creditCalculation)}</small></td><td class="num">${r.capacity.toLocaleString('en-US')}</td>${s.metric === 'bill' ? '<td class="num">' + money(r.spendPerUsedClipUSD,4) + '</td>' : ''}</tr>`).join('\n');
}
function section(s,i) {
  const heads = [bi('Rank','名次'),bi('Provider','平台'),bi('Plan','套餐'),heading(s),bi('Full bill','整期账单'),bi('Credits: month / clip','积分：月度 / 每条'),bi('Capacity/month','月最大条数')];
  if (s.metric === 'bill') heads.push(bi('Bill per used clip','实际每条支出'));
  const omitted = s.excluded.length ? `<details class="excluded"><summary>${bi(`Why ${s.excluded.length} providers are excluded`,`${s.excluded.length} 家未参评的原因`)}</summary><ul>${s.excluded.map(r => `<li><a href="../directory/${esc(r.providerId)}.html">${esc(r.provider)}</a> · ${both(r.description)}</li>`).join('')}</ul></details>` : '';
  return `<article class="scenario" id="${s.id}"><header class="scenario-head"><div><h2>${both(s.title)}</h2><p class="spec">${description(s)}</p></div><p class="placement"><span>Callirra</span> ${displayRank(s)}</p></header>
  <details class="ranking" ${i===0?'open':''}><summary>${bi(`All ${s.participantCount} ranked providers`,`查看全部 ${s.participantCount} 家排名`)}</summary>
  <p class="rule">${both(s.formula)}</p><div class="table-wrap" tabindex="0" role="region" aria-label="Ranking / 全部排名"><table><thead><tr>${heads.map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead><tbody>${tableRows(s)}</tbody></table></div>
  ${omitted}</details></article>`;
}

function render() {
  const s = output.scenarios;
  const firsts = s.filter(x=>x.callirraRank===1);
  const negative = s.filter(x=>x.callirraRank>1);
  const best = negative.find(x=>x.metric==='bill') ?? negative[0];
  const summary = best ? bi(`Callirra ranks first in ${firsts.length} of ${s.length} scenarios (ties count). For “${best.title.en}”, ${best.rows.filter(r=>r.rank===1).map(r=>r.provider).join(' / ')} leads.`,`Callirra 在 ${s.length} 项中有 ${firsts.length} 项排名第一（含并列）。在“${best.title.zh}”场景，${best.rows.filter(r=>r.rank===1).map(r=>r.provider).join(' / ')} 领先。`) :
    bi(`Callirra ranks first in ${firsts.length} of these ${s.length} scenarios, including ties.`,`Callirra 在这 ${s.length} 项情景中有 ${firsts.length} 项排名第一，含并列。`);
  const summaryRows = s.map(x=>{
    const first=x.rows.filter(r=>r.rank===1);
    return `<tr><th scope="row"><a href="#${x.id}">${both(x.title)}</a></th><td>${first.length?first.map(r=>esc(r.provider)).join(' / '):'—'}</td><td class="num">${first.length?formatted(first[0].value,x):'—'}<small>${heading(x)}</small></td><td class="num">${displayRank(x)}</td></tr>`;}).join('\n');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Seedance 2.5 subscription rankings by scenario · 创作套餐情景榜</title>
<meta name="description" content="Compare Seedance 2.5 creator subscription costs, monthly production, annual commitments and reference-video workloads using published rates.">
<link rel="icon" href="data:,"><link rel="stylesheet" href="scenarios.css"></head>
<body><a class="skip" href="#rankings">${bi('Skip to rankings','跳至排名')}</a>
<header class="navbar"><div class="shell"><a class="brand" href="../index.html">Seedance Price Index</a><nav><a href="../directory/index.html">${bi('Directory','平台目录')}</a><a href="?lang=en" hreflang="en">English</a><a href="?lang=zh" hreflang="zh-CN">中文</a></nav></div></header>
<main class="shell"><div class="hero"><div><p class="kicker">${bi('Creator subscriptions','创作者订阅')} / USD</p><h1>${bi('Production scenarios','视频生产情景榜')}</h1><p class="dek">${summary}</p></div><aside><b>${db.providers.length}</b><span>${bi('providers in the dataset','家平台有可核报价')}</span><time datetime="${esc(db.asOf)}">${esc(db.asOf)}</time></aside></div>
<div class="links"><a href="../index.html">${bi('Price calculator','价格计算器')}</a><a href="./results.json">${bi('Download rankings (JSON)','下载排名 JSON')}</a><a href="../data/prices.json">${bi('Source prices','原始价格')}</a><a href="../METHODOLOGY.md">${bi('Methodology','方法说明')}</a></div>
<section id="rankings"><h2>${bi('Results at a glance','各项结果')}</h2><div class="table-wrap"><table><thead><tr><th>${bi('Scenario','情景')}</th><th>${bi('Leader','第一名')}</th><th class="num">${bi('Best result','最优值')}</th><th class="num">${bi('Callirra rank / ranked','Callirra 名次 / 参评数')}</th></tr></thead><tbody>${summaryRows}</tbody></table></div></section>
<section class="method"><h2>${bi('What the prices cover','比较口径')}</h2><div><p>${both(output.contract)} ${bi('Callirra maintains this index and competes in it. Each scenario compares the best eligible published plan per provider.','Callirra 是维护方，也是参评平台；每家以已核且符合条件的最佳套餐参与。')}</p><p>${bi('A clip may use a still image. Audio defaults and access vary by provider; see its detail page. No paid generations were tested. Annual charges are collected upfront; annual pools are spread over twelve equal months. Monthly allowances start fresh.','无视频输入允许有静态图片。各家音频默认值与使用限制见详情页，未作付费生成实测。年付预收完整年费，年度积分池按十二个月等量分摊，月度额度由新周期起算。')}</p><p>${both(output.ranking)}</p></div></section>
${s.map(section).join('\n')}</main>
<footer class="shell"><a href="../index.html">Seedance Price Index</a><a href="./results.json">JSON</a></footer>
<script>
const selectedLanguage=new URLSearchParams(location.search).get('lang');
const lang=(selectedLanguage||navigator.language||'en').toLowerCase().startsWith('zh')?'zh-CN':'en';
document.documentElement.lang=lang;document.documentElement.dataset.activeLanguage=lang;
const brand=document.querySelector('.brand');if(lang==='zh-CN')brand.href='../zh.html';
function showTarget(){const id=location.hash.slice(1);if(!id)return;const section=document.getElementById(id);if(section?.matches('.scenario'))section.querySelector('details.ranking').open=true;}
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{const section=document.getElementById(a.hash.slice(1));if(section?.matches('.scenario'))section.querySelector('.ranking').open=true;}));
window.addEventListener('hashchange',showTarget);showTarget();
</script></body></html>\n`;
}

check();
const files = [['scenarios/results.json',JSON.stringify(output,null,2)+'\n'],['scenarios/index.html',render()]];
for (const [path,content] of files) {
  if (process.argv.includes('--check')) assert.equal(await readFile(get(path),'utf8'),content,'Regenerate '+path);
  else await writeFile(get(path),content);
}
console.log(`${process.argv.includes('--check') ? 'Verified' : 'Built'} ${output.scenarios.length} scenarios using ${db.providers.length} providers (${db.asOf}).`);
