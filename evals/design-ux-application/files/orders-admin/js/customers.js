(function () {
  'use strict';

  var h = ui.h;
  var searchEl = document.getElementById('search');
  var rowsEl = document.getElementById('rows');
  var tableEl = document.getElementById('table');
  var stateEl = document.getElementById('state');
  var frameEl = document.getElementById('frame');
  var statusEl = document.getElementById('list-status');
  var q = new URLSearchParams(location.search).get('q') || '';
  var requestId = 0;
  var timer;

  function load() {
    var id = ++requestId;
    stateEl.hidden = true;
    tableEl.hidden = false;
    frameEl.setAttribute('aria-busy', 'true');
    rowsEl.replaceChildren.apply(rowsEl, ui.skeletonRows(5, 8));
    statusEl.textContent = 'Loading customers\u2026';
    api.listCustomers({ q: q }).then(function (res) {
      if (id !== requestId) { return; }
      frameEl.setAttribute('aria-busy', 'false');
      statusEl.textContent = res.total + (res.total === 1 ? ' customer' : ' customers') + ' found';
      if (!res.rows.length) {
        tableEl.hidden = true;
        ui.showState(stateEl, { title: 'No customers match', text: 'Try a different name or email.', label: 'Clear search', onAction: clear });
        return;
      }
      rowsEl.replaceChildren.apply(rowsEl, res.rows.map(function (c) {
        return h('tr', null,
          h('td', { class: 'clip', title: c.name }, c.name),
          h('td', null, c.email),
          h('td', { class: 'num' }, String(c.orderCount)),
          h('td', { class: 'num' }, fmt.money(c.spentCents)),
          h('td', null, c.lastOrderAt ? fmt.date(c.lastOrderAt) : 'No orders'));
      }));
    }, function () {
      if (id !== requestId) { return; }
      frameEl.setAttribute('aria-busy', 'false');
      tableEl.hidden = true;
      statusEl.textContent = '';
      ui.showState(stateEl, { title: 'Customers could not be loaded', text: 'Check your connection and try again.', label: 'Try again', onAction: load });
    });
  }

  function setQuery(value) {
    q = value;
    var qs = q ? '?q=' + encodeURIComponent(q) : location.pathname;
    history.replaceState(null, '', qs);
    load();
  }

  function clear() { searchEl.value = ''; setQuery(''); }

  document.getElementById('search-form').addEventListener('submit', function (e) { e.preventDefault(); });
  searchEl.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var value = searchEl.value.trim();
      if (value !== q) { setQuery(value); }
    }, 250);
  });

  searchEl.value = q;
  load();
})();
