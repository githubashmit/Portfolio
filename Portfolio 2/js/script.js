const toggle = document.querySelector(".theme-toggle");
const root = document.documentElement;
const storageKey = "portfolio-theme";

function applyTheme(theme) {
  root.dataset.theme = theme;
  toggle.setAttribute("aria-pressed", String(theme === "light"));
  toggle.textContent = theme === "light" ? "☾" : "☀";
}

try {
  applyTheme(localStorage.getItem(storageKey) === "light" ? "light" : "dark");
} catch {
  applyTheme("dark");
}

toggle.hidden = false;
toggle.addEventListener("click", () => {
  const theme = root.dataset.theme === "light" ? "dark" : "light";
  applyTheme(theme);

  try {
    localStorage.setItem(storageKey, theme);
  } catch {
    // The current page still responds if storage is unavailable.
  }
});

// Set a Formspree form endpoint to enable direct delivery. The default opens an email draft.
const contactEndpoint = "";
const contactEmail = "ashmitgithub@gmail.com";
const resumePath = "./assets/resume.pdf";
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const menu = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  navigation.classList.toggle("is-open", open);
}

menu.hidden = false;
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") === "false"));
navigation.addEventListener("click", event => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});

// Track sections in their displayed order, independent of navigation link order.
const sections = [...document.querySelectorAll("main > section")];
const navLinks = [...navigation.querySelectorAll("a")];
let activeFrame;

function updateActiveSection() {
  let current = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top > 160) break;
    current = section;
  }
  if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight) {
    current = sections.at(-1);
  }
  for (const link of navLinks) {
    if (link.hash === "#" + current.id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

addEventListener("scroll", () => {
  cancelAnimationFrame(activeFrame);
  activeFrame = requestAnimationFrame(updateActiveSection);
}, { passive: true });
addEventListener("resize", updateActiveSection);
updateActiveSection();

if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("arrived");
      reveal.unobserve(entry.target);
    }
  }, { threshold: .12 });
  document.querySelectorAll(".section-heading").forEach(heading => reveal.observe(heading));

  // Animate a decorative copy once while retaining the complete accessible headline.
  const headline = document.querySelector("[data-typing]");
  const text = headline.textContent;
  const accessible = document.createElement("span");
  accessible.className = "sr-only";
  accessible.textContent = text;
  const animated = document.createElement("span");
  animated.setAttribute("aria-hidden", "true");
  headline.replaceChildren(accessible, animated);
  let end = 0;
  const timer = setInterval(() => {
    end += 3;
    animated.textContent = text.slice(0, end);
    if (end >= text.length) clearInterval(timer);
  }, 24);
}

const projectDetails = {
  gatherlane: {
    objective: "Build a responsive social platform for following people, sharing media, and keeping in touch through real-time chat.",
    features: [
      "Built profiles, a feed with likes, comments and bookmarks, and stories.",
      "Used Socket.IO for direct messages, group chat and notifications.",
      "Added JWT sign-in, password recovery, and an Ask AI panel backed by Tavily.",
      "Deployed the React app and Express API on Render."
    ]
  },
  coursework: {
    objective: "Give students a single place to organize coursework tasks and track their progress.",
    features: [
      "Built task creation, editing and deletion with status tracking.",
      "Connected the React interface to MongoDB with an Express REST API.",
      "Validated task input with Zod and showed feedback after changes."
    ]
  },
  vision: {
    objective: "Detect faces on a live webcam feed with a Python desktop application.",
    features: [
      "Drew boxes around detected faces and added a mode with confidence scores.",
      "Used locally saved samples to try recognizing a person on the live feed.",
      "Added keyboard shortcuts and a menu for switching webcam modes."
    ]
  }
};

const dialog = document.querySelector("#project-dialog");

document.querySelectorAll("[data-project]").forEach(card => {
  if (typeof dialog.showModal !== "function") return;
  const details = projectDetails[card.dataset.project];
  const links = card.querySelector(".project-links");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "button secondary";
  button.textContent = "View details";
  button.addEventListener("click", () => {
    dialog.querySelector("h2").textContent = card.querySelector("h3").textContent;
    dialog.querySelector("[data-project-objective]").textContent = details.objective;
    dialog.querySelector("[data-project-features]").replaceChildren(...details.features.map(feature => {
      const item = document.createElement("li");
      item.textContent = feature;
      return item;
    }));
    dialog.querySelector("[data-project-technologies]").replaceChildren(
      ...[...card.querySelectorAll(".tags li")].map(tag => tag.cloneNode(true))
    );
    dialog.querySelector("[data-project-links]").replaceChildren(
      ...[...links.querySelectorAll("a")].map(link => link.cloneNode(true))
    );
    dialog.showModal();
  });
  links.append(button);
});

// Enhance the static repository listings with optional GitHub language metadata.
const repositorySection = document.querySelector("#github");
if ("IntersectionObserver" in window) {
  const repositoryObserver = new IntersectionObserver(async entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    repositoryObserver.disconnect();
    try {
      const response = await fetch("https://api.github.com/users/githubashmit/repos?per_page=100");
      if (!response.ok) return;
      const repositories = await response.json();
      if (!Array.isArray(repositories)) return;
      for (const link of repositorySection.querySelectorAll("#repositories a")) {
        const repository = repositories.find(item => item.html_url === link.href);
        if (repository?.language) link.querySelector("span").append(" · " + repository.language);
      }
    } catch {
      // The static repository descriptions remain available offline or during API limits.
    }
  });
  repositoryObserver.observe(repositorySection);
}

document.querySelectorAll("[data-resume-link]").forEach(link => { link.href = resumePath; });
const resumePreview = document.querySelector("#resume-preview");
resumePreview.addEventListener("toggle", () => {
  if (!resumePreview.open || resumePreview.querySelector("iframe")) return;
  const preview = document.createElement("iframe");
  preview.title = "Ashmit Prajapati resume PDF preview";
  preview.src = resumePath;
  resumePreview.append(preview);
});

const form = document.querySelector(".contact-form");
const submitButton = form.querySelector("button");
const formStatus = form.querySelector("[role='status']");
form.hidden = false;
if (contactEndpoint) submitButton.textContent = "Send message";

form.addEventListener("input", event => {
  if (typeof event.target.setCustomValidity === "function") event.target.setCustomValidity("");
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  const data = new FormData(form);
  for (const [field, value] of data) {
    if (!value.trim()) {
      form.elements[field].setCustomValidity("Please enter a value.");
      form.reportValidity();
      return;
    }
    data.set(field, value.trim());
  }

  if (!contactEndpoint) {
    const body = data.get("message") + "\r\n\r\nFrom: " + data.get("name") + " <" + data.get("email") + ">";
    location.href = "mailto:" + contactEmail + "?subject=" + encodeURIComponent(data.get("subject")) + "&body=" + encodeURIComponent(body);
    formStatus.textContent = "If your email app opens, review the draft and send it there.";
    return;
  }

  submitButton.disabled = true;
  formStatus.textContent = "Sending…";
  try {
    const response = await fetch(contactEndpoint, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: data
    });
    if (!response.ok) throw new Error("Message delivery failed");
    form.reset();
    formStatus.textContent = "Your message was sent.";
  } catch {
    formStatus.textContent = "Your message could not be sent. Try again or use the email link.";
  } finally {
    submitButton.disabled = false;
  }
});

document.querySelector("#copyright-year").textContent = new Date().getFullYear();
