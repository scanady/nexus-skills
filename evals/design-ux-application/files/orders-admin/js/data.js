(function () {
  'use strict';

  var TODAY = '2026-11-30';

  function mulberry32(seed) {
    var a = seed;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var rand = mulberry32(20261130);
  function int(min, max) { return min + Math.floor(rand() * (max - min + 1)); }
  function pick(list) { return list[Math.floor(rand() * list.length)]; }
  function shuffle(list) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = list[i]; list[i] = list[j]; list[j] = tmp;
    }
    return list;
  }
  function iso(ms) { return new Date(ms).toISOString().slice(0, 19) + 'Z'; }

  var FIRST = ['Ava', 'Liam', 'Noah', 'Emma', 'Olivia', 'Mia', 'Lucas', 'Sofia', 'Ethan', 'Isla', 'Amir', 'Chloe',
    'Daniel', 'Hannah', 'Mateo', 'Grace', 'Kenji', 'Layla', 'Owen', 'Priya', 'Tomas', 'Zoe', 'Ines', 'Callum',
    'Naomi', 'Felix', 'Rosa', 'Jamal', 'Elena', 'Victor', 'Maeve', 'Hugo', 'Tessa', 'Arjun', 'Freya', 'Dmitri'];
  var LAST = ['Lee', 'Nguyen', 'Garcia', 'Patel', 'Kim', 'Brown', 'Silva', 'Murphy', 'Haddad', 'Novak', 'Jensen',
    'Okafor', 'Rossi', 'Tanaka', 'Walsh', 'Moreau', 'Schmidt', 'Costa', 'Ivanov', 'Larsen', 'Hughes', 'Bianchi',
    'Fischer', 'Reyes', 'Singh', 'Duarte', 'Lindgren', 'Clarke', 'Mensah', 'Park', 'Weber', 'Aziz', 'Foster',
    'Quinn', 'Leeds', 'Stone'];
  var LONG = ['Maria-Fernanda Castellanos-Whitcombe', 'Christopher Montgomery-Featherstonehaugh',
    'Alexandria Wojciechowska-Papadopoulos', 'Bartholomew Oyelaran-Lindqvist', 'Anneliese Vandenberghe-Rosenthal',
    'Jean-Baptiste Delacroix-Montpellier', 'Priyanka Ramasubramanian', 'Oluwaseun Adebayo-Kowalczyk'];
  var DOMAINS = ['example.com', 'example.net', 'example.org'];

  var customers = [];
  var emails = {};
  for (var c = 0; c < 60; c++) {
    var name = c % 8 === 3 ? LONG[(c - 3) / 8] : pick(FIRST) + ' ' + pick(LAST);
    var local = name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '');
    if (emails[local]) { local += c; }
    emails[local] = true;
    customers.push({ id: 'C-' + (2001 + c), name: name, email: local + '@' + pick(DOMAINS) });
  }

  var CATALOG = ['Stoneware mug set', 'Merino throw blanket', 'Cast iron skillet', 'Linen tea towels', 'Beeswax candles',
    'Walnut serving board', 'Ceramic planter', 'Brass desk lamp', 'Cotton bath towels', 'Enamel kettle', 'Wool slippers',
    'Glass storage jars', 'Oak shelf bracket', 'Hand-poured soap', 'Canvas tote bag', 'Copper measuring cups',
    'Ribbed knit cushion', 'Bamboo cutlery roll', 'Leather key tray', 'Espresso cups', 'Wall-hung planter',
    'Stainless water bottle', 'Percale sheet set', 'Cedar boot tree', 'Pour-over coffee set', 'Wooden spice rack',
    'Hemp rug runner', 'Paper lantern', 'Terracotta oil jar', 'Enamel baking dish'];
  var BRANDS = ['Visa', 'Visa', 'Mastercard', 'Amex'];

  var endMs = Date.parse(TODAY + 'T17:00:00Z');
  var HOUR = 3600000;
  var gaps = [];
  var span = 0;
  for (var g = 0; g < 240; g++) { gaps.push(int(1, 8) * HOUR + int(0, 59) * 60000); span += gaps[g]; }

  var statuses = [];
  var older = [];
  for (var k = 0; k < 170; k++) { older.push(k); }
  shuffle(older);
  for (var s = 0; s < 240; s++) { statuses.push('paid'); }
  for (var n = 0; n < 90; n++) {
    statuses[older[n]] = n < 60 ? 'shipped' : n < 78 ? 'refunded' : 'cancelled';
  }

  function makeItems() {
    var items, total;
    do {
      items = []; total = 0;
      var count = int(1, 7);
      for (var j = 0; j < count; j++) {
        var unit = 600 + Math.floor(Math.pow(rand(), 4) * 32000);
        unit = Math.floor(unit / 100) * 100 + (rand() < 0.6 ? 99 : 50);
        var qty = rand() < 0.7 ? 1 : int(2, 3);
        items.push({ name: pick(CATALOG), sku: 'SKU-' + int(1000, 9999), qty: qty, unitCents: unit });
        total += qty * unit;
      }
    } while (total < 950 || total > 184000);
    return { items: items, total: total };
  }

  var orders = [];
  var t = endMs - span;
  for (var i = 0; i < 240; i++) {
    t += gaps[i];
    var made = makeItems();
    var customer = pick(customers);
    var card = { brand: pick(BRANDS), last4: String(int(0, 9999)).padStart(4, '0') };
    var status = statuses[i];
    var created = t;
    var history = [
      { at: iso(created), text: 'Order placed' },
      { at: iso(created + 90000), text: 'Payment captured' }
    ];
    var shipped = created + int(4, 30) * HOUR;
    if (status === 'shipped' || (status === 'refunded' && rand() < 0.5)) {
      history.push({ at: iso(Math.min(shipped, endMs)), text: 'Marked as shipped' });
    }
    if (status === 'refunded') {
      var refundAt = Math.min(Math.max(shipped, created) + int(1, 6) * 24 * HOUR, endMs);
      history.push({ at: iso(refundAt), text: 'Refunded ' + fmt.money(made.total) + ' to ' + card.brand + ' ending ' + card.last4 });
      history.push({ at: iso(refundAt + 60000), text: 'Receipt emailed to customer' });
    }
    if (status === 'cancelled') {
      history = history.slice(0, 1);
      history.push({ at: iso(Math.min(created + int(1, 20) * HOUR, endMs)), text: 'Order cancelled' });
      history.push({ at: iso(Math.min(created + int(1, 20) * HOUR, endMs) + 60000), text: 'Customer emailed about the cancellation' });
    }
    orders.push({
      id: 'PW-' + (10001 + i),
      customerId: customer.id,
      createdAt: iso(created),
      items: made.items,
      totalCents: made.total,
      status: status,
      card: card,
      history: history
    });
  }

  window.TODAY = TODAY;
  window.PW_DATA = { orders: orders, customers: customers, mulberry32: mulberry32 };
})();
