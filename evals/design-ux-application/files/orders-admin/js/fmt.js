(function () {
  'use strict';

  var currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  var dateOnly = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  var dateAndTime = new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC'
  });

  function toDate(iso) {
    return new Date(iso.length === 10 ? iso + 'T00:00:00Z' : iso);
  }

  window.fmt = {
    money: function (cents) { return currency.format(cents / 100); },
    date: function (iso) { return dateOnly.format(toDate(iso)); },
    dateTime: function (iso) { return dateAndTime.format(toDate(iso)).replace(/\u202f/g, ' '); }
  };
})();
