'use strict';
const query = document.getElementById('query');
const kind = document.getElementById('kind');
const rows = Array.from(document.querySelectorAll('.entry'));
function filterProviders() {
  const requested = query.value.trim().toLocaleLowerCase();
  let count = 0;
  for (const row of rows) {
    const matches = row.textContent.toLocaleLowerCase().includes(requested) && (!kind.value || kind.value === row.dataset.kind);
    row.hidden = !matches;
    if (matches) count++;
  }
  document.getElementById('count').textContent = count + ' / ' + rows.length;
}
query.addEventListener('input', filterProviders);
kind.addEventListener('change', filterProviders);
