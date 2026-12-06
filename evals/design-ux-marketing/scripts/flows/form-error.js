// Flow for any page with a form. Fills every text field and select with a value, puts a wrong address in the email
// field, submits, and reports whether what was typed survived and whether the page said what to fix.
// It does not submit a valid form, so nothing is sent.
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const text = el => (el?.innerText || el?.textContent || '').replace(/\s+/g, ' ').trim();
  const visible = el => el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : el.offsetParent !== null;
  const form = [...document.querySelectorAll('form')].find(f => [...f.elements].filter(e => /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && !['hidden', 'submit', 'button', 'checkbox', 'radio'].includes(e.type) && visible(e)).length >= 2)
    || [...document.querySelectorAll('form')].find(f => f.querySelector('input[type=email]'));
  if (!form) return { error: 'no form with two or more fields' };
  const set = (el, value) => {
    const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const fields = [...form.elements].filter(e => /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && !['hidden', 'submit', 'button', 'checkbox', 'radio', 'file'].includes(e.type) && visible(e) && e.tabIndex >= 0);
  const typed = [];
  for (const el of fields) {
    const hint = `${el.type} ${el.name} ${el.id} ${el.placeholder || ''} ${el.getAttribute('aria-label') || ''}`;
    let value;
    if (el.tagName === 'SELECT') { if (el.options.length < 2) continue; value = el.options[1].value; }
    else if (/email/i.test(hint)) value = 'not-an-email';
    else if (/tel|phone/i.test(hint)) value = '555 0100 0100';
    else value = 'Test value';
    set(el, value);
    typed.push({ el, value: el.value });
  }
  const before = { url: location.href, errorsShown: [...document.querySelectorAll('[role=alert], [aria-invalid=true]')].length };
  const submit = [...form.querySelectorAll('button[type=submit], input[type=submit], button:not([type])')].find(visible);
  if (!submit) return { error: 'no submit button' };
  const label = text(submit) || submit.value;
  submit.click();
  await sleep(2500);
  const f2 = document.querySelector('form') && [...document.querySelectorAll('form')].find(f => f.contains(form) || f === form || f.querySelector('input[type=email]'));
  const now = f2 ? [...f2.elements].filter(e => /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)) : [];
  const kept = typed.filter(t => { const el = t.el.isConnected ? t.el : now.find(e => e.name === t.el.name && e.name); return el && el.value === t.value; }).length;
  const messages = [...document.querySelectorAll('[role=alert], [role=status], [aria-live], .error, .field-error, [id*=error i]')].map(text).filter(Boolean);
  const invalidFields = [...document.querySelectorAll('[aria-invalid=true]')].length + [...document.querySelectorAll(':invalid')].filter(e => e.matches('input,select,textarea')).length;
  const nativeBlocked = !form.checkValidity();
  return {
    submitLabel: label,
    fieldsFilled: typed.length,
    valuesKept: kept,
    stayedOnPage: location.href === before.url,
    messages: [...new Set(messages)].slice(0, 6),
    sayWhichField: messages.some(m => /email|address/i.test(m)),
    fieldsMarkedInvalid: invalidFields,
    nativeValidationBlockedSubmit: nativeBlocked,
  };
})()
