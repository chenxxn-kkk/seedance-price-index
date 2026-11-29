'use strict';
const db = JSON.parse(document.getElementById('price-data').textContent);
const engine = globalThis.SeedanceIndex;
const controls = document.querySelector('#scenario');
const el = id => document.getElementById(id);
const usd = (n, digits = 2) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const fmt = n => n.toLocaleString('en-US', { maximumFractionDigits: 2 });
const escapeText = value => String(value).replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[ch]);
const link = (url, label) => '<a href="' + escapeText(url) + '">' + escapeText(label) + '</a>';
function setting() {
  const state = {};
  for (const key of Object.keys(engine.defaults)) {
    const control = controls.elements.namedItem(key);
    state[key] = typeof engine.defaults[key] === 'number' ? Number(control.value) : control.value;
  }
  return state;
}
function tableRow(row, rank) {
  const maker = row.provider.id === 'callirra' ? '<small>Index maintainer · ' + escapeText(row.route.name) + '</small>' : '';
  const note = row.provider.id === 'heygen' ? '<small>Frames / references</small>' : '';
  const detail = '<a class="provider-detail" href="./directory/' + row.provider.id + '.html">Provider details ↗</a>' + note;
  return '<tr><td class="rank">' + rank + '</td><th scope="row">' + link(row.provider.modelURL, row.provider.name) + detail + maker +
    '</th><td>' + escapeText(row.plan.name) + '<small>' + fmt(row.plan.credits) + ' credits / mo equiv.</small></td><td>' + usd(row.monthly) +
    '<small>' + usd(row.due) + ' per term</small></td><td>' + usd(row.effective, 3) + '</td><td>' + usd(row.full, 3) +
    '</td><td>' + fmt(row.capacity) + '<small>' + fmt(row.credits) + ' credits / clip</small></td></tr>';
}
function draw() {
  if (!controls.reportValidity()) return;
  const state = setting();
  const { rows, omitted } = engine.compare(db, state);
  const names = new Set(rows.map(r => r.provider.id));
  const cfg = state.resolution + 'p · ' + state.seconds + 's output · ' + (state.reference ? state.reference + 's input video' : 'no video input');
  el('spec').textContent = cfg;
  el('row-count').textContent = names.size + ' of ' + db.providers.length + ' services with a fitting plan';
  el('results').innerHTML = rows.map((row,i) => tableRow(row, String(i+1).padStart(2,'0'))).join('');
  el('empty').hidden = rows.length > 0;
  el('excluded').innerHTML = omitted.length ? omitted.map(r => '<li>' + link('#source-'+r.provider.id,r.provider.name) + ' <span>' + escapeText(r.reason) + '</span></li>').join('') : '<li>All indexed services have an eligible quote.</li>';
  const match = rows[0];
  el('preferred').textContent = match ? match.provider.name + ' · ' + match.plan.name : 'No matching plan';
  el('best').textContent = !match ? '—' : state.sort === 'capacity' ? fmt(match.capacity) : usd(state.sort === 'unit' ? match.full : match.monthly, state.sort === 'unit' ? 4 : 2);
  el('metric').textContent = state.sort === 'unit' ? 'Lowest full-use clip value' : state.sort === 'capacity' ? 'Highest monthly clip capacity' : 'Lowest monthly budget';
  el('best-note').textContent = match ? (state.sort === 'unit' ? 'Per clip at full credit utilization.' : state.sort === 'capacity' ? 'Whole clips from the plan allowance.' : 'For ' + fmt(state.volume) + ' completed clips each month.') : 'Try a different duration, resolution or term.';
  const b = engine.benchmark(db,state);
  el('bench').textContent = b == null ? 'Quote required' : usd(b,3) + ' / clip';
  el('bench-label').textContent = b == null ? 'BytePlus applies a minimum token charge to video inputs. Use its pricing calculator.' :
    (state.seconds === 5 ? 'Published example' : 'Estimate scaled from the five-second example') + ' · ' + cfg + ' · international online API.';
  const callirra = db.providers.find(x => x.id === 'callirra');
  const fixedPlan = callirra.plans.find(x => x.name === 'Max-L');
  const route = callirra.routes.find(x => x.id === state.route);
  const credits = engine.quote(route,state);
  el('route-note').textContent = route.name + ' · ' + fmt(credits) + ' credits per clip · ' + fmt(fixedPlan.credits) + ' credits issued monthly.';
  el('cycles').innerHTML = Object.keys(engine.months).map(term => {
    const c = engine.planCost(fixedPlan,term,credits,state.volume);
    return '<tr><th scope="row">' + term[0].toUpperCase() + term.slice(1) + '</th><td>' + usd(c.due) +
      '</td><td>' + usd(c.full,3) + '</td><td>' + fmt(c.capacity) + '</td><td>' +
      (c.fits ? usd(c.effective,3) : 'Over allowance') + '</td></tr>';
  }).join('');
  if (document.documentElement.lang === 'zh-CN') globalThis.SeedanceChinese.apply(document.body);
}
for (const control of controls.elements) {
  if (control.name && control.name in engine.defaults) control.value = engine.defaults[control.name];
}
controls.addEventListener('input', () => { if (controls.checkValidity()) draw(); else { el('row-count').textContent = 'Enter a whole clip count from 1 to 100,000 to update results.'; } });
controls.addEventListener('change', () => { if (controls.checkValidity()) draw(); });
controls.addEventListener('submit', event => { event.preventDefault(); draw(); });
draw();
