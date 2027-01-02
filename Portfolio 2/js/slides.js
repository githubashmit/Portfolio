/* A single slide controller handles wheel, links, keyboard, touch and browser history. */
(() => {
  const root = document.documentElement;
  const main = document.querySelector("main");
  const panes = [...main.querySelectorAll(":scope > section")];
  const links = [...document.querySelectorAll(".navigation a")];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const controls = document.createElement("nav");
  controls.className = "slide-controls";
  controls.setAttribute("aria-label", "Section slides");
  controls.innerHTML = '<button type="button" data-previous>← Previous</button><span class="slide-position" role="status" aria-live="polite"></span><button type="button" data-next>Next →</button>';
  const previous = controls.querySelector("[data-previous]");
  const next = controls.querySelector("[data-next]");
  const position = controls.querySelector(".slide-position");
  let index = 0;
  let cleanup;
  let lastChange = -1000;
  let wheelTotal = 0;
  let lastWheel = 0;
  let touch;

  function fragmentIndex() {
    return panes.findIndex(pane => "#" + pane.id === location.hash);
  }

  function show(target, { history = true, focus = false } = {}) {
    if (target < 0 || target >= panes.length) return;
    const old = panes[index];
    const incoming = panes[target];
    const changed = target !== index;
    clearTimeout(cleanup);
    panes.forEach(pane => {
      pane.classList.remove("slide-active", "slide-exit");
      pane.hidden = pane !== incoming;
      pane.inert = pane !== incoming;
    });
    root.style.setProperty("--slide-direction", target < index ? "-1" : "1");
    if (changed && !motion.matches && !root.classList.contains("intro-pending")) {
      old.hidden = false;
      old.classList.add("slide-exit");
      cleanup = setTimeout(() => {
        if (old !== panes[index]) old.hidden = true;
        old.classList.remove("slide-exit");
      }, 520);
    }
    incoming.classList.add("slide-active");
    index = target;
    if (changed) lastChange = performance.now();
    links.forEach(link => {
      if (link.hash === "#" + incoming.id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    const label = links.find(link => link.hash === "#" + incoming.id)?.textContent || incoming.id;
    position.textContent = label + " · " + (index + 1) + " / " + panes.length;
    previous.disabled = index === 0;
    next.disabled = index === panes.length - 1;
    if (history && changed) window.history.pushState(null, "", "#" + incoming.id);
    if (focus || old.contains(document.activeElement)) {
      incoming.setAttribute("tabindex", "-1");
      incoming.focus({ preventScroll: true });
    }
    document.dispatchEvent(new CustomEvent("portfolio:slide-change", { detail: { id: incoming.id, index, changed } }));
  }

  function blocked() {
    return root.classList.contains("intro-pending") || document.querySelector("dialog[open]") || document.querySelector(".navigation.is-open");
  }

  // Let long slides, textareas and dialogs keep their own scroll position.
  function canScroll(target, delta) {
    let element = target instanceof Element ? target : panes[index];
    while (element && main.contains(element)) {
      const style = getComputedStyle(element);
      if (/(auto|scroll)/.test(style.overflowY) && element.scrollHeight > element.clientHeight + 2) {
        if (delta > 0 && element.scrollTop + element.clientHeight < element.scrollHeight - 2) return true;
        if (delta < 0 && element.scrollTop > 2) return true;
      }
      element = element.parentElement;
    }
    return false;
  }

  document.addEventListener("wheel", event => {
    if (blocked() || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    if (canScroll(event.target, event.deltaY)) return;
    event.preventDefault();
    const now = performance.now();
    if (now - lastChange < 650) return;
    if (now - lastWheel > 180) wheelTotal = 0;
    lastWheel = now;
    wheelTotal += event.deltaY * (event.deltaMode === 1 ? 16 : 1);
    if (Math.abs(wheelTotal) < 45) return;
    show(index + Math.sign(wheelTotal));
    wheelTotal = 0;
  }, { passive: false });

  document.addEventListener("click", event => {
    const link = event.target.closest("a[href^='#']");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const target = panes.findIndex(pane => "#" + pane.id === link.hash);
    if (target < 0) return;
    event.preventDefault();
    show(target, { focus: true });
  });

  document.addEventListener("keydown", event => {
    if (blocked() || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target.closest("input, textarea, select, button, a, summary, [contenteditable='true'], iframe")) return;
    const forward = ["ArrowDown", "ArrowRight", "PageDown", " "].includes(event.key);
    const backward = ["ArrowUp", "ArrowLeft", "PageUp"].includes(event.key);
    if (!forward && !backward && event.key !== "Home" && event.key !== "End") return;
    if ((forward || backward) && canScroll(panes[index], forward ? 1 : -1)) return;
    event.preventDefault();
    const target = event.key === "Home" ? 0 : event.key === "End" ? panes.length - 1 : index + (forward ? 1 : -1);
    show(target, { focus: true });
  });

  main.addEventListener("touchstart", event => {
    if (blocked() || event.touches.length !== 1) return;
    touch = { x: event.touches[0].clientX, y: event.touches[0].clientY, target: event.target, scrollable: null };
  }, { passive: true });
  main.addEventListener("touchmove", event => {
    if (!touch || blocked() || event.touches.length !== 1) return;
    const delta = touch.y - event.touches[0].clientY;
    if (touch.scrollable === null && Math.abs(delta) > 10) touch.scrollable = canScroll(touch.target, delta);
    if (touch.scrollable === false && Math.abs(delta) > 10) event.preventDefault();
  }, { passive: false });
  main.addEventListener("touchend", event => {
    if (!touch) return;
    const gesture = touch;
    touch = null;
    if (blocked() || gesture.scrollable) return;
    const delta = gesture.y - event.changedTouches[0].clientY;
    const horizontal = gesture.x - event.changedTouches[0].clientX;
    if (Math.abs(delta) > 70 && Math.abs(delta) > Math.abs(horizontal) && !canScroll(gesture.target, delta)) show(index + Math.sign(delta));
  });
  main.addEventListener("touchcancel", () => { touch = null; }, { passive: true });
  previous.addEventListener("click", () => show(index - 1, { focus: true }));
  next.addEventListener("click", () => show(index + 1, { focus: true }));
  addEventListener("popstate", () => show(Math.max(0, fragmentIndex()), { history: false }));
  addEventListener("hashchange", () => show(Math.max(0, fragmentIndex()), { history: false }));

  function measureHeader() {
    root.style.setProperty("--slide-header", document.querySelector(".site-header").offsetHeight + "px");
  }

  root.classList.add("slide-mode");
  // The existing footer remains reachable inside the final slide.
  panes.at(-1).append(document.querySelector(".site-footer"));
  document.body.append(controls);
  measureHeader();
  if ("ResizeObserver" in window) new ResizeObserver(measureHeader).observe(document.querySelector(".site-header"));
  else addEventListener("resize", measureHeader);
  show(Math.max(0, fragmentIndex()), { history: false });
})();
