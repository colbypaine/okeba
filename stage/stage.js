(() => {
  "use strict";

  const VERSION = "20261215g";
  const CONFIG = window.OKEBA_CONFIG || {};

  // Two drawings of the same venue: one for wide screens, one for tall ones.
  // All coordinates are pixels in that image.
  const SCENES = {
    wide: {
      img: "../assets/stage/stage-wide.jpg", W: 1536, H: 1024,
      logo: { cx: 764, bottom: 272, w: 300 },          // stamped above the disco ball chain
      content: { x0: 440, y0: 165, x1: 1225, y1: 840 }, // logo + band, kept on screen
      spots: [
        { id: "music", name: "Music", href: "../music/", label: [500, 624], shape: [[512,610],[510,612],[503,612],[494,622],[493,641],[484,640],[469,646],[469,653],[453,666],[450,671],[478,646],[487,643],[494,644],[494,653],[486,659],[468,692],[479,706],[480,729],[483,731],[487,743],[484,832],[512,830],[513,739],[519,739],[524,745],[526,752],[528,832],[556,832],[552,735],[539,734],[534,703],[541,702],[546,704],[554,702],[557,691],[568,684],[569,679],[579,668],[570,673],[561,672],[551,682],[543,683],[539,675],[537,662],[533,659],[533,651],[537,644],[537,634],[540,628],[539,619],[532,611]] },
        { id: "shows", name: "Shows", href: "../shows/", label: [692, 618], shape: [[684,610],[674,616],[672,622],[667,625],[668,640],[666,643],[668,645],[668,657],[663,662],[658,674],[644,695],[644,698],[652,707],[652,723],[662,740],[660,832],[688,832],[689,766],[696,767],[697,832],[724,832],[723,768],[731,767],[739,770],[744,764],[784,764],[784,669],[778,674],[764,672],[758,674],[752,681],[746,681],[732,662],[732,648],[715,638],[717,623],[713,620],[712,615],[702,610]] },
        { id: "merch", name: "Merch", href: "../merch/", label: [870, 612], shape: [[775,642],[776,647],[790,657],[790,663],[778,674],[765,672],[765,761],[834,762],[838,764],[916,762],[920,764],[948,762],[949,764],[959,764],[959,672],[955,664],[948,662],[948,651],[943,648],[924,648],[922,645],[917,651],[907,651],[907,639],[919,617],[914,622],[906,638],[900,642],[899,653],[892,665],[884,664],[882,652],[877,648],[877,642],[882,633],[881,626],[878,624],[877,619],[870,615],[861,614],[854,616],[847,622],[845,630],[848,634],[849,647],[843,652],[843,657],[838,664],[830,663],[829,642],[831,637],[829,634],[824,638],[826,643],[825,650],[818,650],[798,641],[778,640]] },
        { id: "story", name: "Our Story", href: "../story/", label: [1150, 636], shape: [[1035,668],[1120,668],[1128,645],[1175,642],[1178,665],[1195,690],[1205,745],[1210,755],[1210,800],[1195,820],[1100,820],[1003,820],[1000,700],[1010,680]] },
        { id: "play",  name: "Play", action: "play", label: [765, 380], circle: [765, 468, 84] },
      ],
    },
    tall: {
      img: "../assets/stage/stage-tall.jpg", W: 1024, H: 1536,
      logo: { cx: 517, bottom: 586, w: 270 },
      content: { x0: 262, y0: 490, x1: 860, y1: 1095 },
      spots: [
        { id: "music", name: "Music", href: "../music/", label: [330, 922], shape: [[383,941],[369,945],[368,949],[355,959],[344,965],[338,965],[333,949],[319,942],[319,934],[325,928],[325,921],[323,917],[313,915],[312,940],[296,943],[278,971],[286,984],[286,1005],[290,1008],[288,1085],[306,1083],[307,1042],[314,1043],[315,1085],[336,1085],[334,1041],[341,1035],[334,1012],[335,1004],[330,990],[330,981],[357,969],[359,963],[367,957],[374,957],[380,951],[386,950],[387,945]] },
        { id: "shows", name: "Shows", href: "../shows/", label: [468, 1125], shape: [[445,910],[439,918],[441,923],[441,929],[438,933],[440,942],[422,972],[422,975],[428,982],[428,994],[431,1002],[437,1010],[445,1013],[443,1090],[462,1088],[463,1033],[470,1034],[472,1090],[494,1090],[492,1033],[495,1031],[503,1031],[508,1034],[534,1032],[534,981],[529,980],[531,969],[534,968],[532,963],[534,951],[529,956],[518,954],[512,956],[508,961],[502,961],[492,946],[492,935],[481,930],[479,914],[476,910]] },
        { id: "merch", name: "Merch", href: "../merch/", label: [588, 912], shape: [[524,931],[526,938],[534,943],[534,950],[528,957],[536,953],[539,948],[562,950],[567,957],[571,955],[574,948],[581,949],[579,970],[573,971],[573,977],[562,989],[562,1009],[565,1016],[572,1023],[572,1029],[566,1031],[535,1031],[539,1032],[542,1039],[549,1035],[557,1035],[560,1038],[562,1035],[578,1035],[579,1039],[674,1039],[674,971],[658,955],[652,938],[625,938],[625,932],[629,924],[640,910],[620,930],[619,939],[614,946],[608,946],[603,935],[606,918],[601,910],[583,910],[578,913],[578,916],[575,918],[578,926],[578,936],[572,945],[566,945],[564,941],[565,919],[569,912],[557,927],[556,934],[536,929]] },
        { id: "story", name: "Our Story", href: "../story/", label: [800, 920], shape: [[692,953],[780,950],[782,930],[800,925],[817,935],[818,950],[830,960],[835,1000],[845,1030],[842,1060],[830,1075],[760,1075],[690,1075],[688,990]] },
        { id: "play",  name: "Play", action: "play", label: [517, 706], circle: [517, 772, 60] },
      ],
    },
  };

  const $ = (s) => document.querySelector(s);
  const viewport = $("#viewport");
  const scene = $("#scene");
  const img = $(".scene-img");
  const svg = $("#hotspots");
  const labelsEl = $("#labels");
  const logo = $(".logo");
  const bar = $(".bar");
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  };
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

  let current = null;
  let playSpot = null;

  function build(S) {
    const src = `${S.img}?v=${VERSION}`;
    img.classList.remove("loaded");
    img.onload = () => img.classList.add("loaded");
    img.src = src;
    svg.setAttribute("viewBox", `0 0 ${S.W} ${S.H}`);
    svg.innerHTML = "";
    labelsEl.innerHTML = "";
    const defs = el("defs");
    const f = el("filter", { id: "glow", x: "-30%", y: "-30%", width: "160%", height: "160%" });
    f.appendChild(el("feGaussianBlur", { stdDeviation: "5" }));
    defs.appendChild(f);
    svg.appendChild(defs);

    S.spots.forEach((s) => {
      const d = s.circle
        ? `M${s.circle[0] - s.circle[2]},${s.circle[1]} a${s.circle[2]},${s.circle[2]} 0 1,0 ${s.circle[2] * 2},0 a${s.circle[2]},${s.circle[2]} 0 1,0 ${-s.circle[2] * 2},0Z`
        : smoothPath(s.shape);
      const clip = el("clipPath", { id: `clip-${s.id}` });
      clip.appendChild(el("path", { d }));
      defs.appendChild(clip);
      const a = el("a", { href: s.href || "#", "aria-label": s.name });
      if (s.action) a.setAttribute("role", "button");
      a.appendChild(el("path", { d, class: "hs-halo", filter: "url(#glow)" }));
      const lit = el("g", { "clip-path": `url(#clip-${s.id})` });
      lit.appendChild(el("image", { href: src, width: S.W, height: S.H, class: "hs-lit" }));
      a.appendChild(lit);
      a.appendChild(el("path", { d, class: "hs-hit" }));
      svg.appendChild(a);

      const lab = document.createElement("a");
      lab.className = "label";
      lab.href = s.href || "#";
      lab.tabIndex = -1;
      lab.textContent = s.name;
      lab.style.left = (s.label[0] / S.W) * 100 + "%";
      lab.style.top = (s.label[1] / S.H) * 100 + "%";
      labelsEl.appendChild(lab);

      const on = () => { a.classList.add("on"); lab.classList.add("on"); };
      const off = () => { a.classList.remove("on"); lab.classList.remove("on"); };
      [a, lab].forEach((n) => { n.addEventListener("mouseenter", on); n.addEventListener("mouseleave", off); });
      a.addEventListener("focus", on);
      a.addEventListener("blur", off);
      s.group = a; s.labelEl = lab;
      if (s.action === "play") {
        playSpot = s;
        [a, lab].forEach((n) => n.addEventListener("click", (e) => { e.preventDefault(); togglePlay(); }));
      }
    });

    const L = S.logo, lw = L.w, lh = lw * 260 / 749;
    Object.assign(logo.style, {
      left: ((L.cx - lw / 2) / S.W) * 100 + "%",
      top: ((L.bottom - lh) / S.H) * 100 + "%",
      width: (lw / S.W) * 100 + "%",
    });
    setPlaying(!audio.paused);
  }

  // Fill the screen (above the bar) with no scrolling, centered on the band.
  function layout() {
    const vw = viewport.clientWidth, vh = viewport.clientHeight;
    const ah = vh - bar.offsetHeight;
    const S = vw / ah < 0.85 ? SCENES.tall : SCENES.wide;
    if (S !== current) { current = S; build(S); }
    const C = S.content;
    // cover the screen, but shrink (never below "whole picture") if that
    // would crop the band or the logo
    const cover = Math.max(vw / S.W, ah / S.H);
    const contain = Math.min(vw / S.W, ah / S.H);
    const fitBand = Math.min(vw / (C.x1 - C.x0), ah / (C.y1 - C.y0));
    const scale = Math.max(contain, Math.min(cover, fitBand));
    const w = S.W * scale, h = S.H * scale;
    const cx = ((C.x0 + C.x1) / 2) * scale, cy = ((C.y0 + C.y1) / 2) * scale;
    const left = Math.min(0, Math.max(vw - w, vw / 2 - cx));
    const top = Math.min(0, Math.max(ah - h, ah / 2 - cy));
    Object.assign(scene.style, {
      width: w + "px", height: h + "px",
      marginLeft: (w < vw ? (vw - w) / 2 : left) + "px",
      marginTop: (h < ah ? (ah - h) / 2 : top) + "px",
    });
  }

  // ---------- Music: the disco ball is the play button ----------
  const audio = $("#audio");
  const song = CONFIG.song || {};
  const songSrc = song.src ? "../" + song.src : "";
  function setPlaying(p) {
    if (!playSpot) return;
    playSpot.labelEl.innerHTML = `<span class="sym">${p ? "❚❚" : "▶\uFE0E"}</span> ${p ? "Pause" : "Play"}`;
    playSpot.group.classList.toggle("playing", p);
    playSpot.labelEl.classList.toggle("playing", p);
  }
  function songMissing() {
    setPlaying(false);
    audio.removeAttribute("src");
    window.OKEBA_BAR.toast("New music coming soon");
  }
  audio.addEventListener("error", () => { if (audio.getAttribute("src")) songMissing(); });
  audio.addEventListener("ended", () => setPlaying(false));
  function togglePlay() {
    if (!songSrc) return songMissing();
    if (!audio.getAttribute("src")) audio.src = songSrc;
    if (audio.paused) audio.play().then(() => setPlaying(true)).catch(() => {});
    else { audio.pause(); setPlaying(false); }
  }

  let t;
  window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(layout, 60); });
  layout();
})();
