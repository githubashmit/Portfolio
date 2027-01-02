// Storybook-inspired enhancements for the existing portfolio and slide controller.
(() => {
  const root = document.documentElement;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const panes = [...document.querySelectorAll("main > section")];
  const tools = document.createElement("div");
  tools.className = "story-tools";
  tools.setAttribute("role", "group");
  tools.setAttribute("aria-label", "Presentation options");
  tools.innerHTML = '<button type="button" data-book-view aria-pressed="false">Book view</button><button type="button" data-gallery-view aria-pressed="false">Gallery view</button><button type="button" data-story-sound aria-pressed="false">Sound off</button>';
  document.body.append(tools);
  const status = document.createElement("p");
  status.className = "story-tool-status";
  status.setAttribute("role", "status");
  document.body.append(status);
  const bookButton = tools.querySelector("[data-book-view]");
  const soundButton = tools.querySelector("[data-story-sound]");

  const galleryButton = tools.querySelector("[data-gallery-view]");
  function presentation(mode) {
    root.classList.toggle("book-view", mode === "book");
    root.classList.toggle("gallery-view", mode === "gallery");
    bookButton.setAttribute("aria-pressed", String(mode === "book"));
    bookButton.textContent = mode === "book" ? "Standard view" : "Book view";
    galleryButton.setAttribute("aria-pressed", String(mode === "gallery"));
    galleryButton.textContent = mode === "gallery" ? "Standard view" : "Gallery view";
    dispatchEvent(new Event("resize"));
    document.dispatchEvent(new CustomEvent("portfolio:presentation-change", { detail: { mode } }));
  }

  try {
    const stored = localStorage.getItem("portfolio-presentation");
    presentation(stored || (localStorage.getItem("portfolio-book-view") === "true" ? "book" : "standard"));
  } catch {
    presentation("standard");
  }

  function choosePresentation(mode) {
    presentation(mode);
    try {
      localStorage.setItem("portfolio-presentation", mode);
    } catch {
      // The current presentation still works when storage is unavailable.
    }
  }
  bookButton.addEventListener("click", () => choosePresentation(root.classList.contains("book-view") ? "standard" : "book"));
  galleryButton.addEventListener("click", () => choosePresentation(root.classList.contains("gallery-view") ? "standard" : "gallery"));

  const chapters = [
    ["about", "Story"],
    ["skills", "Skills"],
    ["projects", "Work"],
    ["education", "Education"],
    ["contact", "Let's talk"]
  ];
  const tabs = document.createElement("nav");
  tabs.className = "chapter-tabs";
  tabs.setAttribute("aria-label", "Story chapters");
  for (const [id, label] of chapters) {
    const link = document.createElement("a");
    link.href = "#" + id;
    link.textContent = label;
    tabs.append(link);
  }
  document.body.append(tabs);
  const butterfly = document.createElement("img");
  butterfly.className = "story-butterfly";
  butterfly.src = "./assets/images/story-butterfly.webp";
  butterfly.alt = "";
  butterfly.setAttribute("aria-hidden", "true");
  document.body.append(butterfly);

  // Preserve heading text and markup while animating individual words.
  document.querySelectorAll("main h1, main .section-heading h2").forEach(heading => {
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let node;
    while ((node = walker.nextNode())) if (node.textContent.trim()) nodes.push(node);
    let index = 0;
    for (const text of nodes) {
      const parts = text.textContent.split(/(\s+)/);
      const fragment = document.createDocumentFragment();
      for (const part of parts) {
        if (!part.trim()) {
          fragment.append(document.createTextNode(part));
          continue;
        }
        const word = document.createElement("span");
        word.className = "story-word";
        word.style.setProperty("--word-index", String(index++));
        word.textContent = part;
        fragment.append(word);
      }
      text.replaceWith(fragment);
    }
  });

  function reveal(id, changed = false) {
    tabs.querySelectorAll("a").forEach(link => {
      if (link.hash === "#" + id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    if (root.classList.contains("intro-pending") || motion.matches) return;
    panes.forEach(pane => pane.classList.remove("story-revealing"));
    const pane = document.getElementById(id);
    requestAnimationFrame(() => pane?.classList.add("story-revealing"));
    if (changed) {
      butterfly.getAnimations().forEach(animation => animation.cancel());
      butterfly.classList.remove("is-flying");
      requestAnimationFrame(() => butterfly.classList.add("is-flying"));
      pageTurn();
    }
  }
  document.addEventListener("portfolio:slide-change", event => reveal(event.detail.id, event.detail.changed));
  document.addEventListener("portfolio:intro-complete", () => reveal(document.querySelector(".slide-active").id));
  reveal(document.querySelector(".slide-active").id);

  // Reuse the existing validated contact form and its honest email-draft behavior.
  const letter = document.querySelector("#letter-dialog");
  const form = document.querySelector(".contact-form");
  const writeLetter = document.querySelector("#write-letter");
  const copyEmail = document.querySelector("#copy-contact-email");
  const copyStatus = document.querySelector(".copy-email-status");
  const address = document.querySelector("#contact a[href^='mailto:']").getAttribute("href").slice(7);
  if (typeof letter.showModal === "function") {
    letter.querySelector(".letter-form-slot").append(form);
    writeLetter.hidden = false;
    writeLetter.addEventListener("click", () => letter.showModal());
    letter.querySelector("[data-letter-close]").addEventListener("click", () => letter.close());
  }
  copyEmail.hidden = false;
  copyEmail.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(address);
      copyStatus.textContent = "Email address copied.";
    } catch {
      copyStatus.textContent = address;
    }
  });

  // Adapted from the supplied Web Audio sound effects: filtered wind and a paper swish.
  // Sound is created only after the visitor chooses it and is always off on a new load.
  let audio;
  let output;
  let noise;
  let enabled = false;
  let changing = false;

  function noiseSource() {
    const source = audio.createBufferSource();
    source.buffer = noise;
    return source;
  }

  function setupAudio() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw new Error("Audio is unavailable");
    audio = new Audio();
    output = audio.createGain();
    output.gain.value = .1;
    output.connect(audio.destination);
    noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
    const data = noise.getChannelData(0);
    let seed = 7;
    for (let index = 0; index < data.length; index++) {
      seed = (seed * 16807) % 2147483647;
      data[index] = seed / 1073741823.5 - 1;
    }
    const breeze = noiseSource();
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    const level = audio.createGain();
    level.gain.value = .25;
    breeze.loop = true;
    breeze.connect(filter).connect(level).connect(output);
    breeze.start();
  }

  function pageTurn() {
    if (!enabled || !audio || audio.state !== "running") return;
    const source = noiseSource();
    const band = audio.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 1600;
    const gain = audio.createGain();
    const at = audio.currentTime + .1;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(.7, at + .04);
    gain.gain.exponentialRampToValueAtTime(.001, at + .35);
    source.connect(band).connect(gain).connect(output);
    source.onended = () => {
      source.disconnect();
      band.disconnect();
      gain.disconnect();
    };
    source.start(at);
    source.stop(at + .4);
  }

  soundButton.addEventListener("click", async () => {
    if (changing) return;
    changing = true;
    try {
      if (!audio) setupAudio();
      if (enabled) await audio.suspend();
      else await audio.resume();
      enabled = !enabled;
      soundButton.setAttribute("aria-pressed", String(enabled));
      soundButton.textContent = enabled ? "Sound on" : "Sound off";
      status.textContent = "";
    } catch {
      status.textContent = "Sound is unavailable in this browser.";
    } finally {
      changing = false;
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (!audio || !enabled) return;
    if (document.hidden) audio.suspend().catch(() => {});
    else audio.resume().catch(() => {});
  });
})();
