(function () {
  'use strict';

  var h = ui.h;
  var THEME_KEY = 'parcelwise.theme';
  var ROLE_KEY = 'parcelwise.role';
  var ROLES = [['agent', 'Agent'], ['lead', 'Ops lead']];
  var THEMES = [['light', 'Light'], ['dark', 'Dark'], ['system', 'System']];
  var USER = 'Dana Whitfield';

  function getTheme() {
    try { var t = localStorage.getItem(THEME_KEY); return t === 'light' || t === 'dark' ? t : 'system'; } catch (e) { return 'system'; }
  }

  function setTheme(theme) {
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* storage unavailable */ }
    if (theme === 'system') { document.documentElement.removeAttribute('data-theme'); }
    else { document.documentElement.setAttribute('data-theme', theme); }
  }

  function roleLabel() {
    return api.role() === 'lead' ? 'Ops lead' : 'Agent';
  }

  function radios(name, options, selected, onChange) {
    return options.map(function (opt) {
      var input = h('input', { type: 'radio', name: name, value: opt[0], checked: opt[0] === selected, onchange: function () { onChange(opt[0]); } });
      return h('label', { class: 'choice' }, input, opt[1]);
    });
  }

  function buildAccount() {
    var menu = h('div', { id: 'account-menu', class: 'menu', hidden: true },
      h('p', { class: 'menu-heading' }, 'Signed in as ' + USER + ' \u00b7 ' + roleLabel()),
      h('fieldset', null, h('legend', null, 'Role'), radios('role', ROLES, api.role(), function (role) {
        try { localStorage.setItem(ROLE_KEY, role); } catch (e) { /* storage unavailable */ }
        location.reload();
      })),
      h('fieldset', null, h('legend', null, 'Theme'), radios('theme', THEMES, getTheme(), setTheme)),
      h('button', { type: 'button', class: 'btn', onclick: function () { closeMenu(true); } }, 'Sign out'));

    var toggle = h('button', {
      type: 'button', class: 'account-toggle', 'aria-expanded': 'false', 'aria-controls': 'account-menu',
      onclick: function () { if (menu.hidden) { openMenu(); } else { closeMenu(true); } }
    },
      h('span', { class: 'avatar', 'aria-hidden': 'true' }, 'DW'),
      h('span', { class: 'account-name' }, USER, h('span', { class: 'account-role' }, roleLabel())));

    var wrap = h('div', { class: 'account', onkeydown: function (e) { if (e.key === 'Escape' && !menu.hidden) { closeMenu(true); } } }, toggle, menu);

    function openMenu() { menu.hidden = false; toggle.setAttribute('aria-expanded', 'true'); }
    function closeMenu(refocus) {
      menu.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      if (refocus) { toggle.focus(); }
    }
    document.addEventListener('click', function (e) { if (!menu.hidden && !wrap.contains(e.target)) { closeMenu(false); } });
    return wrap;
  }

  function buildSidebar() {
    var page = document.body.getAttribute('data-page');
    var exact = document.body.hasAttribute('data-detail') ? 'true' : 'page';
    function link(key, href, label) {
      return h('li', null, h('a', { class: 'nav-link', href: href, 'aria-current': page === key ? exact : null }, label));
    }
    return [
      h('a', { class: 'brand', href: 'index.html' }, 'Parcelwise'),
      h('nav', { 'aria-label': 'Main' }, h('ul', { class: 'nav-list' },
        link('orders', 'index.html', 'Orders'), link('customers', 'customers.html', 'Customers'))),
      buildAccount()
    ];
  }

  var sidebar = document.getElementById('sidebar');
  buildSidebar().forEach(function (n) { sidebar.appendChild(n); });
})();
