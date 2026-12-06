(function () {
  var view = document.getElementById('view');
  var clients = [];
  var invoices = [];
  var query = '';
  var adding = T.params().add === '1';

  Promise.all([api.getClients(), api.getInvoices()])
    .then(function (r) {
      clients = r[0];
      invoices = r[1];
      renderPage();
    })
    .catch(function () {});

  function renderPage() {
    view.innerHTML =
      '<div class="toolbar">' +
      '<input class="grow" id="q" type="search" placeholder="Search clients" aria-label="Search clients">' +
      '<span id="chip"></span>' +
      '<button class="btn primary" type="button" id="add">Add Client</button>' +
      '</div>' +
      '<div id="add-area"></div>' +
      '<div class="card table-card" id="table"></div>';
    document.getElementById('q').addEventListener('input', function (e) {
      query = e.target.value;
      renderChip();
      renderTable();
    });
    document.getElementById('add').addEventListener('click', function () {
      adding = !adding;
      renderAdd();
    });
    renderAdd();
    renderChip();
    renderTable();
  }

  function renderChip() {
    var chip = document.getElementById('chip');
    var q = query.trim();
    if (!q) {
      chip.innerHTML = '';
      return;
    }
    chip.innerHTML = '<span class="chip">Search: ' + T.esc(q) + '<button type="button" id="clear" aria-label="Clear search">&times;</button></span>';
    document.getElementById('clear').addEventListener('click', function () {
      query = '';
      document.getElementById('q').value = '';
      renderChip();
      renderTable();
    });
  }

  function renderAdd() {
    var area = document.getElementById('add-area');
    if (!adding) {
      area.innerHTML = '';
      return;
    }
    area.innerHTML =
      '<form class="card inline-form" id="add-form">' +
      '<div class="field"><label for="n-name">Name</label><input id="n-name" type="text" required></div>' +
      '<div class="field"><label for="n-email">Email</label><input id="n-email" type="email"></div>' +
      '<div class="field"><label for="n-rate">Hourly rate</label><input id="n-rate" type="number" min="0" step="any" value="100"></div>' +
      '<div class="field"><label for="n-terms">Payment terms</label><select id="n-terms"><option value="14">Net 14</option><option value="30" selected>Net 30</option><option value="45">Net 45</option></select></div>' +
      '<button class="btn primary" type="submit">Submit</button></form>';
    document.getElementById('add-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('n-name').value.trim();
      if (!name) return;
      api
        .createClient({
          name: name,
          contact: name,
          email: document.getElementById('n-email').value.trim(),
          phone: '',
          rate: parseFloat(document.getElementById('n-rate').value) || 0,
          terms: parseInt(document.getElementById('n-terms').value, 10),
          taxRate: 0
        })
        .then(function (c) {
          clients.push(c);
          adding = false;
          renderAdd();
          renderTable();
          T.toast('Client added', 'success');
        })
        .catch(function (err) {
          console.error(err);
        });
    });
  }

  function renderTable() {
    var q = query.trim().toLowerCase();
    var list = clients.filter(function (c) {
      return !q || c.name.toLowerCase().indexOf(q) >= 0 || (c.email || '').toLowerCase().indexOf(q) >= 0 || c.contact.toLowerCase().indexOf(q) >= 0;
    });
    var rows = list
      .map(function (c) {
        var open = 0;
        var owed = 0;
        invoices.forEach(function (inv) {
          if (inv.clientId === c.id && (inv.status === 'sent' || inv.status === 'overdue')) {
            open += 1;
            owed += T.totals(inv).total;
          }
        });
        return (
          '<tr><td>' + T.esc(c.name) + '<div class="muted">' + T.esc(c.contact) + '</div></td>' +
          '<td>' + (c.email ? T.esc(c.email) : '<span class="muted">&mdash;</span>') + '</td>' +
          '<td class="num">' + open + '</td><td class="num">' + T.formatMoney(owed) + '</td>' +
          '<td><button class="icon-btn" type="button" aria-label="Delete client" data-id="' + c.id + '">&#128465;&#xFE0E;</button></td></tr>'
        );
      })
      .join('');
    var table = document.getElementById('table');
    table.innerHTML =
      '<table class="table"><thead><tr><th>Client</th><th>Email</th><th class="num">Open invoices</th><th class="num">Owed</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>';
    Array.prototype.forEach.call(table.querySelectorAll('.icon-btn'), function (btn) {
      btn.addEventListener('click', function () {
        removeClient(btn.getAttribute('data-id'));
      });
    });
  }

  function removeClient(id) {
    if (!confirm('Are you sure?')) return;
    api
      .deleteClient(id)
      .then(function () {
        clients = clients.filter(function (c) {
          return c.id !== id;
        });
        invoices = invoices.filter(function (i) {
          return i.clientId !== id;
        });
        renderTable();
        T.toast('Client deleted', 'success');
      })
      .catch(function (err) {
        console.error(err);
      });
  }
})();
