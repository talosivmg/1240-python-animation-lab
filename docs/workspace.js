"use strict";
(() => {
  const get = id => document.getElementById(id);
  const layout = document.querySelector(".layout");
  const links = Array.from(document.querySelectorAll(".lab-link"));
  const small = matchMedia("(max-width:820px)");
  const rail = get("rail");
  let lastKey = "";
  let expanded = false;
  let mobileOpen = false;
  let desktopClosed = false;
  try { desktopClosed = localStorage.getItem("pal.rail.closed") === "yes"; } catch {}
  function syncLayout() {
    const open = !expanded && (small.matches ? mobileOpen : !desktopClosed);
    layout.classList.toggle("closed", !open);
    layout.classList.toggle("expanded", expanded);
    get("menu").setAttribute("aria-expanded", String(open));
    get("expand").setAttribute("aria-pressed", String(expanded));
    get("expand").textContent = expanded ? "Restore view" : "Expand view";
    get("shade").hidden = !(open && small.matches);
    rail.inert = !open;
    get("stage").inert = small.matches && open;
  }
  function setNav(open) {
    if (small.matches) mobileOpen = open;
    else {
      desktopClosed = !open;
      try { localStorage.setItem("pal.rail.closed", open ? "no" : "yes"); } catch {}
    }
    syncLayout();
    (open ? get("close") : get("menu")).focus();
  }
  function select(fromNav = false) {
    const requested = new URL(location.href).searchParams.get("lab");
    const link = links.find(item => item.dataset.lab === requested) || links.find(item => item.dataset.lab === "breadcrumbs");
    const label = link.textContent.trim();
    links.forEach(item => {
      if (item === link) item.setAttribute("aria-current","page");
      else item.removeAttribute("aria-current");
    });
    get("section-name").textContent = link.closest("section").querySelector("h2").textContent;
    get("current-title").textContent = label;
    get("standalone").href = link.dataset.file;
    get("quick").href = link.dataset.quick;
    document.title = label + " · Animation workspace";
    const wide = link.dataset.lab !== "bubble";
    get("canvas").classList.toggle("wide", wide);
    layout.classList.toggle("wide-hint",wide);
    if (lastKey !== link.dataset.lab) {
      const frame = get("animation");
      frame.title = label + " — interactive animation";
      frame.src = link.dataset.file;
      get("canvas").scrollLeft = 0;
      lastKey = link.dataset.lab;
      get("selection").textContent = "Selected " + label;
    }
    mobileOpen = false;
    syncLayout();
    if (fromNav && small.matches) get("menu").focus();
  }
  for (const link of links) link.addEventListener("click", event => {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.href !== link.href) history.pushState(null,"",link.href);
    select(true);
  });
  get("menu").addEventListener("click",() => setNav(true));
  get("close").addEventListener("click",() => setNav(false));
  get("shade").addEventListener("click",() => setNav(false));
  get("expand").addEventListener("click",() => { expanded = !expanded; mobileOpen = false; syncLayout(); });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && small.matches && mobileOpen) { setNav(false); return; }
    if (event.key === "Escape" && expanded) { expanded = false; syncLayout(); get("expand").focus(); }
    if (event.key === "Tab" && small.matches && mobileOpen) {
      const first = rail.querySelector("a");
      const last = rail.querySelector(".resources a:last-child");
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  const canvas = get("canvas");
  canvas.addEventListener("keydown", event => {
    if (event.target !== canvas || canvas.scrollWidth <= canvas.clientWidth) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const distance = Math.max(48, Math.round(canvas.clientWidth / 4));
    canvas.scrollLeft += event.key === "ArrowRight" ? distance : -distance;
  });
  small.addEventListener("change",() => { mobileOpen = false; syncLayout(); });
  addEventListener("popstate",() => select());
  select();
})();