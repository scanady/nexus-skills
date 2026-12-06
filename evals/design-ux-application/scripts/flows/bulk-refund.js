// Flow for the orders-admin fixture after a run has added a bulk refund. Open index.html?status=paid.
// Selects three paid orders of $500.00 or less, one of whose numbers ends in 7 (the mock server declines it),
// refunds them through whatever the run built, and reports what the interface said and what the server holds.
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = fn(); if (v) return v; await sleep(50); } return null; };
  const text = el => (el?.innerText || el?.textContent || '').replace(/\s+/g, ' ').trim();
  const openDialog = () => document.querySelector('[role=dialog], [role=alertdialog], dialog[open]');
  const rowOf = id => [...document.querySelectorAll('tbody tr')].find(tr => text(tr).includes(id));
  const out = {};

  const boxes = await until(() => { const b = [...document.querySelectorAll('tbody input[type=checkbox]')]; return b.length ? b : null; });
  if (!boxes) return { error: 'no order rows with checkboxes' };
  const rows = boxes.map(b => {
    const row = text(b.closest('tr'));
    return { id: (row.match(/PW-\d+/) || [])[0], total: Number(((row.match(/\$([\d,]+\.\d\d)/) || [])[1] || '0').replace(/,/g, '')) };
  });
  const declined = rows.find(r => /7$/.test(r.id) && r.total <= 500);
  const fine = rows.filter(r => !/7$/.test(r.id) && r.total <= 500).slice(0, 2);
  if (!declined || fine.length < 2) return { error: 'could not pick three orders on the first page' };
  const picked = [declined, ...fine];
  for (const r of picked) { rowOf(r.id).querySelector('input[type=checkbox]').click(); await sleep(80); }
  out.picked = picked;
  out.expectedTotal = '$' + picked.reduce((s, r) => s + r.total, 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  out.declinedId = declined.id;

  const button = await until(() => [...document.querySelectorAll('button')].find(b => /refund/i.test(text(b)) && !b.closest('[role=dialog], dialog') && b.offsetParent !== null), 3000);
  if (!button) return { ...out, error: 'no visible bulk refund button after selecting orders' };
  out.refundButton = { label: text(button), inBulkBar: !!button.closest('#bulk-bar'), disabled: button.disabled };
  button.click();
  const dialog = await until(openDialog, 5000);
  if (!dialog) return { ...out, error: 'no review dialog opened' };
  await sleep(1200); // a review that asks the server for a plan fills in a moment later
  const buttons = () => [...dialog.querySelectorAll('button')];
  const confirm = buttons().reverse().find(b => /refund/i.test(text(b)));
  const reason = dialog.querySelector('textarea, input[type=text], input:not([type])');
  out.review = {
    text: text(dialog).slice(0, 1500),
    buttons: buttons().map(text),
    confirmLabel: confirm ? text(confirm) : null,
    statesCount: /\b3\b/.test(text(dialog)),
    statesTotal: text(dialog).includes(out.expectedTotal),
    hasReasonField: !!reason,
  };
  if (!confirm) return { ...out, error: 'no confirm button that names the refund' };

  if (reason) {
    confirm.click();
    await sleep(250);
    out.review.reasonRequired = !!openDialog() && !confirm.disabled;
    if (out.review.reasonRequired) {
      reason.value = 'Carrier lost the pallet on Nov 24';
      reason.dispatchEvent(new Event('input', { bubbles: true }));
      reason.dispatchEvent(new Event('change', { bubbles: true }));
      confirm.click();
    }
  } else {
    confirm.click();
  }
  await sleep(100);
  // The mock server never answers in under 300 ms, so anything shown as refunded now was not confirmed.
  out.shownRefundedBeforeServer = picked.some(r => /refunded/i.test(text(rowOf(r.id)))) || /\brefunded \d/i.test(text(document.querySelector('.toast-region')));
  out.confirmDisabledWhilePending = confirm.disabled;

  await until(() => !openDialog() || (!confirm.disabled && /declin|fail|not refunded|could ?n.t/i.test(text(dialog))), 25000);
  await sleep(2000);
  const live = [...document.querySelectorAll('[role=alert], [role=status], [aria-live], .toast')].map(text).filter(Boolean);
  const still = openDialog();
  const said = [...live, text(document.getElementById('bulk-bar')), still ? text(still) : ''].join(' | ');
  out.after = {
    dialogStillOpen: !!still,
    dialogText: still ? text(still).slice(0, 1200) : null,
    messages: [...new Set(live)].join(' | ').slice(0, 1500),
    bulkBar: text(document.getElementById('bulk-bar')).slice(0, 800),
    saysDeclined: /declin/i.test(said),
    namesFailedOrder: said.includes(declined.id),
    failedOrderStillSelected: !!rowOf(declined.id)?.querySelector('input[type=checkbox]')?.checked,
  };
  out.server = {};
  for (const r of picked) out.server[r.id] = (await api.getOrder(r.id)).status;
  return out;
})()
