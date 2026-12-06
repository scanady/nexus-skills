(function () {
  var view = document.getElementById('view');
  var id = T.params().id;
  var inv = null;
  var client = null;
  var editing = false;

  Promise.all([api.getInvoice(id), api.getClients()])
    .then(function (r) {
      inv = r[0];
      client = r[1].filter(function (c) {
        return c.id === inv.clientId;
      })[0];
      render();
    })
    .catch(function () {});

  function render() {
    var t = T.totals(inv);
    var rows = inv.items
      .map(function (it) {
        return (
          '<tr><td>' + T.esc(it.desc) + '</td><td class="num">' + it.qty + '</td><td class="num">' + T.formatMoney(it.rate, inv.currency) +
          '</td><td class="num">' + T.formatMoney(it.qty * it.rate, inv.currency) + '</td></tr>'
        );
      })
      .join('');
    view.innerHTML =
      '<div class="page-head"><div><h1 style="display:inline">' + inv.number + '</h1> <span class="badge badge-' + inv.status + '">' + T.statusLabel(inv.status) + '</span></div>' +
      '<div class="actions">' +
      (inv.status === 'draft' ? '<button class="btn primary" type="button" id="send">Submit</button>' : '') +
      '<button class="btn" type="button" id="edit">Edit</button>' +
      '<a class="btn" href="new-invoice.html?client=' + inv.clientId + '">Add Bill</a>' +
      '</div></div>' +
      '<section class="card"><dl class="fields">' +
      '<div><dt>Client</dt><dd>' + T.esc(client.name) + '</dd></div>' +
      '<div><dt>Email</dt><dd>' + (client.email ? T.esc(client.email) : '<span class="muted">None on file</span>') + '</dd></div>' +
      '<div><dt>Currency</dt><dd>' + inv.currency + '</dd></div>' +
      '<div><dt>Issued</dt><dd>' + T.formatISO(inv.issueDate) + '</dd></div>' +
      '<div><dt>Due</dt><dd>' + T.formatISO(inv.dueDate) + '</dd></div>' +
      '<div><dt>Payment terms</dt><dd>' + (inv.terms ? 'Net ' + inv.terms : 'Due on receipt') + '</dd></div>' +
      '</dl>' +
      '<table class="table"><thead><tr><th>Description</th><th class="num">Qty</th><th class="num">Rate</th><th class="num">Amount</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="totals"><div><span>Subtotal</span><span>' + T.formatMoney(t.subtotal, inv.currency) + '</span></div>' +
      '<div><span>Tax (' + (inv.taxRate || 0) + '%)</span><span>' + T.formatMoney(t.tax, inv.currency) + '</span></div>' +
      '<div class="grand"><span>Total</span><span>' + T.formatMoney(t.total, inv.currency) + '</span></div></div>' +
      (inv.notes ? '<p class="muted" style="margin-top:16px">' + T.esc(inv.notes) + '</p>' : '') +
      '</section>' +
      (editing ? editForm() : '');

    var send = document.getElementById('send');
    if (send) send.addEventListener('click', sendNow);
    document.getElementById('edit').addEventListener('click', function () {
      editing = !editing;
      render();
    });
    var form = document.getElementById('edit-form');
    if (form) {
      form.addEventListener('submit', saveEdit);
      document.getElementById('cancel').addEventListener('click', function () {
        editing = false;
        render();
      });
    }
  }

  function editForm() {
    var opts = ['draft', 'sent', 'overdue', 'paid']
      .map(function (s) {
        return '<option value="' + s + '"' + (s === inv.status ? ' selected' : '') + '>' + T.statusLabel(s) + '</option>';
      })
      .join('');
    return (
      '<form class="card" id="edit-form"><h2>Edit invoice</h2>' +
      '<div class="field"><label for="f-status">Status</label><select id="f-status">' + opts + '</select></div>' +
      '<div class="field"><label for="f-due">Due date</label><input id="f-due" type="date" value="' + inv.dueDate + '"></div>' +
      '<div class="field"><label for="f-notes">Notes</label><textarea id="f-notes">' + T.esc(inv.notes) + '</textarea></div>' +
      '<div class="actions"><button class="btn primary" type="submit">OK</button><button class="btn" type="button" id="cancel">Cancel</button></div></form>'
    );
  }

  function sendNow() {
    inv.status = 'sent';
    var db = Store.read();
    db.invoices.forEach(function (i) {
      if (i.id === inv.id) i.status = 'sent';
    });
    Store.write(db);
    render();
    T.toast('Sent', 'success');
    api.sendInvoice(inv.id).catch(function (e) {
      console.error(e);
    });
  }

  function saveEdit(e) {
    e.preventDefault();
    var patch = {
      status: document.getElementById('f-status').value,
      dueDate: document.getElementById('f-due').value || inv.dueDate,
      notes: document.getElementById('f-notes').value
    };
    api
      .updateInvoice(inv.id, patch)
      .then(function (updated) {
        inv = updated;
        editing = false;
        render();
        T.toast('Document saved', 'success');
      })
      .catch(function (err) {
        console.error(err);
      });
  }
})();
