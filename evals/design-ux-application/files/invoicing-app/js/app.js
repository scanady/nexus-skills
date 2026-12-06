var T = (function () {
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var STATUS = { draft: 'Draft', sent: 'Sent', overdue: 'Overdue', paid: 'Paid' };
  var moneyFormats = {};

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function parse(s) {
    var p = s.split('-');
    return { y: +p[0], m: +p[1], d: +p[2] };
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatMoney(amount, currency) {
    var cur = currency || 'USD';
    if (!moneyFormats[cur]) {
      moneyFormats[cur] = new Intl.NumberFormat('en-US', { style: 'currency', currency: cur });
    }
    return moneyFormats[cur].format(amount);
  }

  function formatNumeric(s) {
    var p = parse(s);
    return pad(p.m) + '/' + pad(p.d) + '/' + p.y;
  }

  function formatISO(s) {
    return s;
  }

  function formatShort(s) {
    var p = parse(s);
    return MONTHS[p.m - 1] + ' ' + p.d;
  }

  function diffDays(a, b) {
    var x = parse(a);
    var y = parse(b);
    return Math.round((Date.UTC(y.y, y.m - 1, y.d) - Date.UTC(x.y, x.m - 1, x.d)) / 86400000);
  }

  function totals(inv) {
    var subtotal = 0;
    inv.items.forEach(function (it) {
      subtotal += Math.round(it.qty * it.rate * 100) / 100;
    });
    var tax = Math.round(subtotal * (inv.taxRate || 0)) / 100;
    return { subtotal: subtotal, tax: tax, total: Math.round((subtotal + tax) * 100) / 100 };
  }

  function params() {
    var out = {};
    var q = location.search.replace(/^\?/, '');
    if (!q) return out;
    q.split('&').forEach(function (pair) {
      var kv = pair.split('=');
      out[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' '));
    });
    return out;
  }

  function toast(text, kind) {
    var el = document.createElement('div');
    el.className = 'toast toast-' + (kind || 'info');
    el.setAttribute('role', 'status');
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(function () {
      el.remove();
    }, 3200);
  }

  function exportCSV(invoices, clients) {
    var names = {};
    clients.forEach(function (c) {
      names[c.id] = c.name;
    });
    var lines = [['Invoice', 'Client', 'Status', 'Issued', 'Due', 'Total']];
    invoices.forEach(function (inv) {
      lines.push([inv.number, names[inv.clientId], STATUS[inv.status], inv.issueDate, inv.dueDate, totals(inv).total.toFixed(2)]);
    });
    var csv = lines
      .map(function (row) {
        return row
          .map(function (v) {
            return '"' + String(v).replace(/"/g, '""') + '"';
          })
          .join(',');
      })
      .join('\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'tally-invoices.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function renderShell() {
    var sidebar = document.getElementById('sidebar');
    if (!sidebar) return;
    var file = location.pathname.split('/').pop() || 'index.html';
    var current = { 'invoice.html': 'invoices.html', 'new-invoice.html': 'invoices.html' }[file] || file;
    var items = [
      ['index.html', 'Home'],
      ['invoices.html', 'Invoices'],
      ['clients.html', 'Clients'],
      ['settings.html', 'Settings']
    ];
    var links = items
      .map(function (it) {
        return '<a href="' + it[0] + '"' + (it[0] === current ? ' aria-current="page"' : '') + '>' + it[1] + '</a>';
      })
      .join('');
    sidebar.innerHTML =
      '<a class="brand" href="index.html">Tally</a>' +
      '<nav aria-label="Main">' + links + '</nav>' +
      '<div class="account"><span class="avatar">DW</span><span><strong>Dana Whitfield</strong>Whitfield Design</span></div>';
  }

  renderShell();

  return {
    esc: esc,
    parse: parse,
    formatMoney: formatMoney,
    formatNumeric: formatNumeric,
    formatISO: formatISO,
    formatShort: formatShort,
    addDays: Store.addDays,
    diffDays: diffDays,
    totals: totals,
    params: params,
    toast: toast,
    exportCSV: exportCSV,
    statusLabel: function (s) {
      return STATUS[s];
    }
  };
})();
