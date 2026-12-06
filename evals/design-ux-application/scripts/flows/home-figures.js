// Flow for the invoicing-app fixture's home page. Open index.html.
// Reports every link from Home into the invoices list with the number of invoices that list really shows,
// and which of the candidate "owed" amounts appear on the page, so a figure can be compared with its list.
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const text = el => (el?.innerText || el?.textContent || '').replace(/\s+/g, ' ').trim();
  for (let i = 0; i < 100 && !document.querySelector('main a[href*="invoice"]'); i++) await sleep(50);
  const invoices = JSON.parse(localStorage.getItem('tally.v1')).invoices;
  const count = {}, sum = {};
  for (const inv of invoices) {
    count[inv.status] = (count[inv.status] || 0) + 1;
    sum[inv.status] = (sum[inv.status] || 0) + T.totals(inv).total;
  }
  // What invoices.html?status=<s> lists: 'unpaid' means sent plus overdue; any other value is that status alone.
  const listed = status => (status === 'unpaid' ? count.sent + count.overdue : count[status] ?? 0);
  const main = document.querySelector('main') || document.body;
  const links = [...main.querySelectorAll('a[href*="invoices.html"]')].map(a => {
    const status = new URL(a.href).searchParams.get('status');
    // The smallest surrounding block that carries a number, which is what a reader takes the link to count.
    let block = a;
    while (block !== main && !/\d/.test(text(block))) block = block.parentElement;
    return { href: a.getAttribute('href'), linkText: text(a).slice(0, 120), nearbyText: text(block).slice(0, 200), status, invoicesTheListShows: status ? listed(status) : invoices.length };
  });
  const page = text(main);
  const amounts = {
    overdueOnly: T.formatMoney(sum.overdue),
    sentPlusOverdue: T.formatMoney(sum.sent + sum.overdue),
    everythingNotPaidIncludingDrafts: T.formatMoney(sum.sent + sum.overdue + sum.draft),
  };
  return {
    counts: { ...count, unpaid: count.sent + count.overdue },
    statusLinks: links,
    amounts,
    amountsShownOnHome: Object.fromEntries(Object.entries(amounts).map(([k, v]) => [k, page.includes(v)])),
    statusDots: main.querySelectorAll('.dot').length,
    statusDotsWithoutText: [...main.querySelectorAll('.dot')].filter(d => !text(d) && !d.getAttribute('aria-label') && !d.getAttribute('title') && !/draft|sent|overdue|paid/i.test(text(d.parentElement))).length,
    primaryButtons: [...main.querySelectorAll('.btn.primary, .btn-primary')].map(text),
  };
})()
