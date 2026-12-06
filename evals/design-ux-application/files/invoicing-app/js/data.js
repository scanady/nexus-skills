var TODAY = '2026-11-30';
var STORE_KEY = 'tally.v1';

var Store = (function () {
  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function addDays(s, n) {
    var p = s.split('-');
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n));
    return d.toISOString().slice(0, 10);
  }

  function pad(n, w) {
    var s = String(n);
    while (s.length < w) s = '0' + s;
    return s;
  }

  var CLIENTS = [
    { id: 'c01', name: 'Northgate Logistics Ltd', contact: 'Priya Raman', email: 'accounts@northgate-logistics.example', phone: '020 7946 0113', rate: 140, terms: 30, taxRate: 0 },
    { id: 'c02', name: 'Bramwell & Co Architects', contact: 'Tom Bramwell', email: 'tom@bramwellarchitects.example', phone: '0161 496 0207', rate: 110, terms: 30, taxRate: 10 },
    { id: 'c03', name: 'Juniper Hill Veterinary Clinic', contact: 'Dr. Anita Shah', email: 'practice@juniperhillvets.example', phone: '01865 555 0142', rate: 95, terms: 14, taxRate: 8.5 },
    { id: 'c04', name: 'Okonkwo Creative Studio', contact: 'Chidi Okonkwo', email: 'chidi@okonkwocreative.example', phone: '020 7946 0871', rate: 120, terms: 14, taxRate: 0 },
    { id: 'c05', name: 'Pellam Street Coffee Roasters', contact: 'Jo Pellam', email: 'jo@pellamstreet.example', phone: '0113 496 0344', rate: 90, terms: 7, taxRate: 8.5 },
    { id: 'c06', name: 'Harbourview Residents Association of North Quay and Wharf Gardens', contact: 'Margaret Ellison', email: 'secretary@harbourview-ra.example', phone: '01273 555 0198', rate: 75, terms: 45, taxRate: 0 },
    { id: 'c07', name: 'Linden Row Dental Partners', contact: 'Sam Achterberg', email: 'office@lindenrowdental.example', phone: '0117 496 0652', rate: 105, terms: 30, taxRate: 10 },
    { id: 'c08', name: 'Marisol Ortega', contact: 'Marisol Ortega', email: '', phone: '07700 900418', rate: 85, terms: 14, taxRate: 0 },
    { id: 'c09', name: 'Fennimore Institute for Applied Ecology and Coastal Research Foundation', contact: 'Dr. Helen Fennimore', email: 'finance@fennimore-institute.example', phone: '01334 555 0127', rate: 130, terms: 60, taxRate: 0 },
    { id: 'c10', name: 'Tobias Wren Photography', contact: 'Tobias Wren', email: 'hello@tobiaswren.example', phone: '07700 900233', rate: 100, terms: 7, taxRate: 5 },
    { id: 'c11', name: 'Calder & Finch Accountants', contact: 'Ruth Calder', email: 'ruth@calderfinch.example', phone: '0131 496 0915', rate: 115, terms: 30, taxRate: 10 },
    { id: 'c12', name: 'Sundial Mobile Apps', contact: 'Kenji Mori', email: 'kenji@sundialapps.example', phone: '020 7946 0460', rate: 150, terms: 30, taxRate: 0 },
    { id: 'c13', name: 'Greenway Community Land Trust', contact: 'Fiona McAllister', email: 'office@greenwaytrust.example', phone: '01382 555 0176', rate: 80, terms: 45, taxRate: 0 },
    { id: 'c14', name: 'Ravensworth Print Works', contact: 'Dale Ravensworth', email: 'dale@ravensworthprint.example', phone: '0191 496 0583', rate: 95, terms: 14, taxRate: 8.5 }
  ];

  var SERVICES = [
    'Discovery workshop', 'User interview synthesis', 'Wireframes', 'Homepage design', 'Interior page templates',
    'Component library', 'Responsive build', 'CMS setup and training', 'Copy editing', 'Brand guidelines',
    'Logo refinement', 'Icon set', 'Email template design', 'Newsletter build', 'Analytics setup',
    'Accessibility review', 'Performance tuning', 'Checkout flow redesign', 'Prototype testing', 'Illustration',
    'Social media templates', 'Print layout', 'Photography art direction', 'Project management', 'Content migration', 'Launch support'
  ];

  var ORDER = [5, 0, 9, 2, 11, 7, 3, 12, 1, 8, 13, 4, 10, 6];
  var DRAFT = [7, 19, 33, 44, 45];
  var OVERDUE = [11, 13, 14, 15, 16, 17, 18];
  var PAID = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 22, 28];
  var LONG = { 4: 6, 14: 7, 21: 8, 29: 6, 37: 7, 41: 6 };

  function statusFor(i) {
    if (DRAFT.indexOf(i) >= 0) return 'draft';
    if (OVERDUE.indexOf(i) >= 0) return 'overdue';
    if (PAID.indexOf(i) >= 0) return 'paid';
    return 'sent';
  }

  function issueDateFor(i) {
    if (i <= 18) return addDays('2026-01-08', Math.round(15.5 * (i - 1)));
    return addDays('2026-10-01', Math.round(2.15 * (i - 19)));
  }

  function makeItems(client, n, r) {
    var out = [];
    var start = Math.floor(r() * SERVICES.length);
    for (var k = 0; k < n; k++) {
      var desc = SERVICES[(start + k * 7) % SERVICES.length];
      if (n > 1 && k === n - 1 && r() < 0.3) {
        out.push({ desc: desc + ' (fixed fee)', qty: 1, rate: 250 + 25 * Math.floor(r() * 60) });
      } else {
        out.push({ desc: desc, qty: 2 + Math.floor(r() * 19), rate: client.rate });
      }
    }
    return out;
  }

  function seed() {
    var r = mulberry32(20260130);
    var invoices = [];
    for (var i = 1; i <= 46; i++) {
      var status = statusFor(i);
      var ci = i <= 14 ? ORDER[i - 1] : Math.floor(r() * CLIENTS.length);
      if (i === 2) ci = 7;
      if (i === 12) ci = 0;
      if (status === 'draft' && ci === 7) ci = 8;
      var c = CLIENTS[ci];
      var issue = issueDateFor(i);
      var terms = c.terms;
      var due = addDays(issue, terms);
      if (status === 'sent' && due < TODAY) {
        terms = 45;
        due = addDays(issue, terms);
        if (due < TODAY) {
          terms = 60;
          due = addDays(issue, terms);
        }
      }
      if (status === 'overdue' && due >= TODAY) {
        terms = 14;
        due = addDays(issue, terms);
      }
      var n = LONG[i] || 1 + Math.floor(r() * 4);
      var items = makeItems(c, n, r);
      var taxRate = c.taxRate;
      if (i === 2) {
        items = [{ desc: 'Logo file adjustments', qty: 1, rate: 85 }];
        taxRate = 0;
      }
      if (i === 12) {
        items = [{ desc: 'Customer portal: design and build (fixed fee)', qty: 1, rate: 48300 }];
        taxRate = 0;
      }
      var paidDate = null;
      if (status === 'paid') {
        paidDate = addDays(issue, 4 + Math.floor(r() * (terms + 8)));
        if (i === 22) paidDate = '2026-11-12';
        if (i === 28) paidDate = '2026-11-20';
        if (paidDate > TODAY) paidDate = TODAY;
      }
      var number = 'INV-' + pad(i, 4);
      invoices.push({
        id: number,
        number: number,
        clientId: c.id,
        status: status,
        issueDate: issue,
        dueDate: due,
        terms: terms,
        currency: 'USD',
        taxRate: taxRate,
        items: items,
        notes: i % 9 === 0 ? 'PO reference ' + (4400 + i) : '',
        paidDate: paidDate
      });
    }
    return {
      clients: CLIENTS,
      invoices: invoices,
      nextInvoice: 47,
      settings: {
        business: 'Whitfield Design',
        email: 'dana@whitfielddesign.example',
        terms: 30,
        taxRate: 0,
        currency: 'USD',
        footer: 'Thank you for your business. Bank details are on the invoice.'
      }
    };
  }

  function write(db) {
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
  }

  function read() {
    var raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {}
    }
    var db = seed();
    write(db);
    return db;
  }

  return { read: read, write: write, addDays: addDays };
})();
