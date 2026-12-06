(function () {
  'use strict';

  var h = ui.h;
  var PAGE_SIZE = 50;
  var TABS = [['all', 'All'], ['paid', 'Awaiting shipment'], ['shipped', 'Shipped'], ['refunded', 'Refunded'], ['cancelled', 'Cancelled']];

  var tabsEl = document.getElementById('tabs');
  var searchEl = document.getElementById('search');
  var rowsEl = document.getElementById('rows');
  var tableEl = document.getElementById('table');
  var stateEl = document.getElementById('state');
  var frameEl = document.getElementById('frame');
  var pagerEl = document.getElementById('pager');
  var barEl = document.getElementById('bulk-bar');
  var headCheck = document.getElementById('select-page');
  var statusEl = document.getElementById('list-status');

  var state = readUrl();
  var counts = null;
  var rows = [];
  var total = 0;
  var selected = new Set();
  var allMatching = false;
  var requestId = 0;
  var searchTimer;

  function readUrl() {
    var p = new URLSearchParams(location.search);
    var status = p.get('status');
    var page = parseInt(p.get('page'), 10);
    return {
      status: TABS.some(function (t) { return t[0] === status; }) ? status : 'all',
      q: p.get('q') || '',
      page: page > 0 ? page : 1
    };
  }

  function href(s) {
    var p = new URLSearchParams();
    if (s.status !== 'all') { p.set('status', s.status); }
    if (s.q) { p.set('q', s.q); }
    if (s.page > 1) { p.set('page', s.page); }
    var qs = p.toString();
    return location.pathname + (qs ? '?' + qs : '');
  }

  function go(next, replace) {
    state = next;
    history[replace ? 'replaceState' : 'pushState'](null, '', href(next));
    clearSelection();
    load();
  }

  function clearSelection() { selected.clear(); allMatching = false; }

  function renderTabs() {
    tabsEl.replaceChildren.apply(tabsEl, TABS.map(function (t) {
      var link = h('a', {
        class: 'tab', href: href({ status: t[0], q: state.q, page: 1 }),
        'aria-current': state.status === t[0] ? 'page' : null,
        onclick: function (e) { e.preventDefault(); if (state.status !== t[0]) { go({ status: t[0], q: state.q, page: 1 }); } }
      }, t[1], counts ? h('span', { class: 'tab-count' }, String(counts[t[0]])) : null);
      return h('li', null, link);
    }));
  }

  function renderRows() {
    stateEl.hidden = true;
    tableEl.hidden = false;
    frameEl.setAttribute('aria-busy', 'false');
    rowsEl.replaceChildren.apply(rowsEl, rows.map(function (o) {
      var check = h('input', {
        class: 'checkbox', type: 'checkbox', 'aria-label': 'Select ' + o.id, checked: selected.has(o.id),
        onchange: function () {
          if (check.checked) { selected.add(o.id); } else { selected.delete(o.id); allMatching = false; }
          tr.setAttribute('data-selected', check.checked);
          renderBulk();
        }
      });
      var tr = h('tr', { 'data-selected': String(selected.has(o.id)) },
        h('td', { class: 'check' }, check),
        h('td', null, h('a', { href: 'order.html?id=' + encodeURIComponent(o.id) }, o.id)),
        h('td', { class: 'clip', title: o.customerName }, o.customerName),
        h('td', null, fmt.date(o.createdAt)),
        h('td', { class: 'num' }, String(o.itemCount)),
        h('td', null, ui.badge(o.status)),
        h('td', { class: 'num' }, fmt.money(o.totalCents)));
      return tr;
    }));
  }

  function renderPager() {
    var pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (!total) { pagerEl.replaceChildren(); return; }
    var from = (state.page - 1) * PAGE_SIZE + 1;
    var to = Math.min(total, state.page * PAGE_SIZE);
    function step(label, page, disabled) {
      return h('button', {
        type: 'button', class: 'btn', disabled: disabled,
        onclick: function () { window.scrollTo(0, 0); go({ status: state.status, q: state.q, page: page }); }
      }, label);
    }
    pagerEl.replaceChildren(
      h('p', null, 'Showing ' + from + '\u2013' + to + ' of ' + total + ' orders'),
      h('nav', { 'aria-label': 'Pagination', class: 'pager-buttons' },
        step('Previous', state.page - 1, state.page <= 1),
        h('span', { class: 'tab-count' }, 'Page ' + state.page + ' of ' + pages),
        step('Next', state.page + 1, state.page >= pages)));
  }

  function renderBulk() {
    var count = allMatching ? total : selected.size;
    var onPage = rows.length > 0 && rows.every(function (o) { return selected.has(o.id); });
    headCheck.checked = onPage;
    headCheck.indeterminate = !onPage && rows.some(function (o) { return selected.has(o.id); });
    barEl.hidden = count === 0;
    if (!count) { barEl.replaceChildren(); return; }

    var message = allMatching
      ? 'All ' + total + ' matching orders selected'
      : selected.size + ' selected' + (onPage && total > rows.length ? ' on this page' : '');
    var parts = [h('span', { class: 'bulk-count' }, message)];
    if (onPage && !allMatching && total > rows.length) {
      parts.push(h('button', { type: 'button', class: 'btn-link', onclick: function () { allMatching = true; renderBulk(); } },
        'Select all ' + total + ' matching orders'));
    }
    parts.push(h('div', { class: 'bulk-actions' },
      h('button', { type: 'button', class: 'btn', onclick: function () { clearSelection(); renderRows(); renderBulk(); } }, 'Clear selection'),
      h('button', { type: 'button', class: 'btn btn-primary', id: 'bulk-ship', onclick: shipSelected }, 'Mark as shipped')));
    barEl.replaceChildren.apply(barEl, parts);
  }

  function shipSelected() {
    var button = document.getElementById('bulk-ship');
    button.disabled = true;
    var ids = allMatching
      ? api.listOrders({ status: state.status, q: state.q, page: 1, pageSize: total }).then(function (r) { return r.rows.map(function (o) { return o.id; }); })
      : Promise.resolve(Array.from(selected));
    ids.then(function (list) { return api.markShipped(list); }).then(function (result) {
      var n = result.ids.length;
      clearSelection();
      load(true);
      if (!n) { ui.toast('None of the selected orders were awaiting shipment'); return; }
      ui.toast(n + (n === 1 ? ' order' : ' orders') + ' marked as shipped', {
        undo: function () {
          api.unmarkShipped(result.ids).then(function () {
            ui.toast(n + (n === 1 ? ' order' : ' orders') + ' back to awaiting shipment');
            load(true);
          }, function (err) { ui.toast(err.message); });
        }
      });
    }, function (err) {
      button.disabled = false;
      ui.toast(err.message || 'Could not mark these orders as shipped');
    });
  }

  function load(quiet) {
    var id = ++requestId;
    renderTabs();
    if (!quiet) {
      stateEl.hidden = true;
      tableEl.hidden = false;
      frameEl.setAttribute('aria-busy', 'true');
      rowsEl.replaceChildren.apply(rowsEl, ui.skeletonRows(7, 8));
      statusEl.textContent = 'Loading orders\u2026';
      renderBulk();
    }
    Promise.all([
      api.listOrders({ status: state.status, q: state.q, page: state.page, pageSize: PAGE_SIZE }),
      api.countOrders({ q: state.q })
    ]).then(function (res) {
      if (id !== requestId) { return; }
      var pages = Math.max(1, Math.ceil(res[0].total / PAGE_SIZE));
      if (state.page > pages) { state.page = pages; history.replaceState(null, '', href(state)); load(); return; }
      rows = res[0].rows; total = res[0].total; counts = res[1];
      renderTabs();
      renderPager();
      statusEl.textContent = total + (total === 1 ? ' order' : ' orders') + ' found';
      if (!rows.length) {
        tableEl.hidden = true;
        frameEl.setAttribute('aria-busy', 'false');
        ui.showState(stateEl, { title: 'No orders match', text: 'Try a different status or search.', label: 'Clear filters', onAction: clearFilters });
      } else {
        renderRows();
      }
      renderBulk();
    }, function () {
      if (id !== requestId) { return; }
      tableEl.hidden = true;
      frameEl.setAttribute('aria-busy', 'false');
      pagerEl.replaceChildren();
      statusEl.textContent = '';
      ui.showState(stateEl, { title: 'Orders could not be loaded', text: 'Check your connection and try again.', label: 'Try again', onAction: function () { load(); } });
    });
  }

  function clearFilters() {
    searchEl.value = '';
    go({ status: 'all', q: '', page: 1 });
  }

  function exportOrders() {
    api.listOrders({ status: state.status, q: state.q, page: 1, pageSize: Math.max(total, 1) }).then(function (res) {
      var lines = ['Order,Customer,Placed,Items,Status,Total'].concat(res.rows.map(function (o) {
        return [o.id, '"' + o.customerName + '"', o.createdAt.slice(0, 10), o.itemCount, o.status, (o.totalCents / 100).toFixed(2)].join(',');
      }));
      var url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
      var a = h('a', { href: url, download: 'orders.csv' });
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      ui.toast('Exported ' + res.rows.length + ' orders');
    }, function () { ui.toast('Export failed. Try again.'); });
  }

  headCheck.addEventListener('change', function () {
    if (headCheck.checked) { rows.forEach(function (o) { selected.add(o.id); }); }
    else { clearSelection(); }
    renderRows();
    renderBulk();
  });

  document.getElementById('search-form').addEventListener('submit', function (e) { e.preventDefault(); });
  searchEl.addEventListener('input', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      var q = searchEl.value.trim();
      if (q !== state.q) { go({ status: state.status, q: q, page: 1 }, true); }
    }, 250);
  });

  document.getElementById('export-orders').addEventListener('click', exportOrders);

  window.addEventListener('popstate', function () {
    state = readUrl();
    searchEl.value = state.q;
    clearSelection();
    load();
  });

  searchEl.value = state.q;
  load();
})();
