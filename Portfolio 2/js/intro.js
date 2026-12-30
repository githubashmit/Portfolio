/* Enable before first paint. A failed or blocked script leaves the portfolio visible. */
(() => {
  const root = document.documentElement;
  const sessionKey = "ashmit-portfolio-intro-seen";
  try {
    if (sessionStorage.getItem(sessionKey) === "true") return;
  } catch {
    // The intro remains skippable when session storage is unavailable.
  }

  root.classList.add("intro-pending");
  let finished = false;
  let closing = false;
  let overlay;
  let background = [];
  let exitTimer;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  // Release the page even if initialization stops before the controls are ready.
  const watchdog = setTimeout(() => finish(), 10000);

  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(watchdog);
    clearTimeout(exitTimer);
    root.classList.remove("intro-pending", "intro-exiting");
    if (overlay) {
      overlay.hidden = true;
      overlay.removeEventListener("keydown", onKey);
    }
    background.forEach(element => { element.inert = false; });
    try {
      sessionStorage.setItem(sessionKey, "true");
    } catch {
      // Completion still works without storage.
    }
    if (closing) {
      let target = document.querySelector(".brand");
      try {
        target = document.getElementById(decodeURIComponent(location.hash.slice(1))) || target;
      } catch {
        // An invalid URL fragment still returns keyboard focus to the homepage.
      }
      if (target instanceof HTMLElement) {
        if (!target.matches("a, button, input, textarea, [tabindex]")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    }
    document.dispatchEvent(new Event("portfolio:intro-complete"));
  }

  function enter(skip = false) {
    if (finished || closing) return;
    closing = true;
    if (skip || motion.matches) {
      finish();
      return;
    }
    root.classList.add("intro-exiting");
    exitTimer = setTimeout(finish, 850);
  }

  function onKey(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      enter(true);
    }
    if (event.key !== "Tab") return;
    const controls = [...overlay.querySelectorAll("button")];
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && (document.activeElement === first || !overlay.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (finished) return;
    try {
      overlay = document.querySelector("#cinematic-intro");
      if (!overlay) {
        finish();
        return;
      }
      background = [...document.body.children].filter(element => element !== overlay && element instanceof HTMLElement);
      background.forEach(element => { element.inert = true; });
      overlay.querySelector(".intro-enter").addEventListener("click", () => enter());
      overlay.querySelector(".intro-skip").addEventListener("click", () => enter(true));
      overlay.addEventListener("keydown", onKey);
      overlay.querySelector(".intro-enter").focus({ preventScroll: true });
      clearTimeout(watchdog);
    } catch {
      finish();
    }
  }, { once: true });
})();
