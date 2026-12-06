(function () {
  'use strict';

  var h = ui.h;
  var root = document.getElementById('order-root');
  var id = new URLSearchParams(location.search).get('id');
  var order = null;

  function crumbs() {
    return h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: 'index.html' }, 'Orders'));
  }

  function loading() {
    root.replaceChildren(crumbs(), h('div', { class: 'page-head' }, h('h1', null, 'Order')),
      h('div', { class: 'card', 'aria-busy': 'true' },
        h('div', { class: 'table-frame' }, h('table', { class: 'table table-static' }, h('tbody', null, ui.skeletonRows(4, 4))))));
  }

  function failed(err) {
    var box = h('div', { class: 'state' });
    var missing = err && err.code === 'not_found';
    ui.showState(box, missing
      ? { title: 'Order not found', text: 'There is no order with that number.' }
      : { title: 'This order could not be loaded', text: 'Check your connection and try again.', label: 'Try again', onAction: load });
    root.replaceChildren(crumbs(), h('div', { class: 'page-head' }, h('h1', null, 'Order')), h('div', { class: 'card' }, box));
  }

  function fact(label, value) {
    return h('div', { class: 'fact' }, h('dt', null, label), h('dd', null, value));
  }

  function itemsTable() {
    return h('div', { class: 'table-frame', role: 'region', 'aria-label': 'Items table', tabindex: '0' },
      h('table', { class: 'table table-static' },
        h('thead', null, h('tr', null,
          h('th', { scope: 'col' }, 'Item'), h('th', { scope: 'col' }, 'SKU'),
          h('th', { scope: 'col', class: 'num' }, 'Quantity'),
          h('th', { scope: 'col', class: 'num' }, 'Unit price'),
          h('th', { scope: 'col', class: 'num' }, 'Line total'))),
        h('tbody', null, order.items.map(function (i) {
          return h('tr', null, h('td', null, i.name), h('td', null, i.sku), h('td', { class: 'num' }, String(i.qty)),
            h('td', { class: 'num' }, fmt.money(i.unitCents)), h('td', { class: 'num' }, fmt.money(i.qty * i.unitCents)));
        })),
        h('tfoot', null, h('tr', null,
          h('th', { scope: 'row', colspan: '4', class: 'num' }, 'Total'),
          h('th', { class: 'num' }, fmt.money(order.totalCents))))));
  }

  function paymentStatus() {
    return { paid: 'Captured', shipped: 'Captured', refunded: 'Refunded', cancelled: 'Voided' }[order.status];
  }

  function actions() {
    var nodes = [];
    if (order.status === 'paid') {
      nodes.push(h('button', { type: 'button', class: 'btn btn-primary', id: 'ship', onclick: markShipped }, 'Mark as shipped'));
    }
    if (order.status === 'paid' || order.status === 'shipped') {
      var can = api.can('refund', order);
      nodes.push(h('button', {
        type: 'button', class: 'btn', id: 'refund', disabled: !can.allowed,
        'aria-describedby': can.allowed ? null : 'refund-note', onclick: openRefund
      }, 'Refund\u2026'));
      if (!can.allowed) { nodes.push(h('p', { id: 'refund-note', class: 'action-note' }, can.reason)); }
    }
    if (order.status === 'paid') {
      nodes.push(h('button', { type: 'button', class: 'btn btn-danger', id: 'cancel', onclick: cancelOrder }, 'Cancel order'));
    }
    return nodes.length ? h('div', { class: 'actions' }, nodes) : null;
  }

  function render() {
    root.replaceChildren(
      crumbs(),
      h('div', { class: 'page-head' }, h('h1', null, order.id), ui.badge(order.status)),
      h('dl', { class: 'facts' },
        fact('Customer', order.customer.name + ' \u00b7 ' + order.customer.email),
        fact('Placed', fmt.date(order.createdAt)),
        fact('Total', fmt.money(order.totalCents))),
      actions(),
      h('section', { class: 'card', 'aria-labelledby': 'items-title' }, h('h2', { id: 'items-title' }, 'Items'), itemsTable()),
      h('section', { class: 'card', 'aria-labelledby': 'payment-title' }, h('h2', { id: 'payment-title' }, 'Payment'),
        h('dl', { class: 'facts' },
          fact('Method', order.card.brand + ' ending ' + order.card.last4),
          fact('Amount', fmt.money(order.totalCents)),
          fact('Status', paymentStatus()))),
      h('section', { class: 'card', 'aria-labelledby': 'history-title' }, h('h2', { id: 'history-title' }, 'History'),
        h('ol', { class: 'history' }, order.history.map(function (e) {
          return h('li', null, h('span', null, e.text), h('time', { datetime: e.at }, fmt.dateTime(e.at)));
        }).reverse())));
  }

  function load() {
    loading();
    api.getOrder(id).then(function (o) { order = o; render(); }, failed);
  }

  function refresh() {
    return api.getOrder(id).then(function (o) { order = o; render(); });
  }

  function markShipped(event) {
    var button = event.currentTarget;
    button.disabled = true;
    api.markShipped([id]).then(function (result) {
      return refresh().then(function () {
        ui.toast('Order ' + id + ' marked as shipped', {
          undo: function () {
            api.unmarkShipped(result.ids).then(function () {
              ui.toast('Order ' + id + ' back to awaiting shipment');
              refresh();
            }, function (err) { ui.toast(err.message); });
          }
        });
      });
    }, function (err) {
      button.disabled = false;
      ui.toast(err.message || 'Could not mark this order as shipped');
    });
  }

  function openRefund() {
    var amount = fmt.money(order.totalCents);
    var card = order.card.brand + ' ending ' + order.card.last4;
    ui.openReview({
      title: 'Refund ' + order.id,
      effects: [
        'Refund ' + amount + ' to ' + card,
        'The customer is emailed a receipt',
        'This cannot be reversed'
      ],
      reason: { label: 'Reason', required: true },
      confirmLabel: 'Refund ' + amount,
      onConfirm: function (input) {
        return api.refundOrder(order.id, { amountCents: order.totalCents, reason: input.reason }).then(function (updated) {
          order = updated;
          render();
          return 'Refunded ' + amount + ' to ' + card;
        });
      }
    });
  }

  function cancelOrder() {
    if (!confirm('Are you sure?')) { return; }
    var previous = order.status;
    order.status = 'cancelled';
    render();
    api.cancelOrder(id).then(function (updated) {
      order = updated;
      render();
      ui.toast('Order ' + id + ' cancelled');
    }, function (err) {
      order.status = previous;
      render();
      ui.toast(err.message || 'Could not cancel this order');
    });
  }

  load();
})();
