import { community, links, socialLinks, nextMeetup, organizers, faq } from "./data/community.js";

/**
 * Validate and normalize an external or mailto URL.
 * Only https: and mailto: schemes are permitted.
 * @param {unknown} raw
 * @returns {string}
 */
export function sanitizeUrl(raw) {
  if (typeof raw !== "string") {
    return "";
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return "";
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return "";
  }

  if (parsed.protocol === "https:") {
    return parsed.href;
  }

  if (parsed.protocol === "mailto:") {
    const recipient = parsed.pathname.trim();
    return recipient ? parsed.href : "";
  }

  return "";
}

function applySafeLink(element, rawUrl) {
  const safe = sanitizeUrl(rawUrl);
  const baseLabel = (element.dataset.baseLabel || element.textContent || "").replace(/\s*\(soon\)$/, "");
  element.dataset.baseLabel = baseLabel;

  if (!safe) {
    element.removeAttribute("href");
    element.removeAttribute("target");
    element.removeAttribute("rel");
    element.setAttribute("aria-disabled", "true");
    element.setAttribute("tabindex", "-1");
    if (baseLabel && !baseLabel.endsWith("(soon)")) {
      element.textContent = `${baseLabel} (soon)`;
    }
    return;
  }

  element.setAttribute("href", safe);
  element.removeAttribute("aria-disabled");
  element.removeAttribute("tabindex");
  element.textContent = baseLabel;

  if (safe.startsWith("https:")) {
    element.setAttribute("target", "_blank");
    element.setAttribute("rel", "noopener noreferrer");
  } else {
    element.removeAttribute("target");
    element.removeAttribute("rel");
  }
}

function formatMeetupDate(dateIso) {
  if (typeof dateIso !== "string" || !dateIso.trim()) {
    return "Date TBA";
  }
  const timestamp = Date.parse(dateIso);
  if (Number.isNaN(timestamp)) {
    return dateIso;
  }
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(new Date(timestamp));
  } catch {
    return dateIso;
  }
}

function hydrateCommunity() {
  const nameEl = document.querySelector('[data-community="name"]');
  if (nameEl) {
    nameEl.textContent = community.name;
  }

  const locationEl = document.querySelector("[data-location]");
  if (locationEl) {
    locationEl.textContent = `${community.city}, ${community.region} · ${community.country}`;
  }

  const taglineEl = document.querySelector('[data-community="tagline"]');
  if (taglineEl) {
    taglineEl.textContent = community.tagline;
  }

  const shortNameEl = document.querySelector('[data-community="shortName"]');
  if (shortNameEl) {
    shortNameEl.textContent = `${community.shortName} · ${community.city}, ${community.region}, ${community.country}`;
  }

  const noticeEl = document.querySelector('[data-community="independentNotice"]');
  if (noticeEl) {
    noticeEl.textContent = community.independentNotice;
  }
}

function hydrateLinks() {
  for (const el of document.querySelectorAll("[data-link]")) {
    const key = el.dataset.link;
    if (key && key in links) {
      applySafeLink(el, links[key]);
    }
  }
}

function hydrateMeetup() {
  const root = document.querySelector("[data-meetup]");
  if (!root) {
    return;
  }

  const statusEl = root.querySelector("[data-meetup-status]");
  const dateEl = root.querySelector("[data-meetup-date]");
  const titleEl = root.querySelector("[data-meetup-title]");
  const venueEl = root.querySelector("[data-meetup-venue]");
  const summaryEl = root.querySelector("[data-meetup-summary]");
  const rsvpEl = root.querySelector("[data-meetup-rsvp]");

  const isScheduled = nextMeetup.status === "scheduled";

  if (statusEl) {
    statusEl.textContent = isScheduled ? "Scheduled" : "Date TBA";
  }
  if (dateEl) {
    dateEl.textContent = isScheduled ? formatMeetupDate(nextMeetup.dateIso) : "Inaugural session";
  }
  if (titleEl) {
    titleEl.textContent = nextMeetup.title;
  }
  if (venueEl) {
    venueEl.textContent = nextMeetup.venue;
  }
  if (summaryEl) {
    summaryEl.textContent = nextMeetup.summary;
  }
  if (rsvpEl) {
    applySafeLink(rsvpEl, nextMeetup.rsvpUrl);
  }
}

const SOCIAL_PLATFORMS = [
  {
    key: "linkedin",
    label: "LinkedIn",
    path: "M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"
  },
  {
    key: "x",
    label: "X",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
  },
  {
    key: "googleDev",
    label: "Google Developer Profile",
    path: "M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 3.2a6.8 6.8 0 0 1 4.46 1.67l-1.82 1.82A4.25 4.25 0 0 0 7.75 12a4.25 4.25 0 0 0 7.72 2.46H12v-2.4h6.45a7.3 7.3 0 0 1 .15 1.44A6.8 6.8 0 1 1 12 5.2z"
  },
  {
    key: "email",
    label: "Email",
    path: "M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"
  },
  {
    key: "instagram",
    label: "Instagram",
    path: "M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z"
  },
  {
    key: "github",
    label: "GitHub",
    path: "M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"
  },
  {
    key: "portfolio",
    label: "Portfolio",
    path: "M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm6.93 6h-2.95a15.65 15.65 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.93 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38a16.5 16.5 0 0 0 0 4H4.26zm.81 2h2.95a15.65 15.65 0 0 0 1.38 3.56A8.03 8.03 0 0 1 5.07 16zm2.95-8H5.07a8.03 8.03 0 0 1 4.33-3.56A15.65 15.65 0 0 0 8.02 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66a14.7 14.7 0 0 1 0-4h4.68a14.7 14.7 0 0 1 0 4zm.25 5.56A15.65 15.65 0 0 0 15.98 16h2.95a8.03 8.03 0 0 1-4.34 3.56zM16.36 14a16.5 16.5 0 0 0 0-4h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z"
  }
];

function createSocialIcon(pathData) {
  const svgNs = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNs, "svg");
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "currentColor");
  svg.setAttribute("aria-hidden", "true");

  const path = document.createElementNS(svgNs, "path");
  path.setAttribute("d", pathData);
  svg.appendChild(path);
  return svg;
}

let cachedOrganizerLinks = null;

async function loadOrganizerLinks() {
  if (cachedOrganizerLinks) {
    return cachedOrganizerLinks;
  }
  try {
    const mod = await import("./data/organizer-links.js");
    cachedOrganizerLinks = mod.organizerLinks || {};
  } catch {
    cachedOrganizerLinks = {};
  }
  return cachedOrganizerLinks;
}

function getMemberCategory(person) {
  if (person.category) {
    return String(person.category).toLowerCase();
  }
  const role = String(person.role || "").toLowerCase();
  if (role.includes("lead")) {
    return "leads";
  }
  if (role.includes("core")) {
    return "core";
  }
  return "organizers";
}

function getInitials(fullName) {
  return String(fullName || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

async function hydrateOrganizers(filter = "all") {
  const container = document.querySelector("[data-organizers]");
  if (!container) {
    return;
  }

  const extraLinks = await loadOrganizerLinks();
  const filtered = organizers.filter(
    (person) => filter === "all" || getMemberCategory(person) === filter
  );

  container.textContent = "";

  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.className = "org-empty-state";
    empty.textContent = "No members listed in this category yet.";
    container.appendChild(empty);
    return;
  }

  for (const person of filtered) {
    const card = document.createElement("article");
    card.className = "organizer-card";

    const top = document.createElement("div");
    top.className = "org-card-top";

    const avatar = document.createElement("span");
    avatar.className = "org-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = getInitials(person.name);
    top.appendChild(avatar);

    const meta = document.createElement("div");
    const name = document.createElement("h4");
    name.textContent = person.name;
    meta.appendChild(name);

    const role = document.createElement("p");
    role.className = "role";
    role.textContent = person.role;
    meta.appendChild(role);

    top.appendChild(meta);
    card.appendChild(top);

    const bio = document.createElement("p");
    bio.className = "org-bio";
    bio.textContent = person.bio;
    card.appendChild(bio);

    const personLinks = extraLinks[person.name] || {};
    const socialRow = document.createElement("div");
    socialRow.className = "organizer-social-row";

    for (const platform of SOCIAL_PLATFORMS) {
      const safeUrl = sanitizeUrl(personLinks[platform.key]);
      if (!safeUrl) {
        continue;
      }
      const link = document.createElement("a");
      link.className = "organizer-social-link";
      link.setAttribute("aria-label", `${person.name} — ${platform.label}`);
      link.setAttribute("title", platform.label);
      link.appendChild(createSocialIcon(platform.path));
      link.setAttribute("href", safeUrl);
      if (safeUrl.startsWith("https:")) {
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
      }
      socialRow.appendChild(link);
    }

    if (socialRow.childElementCount > 0) {
      card.appendChild(socialRow);
    } else {
      const safeUrl = sanitizeUrl(person.url);
      if (safeUrl) {
        const link = document.createElement("a");
        link.className = "organizer-link";
        link.textContent = "Profile";
        applySafeLink(link, safeUrl);
        card.appendChild(link);
      }
    }

    container.appendChild(card);
    bindTiltElement(card, 7);
  }
}

function hydrateFaq() {
  const container = document.querySelector("[data-faq]");
  if (!container) {
    return;
  }

  container.textContent = "";
  for (const item of faq) {
    const details = document.createElement("details");
    details.className = "faq-item";

    const summary = document.createElement("summary");
    summary.textContent = item.question;
    details.appendChild(summary);

    const answer = document.createElement("p");
    answer.textContent = item.answer;
    const safeLink = sanitizeUrl(item.linkUrl);
    if (safeLink) {
      answer.appendChild(document.createTextNode(" "));
      const link = document.createElement("a");
      link.textContent = item.linkLabel || safeLink;
      applySafeLink(link, safeLink);
      answer.appendChild(link);
    }
    details.appendChild(answer);

    container.appendChild(details);
  }
}

function initMobileNav() {
  const toggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");
  if (!toggle || !nav) {
    return;
  }

  const closeNav = () => {
    nav.removeAttribute("data-open");
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    const isOpen = nav.getAttribute("data-open") === "true";
    if (isOpen) {
      closeNav();
    } else {
      nav.setAttribute("data-open", "true");
      toggle.setAttribute("aria-expanded", "true");
    }
  });

  nav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      closeNav();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.getAttribute("data-open") === "true") {
      closeNav();
      toggle.focus();
    }
  });
}

function initHeaderClickState() {
  const navOptions = document.querySelectorAll(".nav-list a, .nav-list .nav-option");
  if (!navOptions.length) {
    return;
  }

  navOptions.forEach((option) => {
    option.addEventListener("click", () => {
      navOptions.forEach((item) => item.removeAttribute("data-active"));
      option.setAttribute("data-active", "true");
    });
  });
}

function initJoinModal() {
  const triggers = document.querySelectorAll("[data-join-trigger]");
  const modal = document.querySelector("[data-join-modal]");
  const closeBtn = document.querySelector("[data-join-close]");
  const notice = document.querySelector("[data-working-notice]");
  const noticeClose = document.querySelector("[data-notice-close]");
  const navToggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");

  if (!triggers.length || !modal) {
    return;
  }

  let hideTimer = null;

  const hideNotice = () => {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    if (notice) {
      notice.hidden = true;
    }
  };

  const showNotice = () => {
    if (!notice) {
      return;
    }
    notice.hidden = false;
    if (hideTimer) {
      clearTimeout(hideTimer);
    }
    hideTimer = setTimeout(() => {
      notice.hidden = true;
      hideTimer = null;
    }, 4000);
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (nav && navToggle) {
        navToggle.setAttribute("aria-expanded", "false");
        nav.removeAttribute("data-open");
      }
      hideNotice();
      if (typeof modal.showModal === "function") {
        modal.showModal();
      }
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      hideNotice();
      modal.close();
    });
  }

  if (noticeClose) {
    noticeClose.addEventListener("click", hideNotice);
  }

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      hideNotice();
      modal.close();
    }
  });

  modal.querySelectorAll("[data-social]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const platform = btn.getAttribute("data-social");
      const safeUrl = sanitizeUrl(platform ? socialLinks[platform] : "");
      if (safeUrl && safeUrl.startsWith("https:")) {
        hideNotice();
        window.open(safeUrl, "_blank", "noopener,noreferrer");
        return;
      }
      showNotice();
    });
  });
}

const ORG_FILTER_COPY = {
  all: {
    eyebrow: "All Members",
    heading: "All Members",
    lead: "Organizers, leads, and core members coordinating Satara’s Python meetups, speaker sessions, and community outreach."
  },
  leads: {
    eyebrow: "Leads",
    heading: "Leads",
    lead: "Track and initiative leads guiding Python sessions, workshops, and technical programs in Satara."
  },
  organizers: {
    eyebrow: "Organizers",
    heading: "Organizers",
    lead: "Local maintainers coordinating Satara’s Python meetups, speaker sessions, and a welcoming room for every developer."
  },
  core: {
    eyebrow: "Core Members",
    heading: "Core Members",
    lead: "Active core contributors helping run logistics, community outreach, and developer sessions in Satara."
  }
};

function updateOrganizerHeader(filter) {
  const copy = ORG_FILTER_COPY[filter] || ORG_FILTER_COPY.all;
  const eyebrowEl = document.querySelector("[data-org-eyebrow]");
  const headingEl = document.querySelector("[data-org-heading]");
  const leadEl = document.querySelector("[data-org-lead]");

  if (eyebrowEl) {
    eyebrowEl.textContent = copy.eyebrow;
  }
  if (headingEl) {
    headingEl.textContent = copy.heading;
  }
  if (leadEl) {
    leadEl.textContent = copy.lead;
  }
}

function initOrganizerFilterNav() {
  const nav = document.querySelector("[data-org-filter-nav]");
  if (!nav) {
    return;
  }

  const options = nav.querySelectorAll("[data-org-filter]");
  options.forEach((option) => {
    option.addEventListener("click", () => {
      options.forEach((item) => item.removeAttribute("data-active"));
      option.setAttribute("data-active", "true");
      const filter = option.getAttribute("data-org-filter") || "all";
      updateOrganizerHeader(filter);
      hydrateOrganizers(filter);
    });
  });
}

function initScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll('.nav-list a[href^="#"]'));
  if (!navLinks.length || typeof IntersectionObserver === "undefined") {
    return;
  }

  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href")?.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  if (!sections.length) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          continue;
        }
        const activeHref = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          if (link.getAttribute("href") === activeHref) {
            link.setAttribute("data-active", "true");
          } else {
            link.removeAttribute("data-active");
          }
        });
      }
    },
    { rootMargin: "-35% 0px -50% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
}

function initScrollReveal() {
  const targets = document.querySelectorAll(".card, .organizer-card, .faq-item");
  if (!targets.length || typeof IntersectionObserver === "undefined") {
    return;
  }

  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion) {
    return;
  }

  targets.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.setAttribute("data-visible", "true");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08 }
  );

  targets.forEach((el) => observer.observe(el));
}

function bindTiltElement(el, maxTilt = 7) {
  if (!el || el.dataset.tiltBound === "true") {
    return;
  }
  const canTilt =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!canTilt) {
    return;
  }

  el.dataset.tiltBound = "true";
  if (!el.classList.contains("hero-logo")) {
    el.classList.add("tilt-card");
  }

  el.addEventListener("pointermove", (event) => {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return;
    }
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const rx = ((0.5 - y) * maxTilt * 2).toFixed(2);
    const ry = ((x - 0.5) * maxTilt * 2).toFixed(2);

    el.style.setProperty("--rx", `${rx}deg`);
    el.style.setProperty("--ry", `${ry}deg`);
    el.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
  });

  el.addEventListener("pointerleave", () => {
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  });
}

function init3DTilt() {
  const heroLogo = document.querySelector(".hero-logo");
  if (heroLogo) {
    bindTiltElement(heroLogo, 10);
  }

  const cards = document.querySelectorAll(
    "#topics .card, #speak-host .card, .meetup-card, #organizers .organizer-card"
  );
  cards.forEach((card) => bindTiltElement(card, 7));
}

if (typeof document !== "undefined") {
  hydrateCommunity();
  hydrateLinks();
  hydrateMeetup();
  hydrateOrganizers();
  hydrateFaq();
  initMobileNav();
  initHeaderClickState();
  initOrganizerFilterNav();
  initJoinModal();
  initScrollSpy();
  initScrollReveal();
  init3DTilt();
}
