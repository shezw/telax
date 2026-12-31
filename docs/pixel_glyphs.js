/*
    TelaX Studio
    docs/pixel_glyphs.js    2026-12-31
     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/telax
    @author  : shezw
    @email   : hello@shezw.com
*/

(() => {
  "use strict";

  function R(rects) {
    let s = "";
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      s += `<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}"/>`;
    }
    return s;
  }

  const GLYPHS = {
    brand: R([
      [1,1,3,1],[1,2,1,2],[12,1,3,1],[14,2,1,2],
      [1,14,3,1],[1,12,1,2],[12,14,3,1],[14,12,1,2],
      [3,3,10,2],[7,5,2,8]
    ]),
    brand_t: R([
      [1,1,3,1],[1,2,1,2],[12,1,3,1],[14,2,1,2],
      [1,14,3,1],[1,12,1,2],[12,14,3,1],[14,12,1,2],
      [3,3,10,2],[7,5,2,8]
    ]),
    video: R([
      [1,1,14,1],[1,14,14,1],[1,2,1,12],[14,2,1,12],
      [3,2,1,12],[12,2,1,12],
      [2,3,1,1],[2,6,1,1],[2,9,1,1],[2,12,1,1],
      [13,3,1,1],[13,6,1,1],[13,9,1,1],[13,12,1,1],
      [6,5,1,6],[7,6,1,4],[8,7,2,2]
    ]),
    image: R([
      [1,2,14,1],[1,13,14,1],[1,3,1,10],[14,3,1,10],
      [10,4,2,2],
      [5,7,2,1],[4,8,4,1],[3,9,6,1],[9,9,2,1],[3,10,9,1],[2,11,12,2]
    ]),
    pose3d: R([
      [6,1,4,3],[7,4,2,1],[3,5,10,2],
      [2,6,2,3],[12,3,2,3],[6,7,4,3],[5,10,2,5],[9,10,2,5]
    ]),
    mesh3d: R([
      [7,1,2,1],[5,2,2,1],[9,2,2,1],[3,3,2,1],[11,3,2,1],
      [2,4,1,7],[13,4,1,7],
      [3,5,2,1],[11,5,2,1],[5,6,2,1],[9,6,2,1],[7,7,2,8],
      [3,11,2,1],[11,11,2,1],[5,12,2,1],[9,12,2,1],[7,13,2,2]
    ]),
    audio: R([
      [6,1,4,1],[5,2,6,5],[6,7,4,1],
      [3,5,1,4],[12,5,1,4],[4,9,8,1],
      [7,10,2,3],[4,13,8,2]
    ]),
    llm: R([
      [2,2,12,1],[1,3,1,8],[14,3,1,8],[2,11,3,1],[7,11,7,1],
      [4,12,1,2],[5,13,1,1],[6,12,1,1],
      [4,5,1,1],[5,6,1,1],[6,7,1,1],[5,8,1,1],[4,9,1,1],
      [8,8,4,1]
    ]),
    assets: R([
      [1,2,5,1],[1,3,6,1],[7,3,7,1],
      [1,4,14,1],[1,5,1,9],[14,5,1,9],[1,14,14,1],
      [4,7,8,1],[4,10,8,1]
    ]),
    batch: R([
      [9,1,4,2],[7,3,4,2],[5,5,4,2],[3,7,10,2],
      [7,9,4,2],[5,11,4,2],[4,13,3,2]
    ]),
    qa: R([
      [5,1,6,2],[2,2,3,1],[11,2,3,1],
      [2,3,1,12],[13,3,1,12],[2,14,12,1],
      [10,6,2,1],[9,7,2,1],[8,8,2,1],[5,8,1,2],[6,9,2,2],[7,10,1,1]
    ]),
    cmdk: R([
      [4,2,5,1],[2,4,1,5],[10,4,1,5],[4,10,5,1],
      [3,3,1,1],[9,3,1,1],[3,9,1,1],[9,9,1,1],
      [10,10,2,2],[12,12,2,2]
    ]),
    refresh: R([
      [4,2,7,2],[11,1,1,4],[12,2,1,2],[2,4,2,5],
      [12,7,2,5],[5,12,7,2],[4,11,1,4],[3,12,1,2]
    ]),
    purge: R([
      [11,1,2,4],[9,4,2,2],
      [5,6,8,2],[4,8,9,2],[2,10,10,1],
      [2,11,2,3],[5,11,2,3],[8,11,2,3],[11,11,1,2],
      [2,2,2,2],[4,4,1,1]
    ]),
    swap: R([
      [2,3,8,2],[8,1,1,6],[9,2,1,4],[10,3,1,2],
      [6,11,8,2],[7,9,1,6],[6,10,1,4],[5,11,1,2]
    ]),
    i2v: R([
      [1,2,2,12],[13,2,2,12],
      [5,4,2,8],[7,5,2,6],[9,6,2,4]
    ]),
    multiref: R([
      [2,2,5,5],[9,2,5,5],[2,9,5,5],[9,9,5,5]
    ]),
    t2v: R([
      [7,1,2,3],[7,10,2,3],[3,6,3,2],[10,6,3,2],[7,5,2,4],
      [12,11,2,4],[11,12,4,2]
    ]),
    upscale: R([
      [3,2,6,1],[2,3,1,6],[9,3,1,6],[3,9,6,1],
      [5,4,2,4],[4,5,4,2],
      [9,9,2,2],[11,11,3,3]
    ]),
    merge: R([
      [1,3,6,4],[9,3,6,4],
      [4,9,8,4],[7,6,2,4]
    ]),
    edit: R([
      [11,1,2,2],[9,3,2,2],[7,5,2,2],[5,7,2,2],[3,9,2,2],[1,11,2,3],
      [2,2,2,1],[3,1,1,3],[12,7,3,1],[13,6,1,3]
    ]),
    charsheet: R([
      [1,1,14,1],[1,14,14,1],[1,2,1,12],[14,2,1,12],[8,2,1,12],
      [4,4,2,2],[3,7,4,3],[4,10,2,3],
      [10,4,3,2],[11,7,2,6]
    ]),
    server: R([
      [2,2,12,3],[2,7,12,3],[2,12,12,3],
      [4,3,2,1],[4,8,2,1],[4,13,2,1]
    ]),
    gpu: R([
      [2,3,11,10],[13,5,2,2],[13,9,2,2],
      [4,5,3,6],[9,5,2,6]
    ]),
    client: R([
      [1,2,14,9],[3,4,10,5],[6,11,4,2],[4,13,8,2]
    ]),
    disk: R([
      [2,3,12,10],[4,5,3,2],[10,10,2,2]
    ]),
    p2p: R([
      [2,2,4,4],[10,2,4,4],[6,10,4,4],
      [6,3,4,2],[4,6,2,4],[10,6,2,4]
    ]),
    download: R([
      [7,1,2,8],[5,7,6,2],[6,9,4,1],[7,10,2,1],
      [2,12,2,3],[12,12,2,3],[2,13,12,2]
    ]),
    terminal: R([
      [1,2,14,1],[1,13,14,1],[1,3,1,10],[14,3,1,10],
      [3,5,2,1],[5,6,1,1],[6,7,1,2],[5,9,1,1],[3,10,2,1],[8,10,4,1]
    ]),
    agent: R([
      [7,1,2,2],[3,3,10,8],[1,5,2,4],[13,5,2,4],
      [5,5,2,2],[9,5,2,2],[5,9,6,1],[4,12,8,2]
    ]),
    copy: R([
      [2,2,8,1],[2,3,1,8],[10,2,1,3],
      [5,5,9,1],[5,6,1,8],[13,6,1,8],[5,13,9,1]
    ]),
    check: R([
      [12,3,2,2],[10,5,2,2],[8,7,2,2],[6,9,2,3],[4,8,2,2],[2,7,2,2]
    ]),
    plus: R([
      [7,2,2,12],[2,7,12,2]
    ]),
    globe: R([
      [4,1,8,1],[4,14,8,1],[1,4,1,8],[14,4,1,8],
      [2,2,2,2],[12,2,2,2],[2,12,2,2],[12,12,2,2],
      [7,2,2,12],[2,7,12,2]
    ]),
    play: R([
      [4,2,2,12],[6,3,2,10],[8,4,2,8],[10,5,2,6],[12,7,2,2]
    ]),
    pause: R([
      [3,2,3,12],[10,2,3,12]
    ]),
    link: R([
      [2,6,5,1],[2,9,5,1],[1,7,1,2],[9,6,5,1],[9,9,5,1],[14,7,1,2],[5,7,6,2]
    ]),
    target: R([
      [6,1,4,1],[6,14,4,1],[1,6,1,4],[14,6,1,4],
      [3,3,10,1],[3,12,10,1],[3,4,1,8],[12,4,1,8],[7,6,2,4],[6,7,4,2]
    ]),
    grid: R([
      [2,2,5,5],[9,2,5,5],[2,9,5,5],[9,9,5,5]
    ])
  };

  function pxSvg(name, size = 14) {
    const body = GLYPHS[name] || GLYPHS.grid;
    return `<svg class="px-ic" viewBox="0 0 16 16" width="${size}" height="${size}" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">${body}</svg>`;
  }

  // Deterministic 21x21 crisp pixel QR matrix for embedded Pairing Modal preview
  function pxQrSvg(seedText, size = 156) {
    let hash = 2166136261;
    const str = String(seedText || "telax-pair");
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const N = 21;
    const finder = (x, y, ox, oy) => {
      const dx = x - ox, dy = y - oy;
      if (dx < 0 || dx > 6 || dy < 0 || dy > 6) return null;
      if (dx === 0 || dx === 6 || dy === 0 || dy === 6) return true;
      if (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4) return true;
      return false;
    };
    let rects = "";
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        let f = finder(x, y, 0, 0);
        if (f === null) f = finder(x, y, N - 7, 0);
        if (f === null) f = finder(x, y, 0, N - 7);
        let on = false;
        if (f !== null) {
          on = f;
        } else if (x === 6 || y === 6) {
          on = (x + y) % 2 === 0;
        } else {
          hash ^= (x * 37 + y * 101 + 17);
          hash = Math.imul(hash, 16777619);
          on = ((hash >>> 3) & 1) === 1;
        }
        if (on) {
          rects += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
        }
      }
    }
    return `<svg class="px-qr" viewBox="0 0 21 21" width="${size}" height="${size}" shape-rendering="crispEdges" fill="#08090b" aria-hidden="true">${rects}</svg>`;
  }

  const curScript = document.currentScript || document.querySelector('script[src*="pixel_glyphs.js"]');
  const ICON_ROOT = curScript
    ? curScript.getAttribute("src").replace(/pixel_glyphs\.js.*$/, "icons")
    : "./icons";

  // Map logical UI icon names to our 12 bespoke AI-generated 3D icons per skin (style_b & style_d)
  const GEN_ICON_MAP = {
    brand: "spark",
    brand_t: "spark",
    video: "video",
    swap: "video",
    i2v: "video",
    t2v: "video",
    merge: "batch",
    image: "image",
    edit: "spark",
    charsheet: "pose3d",
    multiref: "image",
    upscale: "spark",
    pose3d: "pose3d",
    mesh3d: "mesh3d",
    audio: "audio",
    llm: "llm",
    agent: "llm",
    terminal: "llm",
    assets: "assets",
    disk: "assets",
    batch: "batch",
    qa: "qa",
    spark: "spark",
    play: "spark",
    gpu: "gpu",
    p2p: "server",
    server: "server",
    client: "image"
  };

  function themeIcon(name, size = 18, explicitTheme = "") {
    const th = explicitTheme || document.documentElement.dataset.theme || "e";
    if ((th === "b" || th === "d") && GEN_ICON_MAP[name]) {
      const file = GEN_ICON_MAP[name];
      const folder = th === "b" ? "style_b" : "style_d";
      return `<img class="gen-ic gen-ic-${th}" src="${ICON_ROOT}/${folder}/${file}.png" width="${size}" height="${size}" alt="" draggable="false" />`;
    }
    return pxSvg(name, size);
  }

  window.pxSvg = pxSvg;
  window.pxIcon = pxSvg;
  window.themeIcon = themeIcon;
  window.pxQrSvg = pxQrSvg;
})();
