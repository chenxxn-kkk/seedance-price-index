/* Shared by the browser, static build, and checks. Monetary values are USD. */
(function (root) {
  'use strict';
  const months = { monthly: 1, quarterly: 3, annual: 12 };
  const defaults = { seconds: 5, resolution: 720, reference: 0, volume: 12, term: 'monthly', route: 'standard', tiers: 'best', sort: 'unit' };
  function quote(route, scenario) {
    const r = route.rates.find(x => x.resolution === scenario.resolution);
    if (!r) return null;
    const { seconds, reference } = scenario;
    if (reference > 0) {
      if (r.reference == null) return null;
      if (route.billing === 'combined') return r.reference * (seconds + reference);
      if (route.billing === 'additive') return r.output * seconds + r.reference * reference;
      return null;
    }
    if (route.billing === 'sample') return r.samples[seconds] ?? null;
    const outputCharge = r.output * seconds;
    return route.billing === 'rounded-output' ? Math.ceil(outputCharge) : outputCharge;
  }
  function planCost(plan, term, credits, volume) {
    const due = plan.termUSD[term];
    if (due == null || !(credits > 0)) return null;
    const monthly = due / months[term];
    const capacity = Math.floor(plan.credits / credits);
    return { due, monthly, credits, capacity, full: monthly * credits / plan.credits,
      effective: monthly / volume, fits: volume <= capacity, usage: volume * credits / plan.credits };
  }
  function order(a, b, key) {
    if (key === 'capacity') return b.capacity - a.capacity || a.monthly - b.monthly || a.provider.name.localeCompare(b.provider.name);
    const field = key === 'unit' ? 'full' : 'monthly';
    return a[field] - b[field] || a.monthly - b.monthly || a.provider.name.localeCompare(b.provider.name) || a.plan.name.localeCompare(b.plan.name);
  }
  function compare(db, scenario) {
    const included = [], omitted = [];
    for (const provider of db.providers) {
      const route = provider.routes.find(r => r.id === (provider.id === 'callirra' ? scenario.route : 'default'));
      const credits = route ? quote(route, scenario) : null;
      if (credits == null) {
        omitted.push({ provider, reason: 'No matching published generation quote' });
        continue;
      }
      const available = provider.plans.map(plan => {
        const cost = planCost(plan, scenario.term, credits, scenario.volume);
        return cost && { provider, route, plan, ...cost };
      }).filter(Boolean);
      const fits = available.filter(row => row.fits).sort((a,b) => order(a,b,scenario.sort));
      if (!fits.length) {
        const max = available.length ? Math.max(...available.map(r => r.capacity)) : 0;
        omitted.push({ provider, reason: !available.length ? 'No audited plan for this billing term' : 'Allowance covers at most ' + max + ' clips per month' });
      } else if (scenario.tiers === 'all') {
        included.push(...fits);
      } else {
        included.push(fits[0]);
      }
    }
    return { rows: included.sort((a,b) => order(a,b,scenario.sort)), omitted };
  }
  function benchmark(db, scenario) {
    if (scenario.reference) return null;
    return db.benchmark.samples[scenario.resolution] * scenario.seconds / db.benchmark.seconds;
  }
  const api = { defaults, months, quote, planCost, compare, benchmark };
  root.SeedanceIndex = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
