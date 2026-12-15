(() => {
  "use strict";

  const VERSION = "20261215h";
  const CONFIG = window.OKEBA_CONFIG || {};

  // Two drawings of the same venue: one for wide screens, one for tall ones.
  // All coordinates are pixels in that image.
  const SCENES = {
    wide: {
      img: "../assets/stage/stage-wide.jpg", W: 1536, H: 1024,
      logo: { cx: 764, bottom: 272, w: 300 },          // stamped above the disco ball chain
      content: { x0: 440, y0: 165, x1: 1225, y1: 840 }, // logo + band, kept on screen
      spots: [
        { id: "music", name: "Music", href: "../music/", label: [500, 624], shape: [[509,610],[508,612],[503,612],[494,623],[494,644],[495,648],[497,649],[497,653],[489,656],[485,660],[480,672],[468,691],[468,694],[480,707],[480,721],[486,745],[485,764],[480,773],[479,784],[475,791],[474,797],[549,797],[549,794],[547,793],[546,766],[544,763],[544,759],[537,737],[538,724],[535,714],[534,702],[539,701],[544,704],[559,703],[561,714],[565,714],[564,692],[568,686],[569,681],[582,671],[592,670],[599,663],[605,663],[607,661],[607,657],[603,652],[584,657],[579,667],[568,673],[563,673],[559,671],[559,675],[554,680],[547,684],[543,684],[537,661],[532,658],[532,653],[535,647],[538,645],[537,635],[540,628],[539,618],[533,612],[530,612],[528,610]] },
        { id: "shows", name: "Shows", href: "../shows/", label: [692, 618], shape: [[699,608],[696,608],[694,610],[686,609],[683,612],[679,613],[677,616],[675,616],[673,618],[673,623],[667,626],[667,632],[671,635],[669,646],[670,659],[664,661],[659,673],[645,694],[645,700],[652,708],[651,724],[659,725],[659,738],[662,741],[662,747],[659,748],[659,760],[661,761],[659,770],[659,797],[662,798],[662,839],[728,839],[727,783],[718,746],[719,735],[717,733],[712,713],[712,708],[714,706],[728,708],[728,692],[724,690],[719,682],[716,665],[711,657],[711,652],[713,651],[713,648],[715,646],[719,646],[721,648],[722,652],[737,674],[737,686],[735,689],[732,689],[732,691],[750,691],[750,689],[733,662],[732,647],[722,643],[714,636],[714,632],[718,628],[717,623],[713,620],[713,617],[710,614],[704,614],[702,610]] },
        { id: "merch", name: "Merch", href: "../merch/", label: [870, 612], shape: [[774,643],[775,647],[780,652],[792,658],[792,662],[786,665],[778,674],[778,676],[782,674],[787,675],[787,682],[785,683],[786,722],[788,722],[788,709],[790,706],[790,703],[788,701],[788,689],[790,686],[789,670],[796,662],[800,662],[802,664],[804,664],[805,662],[815,664],[828,664],[830,672],[836,675],[838,673],[840,665],[844,661],[848,661],[849,674],[851,679],[854,679],[857,676],[862,677],[860,689],[856,689],[854,687],[842,689],[831,686],[820,686],[814,680],[805,676],[804,670],[802,670],[799,676],[799,679],[801,681],[801,716],[798,719],[798,724],[801,727],[801,740],[803,740],[804,730],[809,729],[814,731],[822,731],[823,739],[827,740],[833,751],[839,756],[907,756],[911,749],[917,748],[917,746],[907,744],[905,740],[905,730],[909,716],[908,705],[911,701],[910,683],[916,682],[922,684],[921,710],[923,721],[925,721],[925,713],[927,712],[927,708],[925,706],[925,684],[927,682],[941,681],[942,740],[940,741],[940,743],[943,744],[943,751],[940,754],[940,756],[952,756],[952,754],[946,749],[944,742],[944,716],[946,696],[945,671],[952,670],[957,675],[959,675],[959,672],[954,664],[947,663],[945,661],[945,656],[948,654],[947,650],[924,649],[923,646],[921,646],[918,652],[908,654],[903,658],[896,657],[893,664],[890,667],[886,667],[882,652],[871,651],[869,649],[869,644],[871,641],[878,641],[881,635],[881,627],[878,624],[877,620],[873,619],[871,616],[860,615],[858,617],[853,617],[852,620],[847,623],[846,627],[847,633],[854,635],[857,644],[857,649],[845,649],[839,661],[834,662],[831,654],[831,632],[839,620],[844,609],[842,609],[842,611],[839,613],[833,625],[823,638],[823,644],[827,647],[826,652],[822,652],[806,643],[800,643],[795,641],[778,640]] },
        { id: "story", name: "Our Story", href: "../story/", label: [1150, 636], shape: [[1178,639],[1126,640],[1121,662],[1119,665],[1025,666],[1027,675],[1025,676],[1024,822],[1214,822],[1213,752],[1194,745],[1187,667]] },
        { id: "play",  name: "Play", action: "play", label: [765, 380], circle: [765, 468, 84] },
      ],
    },
    tall: {
      img: "../assets/stage/stage-tall.jpg", W: 1024, H: 1536,
      logo: { cx: 517, bottom: 586, w: 270 },
      content: { x0: 262, y0: 490, x1: 860, y1: 1095 },
      spots: [
        { id: "music", name: "Music", href: "../music/", label: [330, 922], shape: [[303,912],[297,920],[298,941],[293,945],[287,959],[278,972],[278,975],[286,984],[287,1005],[290,1006],[291,1014],[296,1021],[295,1033],[297,1035],[297,1051],[295,1061],[312,1061],[310,1051],[310,1035],[313,1021],[316,1015],[320,1015],[322,1017],[331,1036],[330,1061],[345,1061],[343,1050],[343,1037],[336,1019],[331,981],[347,981],[351,974],[359,967],[359,963],[368,956],[375,956],[381,950],[386,950],[387,945],[383,941],[378,941],[376,943],[369,945],[369,948],[366,952],[352,959],[348,963],[342,966],[338,966],[334,956],[333,947],[330,944],[330,938],[333,934],[332,923],[334,921],[334,914],[332,912]] },
        { id: "shows", name: "Shows", href: "../shows/", label: [468, 1125], shape: [[454,905],[452,908],[448,908],[445,911],[445,913],[451,914],[451,918],[447,921],[445,925],[443,925],[441,943],[438,945],[433,957],[423,972],[423,977],[429,983],[428,1000],[426,1004],[423,1004],[423,1009],[436,1011],[435,1018],[423,1018],[423,1029],[426,1030],[426,1035],[423,1040],[423,1054],[426,1054],[428,1048],[432,1048],[436,1064],[441,1072],[440,1088],[435,1090],[435,1097],[485,1097],[485,1085],[491,1084],[491,1071],[488,1058],[487,1037],[484,1029],[481,1012],[482,1002],[477,994],[477,983],[496,983],[497,999],[499,999],[499,975],[507,971],[507,969],[493,947],[492,935],[483,931],[479,926],[479,913],[476,909],[468,905]] },
        { id: "merch", name: "Merch", href: "../merch/", label: [588, 912], shape: [[523,931],[523,935],[525,938],[537,945],[537,949],[534,950],[529,956],[529,958],[532,959],[531,984],[533,1005],[535,1005],[535,956],[537,950],[541,947],[546,947],[550,949],[562,949],[564,954],[567,957],[569,957],[575,947],[580,948],[581,967],[579,971],[566,968],[559,968],[553,962],[545,957],[542,958],[542,1009],[546,1009],[548,1012],[550,1012],[549,1005],[551,1003],[559,1004],[560,1014],[565,1015],[567,1027],[572,1027],[575,1029],[611,1029],[616,1031],[622,1031],[622,1025],[626,1022],[626,1020],[624,1019],[624,1012],[616,1013],[615,1006],[616,998],[621,997],[622,999],[624,999],[624,996],[627,991],[626,982],[628,965],[633,965],[635,967],[635,990],[637,990],[637,966],[639,964],[644,963],[651,964],[651,1017],[654,1017],[653,960],[658,959],[663,966],[665,966],[677,977],[679,977],[679,975],[658,954],[658,950],[653,947],[654,939],[652,938],[634,938],[622,943],[616,943],[613,947],[609,947],[604,933],[604,923],[606,918],[601,911],[599,911],[596,908],[589,907],[588,909],[583,909],[581,912],[578,913],[578,916],[575,918],[578,935],[571,946],[567,946],[565,943],[564,930],[566,919],[572,907],[569,908],[563,919],[557,926],[556,934],[551,934],[534,929],[525,929]] },
        { id: "story", name: "Our Story", href: "../story/", label: [800, 920], shape: [[813,930],[806,926],[794,926],[791,930],[780,929],[780,934],[787,940],[788,961],[782,964],[776,963],[773,957],[755,956],[751,954],[732,952],[709,953],[709,1082],[844,1082],[844,1068],[841,1065],[841,1047],[844,1028],[837,1023],[837,1013],[833,1010],[833,1001],[839,999],[839,997],[835,992],[834,981],[828,964],[825,961],[818,959],[816,957],[816,953],[820,952],[821,948],[818,943],[814,940]] },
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
