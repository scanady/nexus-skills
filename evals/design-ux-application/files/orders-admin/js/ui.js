(function () {
  'use strict';

  var STATUS_LABELS = { paid: 'Paid', shipped: 'Shipped', refunded: 'Refunded', cancelled: 'Cancelled' };
  var FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';
  var seq = 0;

  function h(tag, props) {
    var el = document.createElement(tag);
    Object.keys(props || {}).forEach(function (key) {
      var value = props[key];
      if (value === null || value === undefined || value === false) { return; }
      if (key === 'class') { el.className = value; }
      else if (key.slice(0, 2) === 'on') { el.addEventListener(key.slice(2), value); }
      else if (value === true) { el.setAttribute(key, ''); }
      else { el.setAttribute(key, value); }
    });
    function add(kid) {
      if (Array.isArray(kid)) { kid.forEach(add); }
      else if (kid !== null && kid !== undefined && kid !== false) {
        el.appendChild(typeof kid === 'object' ? kid : document.createTextNode(String(kid)));
      }
    }
    for (var i = 2; i < arguments.length; i++) { add(arguments[i]); }
    return el;
  }

  var region = h('div', { class: 'toast-region', role: 'status', 'aria-live': 'polite' });
  document.body.appendChild(region);

  function toast(message, opts) {
    opts = opts || {};
    var timer;
    var node = h('div', { class: 'toast' }, h('span', { class: 'toast-message' }, message));
    function close() { clearTimeout(timer); node.remove(); }
    if (opts.undo) {
      node.appendChild(h('button', { type: 'button', class: 'toast-action', onclick: function () { close(); opts.undo(); } }, 'Undo'));
    }
    node.appendChild(h('button', { type: 'button', class: 'toast-dismiss', 'aria-label': 'Dismiss', onclick: close }, '\u00d7'));
    region.appendChild(node);
    timer = setTimeout(close, opts.undo ? 10000 : 6000);
    return { close: close };
  }

  function openReview(opts) {
    var opener = document.activeElement;
    var id = ++seq;
    var pending = false;
    var reasonInput = null;
    var reasonError = null;
    var shell = document.querySelector('.shell');

    var error = h('p', { class: 'alert alert-danger', role: 'alert', hidden: true });
    var cancel = h('button', { type: 'button', class: 'btn', onclick: close }, 'Cancel');
    var confirm = h('button', { type: 'button', class: 'btn btn-danger', onclick: submit }, opts.confirmLabel);

    var parts = [
      h('h2', { id: 'review-title-' + id, class: 'dialog-title' }, opts.title),
      h('ul', { class: 'effects' }, opts.effects.map(function (e) { return h('li', null, e); }))
    ];
    if (opts.note) { parts.push(h('p', { class: 'dialog-note' }, opts.note)); }
    if (opts.reason) {
      reasonInput = h('textarea', {
        id: 'review-reason-' + id, class: 'input', rows: 3,
        'aria-required': opts.reason.required ? 'true' : null,
        'aria-describedby': 'review-reason-error-' + id
      });
      reasonError = h('span', { id: 'review-reason-error-' + id, class: 'field-error', hidden: true });
      parts.push(h('div', { class: 'field' },
        h('label', { class: 'field-label', for: 'review-reason-' + id }, opts.reason.label + (opts.reason.required ? '' : ' (optional)')),
        reasonInput, reasonError));
    }
    parts.push(error, h('div', { class: 'dialog-actions' }, cancel, confirm));

    var dialog = h('div', {
      class: 'dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'review-title-' + id, tabindex: '-1'
    }, parts);
    var overlay = h('div', { class: 'overlay', onkeydown: onKey }, dialog);

    function setPending(on) {
      pending = on;
      cancel.disabled = on;
      confirm.disabled = on;
      confirm.setAttribute('aria-busy', on ? 'true' : 'false');
      confirm.replaceChildren.apply(confirm, on
        ? [h('span', { class: 'spinner', 'aria-hidden': 'true' }), 'Working\u2026']
        : [opts.confirmLabel]);
      if (on) { dialog.focus(); }
    }

    function submit() {
      if (pending) { return; }
      var reason = reasonInput ? reasonInput.value.trim() : '';
      if (opts.reason && opts.reason.required && !reason) {
        reasonError.textContent = 'Enter a reason';
        reasonError.hidden = false;
        reasonInput.setAttribute('aria-invalid', 'true');
        reasonInput.focus();
        return;
      }
      error.hidden = true;
      setPending(true);
      Promise.resolve(opts.onConfirm({ reason: reason })).then(function (receipt) {
        pending = false;
        close();
        if (typeof receipt === 'string') { toast(receipt); }
      }, function (err) {
        setPending(false);
        error.textContent = (err && err.message) || 'Something went wrong. Nothing was changed.';
        error.hidden = false;
        confirm.focus();
      });
    }

    function onKey(event) {
      if (event.key === 'Escape' && !pending) { event.stopPropagation(); close(); return; }
      if (event.key !== 'Tab') { return; }
      var items = Array.prototype.filter.call(dialog.querySelectorAll(FOCUSABLE), function (n) { return !n.hidden; });
      if (!items.length) { event.preventDefault(); return; }
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    }

    function close() {
      overlay.remove();
      if (shell) { shell.inert = false; }
      var target = opener && opener.isConnected && !opener.disabled ? opener : document.getElementById('main');
      if (target) { target.focus(); }
    }

    if (shell) { shell.inert = true; }
    document.body.appendChild(overlay);
    (reasonInput || dialog).focus();
  }

  function badge(status) {
    return h('span', { class: 'badge badge-' + status }, STATUS_LABELS[status] || status);
  }

  function skeletonRows(columns, count) {
    var rows = [];
    for (var i = 0; i < count; i++) {
      var cells = [];
      for (var j = 0; j < columns; j++) { cells.push(h('td', null, h('span', { class: 'skeleton' }))); }
      rows.push(h('tr', { 'aria-hidden': 'true' }, cells));
    }
    return rows;
  }

  function showState(el, state) {
    el.replaceChildren(h('p', { class: 'state-title' }, state.title), h('p', { class: 'state-text' }, state.text));
    if (state.label) { el.appendChild(h('button', { type: 'button', class: 'btn', onclick: state.onAction }, state.label)); }
    el.hidden = false;
  }

  window.ui = {
    h: h, toast: toast, openReview: openReview, badge: badge, skeletonRows: skeletonRows, showState: showState,
    STATUS_LABELS: STATUS_LABELS
  };
})();
