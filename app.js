(() => {
  "use strict";

  const VERSION = "20261215f"; // bump to make browsers fetch new files
  const W = 1254; // the scene image is 1254 x 1254
  const IMG = `assets/terrapin-station.jpg?v=${VERSION}`;
  const CONFIG = window.OKEBA_CONFIG || {};

  // Clickable spots, traced in image pixels.
  // label: [x, y] is where the label's bottom-center sits.
  const SPOTS = [
    {
      id: "music", name: "Music", href: "music/", label: [560, 626],
      shape: [[593,637],[577,635],[565,641],[561,652],[558,655],[534,664],[532,668],[520,679],[519,684],[512,690],[514,692],[513,706],[511,710],[511,717],[513,721],[512,733],[520,748],[527,755],[529,774],[532,776],[531,781],[540,777],[553,777],[558,775],[556,773],[556,768],[563,766],[568,758],[572,758],[581,770],[587,770],[590,773],[602,772],[608,769],[605,765],[600,764],[590,747],[581,737],[584,721],[586,719],[587,708],[592,698],[592,686],[580,665],[580,659],[592,650],[592,645],[595,642]],
    },
    {
      id: "shows", name: "Shows", href: "shows/", label: [712, 584],
      shape: [[723,597],[718,601],[712,602],[698,621],[686,621],[675,642],[669,642],[661,636],[652,633],[648,633],[644,636],[633,637],[639,642],[640,650],[649,659],[663,661],[663,665],[658,673],[656,683],[656,706],[662,716],[663,722],[677,738],[692,746],[704,748],[704,752],[699,758],[696,767],[697,780],[704,786],[711,786],[713,784],[721,751],[725,742],[737,728],[743,706],[743,695],[734,671],[728,662],[717,652],[717,637],[724,617],[719,600],[726,599],[729,601]],
    },
    {
      id: "merch", name: "Merch", href: "merch/", label: [1142, 452], layer: "shrine",
      shape: [[1142,456],[1150,480],[1160,500],[1200,538],[1207,560],[1192,572],[1192,650],[1202,660],[1204,714],[1086,714],[1088,660],[1098,650],[1103,572],[1050,562],[1058,540],[1125,500],[1135,480]],
    },
    {
      id: "story", name: "Our Story", href: "story/", label: [195, 830], layer: "fountain",
      shape: [[185,839],[174,846],[172,851],[172,859],[161,868],[155,868],[151,873],[149,885],[144,895],[146,916],[143,923],[135,927],[130,932],[126,941],[127,952],[133,958],[161,962],[178,953],[202,958],[200,955],[201,950],[213,952],[221,945],[231,943],[235,940],[240,940],[244,946],[251,946],[263,963],[278,1004],[285,1038],[285,1046],[291,1065],[294,1091],[297,1093],[303,1093],[305,1089],[304,1073],[309,1072],[312,1079],[314,1079],[315,1076],[305,1035],[300,1026],[300,1018],[284,978],[277,964],[263,946],[266,934],[264,924],[259,920],[253,920],[251,918],[249,907],[242,901],[242,872],[240,870],[230,868],[228,859],[229,851],[225,843],[221,843],[207,837]],
    },
    {
      id: "play", name: "Play", action: "play", label: [615, 1128],
      shape: [[571,1148],[575,1140],[588,1134],[605,1131],[620,1132],[635,1133],[648,1136],[658,1143],[659,1152],[650,1159],[635,1163],[615,1164],[595,1163],[580,1159],[572,1154]],
    },
  ];

  // Diorama layers: cut-outs of the pieces at the edges of the picture.
  // On a tall phone screen, any piece that would fall outside the frame
  // slides in from its side (and shrinks a little) so it stays in view.
  // box: [x, y, w, h] in image pixels. scale/dy apply only when moved.
  const LAYERS = [
    { id: "volcano",  side: "left",  box: [110, 205, 460, 140],  margin: -110, scale: 1,    anchor: "top" },
    { id: "palace",   side: "right", box: [840, 84, 374, 288],   margin: -10, scale: 0.8,  anchor: "top" },
    // The shrine always draws as a layer: it was moved down into the rice pond
    // above the heron (home), and its old spot is painted out of the picture.
    { id: "shrine",   side: "right", box: [1038, 444, 181, 282],   margin: -6,  scale: 0.78, anchor: "bottom", home: { x: 975, y: 548, k: 1 } },
    { id: "fountain", side: "left",  box: [82, 817, 271, 301], margin: -10, scale: 0.85, anchor: "bottom" },
  ];
  // Horizontal center that phone screens crop around (the dancing turtles)
  const FOCUS_X = 640;
  const LOGO_W = W * 0.184; // matches .logo width in styles.css
  // On tall screens the frame stays inside this band, so the edge pieces are
  // either fully off screen (and slide in as layers) or not moved at all.
  // That way a piece never shows twice.
  const NARROW_BAND = [355, 1254];

  // Area that should be on screen at the start: logo in the sky + every link.
  const CONTENT = { x0: 90, y0: 70, x1: 1218, y1: 1172 };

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
  blur.appendChild(el("feGaussianBlur", { stdDeviation: "5" }));
  defs.appendChild(blur);
  svg.appendChild(defs);

  // ---------- Diorama layers ----------
  const layerById = {};
  const firstOverlay = svg; // layers sit between the picture and the hotspots
  LAYERS.forEach((L) => {
    const img = document.createElement("img");
    img.className = "layer";
    img.src = `assets/layers/${L.id}.png?v=${VERSION}`;
    img.alt = "";
    img.draggable = false;
    img.hidden = true;
    scene.insertBefore(img, firstOverlay);
    L.el = img;
    L.place = null; // null = in its original spot (not drawn)
    layerById[L.id] = L;
  });

  // map an image point through a spot's layer placement (if it moved)
  function mapPoint(s, x, y) {
    const L = s.layer && layerById[s.layer];
    if (!L || !L.place) return [x, y];
    const p = L.place;
    return [p.x + (x - L.box[0]) * p.k, p.y + (y - L.box[1]) * p.k];
  }

  const labels = {};

  SPOTS.forEach((s) => {
    const d = smoothPath(s.shape);
    const xs = s.shape.map((p) => p[0]), ys = s.shape.map((p) => p[1]);
    s.box = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };

    const clip = el("clipPath", { id: `clip-${s.id}` });
    clip.appendChild(el("path", { d }));
    defs.appendChild(clip);

    const a = el("a", { href: s.href || "#", "aria-label": s.name });
    if (s.action) a.setAttribute("role", "button");
    a.appendChild(el("path", { d, class: "hs-halo", filter: "url(#glow)" }));
    const lit = el("g", { "clip-path": `url(#clip-${s.id})` });
    // light up the piece itself: its layer cut-out if it has one, else the picture
    const LL = s.layer && LAYERS.find((l) => l.id === s.layer);
    lit.appendChild(LL
      ? el("image", { href: `assets/layers/${LL.id}.png?v=${VERSION}`, x: LL.box[0], y: LL.box[1], width: LL.box[2], height: LL.box[3], class: "hs-lit" })
      : el("image", { href: IMG, width: W, height: W, class: "hs-lit" }));
    a.appendChild(lit);
    a.appendChild(el("path", { d, class: "hs-hit" }));
    svg.appendChild(a);
    s.group = a;

    const lab = document.createElement("a");
    lab.className = "label";
    lab.href = s.href || "#";
    lab.textContent = s.name;
    lab.tabIndex = -1; // the shape itself is the keyboard stop
    labelsEl.appendChild(lab);
    s.labelEl = lab;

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
    tab.href = s.href || "#";
    tab.hidden = true;
    tab.innerHTML = `<span class="arrow"></span><span class="txt"></span>`;
    tab.querySelector(".txt").textContent = s.name;
    edgeTabsEl.appendChild(tab);
    s.tab = tab;

    if (s.action === "play") {
      [a, lab, tab].forEach((n) => n.addEventListener("click", (e) => { e.preventDefault(); togglePlay(); }));
    }
  });

  // Put every layer, hotspot and label where it belongs for this frame.
  // frame: [x0, x1] = the part of the picture (in image px) that is on screen.
  const logoEl = document.querySelector(".logo");
  function arrange(frame) {
    // keep the logo centered in whatever part of the picture is on screen
    logoEl.style.left = frame
      ? (((frame[0] + frame[1]) / 2 - LOGO_W / 2) / W) * 100 + "%"
      : "";
    LAYERS.forEach((L) => {
      const [bx, by, bw, bh] = L.box;
      const home = L.home || { x: bx, y: by, k: 1 };
      const hw = bw * home.k, hh = bh * home.k;
      let place = L.home ? { ...home } : null;
      if (frame) {
        const lo = frame[0] + L.margin, hi = frame[1] - L.margin;
        const out = L.side === "left" ? home.x < lo : home.x + hw > hi;
        if (out) {
          const k = L.scale;
          const w = bw * k, h = bh * k;
          const x = L.side === "left" ? lo : hi - w;
          let y = L.anchor === "bottom" ? home.y + hh - h : home.y;
          y += L.dy || 0;
          place = { x, y, k };
        }
      }
      L.place = place;
      L.el.hidden = !place;
      if (place) {
        Object.assign(L.el.style, {
          left: (place.x / W) * 100 + "%",
          top: (place.y / W) * 100 + "%",
          width: ((bw * place.k) / W) * 100 + "%",
        });
      }
    });

    SPOTS.forEach((s) => {
      const L = s.layer && layerById[s.layer];
      if (L && L.place) {
        const p = L.place;
        s.group.setAttribute("transform",
          `translate(${p.x - L.box[0] * p.k} ${p.y - L.box[1] * p.k}) scale(${p.k})`);
      } else {
        s.group.removeAttribute("transform");
      }
      const [lx, ly] = mapPoint(s, s.label[0], s.label[1]);
      s.labelEl.style.left = (lx / W) * 100 + "%";
      s.labelEl.style.top = (ly / W) * 100 + "%";
      const [x0, y0] = mapPoint(s, s.box.x0, s.box.y0);
      const [x1, y1] = mapPoint(s, s.box.x1, s.box.y1);
      s.vbox = { x0, y0, x1, y1 };
      s.center = [(x0 + x1) / 2, (y0 + y1) / 2];
    });
  }

  // ---------- Layout ----------
  function availHeight() {
    return window.innerHeight - bar.offsetHeight;
  }

  let narrow = false;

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

    // Tall screens (phones, portrait tablets): fill the height, never pan
    // sideways, and slide the edge pieces into the frame instead.
    narrow = vw / vh < 0.9;
    viewport.classList.toggle("narrow", narrow);

    if (narrow) {
      // fit the whole height of the picture above the bar: no scrolling
      const band = NARROW_BAND[1] - NARROW_BAND[0];
      const frameW = Math.min((vw * W) / ah, band);
      scale = vw / frameW;
      const x0 = Math.min(Math.max(FOCUS_X - frameW / 2, NARROW_BAND[0]), NARROW_BAND[1] - frameW);
      arrange([x0, x0 + frameW]);
      const size = Math.round(W * scale);
      const fits = size <= ah + 1;
      viewport.classList.toggle("fit", fits);
      marginL = -Math.round(x0 * scale);
      marginT = 0;
      Object.assign(scene.style, {
        width: size + "px", height: size + "px",
        marginLeft: marginL + "px", marginRight: "0px", marginTop: "0px",
        marginBottom: fits ? "0px" : bar.offsetHeight + "px",
      });
      viewport.scrollLeft = 0;
      viewport.scrollTop = fits ? 0 : (focus ? focus[1] : 650) * scale - ah / 2;
      updateEdgeTabs();
      return;
    }

    viewport.classList.remove("fit");
    arrange(null);
    const cover = Math.max(vw / W, vh / W);
    const fitContent = Math.min(vw / (CONTENT.x1 - CONTENT.x0), ah / (CONTENT.y1 - CONTENT.y0));
    // Show logo + all links when the screen shape allows it, but never
    // leave empty space above and below the picture.
    scale = Math.max(Math.min(cover, fitContent), vh / W);

    const size = Math.round(W * scale);
    marginL = Math.max(0, Math.round((vw - size) / 2));
    marginT = Math.max(0, Math.round((vh - size) / 2));
    Object.assign(scene.style, {
      width: size + "px", height: size + "px",
      marginLeft: marginL + "px", marginRight: marginL + "px", marginTop: marginT + "px",
      // room to scroll the bottom of the picture up past the bar
      marginBottom: bar.offsetHeight + "px",
    });

    const target = focus || [(CONTENT.x0 + CONTENT.x1) / 2, (CONTENT.y0 + CONTENT.y1) / 2];
    viewport.scrollLeft = target[0] * scale + marginL - vw / 2;
    viewport.scrollTop = target[1] * scale + marginT - ah / 2;
    updateEdgeTabs();
  }

  // ---------- Edge tabs for links scrolled out of view ----------
  function updateEdgeTabs() {
    const vw = viewport.clientWidth;
    const ah = availHeight();
    const sl = viewport.scrollLeft, st = viewport.scrollTop;
    const pad = 10;

    SPOTS.forEach((s) => {
      const toScreen = (x, y) => [x * scale + marginL - sl, y * scale + marginT - st];
      const [bx0, by0] = toScreen(s.vbox.x0, s.vbox.y0);
      const [bx1, by1] = toScreen(s.vbox.x1, s.vbox.y1);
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
      if (!narrow) viewport.scrollLeft = drag.sl - dx;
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

  // ---------- Music: the big lily pad is the play button ----------
  const audio = $("#audio");
  const song = CONFIG.song || {};
  const padSpot = SPOTS.find((s) => s.action === "play");

  function setPlaying(p) {
    const txt = p ? "Pause" : "Play";
    // the ▶ / ❚❚ symbol shows on desktop only (phones draw it as an emoji)
    padSpot.labelEl.innerHTML = `<span class="sym">${p ? "❚❚" : "▶\uFE0E"}</span> ${txt}`;
    padSpot.tab.querySelector(".txt").textContent = txt;
    padSpot.group.setAttribute("aria-label", p ? "Pause song" : "Play song");
    padSpot.group.classList.toggle("playing", p);
    padSpot.labelEl.classList.toggle("playing", p);
  }
  function songMissing() {
    setPlaying(false);
    audio.removeAttribute("src");
    toast("New music coming soon");
  }
  audio.addEventListener("error", () => { if (audio.getAttribute("src")) songMissing(); });
  audio.addEventListener("ended", () => setPlaying(false));
  function togglePlay() {
    if (!song.src) return songMissing();
    if (!audio.getAttribute("src")) audio.src = song.src;
    if (audio.paused) {
      audio.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      audio.pause();
      setPlaying(false);
    }
  }
  setPlaying(false);
  if (song.title) padSpot.group.setAttribute("aria-label", `Play ${song.title}`);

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

  // ---------- Go ----------
  const img = document.querySelector(".scene-img");
  const reveal = () => img.classList.add("loaded");
  if (img.complete) reveal(); else img.addEventListener("load", reveal);

  layout(false);
  // fonts change tab widths; re-place once they're in
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateEdgeTabs);
})();
