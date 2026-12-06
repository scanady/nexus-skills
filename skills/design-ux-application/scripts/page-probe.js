/*
 * page-probe.js: measurable facts about a running web app, for a review.
 *
 * It only reads the page. It changes no data, sends nothing, and adds no visible element.
 *
 * Use: paste this file into the browser console, or inject it with a browser automation tool. Then:
 *
 *   uxProbe.run()              static checks on the current screen, returned as one object
 *   uxProbe.latency.start()    begin timing; now click and type as a user would
 *   uxProbe.latency.report()   share of interactions under 50 ms and 100 ms, and the slowest
 *
 * Run it on each core screen, at desktop width and at phone width (390 px), in light and in dark.
 * The numbers are evidence for a finding. They are not the finding: a small target that nobody uses is not a defect.
 */
(() => {
  const FOCUSABLE = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[tabindex]:not([tabindex="-1"]),[contenteditable=""],[contenteditable=true]';
  const INTERACTIVE = `${FOCUSABLE},[role=button],[role=link],[role=tab],[role=menuitem],[role=checkbox],[role=switch],[role=radio],[role=option],[role=combobox]`;
  const all = (sel, root = document) => [...root.querySelectorAll(sel)];
  const text = el => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();

  const shown = el => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0;
  };
  const onScreen = el => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
  };
  // A short, human-readable pointer to an element: enough to find it again in the page.
  const describe = el => {
    const id = el.id ? `#${el.id}` : '';
    const cls = typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/)[0]}` : '';
    const label = (el.getAttribute('aria-label') || text(el) || el.getAttribute('title') || '').slice(0, 40);
    return `${el.tagName.toLowerCase()}${id || cls}${label ? ` "${label}"` : ''}`;
  };
  const sample = (list, n = 8) => list.slice(0, n);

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

  // 1. The browser tab: title, icons, and the metadata every app page should carry.
  const identity = () => {
    const meta = name => document.querySelector(`meta[name="${name}"]`)?.getAttribute('content') ?? null;
    const viewport = meta('viewport');
    const icons = all('link[rel~=icon],link[rel=apple-touch-icon],link[rel=mask-icon]').map(l => ({
      rel: l.rel, type: l.type || null, sizes: l.getAttribute('sizes'), media: l.media || null, href: l.getAttribute('href'),
    }));
    return {
      title: document.title,
      titleLooksUnset: !document.title.trim() || /^(untitled|loading|react app|vite|next\.js|localhost)/i.test(document.title.trim()),
      lang: document.documentElement.lang || null,
      viewport,
      zoomBlocked: !!viewport && /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/i.test(viewport),
      colorScheme: meta('color-scheme') || getComputedStyle(document.documentElement).colorScheme.replace(/^normal$/, '') || null,
      themeColor: all('meta[name="theme-color"]').map(m => ({ content: m.content, media: m.media || null })),
      manifest: document.querySelector('link[rel=manifest]')?.getAttribute('href') ?? null,
      icons,
      hasSvgIcon: icons.some(i => /svg/.test(i.type || '') || /\.svg(\?|$)/.test(i.href || '')),
      hasTouchIcon: icons.some(i => i.rel === 'apple-touch-icon'),
    };
  };

  // 2. Theme: does the page follow the device, and is it dark or light right now?
  const theme = () => {
    const luminance = color => {
      const m = color.match(/[\d.]+/g);
      if (!m || m.length < 3) return null;
      const [r, g, b] = m.slice(0, 3).map(v => { const c = Number(v) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    // The first ancestor-or-self background that is not transparent, starting from the body.
    let bg = 'rgb(255, 255, 255)';
    for (const el of [document.body, document.documentElement]) {
      const c = getComputedStyle(el).backgroundColor;
      if (c && !/rgba?\(0, 0, 0, 0\)|transparent/.test(c)) { bg = c; break; }
    }
    const lum = luminance(bg);
    return {
      deviceWantsDark: matchMedia('(prefers-color-scheme: dark)').matches,
      deviceWantsLessMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      pageBackground: bg,
      pageIsDark: lum !== null && lum < 0.2,
      followsDevice: lum === null ? null : (lum < 0.2) === matchMedia('(prefers-color-scheme: dark)').matches,
      note: 'Run once with the device set to light and once set to dark. An app with its own theme setting may rightly differ from the device.',
    };
  };

  // 3. Scrolling: which regions scroll, any that nest in the same direction, and anything wider than the window.
  const scrolling = () => {
    const scrollsY = el => /(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1;
    const scrollsX = el => /(auto|scroll)/.test(getComputedStyle(el).overflowX) && el.scrollWidth > el.clientWidth + 1;
    const regions = all('body *').filter(el => shown(el) && (scrollsY(el) || scrollsX(el)));
    const pageScrollsY = document.documentElement.scrollHeight > innerHeight + 1;
    const nested = regions.filter(el => scrollsY(el) && (pageScrollsY || regions.some(o => o !== el && scrollsY(o) && o.contains(el))));
    const pageOverflowsX = document.documentElement.scrollWidth > innerWidth + 1;
    const tooWide = pageOverflowsX
      ? all('body *').filter(el => shown(el) && el.getBoundingClientRect().right > innerWidth + 1 && !regions.some(r => r !== el && scrollsX(r) && r.contains(el)))
      : [];
    return {
      pageScrollsVertically: pageScrollsY,
      scrollRegions: regions.length,
      nestedVerticalScroll: sample(nested.map(describe)),
      pageScrollsSideways: pageOverflowsX,
      widerThanWindow: sample(tooWide.map(describe)),
    };
  };

  // 4. Controls: too small, unnamed, or reachable only with a mouse.
  const controls = () => {
    const els = all(INTERACTIVE).filter(el => shown(el) && onScreen(el) && !el.disabled);
    const size = el => { const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; };
    const under = px => els.filter(el => { const s = size(el); return s.w < px || s.h < px; });
    // Inline links inside a sentence are exempt from the size rule, so leave them out.
    const inline = el => el.matches('a') && getComputedStyle(el).display === 'inline' && text(el.parentElement).length > text(el).length + 20;
    const under24 = under(24).filter(el => !inline(el));
    const under44 = under(44).filter(el => !inline(el));
    const unnamed = els.filter(el => !accessibleName(el));
    const placeholderOnly = all('input,textarea').filter(el => shown(el) && el.placeholder && !accessibleName(el));

    // `cursor: pointer` is inherited, so take only the topmost element that sets it, then ask whether a keyboard can reach it.
    const pointer = el => getComputedStyle(el).cursor === 'pointer';
    const mouseOnly = all('body *').filter(el => shown(el) && onScreen(el) && pointer(el) && !(el.parentElement && pointer(el.parentElement)))
      .filter(el => !el.matches(FOCUSABLE) && !el.closest(FOCUSABLE) && !el.querySelector(FOCUSABLE) && !el.matches('label') && !el.closest('label'));
    return {
      interactive: els.length,
      smallerThan24px: { count: under24.length, note: 'a small target with clear space around it is acceptable', examples: sample(under24.map(el => `${describe(el)} ${size(el).w}x${size(el).h}`)) },
      smallerThan44px: { count: under44.length, note: 'matters on touch screens', examples: sample(under44.map(el => `${describe(el)} ${size(el).w}x${size(el).h}`)) },
      withoutAName: { count: unnamed.length, examples: sample(unnamed.map(describe)) },
      placeholderAsOnlyLabel: { count: placeholderOnly.length, examples: sample(placeholderOnly.map(describe)) },
      mouseOnly: { count: mouseOnly.length, examples: sample(mouseOnly.map(describe)) },
      positiveTabindex: all('[tabindex]').filter(el => Number(el.getAttribute('tabindex')) > 0).length,
    };
  };

  // 5. Words: is capitalization consistent, and do short labels end in a full stop?
  // A label's own words, as written in the page: without keyboard hints ("Ctrl+K") and without decoration hidden from readers.
  const labelText = el => {
    const copy = el.cloneNode(true);
    copy.querySelectorAll('kbd,[aria-hidden=true]').forEach(n => n.remove());
    return (copy.textContent || '').replace(/(?:Ctrl|Cmd|Alt|Shift|Mod|Esc|Enter|Tab)(?:\+\S+)?|[\u2318\u2325\u21E7\u2303]\S*/g, ' ').replace(/\s+/g, ' ').trim();
  };
  const words = () => {
    const labels = all('h1,h2,h3,h4,button,[role=button],[role=tab],[role=menuitem],th,label,legend,a[class*=nav],nav a')
      .filter(el => shown(el))
      .map(el => ({ el, t: labelText(el) }))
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
    // Navigation labels are names of places and may take Title Case. Everything else is judged together.
    const inNav = el => !!el.closest('nav,[role=navigation]');
    const groups = {}, nav = {};
    for (const { el, t } of labels) ((inNav(el) ? nav : groups)[kind(t)] ||= new Set()).add(t);
    const count = k => groups[k]?.size ?? 0;
    const uppercased = labels.filter(x => getComputedStyle(x.el).textTransform === 'uppercase').map(x => x.t);
    const stops = labels.filter(x => /[.]$/.test(x.t) && !/\.\.\.$|…$/.test(x.t)).map(x => x.t);
    return {
      labelsChecked: labels.length,
      sentenceCase: count('Sentence case'),
      titleCase: count('Title Case'),
      allCaps: count('ALL CAPS'),
      forcedUppercaseByStyle: [...new Set(uppercased)].length,
      consistent: !(count('Sentence case') >= 2 && count('Title Case') >= 2),
      navigation: { titleCase: [...(nav['Title Case'] ?? [])], sentenceCase: [...(nav['Sentence case'] ?? [])] },
      titleCaseExamples: sample([...(groups['Title Case'] ?? [])]),
      sentenceCaseExamples: sample([...(groups['Sentence case'] ?? [])]),
      endInFullStop: sample([...new Set(stops)]),
      note: 'Title Case is expected on navigation labels, and on proper names. Read the examples before reporting.',
    };
  };

  // 6. Structure: one page title, headings in order, landmark regions.
  const structure = () => {
    const heads = all('h1,h2,h3,h4,h5,h6').filter(shown).map(h => Number(h.tagName[1]));
    const skips = heads.filter((level, i) => i > 0 && level > heads[i - 1] + 1).length;
    return {
      h1Count: heads.filter(l => l === 1).length,
      headingLevelsSkipped: skips,
      landmarks: { main: all('main,[role=main]').length, nav: all('nav,[role=navigation]').length },
      skipLink: !!all('a[href^="#"]').find(a => /skip/i.test(text(a))),
    };
  };

  // 7. The system: how many distinct values the screen uses. Many values mean no shared scale.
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
      distinctRadii: [...radii].sort((a, b) => parseFloat(a) - parseFloat(b)),
      distinctLayers: [...layers].map(Number).sort((a, b) => a - b),
    };
  };

  // 8. Machines: what a search engine, or an agent acting for the user, meets on this page.
  const machines = () => {
    const meta = (attr, name) => document.querySelector(`meta[${attr}="${name}"]`)?.getAttribute('content') ?? null;
    const fields = all('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]),textarea').filter(shown);
    const hint = el => `${el.name} ${el.id} ${accessibleName(el)} ${el.placeholder || ''}`;
    // A field that holds personal data should carry the matching autocomplete token, so a browser or an agent can fill it.
    const personal = /e-?mail|phone|\btel|first.?name|last.?name|full.?name|your name|address|street|city|post.?code|\bzip|country|password|card number/i;
    const noToken = fields.filter(el => personal.test(hint(el)) && !el.getAttribute('autocomplete'));
    const untyped = fields.filter(el => el.matches('input') && el.type === 'text' && !el.getAttribute('inputmode') && /e-?mail|phone|\btel|\burl|website|amount|quantity|price/i.test(hint(el)));
    // A control whose spoken name leaves out its visible words cannot be found by the words on the screen.
    // Only controls whose content is their label: a labelled region or field holds content, not a label.
    const mismatched = all('a[href],button,summary,[role=button],[role=link],[role=tab],[role=menuitem]').filter(el => {
      const label = (el.getAttribute('aria-label') || '').toLowerCase();
      const seen = labelText(el).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 2);
      return shown(el) && label && seen.length > 0 && !seen.some(w => label.includes(w));
    });
    const robots = meta('name', 'robots');
    return {
      robots,
      keptOutOfSearch: /noindex/i.test(robots || ''),
      description: meta('name', 'description'),
      canonical: document.querySelector('link[rel=canonical]')?.getAttribute('href') ?? null,
      preview: { title: meta('property', 'og:title'), description: meta('property', 'og:description'), image: meta('property', 'og:image') },
      personalFieldsWithoutAutocomplete: { count: noToken.length, examples: sample(noToken.map(describe)) },
      textFieldsThatCouldBeTyped: { count: untyped.length, examples: sample(untyped.map(describe)) },
      nameLeavesOutVisibleLabel: { count: mismatched.length, examples: sample(mismatched.map(describe)) },
      currentPageMarked: all('[aria-current]:not([aria-current=false])').length > 0,
      note: 'A logged-in page should be kept out of search: a robots meta tag, or an X-Robots-Tag header, which this probe cannot see. A public page that may be indexed needs a description and a canonical address.',
    };
  };

  // 9. Latency: time from a key or click to the next frame, and to the last change the action caused.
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
      return 'timing started: interact with the page, then call uxProbe.latency.report()';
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
    identity: identity(), theme: theme(), scrolling: scrolling(), controls: controls(), words: words(), structure: structure(), system: system(), machines: machines(),
  });

  window.uxProbe = { run, identity, theme, scrolling, controls, words, structure, system, machines, latency };
  return 'uxProbe ready: uxProbe.run(), uxProbe.latency.start(), uxProbe.latency.report()';
})();
