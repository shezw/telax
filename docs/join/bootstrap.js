/*
    TelaX Studio
    docs/join/bootstrap.js    2026-12-31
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

  const RELEASE_BASE = "https://github.com/shezw/telax/releases/latest/download";

  // Exact 14-target support matrix across Client (6), Node (3), and Server/Hub (5)
  const MATRIX = {
    client: [
      { key: "macos-arm64", label: "macOS (arm64)", ext: "dmg" },
      { key: "macos-x64", label: "macOS (x64)", ext: "dmg" },
      { key: "windows-x64", label: "Windows (x64)", ext: "msi" },
      { key: "windows-arm64", label: "Windows (arm64)", ext: "msi" },
      { key: "linux-x64", label: "Linux (x64)", ext: "AppImage" },
      { key: "linux-arm64", label: "Linux (arm64)", ext: "AppImage" }
    ],
    node: [
      { key: "windows-x64", label: "Windows (x64 · CUDA)", ext: "exe" },
      { key: "macos-arm64", label: "macOS (arm64 · MPS)", ext: "tar.gz" },
      { key: "linux-x64", label: "Linux (x64 · CUDA/ROCm)", ext: "tar.gz" }
    ],
    hub: [
      { key: "windows-x64", label: "Windows (x64)", ext: "exe" },
      { key: "macos-arm64", label: "macOS (arm64)", ext: "tar.gz" },
      { key: "linux-x64", label: "Linux (x64)", ext: "tar.gz" },
      { key: "linux-arm64", label: "Linux (arm64)", ext: "tar.gz" },
      { key: "linux-arm32", label: "Linux (arm32 · ARMv7)", ext: "tar.gz" }
    ]
  };

  const params = new URLSearchParams(window.location.search);
  const state = {
    hubs: (params.get("h") || "").split(",").map((s) => s.trim()).filter(Boolean),
    pin: (params.get("p") || "").replace(/[-\s]/g, ""),
    role: MATRIX[params.get("r")] ? params.get("r") : "node",
    fp: (params.get("f") || "").trim().toLowerCase(),
    hubName: (params.get("n") || "TelaX-Studio-Hub").trim(),
    targetKey: "windows-x64"
  };

  const $ = (id) => document.getElementById(id);

  async function detectVisitorTarget() {
    const ua = navigator.userAgent || "";
    let os = "linux";
    if (/Windows/i.test(ua)) os = "windows";
    else if (/Macintosh|Mac OS X/i.test(ua)) os = "macos";

    let arch = os === "macos" ? "arm64" : "x64";
    if (/aarch64|arm64/i.test(ua)) arch = "arm64";
    else if (/armv7|armhf/i.test(ua)) arch = "arm32";

    if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
      try {
        const hi = await navigator.userAgentData.getHighEntropyValues(["architecture", "bitness", "platform"]);
        if (hi.architecture === "arm") {
          arch = hi.bitness === "32" ? "arm32" : "arm64";
        } else if (hi.architecture === "x86") {
          arch = "x64";
        }
      } catch (_) {}
    }
    $("detectedPlatformBadge").textContent = `DETECTED: ${os.toUpperCase()} / ${arch.toUpperCase()}`;
    return `${os}-${arch}`;
  }

  function pickValidTarget(detectedKey) {
    const list = MATRIX[state.role] || MATRIX.node;
    const exact = list.find((t) => t.key === detectedKey);
    state.targetKey = exact ? exact.key : list[0].key;
  }

  function buildPairURI() {
    if (!state.hubs.length || !/^\d{6}$/.test(state.pin)) return "";
    const q = new URLSearchParams();
    q.set("h", state.hubs.join(","));
    q.set("p", state.pin);
    q.set("r", state.role);
    if (state.fp) q.set("f", state.fp);
    if (state.hubName) q.set("n", state.hubName);
    return `telax-pair://join?${q.toString()}`;
  }

  function render() {
    $("hubNameLine").textContent = `目标工作站主机: ${state.hubName}`;
    $("valHubEndpoint").textContent = state.hubs.length ? state.hubs.join(", ") : "未附带 ?h= (标准安装包下载)";
    $("valPinCode").textContent = /^\d{6}$/.test(state.pin)
      ? `${state.pin.slice(0, 3)}-${state.pin.slice(3)}`
      : "--- ---";
    $("valThumbprint").textContent = state.fp || "TOFU-AUTO";

    document.querySelectorAll("#roleTabs .pill-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.role === state.role);
    });

    const targets = MATRIX[state.role];
    if (!targets.some((t) => t.key === state.targetKey)) {
      state.targetKey = targets[0].key;
    }
    const pills = $("targetPills");
    pills.innerHTML = targets.map((t) => `
      <button class="pill-btn ${t.key === state.targetKey ? "active" : ""}" type="button" data-tkey="${t.key}">
        ${t.label}
      </button>
    `).join("");
    pills.querySelectorAll(".pill-btn").forEach((b) => {
      b.onclick = () => {
        state.targetKey = b.dataset.tkey;
        render();
      };
    });

    const curTarget = targets.find((t) => t.key === state.targetKey) || targets[0];
    const artifact = `telax-${state.role}-${curTarget.key}.${curTarget.ext}`;
    const cdnURL = `${RELEASE_BASE}/${artifact}`;
    $("btnDirectDownload").href = cdnURL;
    $("btnDirectDownload").textContent = state.pin
      ? `下载 ${artifact} 并自动注入配对`
      : `下载 ${artifact}`;

    const pairURI = buildPairURI();
    const deepBtn = $("btnLaunchDeepLink");
    const lanBtn = $("btnLanMirror");
    if (pairURI) {
      deepBtn.style.display = "inline-flex";
      deepBtn.href = pairURI;
      lanBtn.style.display = "inline-flex";
      lanBtn.href = `http://${state.hubs[0]}/dl/${artifact}`;
    } else {
      deepBtn.style.display = "none";
      lanBtn.style.display = "none";
    }

    const isWin = curTarget.key.startsWith("windows-");
    const pairArg = pairURI ? ` --pair-url "${pairURI}"` : "";
    if (isWin) {
      $("cliPreview").textContent =
        `irm ${RELEASE_BASE}/install.ps1 -OutFile install.ps1; .\\install.ps1 -Role ${state.role} -Arch ${curTarget.key}${pairArg}`;
    } else {
      $("cliPreview").textContent =
        `curl -fsSL ${RELEASE_BASE}/install.sh | sh -s -- --role ${state.role} --target ${curTarget.key}${pairArg}`;
    }
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const detected = await detectVisitorTarget();
    pickValidTarget(detected);

    document.querySelectorAll("#roleTabs .pill-btn").forEach((b) => {
      b.onclick = () => {
        state.role = b.dataset.role;
        pickValidTarget(detected);
        render();
      };
    });

    $("btnDirectDownload").addEventListener("click", () => {
      const pairURI = buildPairURI();
      if (pairURI && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(pairURI).then(() => {
          $("copyNotice").style.display = "block";
        }).catch(() => {});
      }
    });

    $("btnCopyCli").onclick = () => {
      const txt = $("cliPreview").textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt);
        $("btnCopyCli").textContent = "COPIED";
        setTimeout(() => { $("btnCopyCli").textContent = "COPY CLI"; }, 1500);
      }
    };

    render();
  });
})();
