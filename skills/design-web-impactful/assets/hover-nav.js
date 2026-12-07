/*
 * Hover-to-open primary navigation, framework-neutral (plain DOM).
 * Pair with assets/hover-nav.css. Same behavior contract as assets/hover-nav.tsx.
 *
 * Markup:
 *   <nav class="primary-nav" aria-label="Primary navigation">
 *     <div class="nav-menu" data-open="false">
 *       <button type="button" class="nav-summary" aria-expanded="false" aria-haspopup="true">Group</button>
 *       <div class="nav-panel" role="menu" aria-hidden="true">
 *         <a href="/x" role="menuitem" tabindex="-1">Item<span>Description</span></a>
 *       </div>
 *     </div>
 *     <a href="/other">Other link</a>
 *   </nav>
 *
 * Call initHoverNav(document.querySelector(".primary-nav")). Returns a function that removes the listeners.
 */
export function initHoverNav(nav, closeDelayMs = 140) {
  const menus = [...nav.querySelectorAll(".nav-menu")];
  let timer = null;

  const setOpen = (menu, open) => {
    menu.dataset.open = open ? "true" : "false";
    menu.querySelector(".nav-summary").setAttribute("aria-expanded", String(open));
    const panel = menu.querySelector(".nav-panel");
    panel.setAttribute("aria-hidden", String(!open));
    panel.querySelectorAll("a").forEach((a) => a.setAttribute("tabindex", open ? "0" : "-1"));
  };
  const closeAll = () => menus.forEach((m) => setOpen(m, false));
  const clear = () => { if (timer) { clearTimeout(timer); timer = null; } };
  const openOnly = (menu) => { clear(); menus.forEach((m) => setOpen(m, m === menu)); };
  const scheduleClose = () => { clear(); timer = setTimeout(closeAll, closeDelayMs); };

  const off = [];
  const on = (target, type, fn) => { target.addEventListener(type, fn); off.push(() => target.removeEventListener(type, fn)); };

  for (const menu of menus) {
    on(menu, "pointerenter", (e) => { if (e.pointerType !== "touch") openOnly(menu); });
    on(menu, "pointerleave", (e) => { if (e.pointerType !== "touch") scheduleClose(); });
    on(menu, "focusin", () => openOnly(menu));
    on(menu, "focusout", (e) => { if (!menu.contains(e.relatedTarget)) scheduleClose(); });
    on(menu.querySelector(".nav-summary"), "click", () => {
      const isOpen = menu.dataset.open === "true";
      if (isOpen) { clear(); setOpen(menu, false); } else openOnly(menu);
    });
  }
  on(document, "pointerdown", (e) => { if (!nav.contains(e.target)) closeAll(); });
  on(document, "keydown", (e) => { if (e.key === "Escape") closeAll(); });

  return () => { clear(); off.forEach((fn) => fn()); };
}
