import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import engine from '../assets/engine.js';
import zh from '../assets/zh.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const data = read('data/prices.json').trim();
const db = JSON.parse(data);
const check = process.argv.includes('--check');
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
const link = (url, name) => '<a href="' + escape(url) + '">' + escape(name) + '</a>';
const dollars = (n, decimals=2) => '$' + n.toFixed(decimals);
const result = engine.compare(db,engine.defaults);
const rankRows = result.rows.map((r,i) => '<tr><td class="rank">' + String(i+1).padStart(2,'0') +
  '</td><th scope="row">' + link(r.provider.modelURL,r.provider.name) + '<a class="provider-detail" href="./directory/'+r.provider.id+'.html">Provider details ↗</a></th><td>' + escape(r.plan.name) +
  '</td><td>' + dollars(r.monthly) + '<small>' + dollars(r.due) + ' per term</small></td><td>' + dollars(r.effective,3) +
  '</td><td>' + dollars(r.full,3) + '</td><td>' + r.capacity + '</td></tr>').join('\n');
const sources = db.providers.map(p => '<article class="source" id="source-' + p.id + '"><h3>' + escape(p.name) + '</h3><p>' + escape(p.note) +
  '</p><p class="links">' + [link(p.home,'Website ↗'),link(p.modelURL,'Model / workspace ↗'),...p.sources.map(s=>link(s.url,s.label+' ↗'))].join(' ') + '</p></article>').join('\n');
const values = { BEST:dollars(result.rows[0].full,4), PREFERRED:escape(result.rows[0].provider.name+' · '+result.rows[0].plan.name),
  DATE:db.asOf, COUNT:result.rows.length+' of '+db.providers.length+' services with a fitting plan', ROWS:rankRows, SOURCES:sources,
  BENCHURL:escape(db.benchmark.url), OMITTED:result.omitted.map(r=>'<li>'+link('#source-'+r.provider.id,r.provider.name)+' '+escape(r.reason)+'</li>').join(''),
  DATA:data.replace(/</g,'\\u003c') };
function render(chinese) {
  const localValues = {...values, LANGPATH:chinese?'./index.html':'./zh.html', OTHERLANG:chinese?'en':'zh-CN', LANGNAME:chinese?'English':'中文'};
  let html = read('site/template.html').replace(/@@([A-Z]+)@@/g, (placeholder,key) => {
    if (key==='DATA') return placeholder;
    if (!(key in localValues)) throw Error('Missing template value '+key);
    return localValues[key];
  });
  if(chinese) {
    html=html.replace('<html lang="en">','<html lang="zh-CN">').replace(/>([^<>]+)</g,(_,t)=>'>'+zh.translate(t.replaceAll('&amp;','&')).replaceAll('&','&amp;')+'<');
  }
  return html.replace('@@DATA@@',()=>values.DATA);
}
const html = render(false);
const zhHtml = render(true);
const cols = ['version','verified_on','kind','provider','plan','route','term','upfront_usd','credits_per_month_equivalent','credit_allocation','resolution','billing','sample_output_seconds','sample_credits','output_credits_per_second','reference_credits_per_second','sample_usd','home_url','model_url','price_urls','notes'];
const records = [];
for (const p of db.providers) {
  const common = { version:db.version,verified_on:db.asOf,kind:'subscription',provider:p.name,home_url:p.home,model_url:p.modelURL,price_urls:p.sources.map(s=>s.url).join(' | '),notes:p.note };
  if (!p.routes.length) records.push({...common,kind:'coverage only'});
  for (const route of p.routes) for (const r of route.rates) for (const plan of p.plans) {
    for (const [term,upfront] of Object.entries(plan.termUSD)) {
      const row = {...common,plan:plan.name,route:route.name,term,upfront_usd:upfront,credits_per_month_equivalent:plan.credits,
        credit_allocation:plan.allocation || 'monthly',resolution:r.resolution,billing:route.billing,
        output_credits_per_second:r.output,reference_credits_per_second:r.reference};
      if (r.samples) for (const [sec,credits] of Object.entries(r.samples)) records.push({...row,sample_output_seconds:sec,sample_credits:credits});
      else records.push(row);
    }
  }
}
const b = db.benchmark;
for (const [res,usd] of Object.entries(b.samples)) records.push({version:db.version,verified_on:db.asOf,kind:'API benchmark',provider:b.name,
  resolution:res,sample_output_seconds:b.seconds,sample_usd:usd,home_url:b.home,model_url:b.modelURL,price_urls:b.url,notes:b.note});
function csv(v) { return '"' + String(v ?? '').replace(/"/g,'""') + '"'; }
const file = [cols.map(csv).join(','),...records.map(r=>cols.map(k=>csv(r[k])).join(','))].join('\n')+'\n';
for (const [name,content] of [['index.html',html],['zh.html',zhHtml],['data/prices.csv',file]]) {
  if (check) {
    if (read(name).replace(/\r\n/g,'\n') !== content.replace(/\r\n/g,'\n')) throw Error('Generated file is stale: '+name+'; run node scripts/build.mjs');
  } else fs.writeFileSync(path.join(root,name),content);
}
console.log((check?'Verified':'Built')+' index.html and '+records.length+' CSV records from '+db.version+'.');
