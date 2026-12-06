var api = (function () {
  var rngState = 20260514;

  function nextDelay() {
    rngState = (rngState * 1103515245 + 12345) & 0x7fffffff;
    return 400 + (rngState % 801);
  }

  function call(fn) {
    return new Promise(function (resolve, reject) {
      setTimeout(function () {
        try {
          resolve(fn());
        } catch (e) {
          reject(e);
        }
      }, nextDelay());
    });
  }

  function clone(x) {
    return JSON.parse(JSON.stringify(x));
  }

  function findInvoice(db, id) {
    for (var i = 0; i < db.invoices.length; i++) {
      if (db.invoices[i].id === id) return db.invoices[i];
    }
    throw { code: 'not_found', message: 'Invoice not found' };
  }

  var REJECTED = ['INV-0007', 'INV-0019', 'INV-0033'];

  return {
    getInvoices: function () {
      return call(function () {
        return clone(Store.read().invoices);
      });
    },
    getInvoice: function (id) {
      return call(function () {
        return clone(findInvoice(Store.read(), id));
      });
    },
    getClients: function () {
      return call(function () {
        return clone(Store.read().clients);
      });
    },
    getSettings: function () {
      return call(function () {
        return clone(Store.read().settings);
      });
    },
    getNextNumber: function () {
      return call(function () {
        var n = String(Store.read().nextInvoice);
        while (n.length < 4) n = '0' + n;
        return 'INV-' + n;
      });
    },
    saveSettings: function (settings) {
      return call(function () {
        var db = Store.read();
        db.settings = settings;
        Store.write(db);
        return clone(settings);
      });
    },
    createInvoice: function (data) {
      return call(function () {
        var db = Store.read();
        var inv = clone(data);
        inv.id = inv.number;
        inv.paidDate = null;
        db.invoices.push(inv);
        var n = parseInt(inv.number.slice(4), 10);
        if (n >= db.nextInvoice) db.nextInvoice = n + 1;
        Store.write(db);
        return clone(inv);
      });
    },
    updateInvoice: function (id, patch) {
      return call(function () {
        var db = Store.read();
        var inv = findInvoice(db, id);
        for (var k in patch) inv[k] = patch[k];
        if (patch.status === 'paid' && !inv.paidDate) inv.paidDate = TODAY;
        if (patch.status && patch.status !== 'paid') inv.paidDate = null;
        Store.write(db);
        return clone(inv);
      });
    },
    sendInvoice: function (id) {
      return call(function () {
        if (REJECTED.indexOf(id) >= 0) {
          throw { code: 'mail_rejected', message: 'The recipient mail server rejected the message' };
        }
        var db = Store.read();
        var inv = findInvoice(db, id);
        inv.status = 'sent';
        Store.write(db);
        return clone(inv);
      });
    },
    duplicateInvoice: function (id) {
      return call(function () {
        var db = Store.read();
        var src = findInvoice(db, id);
        var copy = clone(src);
        var n = String(db.nextInvoice);
        while (n.length < 4) n = '0' + n;
        copy.id = copy.number = 'INV-' + n;
        copy.status = 'draft';
        copy.issueDate = TODAY;
        copy.dueDate = Store.addDays(TODAY, copy.terms);
        copy.paidDate = null;
        db.nextInvoice += 1;
        db.invoices.push(copy);
        Store.write(db);
        return clone(copy);
      });
    },
    deleteInvoice: function (id) {
      return call(function () {
        var db = Store.read();
        db.invoices = db.invoices.filter(function (i) {
          return i.id !== id;
        });
        Store.write(db);
        return true;
      });
    },
    createClient: function (data) {
      return call(function () {
        var db = Store.read();
        var c = clone(data);
        c.id = 'c' + (100 + db.clients.length + 1);
        db.clients.push(c);
        Store.write(db);
        return clone(c);
      });
    },
    deleteClient: function (id) {
      return call(function () {
        var db = Store.read();
        db.clients = db.clients.filter(function (c) {
          return c.id !== id;
        });
        db.invoices = db.invoices.filter(function (i) {
          return i.clientId !== id;
        });
        Store.write(db);
        return true;
      });
    }
  };
})();
