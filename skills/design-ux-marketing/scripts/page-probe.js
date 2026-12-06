/*
 * page-probe.js: measurable facts about a running marketing site page, for a review.
 *
 * It only reads the page. It changes no data, sends nothing, and adds no visible element.
 *
 * Use: paste this file into the browser console, or inject it with a browser automation tool. Then:
 *
 *   siteProbe.run()              static checks on the current page, returned as one object
 *   siteProbe.latency.start()    begin timing; now click and type as a visitor would
 *   siteProbe.latency.report()   share of interactions under 50 ms and 100 ms, and the slowest
 *
 * Inject it as early as the tool allows, so the load measurements (siteProbe.vitals) are watched from the start. Pasted late,
 * it still reads what the browser kept: the buffered entries arrive within a moment, so wait a second before calling run().
 *
 * Run it on each page in scope, at desktop width and at phone width (390 px), at the top of the page, with menus and the
 * cookie banner as they appear on arrival. Run it again after a menu, a dialog, or a form step is opened: it reads only what is shown.
 * It cannot see inside an iframe (an embedded form, a booking widget, a consent tool in a frame) or a closed shadow root.
 * The numbers are evidence for a finding. They are not the finding: a small target that nobody uses is not a defect.
 */
(() => {
  window.siteProbe?.latency?.stop();

  const FOCUSABLE = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[tabindex]:not([tabindex="-1"]),[contenteditable=""],[contenteditable=true]';
  const INTERACTIVE = `${FOCUSABLE},[role=button],[role=link],[role=tab],[role=menuitem],[role=checkbox],[role=switch],[role=radio],[role=option],[role=combobox]`;
  const all = (sel, root = document) => [...root.querySelectorAll(sel)];
  const text = el => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();

  const shown = el => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0;
  };
  // Where the element sits on the page at the top of the scroll, so "first screen" does not depend on where the reader scrolled to.
  const inFirstScreen = el => {
    const r = el.getBoundingClientRect();
    let fixed = false;
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
      const p = getComputedStyle(n).position;
      if (p === 'fixed' || p === 'sticky') { fixed = true; break; }
    }
    const top = r.top + (fixed ? 0 : scrollY);
    return top < innerHeight && top + r.height > 0 && r.right > 0 && r.left < innerWidth;
  };
  // A short, human-readable pointer to an element: enough to find it again in the page.
  const describe = el => {
    const id = el.id ? `#${el.id}` : '';
    const cls = typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/)[0]}` : '';
    const file = el.tagName === 'IMG' && !/^data:/.test(el.getAttribute('src') || '') ? (el.getAttribute('src') || '').split(/[?#]/)[0].split('/').pop() : '';
    const label = (el.getAttribute('aria-label') || text(el) || el.getAttribute('title') || el.getAttribute('placeholder') || el.getAttribute('name') || file || '').slice(0, 40);
    return `${el.tagName.toLowerCase()}${id || cls}${label ? ` "${label}"` : ''}`;
  };
  const sample = (list, n = 8) => list.slice(0, n);
  const unique = list => [...new Set(list)];
  const clear = c => !c || c === 'transparent' || /rgba\(.*,\s*0(\.0+)?\)$/.test(c) || /\/\s*0(\.0+)?%?\s*\)$/.test(c);
  const pageBackground = () => {
    for (const el of [document.body, document.documentElement]) {
      const c = getComputedStyle(el).backgroundColor;
      if (!clear(c)) return c;
    }
    return 'rgb(255, 255, 255)';
  };

  // The name a screen reader would say, or '' when there is none. Simplified: enough to find controls with no name at all.
  const accessibleName = el => {
    const labelledby = el.getAttribute('aria-labelledby');
    if (labelledby) {
      const joined = labelledby.split(/\s+/).map(id => document.getElementById(id)).filter(Boolean).map(text).join(' ').trim();
      if (joined) return joined;
    }
    const direct = el.getAttribute('aria-label') || '';
    if (direct.trim()) return direct.trim();
    if (el.matches('input,select,textarea')) {
      const tied = el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      const wrapping = el.closest('label');
      const fromLabel = text(tied || wrapping || document.createElement('i'));
      if (fromLabel) return fromLabel;
      if (el.matches('input[type=submit],input[type=button],input[type=reset]') && el.value) return el.value;
    }
    const own = text(el);
    if (own) return own;
    const image = el.querySelector('img[alt],svg[aria-label],svg title');
    if (image) return (image.getAttribute('alt') || image.getAttribute('aria-label') || image.textContent || '').trim();
    return (el.getAttribute('title') || '').trim();
  };

  // A label's own words, as written in the page: without keyboard hints and without decoration hidden from readers.
  const labelText = el => {
    const copy = el.cloneNode(true);
    copy.querySelectorAll('kbd,[aria-hidden=true]').forEach(n => n.remove());
    return (copy.textContent || '').replace(/(?:Ctrl|Cmd|Alt|Shift|Mod|Esc|Enter|Tab)(?:\+\S+)?|[\u2318\u2325\u21E7\u2303]\S*/g, ' ').replace(/\s+/g, ' ').trim();
  };

  // Does this control look like a button? A real button, or a link given a fill or an outline and padding.
  const looksLikeButton = el => {
    if (el.matches('button,input[type=submit],input[type=button],[role=button]')) return true;
    if (!el.matches('a[href]')) return false;
    const s = getComputedStyle(el);
    const filled = !clear(s.backgroundColor);
    const outlined = parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none' && !clear(s.borderTopColor);
    const padded = parseFloat(s.paddingTop) >= 6 && parseFloat(s.paddingLeft) >= 10;
    return ((filled || outlined) && padded) || (typeof el.className === 'string' && /(^|[\s_-])(btn|button|cta)([\s_-]|$)/i.test(el.className));
  };
  const isFilled = el => !clear(getComputedStyle(el).backgroundColor) && getComputedStyle(el).backgroundColor !== pageBackground();

  // 1. The browser tab: title, icons, and the metadata every page should carry.
  const identity = () => {
    const meta = name => document.querySelector(`meta[name="${name}"]`)?.getAttribute('content') ?? null;
    const viewport = meta('viewport');
    const icons = all('link[rel~=icon],link[rel=apple-touch-icon],link[rel=mask-icon]').map(l => ({
      rel: l.rel, type: l.type || null, sizes: l.getAttribute('sizes'), media: l.media || null, href: l.getAttribute('href'),
    }));
    const bg = pageBackground().match(/[\d.]+/g)?.slice(0, 3).map(Number);
    const lum = bg && bg.length === 3 ? (0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2]) / 255 : null;
    return {
      title: document.title,
      titleLooksUnset: !document.title.trim() || /^(untitled|loading|react app|vite|next\.js|localhost|home$|document$)/i.test(document.title.trim()),
      lang: document.documentElement.lang || null,
      viewport,
      zoomBlocked: !!viewport && /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/i.test(viewport),
      colorScheme: meta('color-scheme') || getComputedStyle(document.documentElement).colorScheme.replace(/^normal$/, '') || null,
      themeColor: all('meta[name="theme-color"]').map(m => ({ content: m.content, media: m.media || null })),
      manifest: document.querySelector('link[rel=manifest]')?.getAttribute('href') ?? null,
      icons,
      hasSvgIcon: icons.some(i => /svg/.test(i.type || '') || /\.svg(\?|$)/.test(i.href || '')),
      hasTouchIcon: icons.some(i => i.rel === 'apple-touch-icon'),
      deviceWantsDark: matchMedia('(prefers-color-scheme: dark)').matches,
      pageIsDark: lum !== null && lum < 0.2,
      note: 'Run once with the device set to light and once to dark when the site offers a dark theme, and look at both.',
    };
  };

  // 2. Scrolling: anything wider than the window, and what causes it; regions that scroll inside the page.
  const scrolling = () => {
    const scrollsY = el => /(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1;
    const scrollsX = el => /(auto|scroll)/.test(getComputedStyle(el).overflowX) && el.scrollWidth > el.clientWidth + 1;
    const regions = all('body *').filter(el => shown(el) && (scrollsY(el) || scrollsX(el)));
    const pageScrollsY = document.documentElement.scrollHeight > innerHeight + 1;
    const nested = regions.filter(el => scrollsY(el) && (pageScrollsY || regions.some(o => o !== el && scrollsY(o) && o.contains(el))));
    const pageOverflowsX = document.documentElement.scrollWidth > innerWidth + 1;
    const cause = pageOverflowsX
      ? all('body *').filter(el => shown(el) && el.getBoundingClientRect().right > innerWidth + 1 && !regions.some(r => r !== el && scrollsX(r) && r.contains(el)))
      : [];
    return {
      pageScrollsSideways: pageOverflowsX,
      cause: sample(cause.map(describe)),
      nested: sample(nested.map(describe)),
      scrollRegions: regions.length,
    };
  };

  // 3. Controls: too small, unnamed, or reachable only with a mouse. Every shown control on the page, not only the first screen.
  const controls = () => {
    const els = all(INTERACTIVE).filter(el => shown(el) && !el.disabled);
    const size = el => { const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; };
    const under = px => els.filter(el => { const s = size(el); return s.w < px || s.h < px; });
    // Inline links inside a sentence are exempt from the size rule, so leave them out.
    const inline = el => el.matches('a') && getComputedStyle(el).display === 'inline' && text(el.parentElement).length > text(el).length + 20;
    const under24 = under(24).filter(el => !inline(el));
    const under44 = under(44).filter(el => !inline(el));
    const unnamed = els.filter(el => !accessibleName(el));

    // `cursor: pointer` is inherited, so take only the topmost element that sets it, then ask whether a keyboard can reach it.
    const pointer = el => getComputedStyle(el).cursor === 'pointer';
    const mouseOnly = all('body *').filter(el => shown(el) && pointer(el) && !(el.parentElement && pointer(el.parentElement)))
      .filter(el => !el.matches(FOCUSABLE) && !el.closest(FOCUSABLE) && !el.querySelector(FOCUSABLE) && !el.matches('label') && !el.closest('label'));
    return {
      interactive: els.length,
      smallerThan24px: { count: under24.length, note: 'a small target with clear space around it is acceptable', examples: sample(under24.map(el => `${describe(el)} ${size(el).w}x${size(el).h}`)) },
      smallerThan44px: { count: under44.length, note: 'matters on touch screens: read it at 390 px', examples: sample(under44.map(el => `${describe(el)} ${size(el).w}x${size(el).h}`)) },
      withoutAName: { count: unnamed.length, examples: sample(unnamed.map(describe)) },
      mouseOnly: { count: mouseOnly.length, examples: sample(mouseOnly.map(describe)) },
      positiveTabindex: all('[tabindex]').filter(el => Number(el.getAttribute('tabindex')) > 0).length,
    };
  };

  // 4. Words: is capitalization consistent, and do short labels end in a full stop?
  const words = () => {
    const isButtonLabel = el => looksLikeButton(el);
    const picked = new Set(all('h1,h2,h3,h4,button,[role=button],[role=tab],[role=menuitem],th,label,legend,a[class*=nav],nav a,footer a,input[type=submit]'));
    all('a[href]').filter(looksLikeButton).forEach(a => picked.add(a));
    const labels = [...picked]
      .filter(el => shown(el))
      .map(el => ({ el, t: el.matches('input[type=submit]') ? el.value : labelText(el) }))
      .filter(x => x.t && x.t.length <= 60 && !x.el.querySelector('h1,h2,h3,h4,button'));
    const small = /^(a|an|and|as|at|but|by|for|from|in|into|nor|of|on|or|per|the|to|vs|via|with)$/i;
    const kind = t => {
      const w = t.replace(/[^\p{L}\p{N}\s'-]/gu, ' ').split(/\s+/).filter(x => /\p{L}/u.test(x));
      if (w.length < 2) return 'one-word';
      if (t === t.toUpperCase()) return 'ALL CAPS';
      const rest = w.slice(1).filter(x => !small.test(x) && x !== x.toUpperCase());
      if (!rest.length) return 'one-word';
      const capped = rest.filter(x => /^\p{Lu}/u.test(x)).length;
      if (capped === rest.length) return 'Title Case';
      if (capped === 0) return 'Sentence case';
      return 'mixed or has a proper noun';
    };
    // Navigation labels (header, menus, footer) are names of places and may take Title Case. Everything else is judged together.
    const inNav = el => !!el.closest('nav,[role=navigation],footer');
    const groups = {}, nav = {};
    for (const { el, t } of labels) ((inNav(el) ? nav : groups)[kind(t)] ||= new Set()).add(t);
    const count = k => groups[k]?.size ?? 0;
    const uppercased = labels.filter(x => getComputedStyle(x.el).textTransform === 'uppercase').map(x => x.t);
    const stops = labels.filter(x => /[.]$/.test(x.t) && !/\.\.\.$|…$/.test(x.t)).map(x => x.t);
    const buttonsInTitleCase = labels.filter(x => isButtonLabel(x.el) && !inNav(x.el) && kind(x.t) === 'Title Case').map(x => x.t);
    return {
      labelsChecked: labels.length,
      sentenceCase: count('Sentence case'),
      titleCase: count('Title Case'),
      allCaps: count('ALL CAPS'),
      forcedUppercaseByStyle: unique(uppercased).length,
      consistent: !(count('Sentence case') >= 2 && count('Title Case') >= 2),
      examples: { titleCase: sample([...(groups['Title Case'] ?? [])]), sentenceCase: sample([...(groups['Sentence case'] ?? [])]) },
      navigation: { titleCase: sample([...(nav['Title Case'] ?? [])]), sentenceCase: sample([...(nav['Sentence case'] ?? [])]) },
      buttonsInTitleCase: sample(unique(buttonsInTitleCase)),
      endInFullStop: sample(unique(stops)),
      note: 'Title Case is expected on navigation labels and on proper names. Read the examples before reporting.',
    };
  };

  // 5. Structure: one page heading, headings in order, landmark regions, the way to skip the header.
  const structure = () => {
    const heads = all('h1,h2,h3,h4,h5,h6').filter(shown);
    const levels = heads.map(h => Number(h.tagName[1]));
    const skips = levels.filter((level, i) => i > 0 && level > levels[i - 1] + 1).length;
    const firstNav = document.querySelector('header nav,[role=banner] nav,nav');
    const items = firstNav
      ? all('a[href],button', firstNav).filter(el => shown(el) && !el.closest('ul ul,[role=menu]') && !looksLikeButton(el) && labelText(el))
      : [];
    return {
      h1s: heads.filter(h => h.tagName === 'H1').map(h => text(h).slice(0, 120)),
      skippedLevels: skips,
      landmarks: {
        main: all('main,[role=main]').length,
        nav: all('nav,[role=navigation]').length,
        banner: all('header,[role=banner]').filter(h => !h.closest('main,article,section,aside')).length,
        contentinfo: all('footer,[role=contentinfo]').filter(f => !f.closest('main,article,section,aside')).length,
      },
      skipLink: !!all('a[href^="#"]').find(a => /skip/i.test(text(a))),
      primaryNavItems: items.length,
      primaryNavNote: 'top-level links and buttons of the first nav on the page, buttons that look like a call to action left out: an estimate, read the menu',
      outline: sample(heads.map(h => `h${h.tagName[1]} ${text(h).slice(0, 70)}`), 30),
    };
  };

  // 6. The system: how many distinct values the page uses. Many values mean no shared scale.
  const system = () => {
    const sizes = {}, families = new Set(), weights = new Set(), radii = new Set(), layers = new Set(), colors = new Set();
    for (const el of all('body *')) {
      if (!shown(el)) continue;
      const s = getComputedStyle(el);
      const ownText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      if (ownText) {
        sizes[s.fontSize] = (sizes[s.fontSize] || 0) + 1;
        families.add(s.fontFamily.split(',')[0].trim().replace(/["']/g, ''));
        weights.add(s.fontWeight);
        colors.add(s.color);
      }
      if (s.borderTopLeftRadius !== '0px') radii.add(s.borderTopLeftRadius);
      if (s.zIndex !== 'auto' && s.position !== 'static') layers.add(s.zIndex);
    }
    const px = Object.keys(sizes).map(parseFloat).sort((a, b) => a - b);
    return {
      fontSizes: Object.fromEntries(Object.entries(sizes).sort((a, b) => parseFloat(a[0]) - parseFloat(b[0]))),
      distinctFontSizes: px.length,
      smallestTextPx: px[0] ?? null,
      fontFamilies: [...families],
      fontWeights: [...weights].sort(),
      distinctTextColors: colors.size,
      radii: [...radii].sort((a, b) => parseFloat(a) - parseFloat(b)),
      distinctRadii: radii.size,
      layers: [...layers].map(Number).sort((a, b) => a - b),
    };
  };

  // 7. Machines: what a search engine, an assistant, or an agent acting for the visitor meets on this page.
  const machines = () => {
    const meta = (attr, name) => document.querySelector(`meta[${attr}="${name}"]`)?.getAttribute('content') ?? null;
    // A control whose spoken name leaves out its visible words cannot be found by the words on the screen.
    // Only controls whose content is their label: a labelled region or field holds content, not a label.
    const mismatched = all('a[href],button,summary,[role=button],[role=link],[role=tab],[role=menuitem]').filter(el => {
      const label = (el.getAttribute('aria-label') || '').toLowerCase();
      const seen = labelText(el).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 2);
      return shown(el) && label && seen.length > 0 && !seen.some(w => label.includes(w));
    });
    const robots = meta('name', 'robots');
    const canonical = document.querySelector('link[rel=canonical]')?.href ?? null;
    const strip = u => { try { const x = new URL(u); return x.origin + x.pathname.replace(/\/$/, ''); } catch { return u; } };

    const types = [], parseErrors = [];
    const walk = (node, depth = 0) => {
      if (!node || typeof node !== 'object' || depth > 8) return;
      if (Array.isArray(node)) return node.forEach(n => walk(n, depth + 1));
      if (node['@type']) types.push(...[].concat(node['@type']).map(String));
      Object.values(node).forEach(v => walk(v, depth + 1));
    };
    const blocks = all('script[type="application/ld+json"]');
    blocks.forEach((b, i) => { try { walk(JSON.parse(b.textContent)); } catch (e) { parseErrors.push(`block ${i + 1}: ${e.message}`.slice(0, 120)); } });

    return {
      robots,
      keptOutOfSearch: /noindex/i.test(robots || ''),
      description: meta('name', 'description'),
      canonical,
      canonicalIsThisPage: canonical ? strip(canonical) === strip(location.href) : null,
      preview: {
        title: meta('property', 'og:title'),
        description: meta('property', 'og:description'),
        image: meta('property', 'og:image'),
        url: meta('property', 'og:url'),
        twitterCard: meta('name', 'twitter:card'),
      },
      structuredData: { blocks: blocks.length, types: unique(types), parseErrors, microdataItems: all('[itemtype]').length },
      alternates: all('link[rel=alternate][hreflang]').map(l => ({ hreflang: l.hreflang, href: l.getAttribute('href') })),
      currentMarked: all('[aria-current]:not([aria-current=false])').length > 0,
      nameLeavesOutVisibleLabel: { count: mismatched.length, examples: sample(mismatched.map(describe)) },
      note: 'A page that should not be found (a thank-you page, a campaign variant) carries a robots meta tag, or an X-Robots-Tag header, which this probe cannot see. A page that should be found needs its own title, description, canonical address, and preview.',
    };
  };

  // 8. Calls to action: what they say, where they lead, and which look primary.
  const ACTION = /^(start|try|get|book|request|schedule|talk|contact|buy|sign ?(up|in)|log ?in|create|download|watch|see|view|join|subscribe|compare|take|add to|order|apply|learn|read|find|explore|chat)\b/i;
  const VAGUE = /^(learn more|click here|here|submit|read more|more|more info|find out more|see more|view more|details)$/i;
  const targetKey = href => {
    try {
      const u = new URL(href, location.href);
      if (!/^https?:$/.test(u.protocol)) return `${u.protocol}${u.pathname}`;
      const page = u.origin + u.pathname === location.origin + location.pathname;
      return u.origin + u.pathname.replace(/\/$/, '') + u.search + (page ? u.hash : '');
    } catch { return href; }
  };
  const inHeader = el => {
    const head = el.closest('header,[role=banner]');
    if (head && !head.closest('main,article,section,aside')) return true;
    const nav = el.closest('nav');
    if (!nav) return false;
    const r = nav.getBoundingClientRect(), p = getComputedStyle(nav).position;
    return r.top + (p === 'fixed' || p === 'sticky' ? 0 : scrollY) < 150;
  };
  const ctas = () => {
    const found = all('a[href],button,input[type=submit],input[type=button],[role=button]')
      .filter(el => shown(el) && !el.disabled && !el.matches('[role=tab],[role=menuitem],[aria-expanded],[aria-haspopup],[type=reset]'))
      .map(el => ({ el, t: (el.matches('input') ? el.value : labelText(el)) || '' }))
      .filter(x => x.t && x.t.length <= 60 && (looksLikeButton(x.el) || ACTION.test(x.t) || VAGUE.test(x.t)));
    const rows = found.map(({ el, t }) => ({
      text: t,
      href: el.matches('a[href]') ? el.getAttribute('href') : null,
      inHeader: inHeader(el),
      inFirstScreen: inFirstScreen(el),
      primaryLooking: looksLikeButton(el) && isFilled(el),
      _el: el,
    }));
    const links = rows.filter(r => r.href && !/^(javascript:|#?$)/i.test(r.href));
    const byText = new Map(), byTarget = new Map();
    for (const r of links) {
      const k = targetKey(r.href), t = r.text.toLowerCase();
      (byText.get(t) ?? byText.set(t, new Set()).get(t)).add(k);
      (byTarget.get(k) ?? byTarget.set(k, new Set()).get(k)).add(t);
    }
    const vague = rows.filter(r => VAGUE.test(r.text));
    const primaryBody = rows.filter(r => r.primaryLooking && !r.inHeader);
    return {
      count: rows.length,
      list: sample(rows.map(({ _el, ...r }) => r), 60),
      vague: { count: vague.length, examples: sample(vague.map(r => `"${r.text}" -> ${r.href ?? 'button'} (name: ${accessibleName(r._el) || 'none'})`)) },
      sameWordsDifferentTargets: sample([...byText].filter(([, set]) => set.size > 1).map(([text, set]) => ({ text, targets: [...set] })), 10),
      differentWordsSameTarget: sample([...byTarget].filter(([, set]) => set.size > 1).map(([target, set]) => ({ target, texts: [...set] })), 10),
      primaryInHeader: rows.some(r => r.primaryLooking && r.inHeader),
      primaryInFirstScreen: primaryBody.some(r => r.inFirstScreen),
      primaryLookingLabels: sample(unique(primaryBody.map(r => r.text.toLowerCase()))),
      note: 'A call to action is a link or button that looks like a button, or starts with an action word. "primaryLooking" means a filled background that differs from the page: a guess, look at the page.',
    };
  };

  // 9. Forms: every form with something shown in it: its fields, labels, types, pre-ticked boxes, and submit button.
  const forms = () => {
    const PERSONAL = /e-?mail|phone|\btel|first.?name|last.?name|full.?name|your name|company|organi[sz]ation|address|street|city|post.?code|\bzip|country|password|card number/i;
    const TYPED = /e-?mail|phone|\btel|\burl|website|amount|quantity|price|number of/i;
    const CONSENT = /consent|agree|accept|subscribe|newsletter|marketing|updates|offers|promotional|opt.?in|keep me|send me/i;
    const visible = el => el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : shown(el);
    const hint = el => `${el.name} ${el.id} ${accessibleName(el)} ${el.placeholder || ''}`;
    const SUBMIT = 'button[type=submit],input[type=submit],button:not([type])';
    return all('form').map(form => {
      const fields = all('input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]),select,textarea', form)
        .filter(el => visible(el) && !el.closest('[aria-hidden=true]') && el.getBoundingClientRect().left > -1000);
      if (!fields.length) return null;
      const typed = fields.filter(el => !el.matches('[type=checkbox],[type=radio]'));
      const boxes = fields.filter(el => el.matches('[type=checkbox]'));
      const noLabel = typed.filter(el => el.placeholder && !accessibleName(el).replace(el.placeholder, '').trim());
      const submit = all(SUBMIT, form).find(shown);
      const label = submit ? (submit.matches('input') ? submit.value : labelText(submit)) : null;
      const labelOf = el => (accessibleName(el) || `no label (${el.placeholder || el.name || el.type})`).slice(0, 50);
      return {
        name: form.getAttribute('aria-label') || form.getAttribute('name') || form.getAttribute('id') || form.getAttribute('action') || 'form',
        action: form.getAttribute('action'),
        method: (form.getAttribute('method') || 'get').toLowerCase(),
        fields: typed.length,
        fieldLabels: sample(typed.map(el => `${labelOf(el)} (${el.matches('select,textarea') ? el.tagName.toLowerCase() : el.type})`), 14),
        required: typed.filter(el => el.required || el.getAttribute('aria-required') === 'true').length,
        placeholderOnlyLabel: { count: noLabel.length, examples: sample(noLabel.map(describe)) },
        missingType: { count: typed.filter(el => el.matches('input') && el.type === 'text' && !el.getAttribute('inputmode') && TYPED.test(hint(el))).length,
          examples: sample(typed.filter(el => el.matches('input') && el.type === 'text' && !el.getAttribute('inputmode') && TYPED.test(hint(el))).map(describe)) },
        personalWithoutAutocomplete: { count: typed.filter(el => PERSONAL.test(hint(el)) && !el.getAttribute('autocomplete')).length,
          examples: sample(typed.filter(el => PERSONAL.test(hint(el)) && !el.getAttribute('autocomplete')).map(describe)) },
        preTicked: { count: boxes.filter(el => el.checked || el.defaultChecked).length, examples: sample(boxes.filter(el => el.checked || el.defaultChecked).map(labelOf)) },
        consentBoxes: boxes.filter(el => CONSENT.test(accessibleName(el))).map(el => ({ label: labelOf(el), checked: el.checked })),
        privacyLinked: !!form.querySelector('a[href*="privacy" i],a[href*="datenschutz" i],a[href*="confidentialit" i]'),
        submitLabel: label || null,
        submitLabelVague: !!label && (VAGUE.test(label) || /^(send|go|ok|enter|continue)$/i.test(label)),
      };
    }).filter(Boolean);
  };

  // 10. Prices: amounts in the visible text, and whether the unit, period, currency, and tax are stated in the same card.
  const prices = () => {
    const ISO = 'USD|EUR|GBP|CAD|AUD|NZD|CHF|JPY|INR|SEK|NOK|DKK|PLN|BRL|MXN|SGD|HKD|CNY|ZAR';
    const NUM = String.raw`\d[\d.,\u00a0\u202f]*`;
    const AMOUNT = new RegExp(String.raw`(?:US\$|CA\$|AU\$|NZ\$|A\$|C\$|[$€£¥₹₩₽₺₪]|\b(?:${ISO})\b)\s?${NUM}|${NUM}\s?(?:[€£¥₹₩₽₺]|\b(?:${ISO})\b)`, 'gu');
    const PERIOD = /\/\s?(mo|month|yr|year|user|seat|week|day|member|editor|agent|site)\b|\bper\s+(\w+\s+)?(user|seat|month|year|week|day|member|editor|agent|site|credit|unit|1,?000|transaction|message)|\b(monthly|annual(ly)?|yearly|billed (monthly|annually|yearly)|one-?time|a month|a year|each month|every month)\b|\bp\.?\s?[am]\.?\b/i;
    const TAX = /\b(vat|gst|sales tax|tax(es)?|incl(uding|uded|\.)?|excl(uding|uded|\.)?|before tax|plus tax)\b/i;
    const CURRENCY_CLEAR = /US\$|CA\$|AU\$|NZ\$|A\$|C\$|[€£¥₹₩₽₺₪]|\b(?:USD|EUR|GBP|CAD|AUD|NZD|CHF|JPY|INR|SEK|NOK|DKK|PLN|BRL|MXN|SGD|HKD|CNY|ZAR)\b/;
    const SKIP = /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SVG|PATH|HEAD|META|LINK)$/i;
    const matchesOf = s => (s.match(AMOUNT) || []).map(m => m.replace(/[\s.,\u00a0\u202f]+$/, ''));
    const CARD = '[class*=plan i],[class*=tier i],[class*=price i],[class*=pricing i],[class*=package i],[class*=card i],[id*=plan i],[id*=pricing i],article,li,tr,[role=listitem]';

    // The card around a price: the nearest ancestor that looks like a card and holds more than the price, at most six levels up.
    const containerOf = el => {
      const own = text(el).length;
      let n = el.parentElement;
      for (let i = 0; n && i < 6 && n !== document.body; i++, n = n.parentElement) {
        if (n.matches(CARD) && text(n).length > own + 2) return n;
      }
      let up = el.parentElement?.parentElement;
      return up && up !== document.body && up !== document.documentElement ? up : (el.parentElement || el);
    };
    const found = [];
    for (const el of all('body *')) {
      if (SKIP.test(el.tagName) || !el.textContent || !shown(el)) continue;
      const own = matchesOf(el.textContent);
      if (!own.length) continue;
      const inChildren = [...el.children].reduce((n, c) => n + matchesOf(c.textContent || '').length, 0);
      if (own.length <= inChildren) continue;
      const box = containerOf(el), boxText = `${text(box)} ${text(el.parentElement || el)}`;
      const struck = !!el.closest('del,s,strike') || /line-through/.test(getComputedStyle(el).textDecorationLine);
      for (const amount of own.slice(inChildren)) {
        found.push({
          text: amount,
          line: text(el).slice(0, 80),
          hasPeriod: PERIOD.test(boxText),
          hasCurrency: CURRENCY_CLEAR.test(amount) || new RegExp(`\\b(${ISO})\\b`).test(boxText),
          nearTaxWord: TAX.test(boxText),
          struckThrough: struck,
          inFirstScreen: inFirstScreen(el),
          where: describe(box),
        });
      }
    }
    const pageText = text(document.body);
    const ask = pageText.match(/(contact (sales|us) (for|about)( a)? (pricing|price|quote)|custom pricing|request a (quote|price)|get a quote|pricing on request|pricing depends|price depends)/i);
    return {
      found: sample(found, 40),
      count: found.length,
      none: found.length === 0,
      withoutPeriod: found.filter(p => !p.hasPeriod).length,
      withoutClearCurrency: found.filter(p => !p.hasCurrency).length,
      withoutTaxWord: found.filter(p => !p.nearTaxWord).length,
      struckThrough: found.filter(p => p.struckThrough).length,
      taxWordsAnywhereOnPage: /\b(excl(uding|\.)?|incl(uding|\.)?)\s+(vat|gst|tax|sales tax)\b|\b(vat|gst) (is )?(included|excluded|extra)\b|plus (applicable )?tax/i.test(pageText),
      saysWhyNoPrice: ask ? ask[0] : null,
      note: 'Currency counts as clear for a currency symbol other than a bare "$", an ISO code, or a code in the card. Period and tax are looked for in the same card: in a comparison table, read the column and row headings yourself. A price in an image or a frame is not seen.',
    };
  };

  // 11. Consent: the cookie banner as it appears on arrival, and the choices on its first layer.
  const consent = () => {
    const HINT = /cookie|consent|gdpr|ccpa|privacy-?(banner|notice)|cmp\b|onetrust|cookiebot|osano|termly|iubenda|didomi|usercentrics|trustarc|quantcast|cookieyes|complianz/i;
    const ACCEPT = /^(accept|allow|agree|ok|okay|got it|i agree|i understand|yes|that'?s ok)\b|accept (all|cookies|and)|allow (all|cookies)|agree (to all|and)/i;
    const REJECT = /\b(reject|decline|refuse|deny|disagree|no,? thanks|only (necessary|essential|required)|(necessary|essential|required) (cookies )?only|continue without|use (only )?(necessary|essential))\b/i;
    const SETTINGS = /\b(manage|customi[sz]e|preferences|settings|options|choose|more|details|partners)\b/i;
    const dialogs = all('[role=dialog],[role=alertdialog],dialog[open],[aria-modal=true]');
    const labelOf = el => ((el.matches('input') ? el.value : labelText(el)) || el.getAttribute('aria-label') || '').trim();
    const controlsIn = el => all('button,a[href],[role=button],input[type=button],input[type=submit]', el).filter(shown);
    const asBanner = el => {
      if (el === document.body || el === document.documentElement || el.closest('footer') || !shown(el)) return false;
      const t = text(el);
      if (!t || t.length > 3000) return false;
      const pos = getComputedStyle(el).position;
      const floating = pos === 'fixed' || pos === 'sticky' || pos === 'absolute' || dialogs.includes(el);
      const says = /cookie|consent|privacy|tracking|personali[sz]/i.test(t);
      const hinted = HINT.test(`${el.id} ${typeof el.className === 'string' ? el.className : ''} ${el.getAttribute('aria-label') || ''}`);
      return (hinted && (floating || controlsIn(el).some(c => ACCEPT.test(labelOf(c))))) || (dialogs.includes(el) && says);
    };
    const candidates = unique([...all('[id],[class],[aria-label]').filter(el => HINT.test(`${el.id} ${typeof el.className === 'string' ? el.className : ''} ${el.getAttribute('aria-label') || ''}`)), ...dialogs]).filter(asBanner);
    // The innermost candidate that holds a choice: the banner itself, not a wrapper around the page.
    const banner = candidates.filter(el => controlsIn(el).some(c => ACCEPT.test(labelOf(c)) || REJECT.test(labelOf(c)) || SETTINGS.test(labelOf(c))))
      .sort((a, b) => text(a).length - text(b).length)[0] || candidates[0] || null;
    const pick = re => controlsIn(banner).find(c => re.test(labelOf(c)));
    const row = c => {
      if (!c) return null;
      const r = c.getBoundingClientRect();
      return { text: labelOf(c).slice(0, 40), filled: isFilled(c), looksLikeButton: looksLikeButton(c), width: Math.round(r.width), height: Math.round(r.height) };
    };
    const accept = banner ? pick(ACCEPT) : null, reject = banner ? pick(REJECT) : null, settings = banner ? pick(SETTINGS) : null;
    const pre = banner
      ? all('input[type=checkbox],[role=switch],[role=checkbox]', banner)
          .filter(el => !el.disabled && el.getAttribute('aria-disabled') !== 'true' && (el.checked || el.getAttribute('aria-checked') === 'true')
            && !/necessary|essential|required|strictly/i.test(`${accessibleName(el)} ${text(el.closest('label,li,div') || el)}`))
      : [];
    const TRACKERS = /google-analytics|googletagmanager|doubleclick|facebook\.net|fbevents|hotjar|clarity\.ms|linkedin\.com\/insight|licdn|segment\.|mixpanel|hs-scripts|hsforms|hubspot|tiktok|twitter\.com\/i|ads-twitter|snap(chat)?\.|pinterest|bing\.com\/bat|fullstory|heap|amplitude|intercom|drift|hotjar|optimizely|criteo|taboola|outbrain/i;
    const resources = performance.getEntriesByType('resource').filter(r => /^(script|img|css|link|iframe|beacon|fetch|xmlhttprequest)$/.test(r.initiatorType)).map(r => r.name);
    const thirdParty = unique(resources.map(u => { try { return new URL(u).host; } catch { return null; } }).filter(h => h && h !== location.host));
    return {
      bannerFound: !!banner,
      banner: banner ? describe(banner) : null,
      acceptControl: row(accept),
      rejectControl: row(reject),
      rejectOnFirstLayer: !!reject,
      settingsControl: row(settings),
      rejectLessProminentThanAccept: !!(accept && reject && ((isFilled(accept) && !isFilled(reject)) || (looksLikeButton(accept) && !looksLikeButton(reject)))),
      preTickedCategories: { count: pre.length, examples: sample(pre.map(el => (accessibleName(el) || describe(el)).slice(0, 50))) },
      thirdPartyHostsLoaded: sample(thirdParty, 25),
      trackersLoadedBeforeChoice: sample(unique(resources.filter(u => TRACKERS.test(u)).map(u => { try { return new URL(u).host; } catch { return u; } })), 15),
      cookieNamesReadableByScript: (() => { try { return document.cookie ? document.cookie.split(';').map(c => c.split('=')[0].trim()).slice(0, 20) : []; } catch { return []; } })(),
      note: 'Run on arrival, before touching the banner: what loaded then is what loaded before the choice. A banner inside a frame or a closed shadow root is not seen. "rejectOnFirstLayer" is false when no reject-like control is shown without opening settings.',
    };
  };

  // 12. Media and motion: alternatives, dimensions, what plays by itself, and what moves with no way to stop it.
  const media = () => {
    const imgs = all('img').filter(shown);
    const noAlt = imgs.filter(i => !i.hasAttribute('alt') && !i.closest('[aria-hidden=true]') && !/^(presentation|none)$/.test(i.getAttribute('role') || ''));
    const noSize = imgs.filter(i => !(i.hasAttribute('width') && i.hasAttribute('height')) && getComputedStyle(i).aspectRatio === 'auto');
    const lazy = imgs.filter(i => inFirstScreen(i) && (i.loading === 'lazy' || (i.dataset.src && !i.getAttribute('src')) || /\blazy(load|-?src)?\b/i.test(i.className || '')));
    const dpr = devicePixelRatio || 1;
    const oversized = imgs.filter(i => i.complete && i.naturalWidth > 0 && i.clientWidth > 0 && i.naturalWidth > i.clientWidth * dpr * 1.5 && i.naturalWidth - i.clientWidth * dpr > 300);

    const videos = all('video');
    const autoplay = videos.filter(v => v.autoplay || (!v.paused && v.currentTime > 0)).map(v => ({
      where: describe(v), muted: v.muted, controls: v.controls, loop: v.loop, playing: !v.paused, inFirstScreen: shown(v) && inFirstScreen(v),
      durationS: Number.isFinite(v.duration) ? Math.round(v.duration) : null,
    }));
    const embeds = all('iframe[src]').map(f => {
      let host = '';
      try { host = new URL(f.src, location.href).host; } catch { /* leave empty */ }
      const kind = /youtube|youtu\.be|vimeo|wistia|loom|vidyard|brightcove/.test(host) ? 'video'
        : /hubspot|typeform|calendly|pardot|marketo|jotform|tally|cal\.com|chilipiper|savvycal|mailchimp|formstack|hsforms/.test(host) ? 'form or booking' : 'other';
      return { host, kind, shown: shown(f) };
    });

    const PAUSE = /\b(pause|stop|play\/pause|toggle (motion|animation)|(pause|stop) (animation|motion|carousel|slideshow))\b/i;
    const hasPause = el => {
      let n = el;
      for (let i = 0; n && i < 4; i++, n = n.parentElement) if (all('button,[role=button]', n).some(b => PAUSE.test(accessibleName(b)))) return true;
      return false;
    };
    const running = document.getAnimations
      ? document.getAnimations().filter(a => {
          if (a.playState !== 'running') return false;
          if (typeof CSSTransition !== 'undefined' && a instanceof CSSTransition) return false;
          const t = a.effect?.getComputedTiming?.();
          const target = a.effect?.target;
          return t && target instanceof Element && shown(target) && (t.iterations === Infinity || t.endTime > 5000);
        })
      : [];
    const movers = unique(running.map(a => a.effect.target));
    const marquees = all('marquee').filter(shown);
    const carousels = all('[class*=carousel i],[class*=slider i],[class*=swiper i],[class*=slideshow i],[class*=marquee i],[class*=ticker i],[aria-roledescription=carousel]').filter(shown)
      .filter(el => !el.parentElement?.closest('[class*=carousel i],[class*=slider i],[class*=swiper i],[class*=slideshow i],[class*=marquee i],[class*=ticker i],[aria-roledescription=carousel]'));
    const unstoppable = [...movers, ...marquees].filter(el => !hasPause(el));
    const asked = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rules = 0;
    for (const sheet of document.styleSheets) {
      try { for (const r of sheet.cssRules) if (r.media && /prefers-reduced-motion/.test(r.conditionText || r.media.mediaText || '')) rules++; } catch { /* a sheet from another origin cannot be read */ }
    }
    const playing = movers.length + marquees.length + autoplay.filter(v => v.playing).length;
    return {
      imagesWithoutAlt: { count: noAlt.length, examples: sample(noAlt.map(describe)) },
      imagesWithoutDimensions: { count: noSize.length, examples: sample(noSize.map(describe)) },
      firstScreenImageLazy: { count: lazy.length, examples: sample(lazy.map(describe)) },
      imagesMuchLargerThanShown: { count: oversized.length, examples: sample(oversized.map(i => `${describe(i)} ${i.naturalWidth}px shown at ${i.clientWidth}px`)) },
      autoplayVideos: autoplay,
      videos: { count: videos.length, withoutCaptionsTrack: videos.filter(v => !v.querySelector('track[kind=captions],track[kind=subtitles]')).length },
      embeds,
      motion: {
        running: movers.length + marquees.length,
        withoutPauseControl: { count: unstoppable.length, examples: sample(unstoppable.map(describe)) },
        carousels: { count: carousels.length, withoutPauseControl: carousels.filter(c => !hasPause(c)).length, examples: sample(carousels.map(describe)) },
        note: 'Animations that run forever or longer than five seconds on shown elements. A spinner or a decoration counts too: read the examples. Carousels are found by name and may not move.',
      },
      reducedMotionHonoured: asked ? playing === 0 : (playing === 0 ? true : null),
      reducedMotionRules: rules,
      reducedMotionNote: 'true or false only when the device asks for less motion, or nothing moves. Otherwise null: emulate "prefers-reduced-motion: reduce" and run again.',
    };
  };

  // 13. Vitals: what the browser kept about this load. Watched from the moment the script starts, and buffered before that.
  const seen = { lcp: null, lcpEl: null, shifts: 0, window: 0, windowStart: 0, windowLast: 0, worstWindow: 0, shiftSeen: false, inp: null };
  const supported = new Set(PerformanceObserver.supportedEntryTypes || []);
  const watch = (type, on, extra = {}) => {
    if (!supported.has(type)) return;
    try { new PerformanceObserver(list => list.getEntries().forEach(on)).observe({ type, buffered: true, ...extra }); } catch { /* not supported with these options */ }
  };
  watch('largest-contentful-paint', e => { seen.lcp = e.startTime; seen.lcpEl = e.element ? describe(e.element) : e.url || null; });
  watch('layout-shift', e => {
    seen.shiftSeen = true;
    if (e.hadRecentInput) return;
    seen.shifts += e.value;
    // The worst window of shifts less than one second apart and under five seconds long: the figure a field tool reports.
    if (e.startTime - seen.windowLast > 1000 || e.startTime - seen.windowStart > 5000) { seen.window = 0; seen.windowStart = e.startTime; }
    seen.window += e.value; seen.windowLast = e.startTime;
    seen.worstWindow = Math.max(seen.worstWindow, seen.window);
  });
  watch('event', e => { if (e.interactionId > 0) seen.inp = Math.max(seen.inp ?? 0, e.duration); }, { durationThreshold: 16 });
  const vitals = () => {
    const nav = performance.getEntriesByType('navigation')[0];
    const fcp = performance.getEntriesByName('first-contentful-paint')[0];
    const ms = v => (v === null || v === undefined ? null : Math.round(v));
    return {
      lcp: supported.has('largest-contentful-paint') ? ms(seen.lcp) : null,
      lcpElement: seen.lcpEl,
      cls: supported.has('layout-shift') ? Math.round(seen.shifts * 1000) / 1000 : null,
      clsWorstWindow: supported.has('layout-shift') ? Math.round(seen.worstWindow * 1000) / 1000 : null,
      fcp: ms(fcp?.startTime),
      ttfb: nav && nav.responseStart > 0 ? ms(nav.responseStart) : null,
      inp: supported.has('event') ? ms(seen.inp) : null,
      note: 'Milliseconds, except cls. One load on this machine and this connection: a first reading, never the field figure (L1 asks for the 75th percentile on phones). lcp is null until a paint is reported. inp is the slowest click or key so far: interact first, and null means none yet. cls counts shifts with no recent input.',
    };
  };

  // 14. Latency: time from a key or click to the next frame, and to the last change the action caused.
  const latency = {
    samples: [], lastMutation: 0, observer: null, handler: null,
    start() {
      this.stop();
      this.samples = [];
      this.observer = new MutationObserver(() => { this.lastMutation = performance.now(); });
      this.observer.observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
      this.handler = e => {
        if (e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
        const t0 = e.timeStamp;
        const previous = this.samples[this.samples.length - 1];
        if (previous && previous.settledMs === null && previous.firstFrameMs !== null) previous.settledMs = Math.round(Math.max(this.lastMutation, previous.frameAt) - previous.t0);
        const record = { type: e.type === 'keydown' ? `key ${e.key}` : 'click', on: describe(e.target), firstFrameMs: null, settledMs: null, t0, frameAt: 0 };
        this.samples.push(record);
        requestAnimationFrame(() => {
          const frame = performance.now();
          record.firstFrameMs = Math.round(frame - t0);
          record.frameAt = frame;
          // Settled: the page has not changed for a second, or the next interaction began. A second is long enough to
          // catch a result that arrives from the server after a pause. Give up after 10 s (an animation that never rests).
          const poll = setInterval(() => {
            if (record.settledMs !== null) return clearInterval(poll);
            const now = performance.now(), last = Math.max(this.lastMutation, frame);
            if (now - last > 1000 || now - t0 > 10000) { record.settledMs = Math.round(Math.min(last, t0 + 10000) - t0); clearInterval(poll); }
          }, 50);
        });
      };
      addEventListener('keydown', this.handler, true);
      addEventListener('click', this.handler, true);
      return 'timing started: interact with the page, then call siteProbe.latency.report()';
    },
    stop() {
      this.observer?.disconnect();
      if (this.handler) { removeEventListener('keydown', this.handler, true); removeEventListener('click', this.handler, true); }
      this.observer = this.handler = null;
    },
    report() {
      const done = this.samples.filter(s => s.firstFrameMs !== null);
      const share = (list, pick, limit) => (list.length ? Math.round((100 * list.filter(s => pick(s) <= limit).length) / list.length) : null);
      const settled = done.filter(s => s.settledMs !== null);
      const sorted = [...done].sort((a, b) => a.firstFrameMs - b.firstFrameMs);
      return {
        interactions: done.length,
        firstFrame: {
          percentUnder50ms: share(done, s => s.firstFrameMs, 50),
          percentUnder100ms: share(done, s => s.firstFrameMs, 100),
          medianMs: sorted.length ? sorted[Math.floor(sorted.length / 2)].firstFrameMs : null,
          worstMs: sorted.length ? sorted[sorted.length - 1].firstFrameMs : null,
        },
        settled: {
          percentUnder1s: share(settled, s => s.settledMs, 1000),
          stillChanging: done.length - settled.length,
          slowest: [...settled].sort((a, b) => b.settledMs - a.settledMs).slice(0, 5).map(({ type, on, firstFrameMs, settledMs }) => ({ type, on, firstFrameMs, settledMs })),
        },
        note: 'firstFrame is exact to about one frame (16 ms). settled is the last change to the page before it rested for a second or the next interaction began. Wait a second after the last interaction before calling report().',
      };
    },
  };

  const run = () => ({
    url: location.href,
    window: { width: innerWidth, height: innerHeight },
    identity: identity(), scrolling: scrolling(), controls: controls(), words: words(), structure: structure(), system: system(), machines: machines(),
    ctas: ctas(), forms: forms(), prices: prices(), consent: consent(), media: media(), vitals: vitals(),
  });

  window.siteProbe = { run, identity, scrolling, controls, words, structure, system, machines, ctas, forms, prices, consent, media, vitals, latency };
  return 'siteProbe ready: siteProbe.run(), siteProbe.latency.start(), siteProbe.latency.report()';
})();
