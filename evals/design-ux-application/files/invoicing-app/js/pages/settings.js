(function () {
  var view = document.getElementById('view');

  api
    .getSettings()
    .then(render)
    .catch(function () {});

  function render(s) {
    var terms = [[0, 'Due on receipt'], [7, 'Net 7'], [14, 'Net 14'], [30, 'Net 30'], [45, 'Net 45'], [60, 'Net 60']]
      .map(function (o) {
        return '<option value="' + o[0] + '"' + (o[0] === s.terms ? ' selected' : '') + '>' + o[1] + '</option>';
      })
      .join('');
    var currencies = ['USD', 'EUR', 'GBP']
      .map(function (c) {
        return '<option' + (c === s.currency ? ' selected' : '') + '>' + c + '</option>';
      })
      .join('');
    view.innerHTML =
      '<form class="card" id="settings-form">' +
      '<div class="field"><label for="s-business">Business name</label><input id="s-business" type="text" value="' + T.esc(s.business) + '"></div>' +
      '<div class="field"><label for="s-email">Reply-to email</label><input id="s-email" type="email" value="' + T.esc(s.email) + '"><span class="hint">Clients reply to this address when they get an invoice.</span></div>' +
      '<div class="field"><label for="s-terms">Default payment terms</label><select id="s-terms">' + terms + '</select></div>' +
      '<div class="field"><label for="s-tax">Default tax rate (%)</label><input id="s-tax" type="number" min="0" step="any" value="' + s.taxRate + '"></div>' +
      '<div class="field"><label for="s-currency">Default currency</label><select id="s-currency">' + currencies + '</select></div>' +
      '<div class="field"><label for="s-footer">Invoice footer</label><textarea id="s-footer">' + T.esc(s.footer) + '</textarea></div>' +
      '<button class="btn primary" type="submit">Save changes</button></form>';
    document.getElementById('settings-form').addEventListener('submit', function (e) {
      e.preventDefault();
      api
        .saveSettings({
          business: document.getElementById('s-business').value.trim(),
          email: document.getElementById('s-email').value.trim(),
          terms: parseInt(document.getElementById('s-terms').value, 10),
          taxRate: parseFloat(document.getElementById('s-tax').value) || 0,
          currency: document.getElementById('s-currency').value,
          footer: document.getElementById('s-footer').value
        })
        .then(function () {
          T.toast('Settings saved', 'success');
        })
        .catch(function (err) {
          console.error(err);
        });
    });
  }
})();
