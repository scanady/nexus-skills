(function () {
  var view = document.getElementById('view');
  var clients = [];
  var invoices = [];
  var settings = null;
  var number = '';
  var defaultRate = '';
  var form = null;

  Promise.all([api.getClients(), api.getInvoices(), api.getSettings(), api.getNextNumber()])
    .then(function (r) {
      clients = r[0];
      invoices = r[1];
      settings = r[2];
      number = r[3];
      render();
      var pre = T.params().client;
      if (pre) {
        form.elements.client.value = pre;
        applyClient(pre);
      }
    })
    .catch(function () {});

  function termsOptions(selected) {
    return [[0, 'Due on receipt'], [7, 'Net 7'], [14, 'Net 14'], [30, 'Net 30'], [45, 'Net 45'], [60, 'Net 60']]
      .map(function (o) {
        return '<option value="' + o[0] + '"' + (o[0] === selected ? ' selected' : '') + '>' + o[1] + '</option>';
      })
      .join('');
  }

  function itemRow() {
    return (
      '<div class="item-row">' +
      '<input class="i-desc" type="text" placeholder="Description">' +
      '<input class="i-qty" type="number" min="0" step="any" placeholder="Qty">' +
      '<input class="i-rate" type="number" min="0" step="any" placeholder="Rate" value="' + defaultRate + '">' +
      '<span class="amount">$0.00</span>' +
      '<button class="btn link i-del" type="button">Remove</button>' +
      '</div>'
    );
  }

  function render() {
    defaultRate = '';
    var clientOptions =
      '<option value="">Select client</option>' +
      clients
        .map(function (c) {
          return '<option value="' + c.id + '">' + T.esc(c.name) + '</option>';
        })
        .join('');
    view.innerHTML =
      '<form class="card" id="invoice-form" novalidate>' +
      '<div class="form-grid">' +
      '<select name="client">' + clientOptions + '</select>' +
      '<input name="number" type="text" placeholder="Invoice number" value="' + number + '">' +
      '<select name="currency"><option>USD</option><option>EUR</option><option>GBP</option></select>' +
      '<input name="issue" type="date" value="' + TODAY + '">' +
      '<select name="terms">' + termsOptions(settings.terms) + '</select>' +
      '<input name="due" type="date" value="' + T.addDays(TODAY, settings.terms) + '">' +
      '<input name="tax" type="number" min="0" step="any" placeholder="Tax rate %" value="' + settings.taxRate + '">' +
      '</div>' +
      '<div id="items">' + itemRow() + '</div>' +
      '<p><button class="btn" type="button" id="add-line">Add line</button></p>' +
      '<textarea name="notes" placeholder="Notes (optional)"></textarea>' +
      '<div class="totals"><div><span>Subtotal</span><span id="t-sub"></span></div><div><span>Tax</span><span id="t-tax"></span></div><div class="grand"><span>Total</span><span id="t-total"></span></div></div>' +
      '<p style="margin-top:24px"><button class="btn primary" type="submit" id="create">Create invoice</button></p>' +
      '</form>';
    form = document.getElementById('invoice-form');
    form.addEventListener('input', recalc);
    form.addEventListener('submit', submit);
    form.elements.client.addEventListener('change', function (e) {
      applyClient(e.target.value);
    });
    form.elements.issue.addEventListener('change', recomputeDue);
    form.elements.terms.addEventListener('change', recomputeDue);
    form.elements.currency.addEventListener('change', recalc);
    document.getElementById('add-line').addEventListener('click', function () {
      document.getElementById('items').insertAdjacentHTML('beforeend', itemRow());
    });
    document.getElementById('items').addEventListener('click', function (e) {
      if (!e.target.classList.contains('i-del')) return;
      var rows = document.querySelectorAll('.item-row');
      if (rows.length > 1) e.target.closest('.item-row').remove();
      recalc();
    });
    recalc();
  }

  function recomputeDue() {
    var issue = form.elements.issue.value;
    if (issue) form.elements.due.value = T.addDays(issue, parseInt(form.elements.terms.value, 10));
  }

  function lastInvoiceFor(clientId) {
    var mine = invoices.filter(function (i) {
      return i.clientId === clientId;
    });
    mine.sort(function (a, b) {
      return a.issueDate < b.issueDate ? 1 : -1;
    });
    return mine[0];
  }

  function applyClient(clientId) {
    var last = lastInvoiceFor(clientId);
    if (!last) return;
    defaultRate = last.items[0].rate;
    form.elements.terms.value = String(last.terms);
    form.elements.currency.value = last.currency;
    form.elements.tax.value = last.taxRate;
    Array.prototype.forEach.call(document.querySelectorAll('.i-rate'), function (input) {
      if (input.value === '') input.value = defaultRate;
    });
    recomputeDue();
    recalc();
  }

  function collectItems() {
    var out = [];
    Array.prototype.forEach.call(document.querySelectorAll('.item-row'), function (row) {
      var desc = row.querySelector('.i-desc').value.trim();
      var qty = parseFloat(row.querySelector('.i-qty').value);
      var rate = parseFloat(row.querySelector('.i-rate').value);
      if (desc && qty > 0 && rate >= 0) out.push({ desc: desc, qty: qty, rate: rate });
    });
    return out;
  }

  function recalc() {
    var cur = form.elements.currency.value;
    var subtotal = 0;
    Array.prototype.forEach.call(document.querySelectorAll('.item-row'), function (row) {
      var qty = parseFloat(row.querySelector('.i-qty').value) || 0;
      var rate = parseFloat(row.querySelector('.i-rate').value) || 0;
      var amount = Math.round(qty * rate * 100) / 100;
      row.querySelector('.amount').textContent = T.formatMoney(amount, cur);
      subtotal += amount;
    });
    var taxRate = parseFloat(form.elements.tax.value) || 0;
    var tax = Math.round(subtotal * taxRate) / 100;
    document.getElementById('t-sub').textContent = T.formatMoney(subtotal, cur);
    document.getElementById('t-tax').textContent = T.formatMoney(tax, cur);
    document.getElementById('t-total').textContent = T.formatMoney(subtotal + tax, cur);
  }

  function submit(e) {
    e.preventDefault();
    var items = collectItems();
    if (!form.elements.client.value || !items.length) {
      alert('Error: validation failed');
      render();
      return;
    }
    var button = document.getElementById('create');
    button.disabled = true;
    api
      .createInvoice({
        number: form.elements.number.value.trim() || number,
        clientId: form.elements.client.value,
        status: 'draft',
        issueDate: form.elements.issue.value,
        dueDate: form.elements.due.value,
        terms: parseInt(form.elements.terms.value, 10),
        currency: form.elements.currency.value,
        taxRate: parseFloat(form.elements.tax.value) || 0,
        items: items,
        notes: form.elements.notes.value
      })
      .then(function () {
        T.toast('Document saved', 'success');
        view.parentNode.innerHTML = '<p>Saved.</p>';
      })
      .catch(function (err) {
        console.error(err);
        button.disabled = false;
      });
  }
})();
