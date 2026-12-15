// Shared bottom bar: social icons, email signup and the little toast.
// Used by every scene page. Settings come from config.js.
(() => {
  "use strict";
  const CONFIG = window.OKEBA_CONFIG || {};
  const $ = (s) => document.querySelector(s);
  const toastEl = $("#toast");

  // ---------- Toast ----------
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  // ---------- Social links ----------
  const ICONS = {
    instagram: '<svg viewBox="0 0 24 24"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM17.5 5.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z"/></svg>',
    spotify: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.6 14.4a.75.75 0 0 1-1 .25c-2.8-1.7-6.3-2.1-10.4-1.1a.75.75 0 1 1-.35-1.46c4.5-1 8.4-.6 11.5 1.3.35.2.46.66.25 1.01zm1.3-2.9a.94.94 0 0 1-1.28.3c-3.2-2-8.1-2.5-11.9-1.4a.94.94 0 1 1-.55-1.8c4.3-1.3 9.7-.7 13.4 1.6.44.27.58.85.32 1.3zm.1-3c-3.9-2.3-10.2-2.5-13.9-1.4a1.12 1.12 0 1 1-.65-2.15c4.2-1.3 11.2-1 15.6 1.6a1.12 1.12 0 0 1-1.05 1.95z"/></svg>',
    linktree: '<svg viewBox="0 0 24 24"><path d="M13.7 5.9l3.4-3.5 2 2-3.6 3.4h5.1v2.8h-5.1l3.6 3.5-2 2-4.9-4.9-4.9 4.9-2-2 3.6-3.5H3.8V7.8h5.1L5.3 4.4l2-2 3.4 3.5V.8h3v5.1zm-3 9.4h3v7.9h-3v-7.9z"/></svg>',
    bandcamp: '<svg viewBox="0 0 24 24"><path d="M0 18.75l7.44-13.5H24l-7.44 13.5z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.75 15.02V8.98L15.5 12l-5.75 3.02z"/></svg>',
  };
  const NAMES = { instagram: "Instagram", linktree: "Linktree", spotify: "Spotify", bandcamp: "Bandcamp", youtube: "YouTube" };
  const socials = CONFIG.socials || {};
  const anySet = Object.values(socials).some(Boolean);
  const socialsEl = $("#socials");
  Object.keys(ICONS).forEach((k) => {
    const url = socials[k];
    if (anySet && !url) return; // once real links exist, hide the empty ones
    const a = document.createElement("a");
    a.href = url || "#";
    a.innerHTML = ICONS[k];
    a.setAttribute("aria-label", `OKEBA on ${NAMES[k]}`);
    a.title = NAMES[k];
    if (url) { a.target = "_blank"; a.rel = "noopener"; }
    else a.addEventListener("click", (e) => { e.preventDefault(); toast(`${NAMES[k]} link coming soon`); });
    socialsEl.appendChild(a);
  });

  // ---------- Email signup ----------
  const joinBtn = $("#join");
  const panel = $("#signup");
  const form = $("#signup-form");
  const input = $("#signup-email");
  const msg = $("#signup-msg");
  const signup = CONFIG.signup || {};
  input.name = signup.emailField || "email";
  if (signup.action) form.action = signup.action;

  function openPanel(open) {
    panel.hidden = !open;
    joinBtn.setAttribute("aria-expanded", String(open));
    if (open) setTimeout(() => input.focus(), 30);
  }
  joinBtn.addEventListener("click", () => openPanel(panel.hidden));
  panel.querySelector(".signup-close").addEventListener("click", () => openPanel(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") openPanel(false); });
  form.addEventListener("submit", (e) => {
    if (!signup.action) {
      e.preventDefault();
      msg.textContent = "The mailing list opens soon. Check back!";
      return;
    }
    msg.textContent = "Almost there! Confirm in the new tab.";
  });

  window.OKEBA_BAR = { toast };
})();
