"""Render HTML from the checked provider directory and the web subscription snapshot."""
import argparse
import csv
import io
import json
import re
from collections import Counter
from decimal import Decimal, ROUND_CEILING, ROUND_HALF_UP
from html import escape
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
SNAPSHOT = json.loads((ROOT / "data/provider-directory.json").read_text(encoding="utf-8"))
PRICES = json.loads((ROOT / "data/prices.json").read_text(encoding="utf-8"))
WEB = {p["id"]: p for p in PRICES["providers"]}
KINDS = {"web": "创作网站 / Web", "api": "开发者 API", "integration": "工作流集成 / Integration"}
REGIONS = {"Global": "国际入口 / International", "China": "中国区 / China", "Self-hosted": "自行部署 / Self-hosted",
           "Russia": "俄语市场 / Russian storefront", "Brazil": "巴西 / Brazil"}
BASE = "https://chenxxn-kkk.github.io/seedance-price-index/"
DATE = SNAPSHOT["checked"]
RECORDS = SNAPSHOT["providers"]
PAYG = {r["slug"]: r for r in json.loads((ROOT / "data/pay-as-you-go-web.json").read_text(encoding="utf-8"))}

def link(url, title):
    return f'<a href="{escape(url, quote=True)}">{escape(title)}</a>'

def bilingual(pair):
    return f'<p lang="zh-CN">{escape(pair["zh"])}</p><p class="en" lang="en">{escape(pair["en"])}</p>'

def page(title, desc, body, location, article=False):
    structured = {"@context": "https://schema.org", "@type": "Article" if article else "CollectionPage",
                  "name": title, "description": desc, "inLanguage": ["en", "zh-CN"],
                  "dateModified": DATE, "publisher": {"@type": "Organization", "name": "Callirra", "url": "https://callirra.com/"}}
    ld = json.dumps(structured, ensure_ascii=False).replace("<", "\\u003c")
    return f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)} | Seedance Price Index</title><meta name="description" content="{escape(desc, quote=True)}">
<link rel="canonical" href="{BASE}directory/{location}"><link rel="stylesheet" href="../assets/directory.css"><link rel="icon" href="data:,"><script type="application/ld+json">{ld}</script></head>
<body><a class="skip" href="#main">跳至正文</a><header><nav aria-label="主导航">
<a href="../zh.html">Seedance 价格榜</a><a href="../index.html" lang="en">English calculator</a><a href="index.html">服务目录</a><a href="coverage.html">全部平台核价表</a><a href="pay-as-you-go.html">网页按量</a><a href="api-prices.html">API 报价</a><a href="../scenarios/index.html?lang=zh">按需求排名</a></nav></header>
<main id="main">{body}</main><footer><div class="meta">维护方 {link("https://callirra.com/","Callirra")} · 核查日期 {DATE} · {link("../data/provider-directory.json","目录 JSON")} · {link("../data/provider-directory.csv","CSV")}</div></footer></body></html>
"""

def decimal(value):
    return Decimal(str(value))

def dollars(value, places=4):
    return f"${decimal(value):,.{places}f}"

def table(headings, rows):
    heads = "".join(f'<th scope="col">{escape(x)}</th>' for x in headings)
    body = "".join("<tr>" + "".join(f"<td>{cell}</td>" for cell in row) + "</tr>" for row in rows)
    return f'<div class="table-wrap" tabindex="0"><table><thead><tr>{heads}</tr></thead><tbody>{body}</tbody></table></div>'

def web_quote(record):
    provider = WEB.get(record["slug"])
    if not provider:
        return ""
    route = provider["routes"][0]
    rate = next((r for r in route["rates"] if r["resolution"] == 720), None)
    if not rate:
        return ""
    samples = rate.get("samples") or {}
    seconds = 5 if not samples or "5" in samples else min(int(s) for s in samples)
    debit = decimal(samples[str(seconds)]) if samples else decimal(rate["output"]) * seconds
    if route["billing"] == "rounded-output":
        debit = debit.to_integral_value(rounding=ROUND_CEILING)
    rows = []
    terms = {"monthly": ("月 / monthly", 1), "quarterly": ("季 / quarterly", 3), "annual": ("年 / annual", 12)}
    for plan in provider["plans"]:
        for term, fee in plan["termUSD"].items():
            if fee is None:
                continue
            name, months = terms[term]
            allocated = decimal(plan["credits"]) * months
            rows.append([escape(plan["name"]), name, dollars(fee, 2), f"{allocated:,.0f}",
                         dollars(decimal(fee) * debit / allocated)])
    if not rows:
        return ""
    return f"""<h2>本渠道的订阅价格 / Subscription examples</h2>
<p>Seedance 2.5 标准版 · 720p · {seconds} 秒输出 · 无输入视频 · 每条 {debit:g} 积分。按周期内额度满额使用折算，税前美元；有的平台按年一次发放积分。</p>
<p class="en">Published plan charge × {debit:g} credits per clip ÷ credits for the term. Unused credits increase the cost per delivered clip. Consult the linked evidence for audio and input conditions.</p>""" + table(["套餐 / Plan","周期 / Term","实付 USD","周期内额度","满额 USD / 条"],rows)

def detail(record):
    name = record["name"]
    slug = record["slug"]
    primary = [(record["home"], "官方网站 / Website"), (record["model"], "模型或操作说明 / Model evidence")]
    if record.get("price") and record["price"] != record["model"]:
        primary.append((record["price"], "计费或套餐 / Billing"))
    if record.get("playground"):
        primary.append((record["playground"],"打开在线生成工具 / Playground"))
    evidence = WEB.get(slug, {}).get("sources", [])
    evidence = [(s["url"], s["label"]) for s in evidence]
    for extra_url in record.get("also", []):
        parsed = urlsplit(extra_url)
        evidence.append((extra_url, parsed.netloc + parsed.path.rstrip("/")[:98]))
    if record.get("price") == record["model"]:
        evidence.append((record["model"], "同页查看模型与计费 / Model and pricing on this page"))
    if slug == "sensetime-seko":
        evidence.append(("https://seko.sensetime.com/", "商汤 Seko 工作区"))
    evidence = list(dict.fromkeys(evidence))
    section = web_quote(record)
    if record.get("usd5") is not None:
        section = f'<h2>基准估价 / API estimate</h2><div class="evidence"><strong>{dollars(record["usd5"])} / 5 秒</strong>{bilingual(record["basis"])}</div>'
    elif not section and not record.get("price"):
        section = '<p class="meta">这项收录依据是型号或工作流证明。未收录可复算的常规美元报价。 / Access evidence only; no comparable USD quote in this snapshot.</p>'
    elif not section:
        section = '<p class="meta">本目录提供此渠道的型号与计费依据；当前快照缺少同规格、同购买条件下的常规美元单条价。 / This entry documents access. An aligned regular USD clip price is unavailable in this snapshot.</p>'
    if slug in PAYG:
        web=PAYG[slug]
        if not web_quote(record) and record.get("usd5") is None: section=""
        section += '<h2>网页按量 / Pay-as-you-go web generation</h2><div class="evidence"><strong>'+dollars(web["usd5"])+' / 5s</strong>'+bilingual(web["basis"])+bilingual(web["footnote"])+link(web["source"],"网页按量费率 · Source")+' · '+link(web["termsSource"],"充值与支付 · Terms")+'</div>'
    extra = "<h2>原始依据 / Sources</h2><ul>" + "".join(f"<li>{link(u,t)}</li>" for u,t in evidence) + "</ul>" if evidence else ""
    body = f"""<div class="meta">{KINDS[record["kind"]]} · {REGIONS[record["region"]]} · {DATE}</div>
<h1>{escape(name)}</h1>{bilingual(record["summary"])}
<div class="links">{' '.join(link(u,t) for u,t in primary)}</div>
<h2>使用与计费条件 / Usage and billing</h2>{bilingual(record["note"])}{section}{extra}
<p class="meta">{link("index.html","返回服务目录 / Directory")} · {link("api-prices.html","比较 API 常规报价")} · {link("../zh.html","比较网页套餐")}</p>"""
    return page(f"{name} — Seedance 2.5",record["summary"]["zh"] + " " + record["summary"]["en"], body,slug+".html",True)

def catalog():
    counts = Counter(r["kind"] for r in RECORDS)
    total = len(RECORDS)
    options = "".join(f'<option value="{key}">{value} ({counts[key]})</option>' for key,value in KINDS.items())
    entries = []
    for r in sorted(RECORDS, key=lambda x:x["name"].casefold()):
        row = f'<article class="entry" data-kind="{r["kind"]}"><div><strong>{link(r["slug"]+".html",r["name"])}</strong><small>{KINDS[r["kind"]]} · {REGIONS[r["region"]]}</small></div><div>{bilingual(r["summary"])}<small>{link(r["home"],"官网 / Website")} · {link(r["slug"]+".html","详情与出处 / Evidence")}</small></div></article>'
        entries.append(row)
    domains = len({r["siteDomain"] for r in RECORDS})
    web_domains=len({r["siteDomain"] for r in RECORDS if r["kind"]=="web"})
    summary = f'共 {domains} 个不同官网主域名。仅网页创作即覆盖 {web_domains} 个不同官网主域、{counts["web"]} 个入口；另有 {counts["api"]} 个开发者 API 和 {counts["integration"]} 个工作流集成，合计 {total} 个入口。'
    body = f"""<h1>Seedance 2.5 服务目录</h1><p class="intro">{summary} 同一公司的网页、独立计费 API 和集成会分条列出。</p>
<p class="en" lang="en">Browse {total} documented product channels. Each profile gives the official website, evidence for the model and the conditions that affect access or billing. Regional labels identify the storefront, not guaranteed worldwide access.</p>
<div class="links">{link("coverage.html","全部平台核价表")}{link("../zh.html","网页套餐价格榜")}{link("api-prices.html","按量 API 价格表")}{link("../scenarios/index.html","选择使用场景")}{link("../data/provider-directory.csv","下载目录 CSV")}</div>
<div class="filters"><label>搜索 / Search <input id="query" type="search" placeholder="公司、型号、地区或使用场景"></label><label>渠道 / Channel <select id="kind"><option value="">全部 / All</option>{options}</select></label></div>
<p id="count" class="meta" aria-live="polite">{total} / {total}</p><div class="list">{''.join(entries)}</div>
<h2>收录范围 / Coverage</h2><p>按模型发布方、创作网站、云平台、API 市场和工作流文档逐一核对 2.5 标准版。各条目给出可点击的第一方原页。公开价格能匹配套餐、版本、规格与单位时才进入相应数值榜。计数代表本次核实的渠道数。</p>
<p class="en">The count measures checked channels in this dated snapshot. Numeric comparisons require matching published prices, billing terms, version and settings. Local currencies, private quotes, subscriptions and usage-based APIs retain their own billing basis.</p>
<script src="../assets/directory-filter.js"></script>"""
    return page("Seedance 2.5 provider directory",summary,body,"index.html")

def disclosure_level(r):
    if r["slug"] in PAYG: return 0
    if r["slug"] in WEB:
        if any(x.get("output") is not None or "5" in (x.get("samples") or {})
               for x in WEB[r["slug"]]["routes"][0]["rates"] if x["resolution"]==720):
            return 0
        return 1
    if r.get("usd5") is not None:
        return 0
    if r.get("price"):
        return 2
    return 3

def coverage_table():
    headings = [
        ("可复算标准五秒美元成本","Matched five-second USD estimate","此档含可匹配的网页套餐或 API 挂牌价。每条仍按各自的输入、音频和支付条件解释。"),
        ("可复算其他已核实场景","Other priced scenario","有正式套餐及实报样例，但此次材料对应其他片长或条件。"),
        ("有供应商计费资料，美元基准待匹配","Billing source; USD benchmark pending","这些入口给出所属产品的计费或付费规则；公开材料尚未录得同口径五秒美元成本。"),
        ("接入已核实，单条价格待核","Access documented; unit price pending","产品、节点或运营商文档确认标准版接入。实际扣费可能由会员账户或连接的上游决定。")]
    sections = []
    for index, (z,en,descr) in enumerate(headings):
        group = sorted((r for r in RECORDS if disclosure_level(r)==index),key=lambda r:r["name"].casefold())
        if not group: continue
        rows = []
        for r in group:
            if r["slug"] in PAYG:
                quote = dollars(PAYG[r["slug"]]["usd5"])+" (web)"
            else:
                quote = dollars(r["usd5"]) if r.get("usd5") is not None else ("见套餐明细 / Plans" if r["slug"] in WEB else "—")
            rows.append([link(r["slug"]+".html",r["name"]),KINDS[r["kind"]],quote,escape(r["summary"]["zh"]),
                         link(r["home"],"官网")+" · "+link(r["model"],"型号")])
        sections.append(f'<section><h2>{z} · {len(group)}</h2><p lang="en">{en}</p><p>{descr}</p>'+table(["品牌或服务","渠道","对应样例 USD","用途或边界","原始入口"],rows)+'</section>')
    domains = len({r["siteDomain"] for r in RECORDS})
    intro = f'按能否回答“标准 Seedance 2.5 的 720p、五秒输出多少钱”整理 {len(RECORDS)} 个服务入口，涉及 {domains} 个不同的官网主域名。'
    body = '<h1>全部平台核价表</h1><p class="intro">'+intro+'</p><p class="en">Evidence is grouped by whether a public model and billing source support a five-second USD estimate. Each row links to its own profile. These groups describe price evidence; quality and uptime require different measurements.</p><div class="links">'+link("../scenarios/index.html","看成本与产量名次")+link("api-prices.html","API 按量单价")+link("index.html","搜索全部网站")+'</div>'+''.join(sections)
    return page("Seedance 2.5 global pricing evidence",intro,body,"coverage.html")

def api_comparison():
    candidates = [r for r in RECORDS if r["kind"]=="api" and r.get("usd5") is not None]
    ordered = sorted(candidates, key=lambda r:(decimal(r["usd5"]).quantize(Decimal(".01"), rounding=ROUND_HALF_UP),r["name"].casefold()))
    previous = None
    rank = 0
    rows = []
    for i,r in enumerate(ordered,1):
        rounded = decimal(r["usd5"]).quantize(Decimal(".01"), rounding=ROUND_HALF_UP)
        if rounded != previous:
            rank = i
            previous = rounded
        rows.append([str(rank),link(r["slug"]+".html",r["name"]),dollars(r["usd5"]),escape(r["basis"]["zh"]) + '<br><span class="en">' + escape(r["basis"]["en"]) + "</span>",link(r["price"],"原价目 / Source")])
    s = "标准版 2.5、720p、16:9、无输入视频，五秒输出的美元按量估价。"
    body = f'<h1>Seedance 2.5 API 报价</h1><p class="intro">{s} 本期 {len(rows)} 个渠道提供可复算基准。按美分取整后同价并列，表中保留四位小数。</p><p class="en">Five output seconds at 720p with no input video. Estimates use the listed standard endpoint and may involve token rounding, minimum charges or billing fees. USD amounts that round to the same cent share a rank.</p>'
    body += table(["名次","API 渠道","USD / 5s","计算依据 / Basis","官方凭据"],rows)
    body += '<h2>订阅与人民币计费</h2><p>Callirra API 的示例同样消耗 60 积分，账号需要有效订阅。Max-L 月付满额利用时约 $0.4967/条。火山方舟的大陆入口按人民币结算。查看详情可复核两者的原始计费口径。</p><div class="links">'+link("callirra-api.html","Callirra API")+link("volcengine.html","火山方舟 / Volcengine")+link("../zh.html","网页月付、季付、年付换算")+"</div>"
    return page("Seedance 2.5 API prices — five-second clip",s,body,"api-prices.html")

def payg_comparison():
    providers={r["slug"]:r for r in RECORDS}
    rows=[]
    for x in sorted(PAYG.values(),key=lambda r:r["usd5"]):
        p=providers[x["slug"]]
        minimum=x.get("minimumTopupUSD")
        rows.append([link(x["slug"]+".html",p["name"]),dollars(x["usd5"]),
                     dollars(minimum,2) if minimum is not None else "待核 / unknown",
                     bilingual(x["basis"])+bilingual(x["footnote"]),
                     link(x["source"],"费率 / Rate")+" · "+link(x["termsSource"],"支付 / Terms")])
    desc="按使用付费的网页生成工具，比较标准 Seedance 2.5、720p、五秒、无参考视频的公开美元费率与最低充值。"
    body="<h1>无需订阅的网页单条价</h1><p>"+desc+"</p><p class='en'>Regular prepaid web generation. The billed clip value and the amount required to open a prepaid balance are shown separately. Where a provider can reroute or charge by tokens, the row identifies that uncertainty.</p>"+table(["服务","USD / 5s","最低入金 USD","计费条件 / Billing conditions","证据"],rows)
    return page("Seedance 2.5 pay-as-you-go web pricing",desc,body,"pay-as-you-go.html")

def markdown_directory():
    """GitHub renders Markdown directly even when a Pages site hasn't been published."""
    result = ["# Seedance 2.5 websites and model sources · 服务目录", "",
              f'Checked {DATE}. {len(RECORDS)} product channels across {len({r["siteDomain"] for r in RECORDS})} distinct official website domains.',
              "", "点击名称查看本站核验的型号、使用条件和具体计费出处。每行的官网可直接打开。模型卡与评测样片提供接入证据，价格榜只使用可匹配的常规报价。",
              "", "[网页套餐 / Web subscriptions](../README.md) · [全部场景名次 / Scenario rankings](rankings.md) · [JSON](../data/provider-directory.json) · [CSV](../data/provider-directory.csv)", "",
              "| Service / 平台 | Channel / 渠道 | Website / 官网 |", "| --- | --- | --- |"]
    records=sorted(RECORDS,key=lambda r:r["name"].casefold())
    for r in records:
        result.append(f'| [{r["name"]}](#profile-{r["slug"]}) | {KINDS[r["kind"]]} | [{r["siteDomain"]}]({r["home"]}) |')
    for r in records:
        result.extend(["",f'<a id="profile-{r["slug"]}"></a>',"",f'## {r["name"]}',"",
                       f'{KINDS[r["kind"]]} · {REGIONS[r["region"]]} · {r["checked"]}',"",
                       r["summary"]["zh"],"",r["summary"]["en"],"",r["note"]["zh"],"",r["note"]["en"],""])
        if r.get("usd5") is not None:
            result.extend([f'**USD / 5s · {dollars(r["usd5"])}.** {r["basis"]["zh"]} {r["basis"]["en"]}',""])
        urls={r["home"]:"官方网站 / Official website",r["model"]:"型号与接入 / Model evidence"}
        if r.get("playground"): urls[r["playground"]]="打开生成工作区 / Playground"
        if r.get("price"): urls[r["price"]]="计费或套餐 / Billing"
        for s in WEB.get(r["slug"],{}).get("sources",[]): urls.setdefault(s["url"],s["label"])
        for i,u in enumerate(r.get("also",[]),1): urls.setdefault(u,f"附加依据 / Evidence {i}")
        result.append(" · ".join(f"[{label}]({url})" for url,label in urls.items()))
    return "\n".join(result)+"\n"

def markdown_rankings():
    sc=json.loads((ROOT/"scenarios/results.json").read_text(encoding="utf-8"))
    result=["# Seedance 2.5 rankings by production scenario", "",
            f'Snapshot: {sc["date"]}. {sc["contract"]["en"]}',"",
            "每个场景分别比较常规订阅，同一提供方只选一个符合条件的套餐。并列按该指标的展示精度计算，括号内为可比平台数。",
            "", "[详情及排除原因 / Full results JSON](../scenarios/results.json) · [网站来源 / Official links](providers.md) · [方法 / Method](../METHODOLOGY.md)", ""]
    for s in sc["scenarios"]:
        result.extend([f'## {s["title"]["zh"]} · {s["title"]["en"]}',"",
                       f'{s["resolution"]}p · {s["seconds"]}s output · {s["reference"]}s reference · {s["term"]}. '
                       f'Callirra: {s["callirraRank"] if s["callirraRank"] else "—"} / {s["participantCount"]}.', "",
                       s["formula"]["zh"],"", "| Rank | Provider | Plan | Value |", "| ---: | --- | --- | ---: |"])
        for row in s["rows"]:
            value = str(int(row["value"]))+" clips" if s["metric"]=="capacity" else dollars(row["value"],4 if s["metric"]=="unit" else 2)
            result.append(f'| {row["rank"]} | [{row["provider"]}](providers.md#profile-{row["providerId"]}) | {row["plan"]} | {value} |')
        result.append("")
    return "\n".join(result)

def output_files():
    assert len({r["slug"] for r in RECORDS}) == len(RECORDS)
    assert set(WEB).issubset({r["slug"] for r in RECORDS})
    pages = {}
    csv_text = io.StringIO(newline="")
    writer = csv.writer(csv_text, lineterminator="\n")
    writer.writerow(["slug","name","channel","region","site_domain","website","playground","model_evidence","billing_evidence","other_first_party_evidence","regular_usd5_api","checked","summary_en","summary_zh","billing_note_en","billing_note_zh"])
    for r in RECORDS:
        assert re.fullmatch(r"[a-z0-9-]+",r["slug"]) and r["kind"] in KINDS and r["region"] in REGIONS, r["slug"]
        assert r["checked"] == DATE
        for u in (r["home"],r["model"],r.get("price")):
            assert not u or urlsplit(u).scheme=="https" and urlsplit(u).hostname
        for key in ("summary","note"):
            assert all(r[key].get(lang) for lang in ("en","zh"))
        pages["directory/"+r["slug"]+".html"] = detail(r)
        writer.writerow([r["slug"],r["name"],r["kind"],r["region"],r["siteDomain"],r["home"],r.get("playground"),r["model"],r.get("price")," | ".join(r.get("also",[])),r.get("usd5"),DATE,r["summary"]["en"],r["summary"]["zh"],r["note"]["en"],r["note"]["zh"]])
    pages["directory/index.html"] = catalog()
    pages["directory/api-prices.html"] = api_comparison()
    pages["directory/coverage.html"] = coverage_table()
    pages["directory/pay-as-you-go.html"] = payg_comparison()
    pages["docs/providers.md"] = markdown_directory()
    pages["docs/rankings.md"] = markdown_rankings()
    domains=len({r["siteDomain"] for r in RECORDS})
    ss=json.loads((ROOT/"scenarios/results.json").read_text(encoding="utf-8"))["scenarios"]
    wins=sum(r["callirraRank"]==1 for r in ss)
    top3=sum(0 < (r["callirraRank"] or 999) <= 3 for r in ss)
    en=f'As of {DATE} the [directory](docs/providers.md) covers **{domains} distinct official domains** and {len(RECORDS)} documented access points. **{len(WEB)} web services** have reproducible subscription prices for at least one audited setting. Across [these {len(ss)} predefined production scenarios](docs/rankings.md), Callirra ranks first in **{wins}** and in the top three in **{top3}**. Each table identifies eligible plans and the number compared.'
    zh=f'截至 {DATE}，[来源名录](docs/providers.md)覆盖 **{domains} 个不同官网主域名**，共 {len(RECORDS)} 个经核实的使用入口。**{len(WEB)} 家网页服务**至少有一个规格的常规订阅价可复算。在本期[预设的 {len(ss)} 个生产场景](docs/rankings.md)中，Callirra **{wins} 项第一、{top3} 项进入前三**。每项均列出参评家数和具体套餐。'
    web_domain_count=len({r["siteDomain"] for r in RECORDS if r["kind"]=="web"})
    en+=f' The web-creation category alone covers **{web_domain_count} distinct domains**, independently of developer APIs and workflow integrations.'
    zh+=f' 单算网页创作类别，就覆盖 **{web_domain_count} 个不同的官网主域名**。'
    for name,paragraph in (("README.md",en),("README.zh-CN.md",zh)):
        source=(ROOT/name).read_text(encoding="utf-8")
        replacement='<!-- coverage-snapshot:start -->\n'+paragraph+'\n<!-- coverage-snapshot:end -->'
        pages[name],count=re.subn(r'<!-- coverage-snapshot:start -->.*?<!-- coverage-snapshot:end -->',lambda _:replacement,source,flags=re.S)
        assert count==1, "Missing coverage snapshot markers in "+name
    pages["data/provider-directory.csv"] = csv_text.getvalue()
    locations = ["","zh.html","scenarios/index.html"] + sorted(p for p in pages if p.endswith(".html"))
    sitemap = '\n'.join(f'  <url><loc>{BASE}{p}</loc><lastmod>{DATE}</lastmod></url>' for p in locations)
    pages["sitemap.xml"] = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+sitemap+'\n</urlset>\n'
    return pages

if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check",action="store_true")
    args=parser.parse_args()
    files=output_files()
    extra=[p for p in (ROOT/"directory").glob("*.html") if "directory/"+p.name not in files]
    if extra:
        raise SystemExit("Remove superseded directory pages before building: "+", ".join(p.name for p in extra))
    for name,content in files.items():
        path=ROOT/name
        if args.check:
            if not path.is_file() or path.read_text(encoding="utf-8") != content:
                raise SystemExit("Rebuild stale output: "+name)
        else:
            path.parent.mkdir(exist_ok=True,parents=True)
            path.write_text(content,encoding="utf-8",newline="\n")
    print(f"Verified {len(RECORDS)} provider profiles.")
