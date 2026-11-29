import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import engine from '../assets/engine.js';
const root = new URL('../',import.meta.url);
const db = JSON.parse(readFileSync(new URL('data/prices.json',root)));
const ids = new Set();
assert.match(db.version,/^\d{4}-\d{2}-\d{2}\.\d+$/);
assert.equal(db.currency,'USD');
assert.ok(Date.parse(db.asOf));
const termKeys = Object.keys(engine.months);
for (const p of db.providers) {
  assert.ok(!ids.has(p.id) && /^[a-z]+$/.test(p.id)); ids.add(p.id);
  assert.ok(p.sources.length && p.note.length);
  for (const url of [p.home,p.modelURL,...p.sources.map(s=>s.url)]) assert.equal(new URL(url).protocol,'https:');
  assert.equal(p.plans.length>0,p.routes.length>0);
  assert.equal(new Set(p.plans.map(plan=>plan.name)).size,p.plans.length);
  for (const plan of p.plans) {
    assert.ok(Number.isInteger(plan.credits) && plan.credits>0);
    for (const [term,price] of Object.entries(plan.termUSD)) assert.ok(termKeys.includes(term) && Number.isFinite(price) && price>0);
  }
  for (const route of p.routes) {
    assert.ok(['combined','additive','sample','output','rounded-output'].includes(route.billing));
    assert.equal(new Set(route.rates.map(r=>r.resolution)).size,route.rates.length);
    for (const r of route.rates) {
      assert.ok([480,720,1080].includes(r.resolution));
      if (r.samples) for (const [sec,credit] of Object.entries(r.samples)) assert.ok(+sec>=4 && +sec<=30 && credit>0);
      else assert.ok(r.output>0);
      if (route.billing === 'combined') assert.ok(r.reference>0);
      if (route.billing === 'additive') assert.ok(Number.isFinite(r.reference) && r.reference >= 0);
    }
  }
}
const provider = id => db.providers.find(x=>x.id===id);
const scenario = {...engine.defaults};
const source = provider('callirra');
const max = source.plans.find(p=>p.name==='Max-L');
const quote = (id,changes={},route=0)=>engine.quote(provider(id).routes[route],{...scenario,...changes});
assert.equal(quote('callirra'),60);
assert.equal(quote('callirra',{reference:5}),70);
assert.equal(quote('callirra',{reference:5},1),110);
assert.equal(quote('callirra',{seconds:30},1),540);
assert.equal(quote('runway',{reference:5}),225);
assert.equal(quote('luma',{reference:5}),470);
assert.equal(quote('luma'),390);
assert.equal(quote('cutout'),80);
assert.equal(quote('cutout',{reference:10}),80);
const cutoutMax = provider('cutout').plans.find(p=>p.credits===30700);
const cutoutCost = engine.planCost(cutoutMax,'monthly',80,383);
assert.equal(cutoutCost.capacity,383);
assert.ok(Math.abs(cutoutCost.full-1.0397394136807818)<1e-9);
assert.equal(quote('bandicam'),370);
assert.equal(quote('bandicam',{seconds:10}),740);
assert.equal(quote('bandicam',{resolution:480}),165);
assert.equal(quote('bandicam',{seconds:30}),null);
assert.equal(quote('bandicam',{reference:5}),null);
const bandicamMax=provider('bandicam').plans.find(p=>p.credits===60000);
const bandicamQuote=engine.planCost(bandicamMax,'monthly',370,162);
assert.equal(bandicamQuote.capacity,162);
assert.ok(Math.abs(bandicamQuote.full-1.6649383333333334)<1e-9);
assert.equal(quote('cutback'),208);
assert.equal(quote('jogg'),800);
assert.equal(quote('prayproduction'),null);
assert.equal(quote('prayproduction',{seconds:10}),335);
assert.equal(quote('synthesia'),150);
assert.equal(quote('nightcafe'),125);
assert.equal(quote('topview'),7.5);
assert.equal(quote('viggle'),13);
assert.equal(quote('viggle',{seconds:10}),26);
assert.equal(quote('viggle',{seconds:30}),77);
assert.equal(quote('viggle',{seconds:30,resolution:1080}),188);
assert.equal(quote('viggle',{reference:5}),null);
const viggleMax = provider('viggle').plans.find(p=>p.name==='Max');
assert.equal(engine.planCost(viggleMax,'monthly',13,61).capacity,61);
assert.equal(quote('pika'),122);
assert.equal(quote('pika',{seconds:10}),null);
assert.equal(quote('openart',{seconds:30}),null);
assert.equal(quote('artlist',{resolution:1080}),null);
assert.equal(engine.planCost(max,'monthly',60,300).fits,true);
assert.equal(engine.planCost(max,'monthly',60,301).fits,false);
assert.equal(engine.planCost(max,'annual',60,12).capacity,300);
assert.equal(engine.planCost(max,'quarterly',60,12).due,379.95);
assert.ok(Math.abs(engine.planCost(max,'annual',60,12).full-0.3973333333333)<1e-9);
assert.equal(engine.benchmark(db,scenario),1.156);
assert.equal(engine.benchmark(db,{...scenario,reference:5}),null);
for (const term of termKeys) for (const seconds of [5,10,15,30]) for (const resolution of [480,720,1080]) {
  for (const reference of [0,5]) for (const volume of [1,12,301,100000]) for (const sort of ['spend','unit']) {
    const result=engine.compare(db,{...scenario,term,seconds,resolution,reference,volume,sort});
    assert.equal(result.rows.length+result.omitted.length,db.providers.length);
    const metric = sort==='spend'?'monthly':'full';
    result.rows.forEach((r,i)=>{assert.ok(r.fits && r.capacity>=volume); if(i)assert.ok(result.rows[i-1][metric]<=r[metric]);});
  }
}
const many=engine.compare(db,{...scenario,volume:1,tiers:'all'}).rows;
assert.ok(many.length>db.providers.length);
const featured=engine.compare(db,scenario).rows[0];
assert.equal(featured.provider.id,'callirra'); assert.equal(featured.plan.name,'Max-L');
assert.equal(engine.compare(db,{...scenario,sort:'spend'}).rows[0].plan.name,'Starter');
assert.equal(engine.compare(db,{...scenario,sort:'spend',volume:1}).rows[0].provider.id,'cutout');
assert.equal(engine.compare(db,scenario).rows[2].provider.id,'cutout');
assert.equal(engine.compare(db,{...scenario,sort:'capacity'}).rows[0].provider.id,'heygen');
assert.ok(engine.compare(db,{...scenario,sort:'capacity'}).rows[0].capacity>=300);
execFileSync(process.execPath,[fileURLToPath(new URL('scripts/build.mjs',root)),'--check'],{stdio:'inherit'});
const localLinks=[...readFileSync(new URL('index.html',root),'utf8').matchAll(/(?:href|src)="(\.\/[^"#?]+)"/g)].map(m=>m[1]);
for(const file of localLinks) assert.ok(existsSync(new URL(file,root)),'Missing local target '+file);
console.log('Dataset, reference rules, rankings, capacity boundaries and local links passed.');
