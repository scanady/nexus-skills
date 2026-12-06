(function () {
  'use strict';

  var STATE_KEY = 'parcelwise.state';
  var ROLE_KEY = 'parcelwise.role';
  var LEAD_LIMIT_CENTS = 50000;
  var NEEDS_LEAD = 'Refunds over $500.00 need an ops lead';

  var orders = PW_DATA.orders;
  var customers = PW_DATA.customers;
  var byId = {};
  var customerById = {};
  orders.forEach(function (o) { byId[o.id] = o; });
  customers.forEach(function (c) { customerById[c.id] = c; });

  var rng = PW_DATA.mulberry32(404);

  function readChanges() {
    try { return JSON.parse(sessionStorage.getItem(STATE_KEY)) || {}; } catch (e) { return {}; }
  }
  function writeChanges(changes) {
    try { sessionStorage.setItem(STATE_KEY, JSON.stringify(changes)); } catch (e) { /* storage unavailable */ }
  }

  function now() { return TODAY + 'T' + new Date().toISOString().slice(11, 19) + 'Z'; }
  function fail(code, message) { var err = { code: code, message: message }; throw err; }

  function respond(work) {
    return new Promise(function (resolve, reject) {
      setTimeout(function () {
        try { resolve(work()); } catch (err) { reject(err); }
      }, 300 + Math.floor(rng() * 601));
    });
  }

  function merge(base, change) {
    return change ? Object.assign({}, base, { status: change.status, history: change.history }) : base;
  }

  function current(id) {
    var base = byId[id];
    return base ? merge(base, readChanges()[id]) : null;
  }

  function snapshot() {
    var changes = readChanges();
    return orders.map(function (base) { return merge(base, changes[base.id]); });
  }

  function update(id, status, events) {
    var changes = readChanges();
    var order = current(id);
    changes[id] = { status: status, history: events || order.history };
    writeChanges(changes);
  }

  function append(id, status, texts) {
    var order = current(id);
    var at = now();
    update(id, status, order.history.concat(texts.map(function (text) { return { at: at, text: text }; })));
  }

  function view(id) {
    var o = current(id);
    return JSON.parse(JSON.stringify(Object.assign({}, o, { customer: customerById[o.customerId] })));
  }

  function row(o) {
    return {
      id: o.id,
      customerName: customerById[o.customerId].name,
      createdAt: o.createdAt,
      itemCount: o.items.reduce(function (sum, i) { return sum + i.qty; }, 0),
      totalCents: o.totalCents,
      status: o.status
    };
  }

  function matches(o, q) {
    if (!q) { return true; }
    var c = customerById[o.customerId];
    return (o.id + ' ' + c.name + ' ' + c.email).toLowerCase().indexOf(q) !== -1;
  }

  function currentRole() {
    try { return localStorage.getItem(ROLE_KEY) === 'lead' ? 'lead' : 'agent'; } catch (e) { return 'agent'; }
  }

  var api = {
    role: currentRole,

    can: function (action, order) {
      if (action === 'refund' && currentRole() === 'agent' && order.totalCents > LEAD_LIMIT_CENTS) {
        return { allowed: false, reason: NEEDS_LEAD };
      }
      return { allowed: true, reason: '' };
    },

    listOrders: function (opts) {
      opts = opts || {};
      var status = opts.status && opts.status !== 'all' ? opts.status : null;
      var q = (opts.q || '').trim().toLowerCase();
      var page = opts.page || 1;
      var size = opts.pageSize || 50;
      return respond(function () {
        var matched = [];
        var all = snapshot();
        for (var i = all.length - 1; i >= 0; i--) {
          var o = all[i];
          if ((!status || o.status === status) && matches(o, q)) { matched.push(o); }
        }
        return { rows: matched.slice((page - 1) * size, page * size).map(row), total: matched.length };
      });
    },

    countOrders: function (opts) {
      var q = ((opts && opts.q) || '').trim().toLowerCase();
      return respond(function () {
        var counts = { all: 0, paid: 0, shipped: 0, refunded: 0, cancelled: 0 };
        snapshot().forEach(function (o) {
          if (matches(o, q)) { counts.all++; counts[o.status]++; }
        });
        return counts;
      });
    },

    getOrder: function (id) {
      return respond(function () {
        if (!byId[id]) { fail('not_found', 'We could not find that order'); }
        return view(id);
      });
    },

    listCustomers: function (opts) {
      var q = ((opts && opts.q) || '').trim().toLowerCase();
      return respond(function () {
        var all = snapshot();
        var rows = customers.filter(function (c) {
          return !q || (c.name + ' ' + c.email).toLowerCase().indexOf(q) !== -1;
        }).map(function (c) {
          var mine = all.filter(function (o) { return o.customerId === c.id; });
          var kept = mine.filter(function (o) { return o.status === 'paid' || o.status === 'shipped'; });
          return {
            id: c.id,
            name: c.name,
            email: c.email,
            orderCount: mine.length,
            spentCents: kept.reduce(function (sum, o) { return sum + o.totalCents; }, 0),
            lastOrderAt: mine.length ? mine[mine.length - 1].createdAt : null
          };
        });
        return { rows: rows, total: rows.length };
      });
    },

    refundOrder: function (id, opts) {
      return respond(function () {
        var o = current(id);
        if (!o) { fail('not_found', 'We could not find that order'); }
        if (o.status === 'refunded') { fail('already_refunded', 'This order has already been refunded'); }
        if (o.status === 'cancelled') { fail('not_refundable', 'A cancelled order has nothing to refund'); }
        var check = api.can('refund', o);
        if (!check.allowed) { fail('needs_lead', check.reason); }
        if (id.slice(-1) === '7') { fail('gateway_declined', 'The card network declined this refund'); }
        if (opts.amountCents !== o.totalCents) { fail('invalid_amount', 'The refund must match the order total'); }
        append(id, 'refunded', [
          'Refunded ' + fmt.money(o.totalCents) + ' to ' + o.card.brand + ' ending ' + o.card.last4,
          'Receipt emailed to customer'
        ]);
        return view(id);
      });
    },

    markShipped: function (ids) {
      return respond(function () {
        var changed = ids.filter(function (id) { return current(id) && current(id).status === 'paid'; });
        changed.forEach(function (id) { append(id, 'shipped', ['Marked as shipped']); });
        return { ids: changed };
      });
    },

    unmarkShipped: function (ids) {
      return respond(function () {
        var changed = ids.filter(function (id) {
          var o = current(id);
          return o && o.status === 'shipped' && o.history[o.history.length - 1].text === 'Marked as shipped';
        });
        changed.forEach(function (id) { update(id, 'paid', current(id).history.slice(0, -1)); });
        return { ids: changed };
      });
    },

    cancelOrder: function (id) {
      return respond(function () {
        var o = current(id);
        if (!o) { fail('not_found', 'We could not find that order'); }
        if (o.status !== 'paid') { fail('not_cancellable', 'Only orders awaiting shipment can be cancelled'); }
        append(id, 'cancelled', ['Order cancelled', 'Customer emailed about the cancellation']);
        return view(id);
      });
    }
  };

  window.api = api;
})();
