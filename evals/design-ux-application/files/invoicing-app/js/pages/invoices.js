(function () {
  var view = document.getElementById('view');
  var invoices = [];
  var names = {};
  var state = { status: 'all', q: '' };
  var initial = T.params().status;
  if (initial) state.status = initial;

  Promise.all([api.getInvoices(), api.getClients()])
    .then(function (r) {
      invoices = r[0];
      r[1].forEach(function (c) {
        names[c.id] = c.name;
      });
      renderPage();
    })
    .catch(function () {});

  function renderPage() {
    var options = [
      ['all', 'All statuses'],
      ['draft', 'Draft'],
      ['sent', 'Sent'],
      ['overdue', 'Overdue'],
      ['paid', 'Paid'],
      ['unpaid', 'Unpaid']
    ]
      .map(function (o) {
        return '<option value="' + o[0] + '"' + (o[0] === state.status ? ' selected' : '') + '>' + o[1] + '</option>';
      })
      .join('');
    view.innerHTML =
      '<div class="toolbar">' +
      '<input class="grow" id="q" type="search" placeholder="Search invoices or clients" aria-label="Search invoices" value="' + T.esc(state.q) + '">' +
      '<select id="status" aria-label="Filter by status">' + options + '</select>' +
      '<a class="btn primary" href="new-invoice.html">New Invoice</a>' +
      '</div><div id="list"></div>';
    document.getElementById('q').addEventListener('input', function (e) {
      state.q = e.target.value;
      renderList();
    });
    document.getElementById('status').addEventListener('change', function (e) {
      state.status = e.target.value;
      renderList();
    });
    renderList();
  }

  function visible() {
    var q = state.q.trim().toLowerCase();
    return invoices
      .filter(function (inv) {
        if (state.status === 'unpaid') {
          if (inv.status !== 'sent' && inv.status !== 'overdue') return false;
        } else if (state.status !== 'all' && inv.status !== state.status) {
          return false;
        }
        if (!q) return true;
        return inv.number.toLowerCase().indexOf(q) >= 0 || names[inv.clientId].toLowerCase().indexOf(q) >= 0;
      })
      .sort(function (a, b) {
        return a.issueDate < b.issueDate ? 1 : a.issueDate > b.issueDate ? -1 : a.id < b.id ? 1 : -1;
      });
  }

  function renderList() {
    var rows = visible()
      .map(function (inv) {
        return (
          '<div class="row" onclick="openInvoice(\'' + inv.id + '\')">' +
          '<span>' + inv.number + '</span>' +
          '<span class="client">' + T.esc(names[inv.clientId]) + '</span>' +
          '<span><span class="dot dot-' + inv.status + '"></span></span>' +
          '<span>' + T.formatNumeric(inv.issueDate) + '</span>' +
          '<span>' + T.formatNumeric(inv.dueDate) + '</span>' +
          '<span class="num">' + T.formatMoney(T.totals(inv).total, inv.currency) + '</span>' +
          '<span class="row-actions">' +
          '<span class="icon" onclick="event.stopPropagation(); sendFromList(\'' + inv.id + '\')">&#9992;&#xFE0E;</span>' +
          '<span class="icon" onclick="event.stopPropagation(); duplicateFromList(\'' + inv.id + '\')">&#10064;</span>' +
          '<span class="icon" onclick="event.stopPropagation(); deleteFromList(\'' + inv.id + '\')">&#10005;</span>' +
          '</span></div>'
        );
      })
      .join('');
    document.getElementById('list').innerHTML =
      '<div class="list-box"><div class="list">' +
      '<div class="row head"><span>Invoice</span><span>Client</span><span>Status</span><span>Issued</span><span>Due</span><span class="num">Amount</span><span></span></div>' +
      rows +
      '</div></div>';
  }

  function find(id) {
    return invoices.filter(function (i) {
      return i.id === id;
    })[0];
  }

  window.openInvoice = function (id) {
    location.href = 'invoice.html?id=' + id;
  };

  window.sendFromList = function (id) {
    var inv = find(id);
    if (inv.status !== 'draft') {
      T.toast('Already sent', 'info');
      return;
    }
    inv.status = 'sent';
    var db = Store.read();
    db.invoices.forEach(function (i) {
      if (i.id === id) i.status = 'sent';
    });
    Store.write(db);
    renderList();
    T.toast('Sent', 'success');
    api.sendInvoice(id).catch(function (e) {
      console.error(e);
    });
  };

  window.duplicateFromList = function (id) {
    api
      .duplicateInvoice(id)
      .then(function (copy) {
        invoices.push(copy);
        renderList();
        T.toast('Document saved', 'success');
      })
      .catch(function (e) {
        console.error(e);
      });
  };

  window.deleteFromList = function (id) {
    if (!confirm('Delete invoice ' + id + '?')) return;
    api
      .deleteInvoice(id)
      .then(function () {
        invoices = invoices.filter(function (i) {
          return i.id !== id;
        });
        renderList();
        T.toast('Document deleted', 'success');
      })
      .catch(function (e) {
        console.error(e);
      });
  };
})();
