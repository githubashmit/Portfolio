/* Enable before first paint. A failed or blocked script leaves the portfolio visible. */
(() => {
  const root = document.documentElement;
  root.classList.add("intro-pending");
  let finished = false;
  let closing = false;
  let overlay;
  let background = [];
  let exitTimer;
  let autoTimer;
  let particleFrame;
  let stopFireworks = () => {};
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  // Release the page even if initialization stops before the controls are ready.
  const watchdog = setTimeout(() => finish(), 10000);

  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(watchdog);
    clearTimeout(exitTimer);
    clearTimeout(autoTimer);
    cancelAnimationFrame(particleFrame);
    stopFireworks();
    root.classList.remove("intro-pending", "intro-exiting");
    if (overlay) {
      overlay.hidden = true;
      overlay.removeEventListener("keydown", onKey);
    }
    background.forEach(element => { element.inert = false; });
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

  function startFireworks() {
    const canvas = overlay.querySelector(".intro-fireworks");
    const context = canvas.getContext("2d");
    if (!context) return;
    const started = performance.now();
    const colors = ["#9be8ff", "#c5a6ff", "#ffd99d", "#b2d4ff"];
    const bursts = [
      { time: 3900, x: .2, y: .3, color: 0 },
      { time: 4400, x: .8, y: .25, color: 1 },
      { time: 5000, x: .5, y: .18, color: 2 },
      { time: 5550, x: .3, y: .42, color: 3 },
      { time: 5900, x: .73, y: .27, color: 2, size: .48, count: 180, life: 1.8 }
    ];
    const particles = [];
    let previous = started;
    let blast = null;

    function resize() {
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(innerWidth * ratio);
      canvas.height = Math.round(innerHeight * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    resize();
    addEventListener("resize", resize);
    stopFireworks = () => removeEventListener("resize", resize);

    function render(now) {
      if (finished || motion.matches) return;
      const elapsed = now - started;
      const delta = Math.min((now - previous) / 1000, .04);
      previous = now;
      context.clearRect(0, 0, innerWidth, innerHeight);

      for (const burst of bursts) {
        if (burst.fired || elapsed < burst.time) continue;
        burst.fired = true;
        const radius = Math.min(innerWidth, innerHeight) * (burst.size || .13);
        if (burst.size) blast = { started: now, x: innerWidth * burst.x, y: innerHeight * burst.y };
        for (let i = 0; i < (burst.count || 38); i++) {
          const angle = i / (burst.count || 38) * Math.PI * 2;
          const speed = radius * (.7 + Math.random() * .6);
          particles.push({
            x: innerWidth * burst.x, y: innerHeight * burst.y,
            vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
            age: 0, life: burst.life || 1.5, color: burst.size ? colors[i % colors.length] : colors[burst.color]
          });
        }
      }
      for (const particle of particles) {
        particle.age += delta;
        if (particle.age > particle.life) continue;
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        particle.vy += 32 * delta;
        context.globalAlpha = Math.max(0, 1 - particle.age / particle.life) * .85;
        context.fillStyle = particle.color;
        context.beginPath();
        context.arc(particle.x, particle.y, 1.8, 0, Math.PI * 2);
        context.fill();
      }
      if (blast) {
        const age = (now - blast.started) / 1000;
        if (age < 1.3) {
          context.globalAlpha = (1 - age / 1.3) * .6;
          context.strokeStyle = "#ffd5a0";
          context.lineWidth = 2;
          context.beginPath();
          context.arc(blast.x, blast.y, 15 + age * Math.min(innerWidth, innerHeight) * .4, 0, Math.PI * 2);
          context.stroke();
        }
      }
      context.globalAlpha = 1;
      particleFrame = requestAnimationFrame(render);
    }
    particleFrame = requestAnimationFrame(render);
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
      overlay.querySelector(".intro-skip").addEventListener("click", () => enter(true));
      overlay.addEventListener("keydown", onKey);
      overlay.querySelector(".intro-skip").focus({ preventScroll: true });
      // The sequence always advances, even if artwork or particle rendering fails.
      autoTimer = setTimeout(() => enter(), motion.matches ? 1200 : 7400);
      if (!motion.matches) startFireworks();

    } catch {
      finish();
    }
  }, { once: true });
})();
