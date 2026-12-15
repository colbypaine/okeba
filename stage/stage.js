(() => {
  "use strict";

  const VERSION = "20261215l";
  const CONFIG = window.OKEBA_CONFIG || {};

  // Two drawings of the same venue: one for wide screens, one for tall ones.
  // All coordinates are pixels in that image.
  const SCENES = {
    wide: {
      img: "../assets/stage/stage-wide.jpg", W: 1536, H: 1024,
      logo: { cx: 764, bottom: 272, w: 300 },          // stamped above the disco ball chain
      content: { x0: 440, y0: 165, x1: 1225, y1: 840 }, // logo + band, kept on screen
      spots: [
        { id: "music", name: "Music", href: "../music/", label: [500, 624], cut: "../assets/stage/cut-wide-bass.png", box: [466, 608, 145, 193], shape: [[510,610],[509,612],[502,613],[494,623],[493,630],[496,633],[494,637],[494,644],[498,652],[494,655],[489,656],[485,660],[479,674],[468,692],[468,694],[481,708],[480,721],[486,744],[485,764],[479,777],[479,784],[475,791],[474,797],[549,798],[546,783],[546,766],[544,763],[537,737],[538,725],[534,709],[534,702],[538,700],[544,704],[554,703],[560,698],[561,714],[566,715],[564,709],[564,692],[567,688],[569,681],[582,671],[591,671],[600,662],[605,663],[607,661],[607,657],[603,652],[586,656],[579,667],[566,674],[559,670],[560,675],[548,684],[544,685],[542,683],[542,678],[538,664],[535,660],[530,657],[535,647],[537,645],[539,646],[536,639],[540,628],[539,619],[533,612],[530,612],[528,610]] },
        { id: "shows", name: "Shows", href: "../shows/", label: [692, 618], cut: "../assets/stage/cut-wide-guitar.png", box: [642, 605, 112, 237], shape: [[699,608],[693,611],[686,609],[682,613],[679,613],[677,616],[675,616],[673,618],[673,623],[667,626],[667,632],[672,636],[671,641],[669,642],[671,644],[668,647],[670,659],[666,660],[663,663],[659,673],[644,697],[653,709],[651,715],[651,723],[659,725],[659,738],[663,742],[663,747],[659,748],[659,760],[662,761],[659,770],[659,797],[662,798],[662,805],[664,808],[664,810],[662,811],[662,839],[728,839],[727,784],[725,771],[722,765],[717,742],[717,738],[720,736],[717,733],[712,708],[715,705],[724,708],[728,707],[729,691],[726,692],[721,686],[717,675],[715,662],[712,660],[710,655],[710,652],[713,651],[713,648],[717,644],[721,648],[724,655],[737,674],[737,687],[735,689],[732,689],[731,691],[751,690],[732,660],[732,647],[720,642],[712,634],[718,628],[717,623],[713,620],[713,617],[710,614],[704,614]] },
        { id: "merch", name: "Merch", href: "../merch/", label: [870, 612], cut: "../assets/stage/cut-wide-drums.png", box: [772, 606, 190, 153], shape: [[774,643],[775,647],[779,651],[794,659],[790,664],[786,665],[778,674],[779,677],[784,672],[788,672],[787,682],[784,685],[786,688],[786,701],[784,705],[786,709],[787,723],[788,709],[790,706],[790,703],[788,701],[788,688],[791,685],[788,678],[789,670],[798,660],[803,665],[805,661],[816,664],[823,664],[828,662],[830,672],[836,675],[838,673],[838,668],[849,655],[850,677],[854,679],[862,670],[863,671],[861,688],[858,690],[851,687],[847,691],[841,688],[820,686],[814,680],[804,675],[804,669],[802,670],[799,676],[799,679],[801,681],[801,694],[799,697],[801,700],[801,716],[798,720],[798,724],[801,727],[802,733],[800,737],[803,741],[803,738],[805,738],[805,727],[810,730],[823,731],[824,736],[822,738],[824,740],[826,738],[833,751],[839,756],[907,756],[912,748],[917,750],[916,749],[918,747],[914,746],[914,744],[910,745],[905,740],[905,728],[909,716],[907,706],[910,702],[909,683],[918,682],[922,684],[921,710],[924,722],[925,713],[927,712],[927,708],[925,706],[925,684],[927,682],[934,682],[938,680],[927,677],[925,675],[925,664],[931,661],[938,661],[944,665],[942,672],[941,694],[942,740],[939,742],[939,744],[943,744],[943,751],[941,754],[939,754],[940,756],[944,756],[945,752],[949,756],[953,756],[946,749],[944,742],[944,715],[946,696],[945,671],[948,667],[958,676],[959,672],[954,664],[947,663],[941,659],[942,657],[948,654],[947,650],[925,650],[921,646],[918,652],[911,653],[901,659],[899,659],[899,656],[897,656],[894,663],[888,670],[885,666],[882,652],[873,650],[871,651],[868,646],[872,638],[876,642],[878,641],[882,633],[881,627],[876,619],[873,619],[870,615],[865,616],[862,614],[858,617],[854,617],[851,621],[849,621],[845,629],[848,634],[852,632],[854,633],[858,648],[855,651],[845,649],[843,651],[843,655],[835,665],[831,655],[831,632],[844,611],[844,608],[838,615],[829,631],[824,636],[823,644],[827,647],[827,656],[821,651],[806,643],[803,644],[787,640],[776,641]] },
        { id: "story", name: "Our Story", href: "../story/", label: [1150, 636], cut: "../assets/stage/cut-wide-keys.png", box: [1022, 636, 195, 189], shape: [[1178,638],[1126,640],[1121,662],[1119,665],[1025,666],[1025,670],[1026,669],[1028,671],[1028,675],[1025,676],[1024,822],[1214,822],[1213,752],[1194,745],[1187,667]] },
        { id: "play",  name: "Play", action: "play", label: [765, 380], circle: [765, 468, 84] },
      ],
    },
    tall: {
      img: "../assets/stage/stage-tall.jpg", W: 1024, H: 1536,
      logo: { cx: 517, bottom: 586, w: 270 },
      content: { x0: 262, y0: 490, x1: 860, y1: 1095 },
      focusX: 517,                                       // logo + disco ball chain sit dead center
      spots: [
        { id: "music", name: "Music", href: "../music/", label: [333, 1100], below: true, cut: "../assets/stage/cut-tall-bass.png", box: [276, 910, 115, 155], shape: [[303,912],[303,914],[298,917],[296,922],[298,925],[299,941],[293,945],[287,959],[278,972],[280,978],[287,985],[287,1005],[290,1006],[291,1014],[296,1020],[296,1028],[294,1033],[298,1037],[298,1044],[295,1061],[312,1061],[310,1051],[310,1034],[317,1010],[322,1017],[331,1036],[332,1047],[330,1061],[345,1062],[342,1043],[343,1038],[336,1019],[334,1009],[335,1004],[332,996],[330,982],[333,979],[336,979],[340,982],[347,981],[351,974],[358,968],[359,963],[369,955],[375,956],[381,949],[385,950],[387,946],[383,941],[378,941],[376,943],[369,945],[369,948],[366,952],[355,959],[352,958],[347,964],[339,967],[334,957],[333,947],[329,944],[330,937],[333,934],[334,935],[331,927],[331,924],[334,921],[334,914],[331,912]] },
        { id: "shows", name: "Shows", href: "../shows/", label: [468, 1100], below: true, cut: "../assets/stage/cut-tall-guitar.png", box: [420, 903, 91, 197], shape: [[454,905],[452,908],[450,907],[445,911],[445,914],[448,911],[450,911],[452,913],[452,916],[448,920],[447,924],[443,925],[442,928],[444,929],[441,931],[443,932],[440,934],[442,943],[437,947],[433,957],[423,972],[424,978],[430,985],[428,990],[428,1001],[426,1005],[423,1003],[423,1009],[432,1009],[437,1012],[436,1018],[423,1018],[423,1029],[435,1030],[432,1038],[429,1038],[427,1033],[423,1040],[423,1055],[425,1053],[426,1054],[427,1047],[430,1044],[433,1048],[437,1066],[439,1070],[442,1072],[440,1088],[437,1090],[435,1089],[435,1097],[485,1097],[485,1085],[491,1084],[491,1072],[488,1059],[487,1037],[484,1030],[481,1013],[482,1002],[477,994],[477,983],[480,981],[485,983],[490,982],[493,984],[496,982],[497,999],[499,999],[499,974],[505,971],[507,972],[507,969],[493,947],[492,935],[483,931],[477,923],[479,921],[479,913],[472,906],[469,907],[468,905]] },
        { id: "merch", name: "Merch", href: "../merch/", label: [597, 1100], below: true, cut: "../assets/stage/cut-tall-drums.png", box: [520, 904, 162, 131], shape: [[523,931],[523,934],[526,939],[538,946],[529,956],[529,958],[532,958],[531,984],[533,1006],[535,1002],[536,984],[535,955],[538,949],[541,946],[551,949],[562,949],[564,954],[569,957],[578,943],[580,944],[580,954],[582,962],[581,968],[578,972],[570,969],[558,968],[554,963],[545,957],[543,957],[542,959],[543,1006],[541,1010],[546,1009],[549,1013],[551,1013],[548,1005],[550,1003],[560,1004],[560,1015],[563,1013],[565,1015],[564,1017],[567,1021],[566,1028],[568,1028],[571,1024],[573,1026],[572,1028],[575,1029],[611,1029],[623,1031],[622,1029],[627,1019],[624,1019],[623,1015],[625,1014],[623,1011],[617,1016],[615,1015],[614,1011],[617,993],[620,990],[622,993],[622,1000],[626,993],[628,965],[635,966],[635,991],[638,988],[638,985],[636,983],[637,965],[647,962],[646,960],[642,960],[637,957],[636,950],[638,948],[644,947],[648,949],[651,953],[651,1011],[649,1013],[651,1015],[651,1018],[655,1018],[653,1014],[653,977],[655,975],[653,973],[653,955],[655,954],[662,963],[662,965],[665,966],[679,978],[679,975],[659,956],[658,950],[649,946],[654,942],[654,939],[652,938],[637,939],[634,937],[633,939],[619,945],[619,942],[617,942],[611,952],[604,934],[605,917],[602,914],[601,910],[599,911],[596,908],[585,908],[578,913],[578,916],[575,919],[578,935],[569,949],[566,947],[563,933],[566,924],[566,919],[573,906],[569,908],[564,918],[557,926],[557,931],[561,934],[561,941],[552,934],[540,930],[526,929]] },
        { id: "story", name: "Our Story", href: "../story/", label: [790, 1100], below: true, cut: "../assets/stage/cut-tall-keys.png", box: [707, 924, 141, 161], shape: [[810,928],[806,926],[794,926],[791,930],[780,928],[779,933],[788,941],[786,948],[788,952],[788,961],[783,964],[777,964],[774,961],[773,957],[755,956],[750,954],[731,952],[709,953],[709,1082],[844,1082],[844,1068],[841,1066],[841,1044],[844,1028],[836,1023],[837,1013],[833,1010],[832,1002],[839,998],[835,992],[832,973],[829,966],[826,962],[818,959],[813,954],[815,952],[821,951],[821,948],[814,940],[814,932]] },
        { id: "play",  name: "Play", action: "play", label: [517, 700], circle: [517, 772, 60] },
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
    // glow that hugs a cut-out's outline
    const g = el("filter", { id: "silglow", x: "-25%", y: "-25%", width: "150%", height: "150%" });
    g.appendChild(el("feMorphology", { in: "SourceAlpha", operator: "dilate", radius: "1.5", result: "d" }));
    g.appendChild(el("feGaussianBlur", { in: "d", stdDeviation: "4", result: "b" }));
    g.appendChild(el("feFlood", { "flood-color": "#ffd77a" }));
    g.appendChild(el("feComposite", { in2: "b", operator: "in", result: "glow" }));
    const mg = el("feMerge");
    mg.appendChild(el("feMergeNode", { in: "glow" }));
    mg.appendChild(el("feMergeNode", { in: "glow" }));
    g.appendChild(mg);
    defs.appendChild(g);
    svg.appendChild(defs);

    S.spots.forEach((s) => {
      const d = s.circle
        ? `M${s.circle[0] - s.circle[2]},${s.circle[1]} a${s.circle[2]},${s.circle[2]} 0 1,0 ${s.circle[2] * 2},0 a${s.circle[2]},${s.circle[2]} 0 1,0 ${-s.circle[2] * 2},0Z`
        : "M" + s.shape.map((p) => p.join(",")).join("L") + "Z";
      const a = el("a", { href: s.href || "#", "aria-label": s.name });
      if (s.action) a.setAttribute("role", "button");
      if (s.cut) {
        // the musician's own cut-out: a gold glow traced from its exact edge,
        // then the cut-out itself, brightened, on top
        const at = { href: `${s.cut}?v=${VERSION}`, x: s.box[0], y: s.box[1], width: s.box[2], height: s.box[3] };
        a.appendChild(el("image", { ...at, class: "hs-halo hs-sil", filter: "url(#silglow)" }));
        a.appendChild(el("image", { ...at, class: "hs-lit" }));
      } else {
        const clip = el("clipPath", { id: `clip-${s.id}` });
        clip.appendChild(el("path", { d }));
        defs.appendChild(clip);
        a.appendChild(el("path", { d, class: "hs-halo", filter: "url(#glow)" }));
        const lit = el("g", { "clip-path": `url(#clip-${s.id})` });
        lit.appendChild(el("image", { href: src, width: S.W, height: S.H, class: "hs-lit" }));
        a.appendChild(lit);
      }
      a.appendChild(el("path", { d, class: "hs-hit" }));
      svg.appendChild(a);

      const lab = document.createElement("a");
      lab.className = "label";
      lab.href = s.href || "#";
      lab.tabIndex = -1;
      lab.textContent = s.name;
      if (s.below) lab.classList.add("below");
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
    const cx = (S.focusX != null ? S.focusX : (C.x0 + C.x1) / 2) * scale, cy = ((C.y0 + C.y1) / 2) * scale;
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
