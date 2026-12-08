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

function createLinkedInIcon() {
  const svgNs = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNs, "svg");
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "currentColor");
  svg.setAttribute("aria-hidden", "true");

  const path = document.createElementNS(svgNs, "path");
  path.setAttribute(
    "d",
    "M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"
  );
  svg.appendChild(path);
  return svg;
}

function hydrateOrganizers() {
  const container = document.querySelector("[data-organizers]");
  if (!container) {
    return;
  }

  container.textContent = "";
  for (const person of organizers) {
    const card = document.createElement("article");
    card.className = "card";

    const name = document.createElement("h4");
    name.textContent = person.name;
    card.appendChild(name);

    const role = document.createElement("p");
    role.className = "role";
    role.textContent = person.role;
    card.appendChild(role);

    const bio = document.createElement("p");
    bio.textContent = person.bio;
    card.appendChild(bio);

    const safeUrl = sanitizeUrl(person.url);
    if (safeUrl) {
      const link = document.createElement("a");
      if (safeUrl.includes("linkedin.com")) {
        link.className = "organizer-social-link";
        link.setAttribute("aria-label", `${person.name} on LinkedIn`);
        link.setAttribute("title", `${person.name} on LinkedIn`);
        link.appendChild(createLinkedInIcon());
        link.setAttribute("href", safeUrl);
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
      } else {
        link.className = "organizer-link";
        link.textContent = "Profile";
        applySafeLink(link, safeUrl);
      }
      card.appendChild(link);
    }

    container.appendChild(card);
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
  const trigger = document.querySelector("[data-join-trigger]");
  const modal = document.querySelector("[data-join-modal]");
  const closeBtn = document.querySelector("[data-join-close]");
  const notice = document.querySelector("[data-working-notice]");
  const noticeClose = document.querySelector("[data-notice-close]");
  const navToggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");

  if (!trigger || !modal) {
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
        window.open(safeUrl, "_blank", "noopener,noreferrer");
        return;
      }
      showNotice();
    });
  });
}

if (typeof document !== "undefined") {
  hydrateCommunity();
  hydrateLinks();
  hydrateMeetup();
  hydrateOrganizers();
  hydrateFaq();
  initMobileNav();
  initHeaderClickState();
  initJoinModal();
}
