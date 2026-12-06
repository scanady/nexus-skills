(function () {
  var view = document.getElementById('view');

  Promise.all([api.getInvoices(), api.getClients()])
    .then(function (r) {
      render(r[0], r[1]);
    })
    .catch(function () {});

  function render(invoices, clients) {
    var names = {};
    clients.forEach(function (c) {
      names[c.id] = c.name;
    });

    var invoiced = 0;
    var billedCount = 0;
    var outstanding = 0;
    var overdueCount = 0;
    var draftCount = 0;
    var paidThisMonth = 0;
    var daysToPay = 0;
    var paidCount = 0;
    var byMonth = {};
    var byClient = {};

    invoices.forEach(function (inv) {
      var total = T.totals(inv).total;
      if (inv.status !== 'draft') {
        invoiced += total;
        billedCount += 1;
        var month = inv.issueDate.slice(0, 7);
        byMonth[month] = byMonth[month] || { total: 0, count: 0 };
        byMonth[month].total += total;
        byMonth[month].count += 1;
        byClient[inv.clientId] = byClient[inv.clientId] || { total: 0, count: 0 };
        byClient[inv.clientId].total += total;
        byClient[inv.clientId].count += 1;
      }
      if (inv.status !== 'paid') outstanding += total;
      if (inv.status === 'overdue') overdueCount += 1;
      if (inv.status === 'draft') draftCount += 1;
      if (inv.status === 'paid') {
        paidCount += 1;
        daysToPay += T.diffDays(inv.issueDate, inv.paidDate);
        if (inv.paidDate.slice(0, 7) === TODAY.slice(0, 7)) paidThisMonth += total;
      }
    });

    var kpis =
      '<div class="kpis">' +
      kpi('Total invoiced', T.formatMoney(invoiced)) +
      kpi('Outstanding', T.formatMoney(outstanding)) +
      '<a class="kpi" href="invoices.html?status=unpaid"><span class="kpi-label">Overdue</span><span class="kpi-value">' + overdueCount + '</span></a>' +
      kpi('Paid this month', T.formatMoney(paidThisMonth)) +
      kpi('Drafts', draftCount) +
      kpi('Clients', clients.length) +
      kpi('Average invoice', T.formatMoney(invoiced / billedCount)) +
      kpi('Average days to pay', Math.round(daysToPay / paidCount)) +
      '</div>';

    var months = [];
    for (var m = 1; m <= 11; m++) {
      var key = '2026-' + (m < 10 ? '0' + m : m);
      var entry = byMonth[key] || { total: 0, count: 0 };
      months.push({ key: key, label: T.formatShort(key + '-01').split(' ')[0], total: entry.total, count: entry.count });
    }

    var recent = invoices
      .slice()
      .sort(function (a, b) {
        return a.issueDate < b.issueDate ? 1 : a.issueDate > b.issueDate ? -1 : a.id < b.id ? 1 : -1;
      })
      .slice(0, 10);

    var top = Object.keys(byClient)
      .map(function (id) {
        return { id: id, total: byClient[id].total, count: byClient[id].count };
      })
      .sort(function (a, b) {
        return b.total - a.total;
      })
      .slice(0, 5);

    view.innerHTML =
      '<p class="welcome">Welcome back to Tally, the friendliest way to run the money side of your freelance business. ' +
      'Tally brings your invoices, clients and payments together in one beautifully simple place. ' +
      'Sit back, relax and let us take care of the paperwork so you can focus on the work you love.</p>' +
      kpis +
      '<section class="card"><h2>Revenue by month</h2><div class="chart">' + chart(months) + '</div></section>' +
      '<section class="card table-card"><table class="table"><thead><tr><th>Month</th><th class="num">Invoices</th><th class="num">Revenue</th></tr></thead><tbody>' +
      months
        .map(function (mo) {
          return '<tr><td>' + mo.label + ' 2026</td><td class="num">' + mo.count + '</td><td class="num">' + T.formatMoney(mo.total) + '</td></tr>';
        })
        .join('') +
      '</tbody></table></section>' +
      '<section class="card table-card"><h2 style="padding:16px 16px 0">Recent invoices</h2><table class="table"><thead><tr><th>Invoice</th><th>Client</th><th>Status</th><th>Issued</th><th class="num">Amount</th></tr></thead><tbody>' +
      recent
        .map(function (inv) {
          return (
            '<tr><td><a href="invoice.html?id=' + inv.id + '">' + inv.number + '</a></td><td>' + T.esc(names[inv.clientId]) +
            '</td><td><span class="dot dot-' + inv.status + '"></span></td><td>' + T.formatShort(inv.issueDate) +
            '</td><td class="num">' + T.formatMoney(T.totals(inv).total, inv.currency) + '</td></tr>'
          );
        })
        .join('') +
      '</tbody></table></section>' +
      '<section class="card"><h2>Latest Activity</h2><ul class="activity">' +
      recent
        .map(function (inv) {
          var verb = { draft: 'created for', sent: 'sent to', overdue: 'sent to', paid: 'paid by' }[inv.status];
          var date = inv.status === 'paid' ? inv.paidDate : inv.issueDate;
          return '<li>' + inv.number + ' ' + verb + ' ' + T.esc(names[inv.clientId]) + ' <span class="muted">· ' + T.formatShort(date) + '</span></li>';
        })
        .join('') +
      '</ul></section>' +
      '<section class="card table-card"><h2 style="padding:16px 16px 0">Top Clients</h2><table class="table"><thead><tr><th>Client</th><th class="num">Invoices</th><th class="num">Billed</th></tr></thead><tbody>' +
      top
        .map(function (t) {
          return '<tr><td>' + T.esc(names[t.id]) + '</td><td class="num">' + t.count + '</td><td class="num">' + T.formatMoney(t.total) + '</td></tr>';
        })
        .join('') +
      '</tbody></table></section>' +
      '<section class="card"><h2>Quick actions</h2><div class="quick">' +
      '<a class="btn primary" href="new-invoice.html">New Invoice</a>' +
      '<a class="btn primary" href="clients.html?add=1">Add Client</a>' +
      '<button class="btn primary" type="button" id="export">Export CSV</button>' +
      '</div></section>' +
      '<section class="card tips"><h2>Tips</h2><ul>' +
      '<li>Duplicate an invoice to bill a repeat client in seconds.</li>' +
      '<li>Add a short note with a PO number so your client\'s accounts team can match it.</li>' +
      '<li>Set your default payment terms in Settings once and forget about them.</li>' +
      '</ul></section>';

    document.getElementById('export').addEventListener('click', function () {
      T.exportCSV(invoices, clients);
    });
  }

  function kpi(label, value) {
    return '<div class="kpi"><span class="kpi-label">' + label + '</span><span class="kpi-value">' + value + '</span></div>';
  }

  function chart(months) {
    var W = 640;
    var H = 220;
    var pad = 28;
    var bw = 36;
    var max = Math.max.apply(
      null,
      months.map(function (m) {
        return m.total;
      })
    );
    var gap = (W - 2 * pad - months.length * bw) / (months.length - 1);
    var bars = months
      .map(function (m, i) {
        var h = Math.round((m.total / max) * (H - 70));
        var x = Math.round(pad + i * (bw + gap));
        var y = H - 30 - h;
        return (
          '<rect class="chart-bar" x="' + x + '" y="' + y + '" width="' + bw + '" height="' + h + '" rx="2"></rect>' +
          '<text class="chart-text" x="' + (x + bw / 2) + '" y="' + (y - 6) + '" text-anchor="middle">$' + Math.round(m.total / 1000) + 'k</text>' +
          '<text class="chart-text" x="' + (x + bw / 2) + '" y="' + (H - 12) + '" text-anchor="middle">' + m.label + '</text>'
        );
      })
      .join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' + bars + '</svg>';
  }
})();
