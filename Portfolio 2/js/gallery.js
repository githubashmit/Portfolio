// Museum-inspired presentation enhancements using the existing project content.
(() => {
  const root = document.documentElement;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = matchMedia("(pointer: coarse)");
  const cards = [...document.querySelectorAll("[data-project]")];
  const atmosphere = document.createElement("div");
  atmosphere.className = "gallery-atmosphere";
  atmosphere.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 10; i++) {
    const dust = document.createElement("i");
    dust.style.setProperty("--dust-x", (i * 9 + 4) + "%");
    dust.style.setProperty("--dust-delay", (-i * 1.3) + "s");
    atmosphere.append(dust);
  }
  document.body.append(atmosphere);
  function quality() {
    root.dataset.effects = motion.matches || coarse.matches || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? "lite" : "full";
  }
  quality();
  motion.addEventListener("change", quality);
  coarse.addEventListener("change", quality);

  const rail = document.createElement("nav");
  rail.className = "gallery-rail";
  rail.setAttribute("aria-label", "Project gallery");
  cards.forEach((card, index) => {
    const title = card.querySelector("h3").textContent;
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", "View " + title);
    const art = card.querySelector(".project-art").cloneNode(true);
    art.setAttribute("aria-hidden", "true");
    const caption = document.createElement("span");
    caption.className = "gallery-caption";
    caption.textContent = title;
    button.append(art, caption);
    button.addEventListener("click", () => {
      document.querySelector(".navigation a[href='#projects']").click();
      showProject(index);
    });
    rail.append(button);
  });
  document.body.append(rail);

  const pointer = document.createElement("div");
  pointer.className = "gallery-pointer";
  pointer.setAttribute("aria-hidden", "true");
  document.body.append(pointer);
  let pointerFrame;
  document.addEventListener("pointermove", event => {
    if (!root.classList.contains("gallery-view") || motion.matches || event.pointerType !== "mouse") return;
    cancelAnimationFrame(pointerFrame);
    pointerFrame = requestAnimationFrame(() => {
      pointer.style.left = event.clientX + "px";
      pointer.style.top = event.clientY + "px";
      pointer.classList.add("is-visible");
      pointer.classList.toggle("is-action", Boolean(event.target.closest("a, button, summary, input, textarea")));
    });
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => pointer.classList.remove("is-visible"));

  const dialog = document.querySelector("#project-dialog");
  const expand = document.querySelector("#expand-project-preview");
  expand.hidden = false;
  expand.addEventListener("click", () => {
    const large = dialog.classList.toggle("is-preview-large");
    expand.setAttribute("aria-pressed", String(large));
    expand.textContent = large ? "Standard preview" : "Large preview";
  });
  dialog.addEventListener("close", () => {
    dialog.classList.remove("is-preview-large");
    expand.setAttribute("aria-pressed", "false");
    expand.textContent = "Large preview";
  });

  const replay = document.querySelector("#replay-cinematic");
  replay.hidden = false;
  replay.addEventListener("click", () => {
    history.replaceState(null, "", location.pathname + location.search);
    location.reload();
  });

  // Count resolved scene images directly, including errors, without delaying Skip or entry.
  const status = document.querySelector(".intro-load-status");
  const sceneImages = [...document.querySelectorAll("#cinematic-intro img")];
  function loadingStatus() {
    const assets = new Map();
    for (const image of sceneImages) {
      const source = image.currentSrc || image.src;
      const resolved = image.complete;
      const previous = assets.get(source);
      assets.set(source, {
        resolved: resolved || Boolean(previous?.resolved),
        failed: resolved && !image.naturalWidth
      });
    }
    const resolved = [...assets.values()].filter(asset => asset.resolved).length;
    const failed = [...assets.values()].some(asset => asset.failed);
    if (resolved === assets.size) status.textContent = failed ? "Scene ready · reduced detail" : "Scene ready";
    else status.textContent = "Scene images · " + Math.round(resolved / assets.size * 100) + "%";
  }
  sceneImages.forEach(image => {
    image.addEventListener("load", loadingStatus, { once: true });
    image.addEventListener("error", loadingStatus, { once: true });
  });
  loadingStatus();
})();
