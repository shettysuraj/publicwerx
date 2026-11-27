// Renders /books.json into the ledger on /books. The JSON is hand-edited and
// committed (see CLAUDE.md "The books"); this file only displays it.
// Entry: { date: 'YYYY-MM-DD', type: 'in' | 'out', amount: 12.34, what: '...', who?: 'Name' }
(function () {
  const $ = (id) => document.getElementById(id);
  const money = (n) => '$' + Number(n).toFixed(2);
  const dot = (d) => String(d).replace(/-/g, '.');
  const el = (tag, text, style) => {
    const e = document.createElement(tag);
    if (text != null) e.textContent = text;
    if (style) e.setAttribute('style', style);
    return e;
  };

  function render(books) {
    const entries = (books.entries || []).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
    const sum = (t) => entries.filter((e) => e.type === t).reduce((n, e) => n + Number(e.amount || 0), 0);
    const inn = sum('in'), out = sum('out');

    const totals = $('totals');
    totals.textContent = '';
    for (const [label, value] of [['Money in', inn], ['Money out', out], ['Balance', inn - out]]) {
      const box = el('div'); box.className = 'payment-item';
      box.append(el('h3', label), el('p', money(value), 'font-size:24px;font-weight:700'));
      totals.append(box);
    }

    const rows = $('ledger-rows');
    rows.textContent = '';
    if (!entries.length) {
      rows.append(el('p', 'No entries yet.', 'font-style:italic;opacity:.7'));
    } else {
      const table = el('table', null, 'width:100%;border-collapse:collapse;font-size:15px');
      const head = el('tr');
      for (const h of ['Date', 'What', 'In', 'Out']) head.append(el('th', h, 'text-align:left;padding:8px 6px;border-bottom:1px solid currentColor;opacity:.8'));
      table.append(head);
      for (const e of entries) {
        const tr = el('tr');
        const what = e.type === 'in' ? (e.what || 'Gift') + ' · ' + (e.who || 'Anonymous') : e.what || '';
        tr.append(
          el('td', dot(e.date), 'padding:8px 6px;white-space:nowrap'),
          el('td', what, 'padding:8px 6px'),
          el('td', e.type === 'in' ? money(e.amount) : '', 'padding:8px 6px;white-space:nowrap'),
          el('td', e.type === 'out' ? money(e.amount) : '', 'padding:8px 6px;white-space:nowrap'),
        );
        table.append(tr);
      }
      const wrap = el('div', null, 'overflow-x:auto');
      wrap.append(table);
      rows.append(wrap);
    }
    $('updated').textContent = books.updated ? 'Last updated ' + dot(books.updated) + '.' : '';
  }

  // Match the crypto widget to the page theme (theme.js sets data-theme on <html>
  // for an explicit choice; otherwise follow the OS).
  const pp = document.querySelector('peer-pay');
  if (pp) {
    const t = document.documentElement.getAttribute('data-theme');
    const dark = t ? t === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    pp.setAttribute('theme', dark ? 'dark' : 'light');
  }

  fetch('/books.json', { cache: 'no-cache' })
    .then((r) => r.json())
    .then(render)
    .catch(() => { $('ledger-rows').textContent = 'Could not load the ledger.'; });
})();
