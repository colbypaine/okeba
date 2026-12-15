(() => {
  "use strict";

  const W = 1254; // the scene image is 1254 x 1254
  const IMG = "assets/terrapin-station.jpg";
  const CONFIG = window.OKEBA_CONFIG || {};

  // Clickable spots, traced in image pixels.
  // label: [x, y] is where the label's bottom-center sits.
  const SPOTS = [
    {
      id: "music", name: "Music", href: "music/", label: [560, 628],
      shape: [[512,680],[530,655],[565,636],[594,638],[598,656],[582,668],[612,700],[603,730],[602,765],[577,777],[556,758],[546,777],[524,777],[513,740]],
    },
    {
      id: "shows", name: "Shows", href: "shows/", label: [705, 586],
      shape: [[633,642],[665,630],[688,610],[693,590],[742,596],[727,625],[742,660],[748,700],[762,735],[732,742],[717,787],[693,787],[693,752],[663,732],[653,690],[668,660]],
    },
    {
      id: "merch", name: "Merch", href: "merch/", label: [1138, 446],
      shape: [[1140,450],[1157,485],[1212,555],[1200,567],[1186,567],[1191,620],[1206,705],[1201,727],[1079,727],[1073,702],[1093,640],[1097,567],[1048,555],[1123,485]],
    },
    {
      id: "story", name: "Our Story", href: "story/", label: [190, 836],
      shape: [[128,870],[175,838],[232,843],[267,918],[332,973],[327,1063],[342,1100],[300,1112],[278,1072],[220,1072],[103,1052],[98,970],[123,950],[123,910]],
    },
  ];

  // Area that should be on screen at the start: logo in the sky + every link.
  const CONTENT = { x0: 90, y0: 70, x1: 1218, y1: 1118 };

  const $ = (s) => document.querySelector(s);
  const viewport = $("#viewport");
  const scene = $("#scene");
  const svg = $("#hotspots");
  const labelsEl = $("#labels");
  const edgeTabsEl = $("#edge-tabs");
  const bar = document.querySelector(".bar");
  const toastEl = $("#toast");

  let scale = 1, marginL = 0, marginT = 0;

  // ---------- Build hotspots ----------
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  };

  // Smooth a polygon into a closed curve (Catmull-Rom -> Bezier)
  function smoothPath(pts) {
    const n = pts.length;
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
    }
    return d + "Z";
  }

  const defs = el("defs");
  const blur = el("filter", { id: "glow", x: "-30%", y: "-30%", width: "160%", height: "160%" });
  blur.appendChild(el("feGaussianBlur", { stdDeviation: "7" }));
  defs.appendChild(blur);
  svg.appendChild(defs);

  const groups = {};
  const labels = {};

  SPOTS.forEach((s) => {
    const d = smoothPath(s.shape);
    const xs = s.shape.map((p) => p[0]), ys = s.shape.map((p) => p[1]);
    s.box = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
    s.center = [(s.box.x0 + s.box.x1) / 2, (s.box.y0 + s.box.y1) / 2];

    const clip = el("clipPath", { id: `clip-${s.id}` });
    clip.appendChild(el("path", { d }));
    defs.appendChild(clip);

    const a = el("a", { href: s.href, "aria-label": s.name });
    a.appendChild(el("path", { d, class: "hs-halo", filter: "url(#glow)" }));
    const lit = el("g", { "clip-path": `url(#clip-${s.id})` });
    lit.appendChild(el("image", { href: IMG, width: W, height: W, class: "hs-lit" }));
    a.appendChild(lit);
    a.appendChild(el("path", { d, class: "hs-hit" }));
    svg.appendChild(a);
    groups[s.id] = a;

    const lab = document.createElement("a");
    lab.className = "label";
    lab.href = s.href;
    lab.textContent = s.name;
    lab.tabIndex = -1; // the shape itself is the keyboard stop
    lab.style.left = (s.label[0] / W) * 100 + "%";
    lab.style.top = (s.label[1] / W) * 100 + "%";
    labelsEl.appendChild(lab);
    labels[s.id] = lab;

    const on = () => { a.classList.add("on"); lab.classList.add("on"); };
    const off = () => { a.classList.remove("on"); lab.classList.remove("on"); };
    [a, lab].forEach((n) => {
      n.addEventListener("mouseenter", on);
      n.addEventListener("mouseleave", off);
    });
    a.addEventListener("focus", on);
    a.addEventListener("blur", off);

    const tab = document.createElement("a");
    tab.className = "edge-tab";
    tab.href = s.href;
    tab.hidden = true;
    tab.innerHTML = `<span class="arrow"></span><span class="txt"></span>`;
    tab.querySelector(".txt").textContent = s.name;
    edgeTabsEl.appendChild(tab);
    s.tab = tab;
  });

  // ---------- Layout: fill the screen, keep every link findable ----------
  function availHeight() {
    return window.innerHeight - bar.offsetHeight;
  }

  function layout(keepCenter) {
    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    const ah = availHeight();

    // remember what is centered now so a resize/rotate keeps it there
    let focus = null;
    if (keepCenter && scale) {
      focus = [
        (viewport.scrollLeft + vw / 2 - marginL) / scale,
        (viewport.scrollTop + ah / 2 - marginT) / scale,
      ];
    }

    const cover = Math.max(vw / W, vh / W);
    const fitContent = Math.min(vw / (CONTENT.x1 - CONTENT.x0), ah / (CONTENT.y1 - CONTENT.y0));
    // Show logo + all links when the screen shape allows it, but never
    // leave empty space above and below the picture.
    scale = Math.max(Math.min(cover, fitContent), vh / W);

    const size = Math.round(W * scale);
    marginL = Math.max(0, Math.round((vw - size) / 2));
    marginT = Math.max(0, Math.round((vh - size) / 2));
    scene.style.width = size + "px";
    scene.style.height = size + "px";
    scene.style.marginLeft = marginL + "px";
    scene.style.marginTop = marginT + "px";
    scene.style.marginRight = marginL + "px";
    // room to scroll the bottom of the picture up past the bar
    scene.style.marginBottom = bar.offsetHeight + "px";

    const target = focus || [(CONTENT.x0 + CONTENT.x1) / 2, (CONTENT.y0 + CONTENT.y1) / 2];
    viewport.scrollLeft = target[0] * scale + marginL - vw / 2;
    viewport.scrollTop = target[1] * scale + marginT - ah / 2;
    updateEdgeTabs();
  }

  // ---------- Edge tabs for links panned out of view ----------
  function updateEdgeTabs() {
    const vw = viewport.clientWidth;
    const ah = availHeight();
    const sl = viewport.scrollLeft, st = viewport.scrollTop;
    const pad = 10;

    SPOTS.forEach((s) => {
      const toScreen = (x, y) => [x * scale + marginL - sl, y * scale + marginT - st];
      const [bx0, by0] = toScreen(s.box.x0, s.box.y0);
      const [bx1, by1] = toScreen(s.box.x1, s.box.y1);
      const visW = Math.max(0, Math.min(bx1, vw) - Math.max(bx0, 0));
      const visH = Math.max(0, Math.min(by1, ah) - Math.max(by0, 0));
      const shown = (visW * visH) / ((bx1 - bx0) * (by1 - by0));
      const tab = s.tab;

      if (shown >= 0.45) { tab.hidden = true; return; }

      tab.hidden = false;
      const [cx, cy] = toScreen(s.center[0], s.center[1]);
      let arrow = "";
      if (cx < 0) arrow = "←";
      else if (cx > vw) arrow = "→";
      else if (cy > ah) arrow = "↓";
      else if (cy < 0) arrow = "↑";
      else arrow = cx < vw / 2 ? "←" : "→";
      const arrowEl = tab.querySelector(".arrow");
      arrowEl.textContent = arrow;
      // put the arrow on the side it points to
      if (arrow === "→") tab.appendChild(arrowEl); else tab.insertBefore(arrowEl, tab.firstChild);

      const tw = tab.offsetWidth, th = tab.offsetHeight;
      const x = Math.min(Math.max(cx - tw / 2, pad), vw - tw - pad);
      const y = Math.min(Math.max(cy - th / 2, pad), ah - th - pad);
      tab.style.left = x + "px";
      tab.style.top = y + "px";
    });
  }

  viewport.addEventListener("scroll", () => requestAnimationFrame(updateEdgeTabs), { passive: true });
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => layout(true), 80);
  });

  // ---------- Drag to pan with a mouse (touch uses native scrolling) ----------
  let drag = null;
  viewport.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, sl: viewport.scrollLeft, st: viewport.scrollTop, moved: false };
  });
  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 5) {
      drag.moved = true;
      viewport.classList.add("dragging");
    }
    if (drag.moved) {
      viewport.scrollLeft = drag.sl - dx;
      viewport.scrollTop = drag.st - dy;
    }
  });
  window.addEventListener("pointerup", () => {
    if (drag && drag.moved) {
      // swallow the click that follows a drag
      const stop = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
      window.addEventListener("click", stop, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", stop, { capture: true }), 0);
    }
    drag = null;
    viewport.classList.remove("dragging");
  });

  // ---------- Toast ----------
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  // ---------- Music button ----------
  const audio = $("#audio");
  const playBtn = $("#play");
  const song = CONFIG.song || {};
  playBtn.querySelector(".song-title").textContent = song.title ? `· ${song.title}` : "";

  function setPlaying(p) {
    playBtn.classList.toggle("playing", p);
    playBtn.querySelector(".play-state").textContent = p ? "Pause" : "Play";
    playBtn.setAttribute("aria-label", p ? "Pause song" : "Play song");
  }
  function songMissing() {
    setPlaying(false);
    audio.removeAttribute("src");
    toast("New music coming soon");
  }
  audio.addEventListener("error", () => { if (audio.getAttribute("src")) songMissing(); });
  audio.addEventListener("ended", () => setPlaying(false));
  playBtn.addEventListener("click", () => {
    if (!song.src) return songMissing();
    if (!audio.getAttribute("src")) audio.src = song.src;
    if (audio.paused) {
      audio.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      audio.pause();
      setPlaying(false);
    }
  });

  // ---------- Social links ----------
  const ICONS = {
    instagram: '<svg viewBox="0 0 24 24"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM17.5 5.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z"/></svg>',
    spotify: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.6 14.4a.75.75 0 0 1-1 .25c-2.8-1.7-6.3-2.1-10.4-1.1a.75.75 0 1 1-.35-1.46c4.5-1 8.4-.6 11.5 1.3.35.2.46.66.25 1.01zm1.3-2.9a.94.94 0 0 1-1.28.3c-3.2-2-8.1-2.5-11.9-1.4a.94.94 0 1 1-.55-1.8c4.3-1.3 9.7-.7 13.4 1.6.44.27.58.85.32 1.3zm.1-3c-3.9-2.3-10.2-2.5-13.9-1.4a1.12 1.12 0 1 1-.65-2.15c4.2-1.3 11.2-1 15.6 1.6a1.12 1.12 0 0 1-1.05 1.95z"/></svg>',
    bandcamp: '<svg viewBox="0 0 24 24"><path d="M0 18.75l7.44-13.5H24l-7.44 13.5z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.75 15.02V8.98L15.5 12l-5.75 3.02z"/></svg>',
  };
  const NAMES = { instagram: "Instagram", spotify: "Spotify", bandcamp: "Bandcamp", youtube: "YouTube" };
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

  // ---------- Go ----------
  const img = document.querySelector(".scene-img");
  const reveal = () => img.classList.add("loaded");
  if (img.complete) reveal(); else img.addEventListener("load", reveal);

  layout(false);
  // fonts change tab widths; re-place once they're in
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateEdgeTabs);
})();
