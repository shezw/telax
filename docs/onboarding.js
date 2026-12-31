/*
    TelaX Studio
    docs/onboarding.js    2026-12-31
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
  const PAGES_ROOT = "https://shezw.github.io/telax";
  const CDN_DL_BASE = `${PAGES_ROOT}/dl`;
  const SCRIPT_ROOT = (() => {
    const cs = document.currentScript;
    if (cs && cs.src) {
      return cs.src.replace(/\/onboarding\.js(?:\?.*)?$/, "");
    }
    return PAGES_ROOT;
  })();
  const PRIMARY_DL_BASE = `${SCRIPT_ROOT}/dl`;

  // Canonical 14-target build matrix across Hub/Server (5), Compute Node (3), and Client (6)
  // Desktop targets default to zero-CLI double-clickable GUI bundles (.dmg / .msi / .AppImage); headless/CLI scripts use raw static binaries.
  const TARGETS = {
    hub: [
      { key: "windows-x64", ext: "msi", cliExt: "exe", zh: "Windows (x64 · 桌面图形安装包 .msi)", en: "Windows (x64 · GUI Installer .msi)" },
      { key: "macos-arm64", ext: "dmg", cliExt: "", zh: "macOS (arm64 · 桌面应用 .dmg)", en: "macOS (arm64 · Desktop App .dmg)" },
      { key: "linux-x64", ext: "AppImage", cliExt: "", zh: "Linux (x64 · 双击图形包 .AppImage)", en: "Linux (x64 · GUI .AppImage)" },
      { key: "linux-arm64", ext: "AppImage", cliExt: "", zh: "Linux (arm64 · 双击图形包 .AppImage)", en: "Linux (arm64 · GUI .AppImage)" },
      { key: "linux-arm32", ext: "", cliExt: "", zh: "Linux (arm32 · ARMv7 无头轻量网关)", en: "Linux (arm32 · ARMv7 Headless Edge)" }
    ],
    node: [
      { key: "windows-x64", ext: "msi", cliExt: "exe", zh: "Windows (x64 · NVIDIA 图形节点 .msi)", en: "Windows (x64 · NVIDIA GUI .msi)" },
      { key: "macos-arm64", ext: "dmg", cliExt: "", zh: "macOS (arm64 · Apple Silicon 图形节点 .dmg)", en: "macOS (arm64 · Apple Silicon GUI .dmg)" },
      { key: "linux-x64", ext: "AppImage", cliExt: "", zh: "Linux (x64 · CUDA 图形节点 .AppImage)", en: "Linux (x64 · CUDA GUI .AppImage)" }
    ],
    client: [
      { key: "macos-arm64", ext: "dmg", cliExt: "dmg", zh: "macOS (arm64 · Apple Silicon)", en: "macOS (arm64 · Apple Silicon)" },
      { key: "macos-x64", ext: "dmg", cliExt: "dmg", zh: "macOS (x64 · Intel)", en: "macOS (x64 · Intel)" },
      { key: "windows-x64", ext: "msi", cliExt: "msi", zh: "Windows (x64)", en: "Windows (x64)" },
      { key: "windows-arm64", ext: "msi", cliExt: "msi", zh: "Windows (arm64)", en: "Windows (arm64)" },
      { key: "linux-x64", ext: "AppImage", cliExt: "AppImage", zh: "Linux (x64)", en: "Linux (x64)" },
      { key: "linux-arm64", ext: "AppImage", cliExt: "AppImage", zh: "Linux (arm64)", en: "Linux (arm64)" }
    ]
  };

  const I18N = {
    zh: {
      guideHeader: "安装与配对指引",
      langToggle: "EN / 英文",
      detectedPrefix: "本机:",
      pairHeader: "PAIRING // 主机地址与 6 位配对口令",
      pairHintLive: "已加载邀请参数，点击下载自动写入 telax-pair:// 剪贴板令牌",
      pairHintEdit: "填入主机 IP:端口 与 6 位口令，当前安装标签命令与 Agent 提示词将实时联动",
      lblHubHost: "主机地址 (?h=)",
      lblPin: "6 位口令 (?p=)",
      lblArchSelect: "目标平台与架构 (自动检测本机 + 支持下拉手选)",
      autoMatched: "已匹配本机",
      manualSelected: "手动选择",
      btnDownload: "直接下载",
      btnDeepLink: "一键唤起配对",
      lblCli: "终端一键安装与配对命令",
      lblAgent: "AI AGENT 操作提示词 (发给 Claude / Codex / Cursor / Antigravity)",
      btnCopy: "复制",
      copied: "已复制",
      clipToast: "已将 telax-pair:// 自动配对令牌写入剪贴板，首次启动免填口令！",
      tabs: {
        hub: "主机 / 服务",
        node: "算力节点",
        client: "客户端"
      },
      blocks: {
        hub: {
          title: "安装主机 / 服务程序 (TelaX Hub)",
          sub: "双击即用图形服务端（免命令行，内置一键开机自动启动与 6 位配对口令实时刷新，默认端口 :8798，不与旧版 8788 冲突）。"
        },
        node: {
          title: "安装算力节点 (TelaX Node)",
          sub: "双击打开图形节点窗口：即时自检本机 GPU/显存与 FFmpeg 可用性、一键扫描局域网主机配对、支持后台静默开机自启与 P2P 做种。"
        },
        client: {
          title: "安装客户端 (TelaX Studio)",
          sub: "跨职能成员桌面工作台：完整支持 E 矩阵 / B 清透 / D 空间玻璃三套独立布局、16 帧零解码悬停刮擦与 ABCD 导演锁审片。"
        }
      }
    },
    en: {
      guideHeader: "INSTALL & PAIR",
      langToggle: "中文 / ZH",
      detectedPrefix: "HOST:",
      pairHeader: "PAIRING // STUDIO HUB & 6-DIGIT PIN",
      pairHintLive: "Invite loaded from URL; downloading injects telax-pair:// token to clipboard",
      pairHintEdit: "Enter Hub IP:Port & 6-digit PIN to personalize CLI commands & Agent prompts below",
      lblHubHost: "Hub Endpoint (?h=)",
      lblPin: "6-Digit PIN (?p=)",
      lblArchSelect: "TARGET OS & ARCH (Auto-Detected + Manual Dropdown)",
      autoMatched: "Auto-Matched",
      manualSelected: "Manual",
      btnDownload: "Download",
      btnDeepLink: "Launch Pair URI",
      lblCli: "ONE-LINE TERMINAL INSTALL & PAIR",
      lblAgent: "AI AGENT OPERATION PROMPT (Paste into Claude / Codex / Cursor / Antigravity)",
      btnCopy: "COPY",
      copied: "COPIED",
      clipToast: "Copied telax-pair:// token to clipboard for zero-input pairing on first launch!",
      tabs: {
        hub: "Host / Hub",
        node: "GPU Node",
        client: "Client"
      },
      blocks: {
        hub: {
          title: "Install Host / Server (telax-hub)",
          sub: "Studio control plane (no GPU or large disk needed): PostgreSQL RBAC catalog, scheduler & 0-byte P2P tracker."
        },
        node: {
          title: "Install Compute Node (telax-node)",
          sub: "Runs on each GPU machine: per-GPU VRAM isolation, hermetic capability packs & 16MiB LAN P2P model seeding."
        },
        client: {
          title: "Install Workbench Client (telax-client)",
          sub: "Cross-functional desktop app: 72px pixel keycaps, 16-frame hover scrubbing, 20GB local CAS & ABCD review lock."
        }
      }
    }
  };

  const urlParams = new URLSearchParams(window.location.search);
  const initLang = (urlParams.get("lang") || localStorage.getItem("telax_lang") || "zh").toLowerCase().startsWith("en")
    ? "en"
    : "zh";
  const urlRole = urlParams.get("r");
  const hasInvite = Boolean(urlParams.get("h") || urlParams.get("p"));

  const state = {
    lang: initLang,
    detectedKey: "macos-arm64",
    activeRole: ["hub", "node", "client"].includes(urlRole) ? urlRole : (hasInvite ? "node" : "hub"),
    hubHost: (urlParams.get("h") || "").split(",").map((s) => s.trim()).filter(Boolean)[0] || "",
    pin: (urlParams.get("p") || "").replace(/[-\s]/g, ""),
    fp: (urlParams.get("f") || "").trim().toLowerCase(),
    hubName: (urlParams.get("n") || "TelaX-Studio-Hub").trim(),
    hasUrlInvite: hasInvite,
    selectedArch: {
      hub: "linux-x64",
      node: "windows-x64",
      client: "macos-arm64"
    }
  };

  const $ = (id) => document.getElementById(id);

  async function detectMachineArch() {
    const ua = navigator.userAgent || "";
    let os = "linux";
    if (/Windows/i.test(ua)) os = "windows";
    else if (/Macintosh|Mac OS X/i.test(ua)) os = "macos";

    let arch = os === "macos" ? "arm64" : "x64";
    if (/aarch64|arm64/i.test(ua)) arch = "arm64";
    else if (/armv7|armhf/i.test(ua)) arch = "arm32";

    if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
      try {
        const hi = await navigator.userAgentData.getHighEntropyValues(["architecture", "bitness"]);
        if (hi.architecture === "arm") {
          arch = hi.bitness === "32" ? "arm32" : "arm64";
        } else if (hi.architecture === "x86") {
          arch = "x64";
        }
      } catch (_) {}
    }
    state.detectedKey = `${os}-${arch}`;
    ["hub", "node", "client"].forEach((role) => {
      const exact = TARGETS[role].find((t) => t.key === state.detectedKey);
      if (exact) {
        state.selectedArch[role] = exact.key;
      } else {
        const sameOS = TARGETS[role].find((t) => t.key.startsWith(os + "-"));
        state.selectedArch[role] = sameOS ? sameOS.key : TARGETS[role][0].key;
      }
    });
  }

  function effectiveHost() {
    return state.hubHost.trim() || "192.168.100.10:8798";
  }

  function effectivePin() {
    const clean = state.pin.replace(/[-\s]/g, "");
    return /^\d{6}$/.test(clean) ? clean : "482915";
  }

  function buildPairURI(role) {
    const cleanPin = state.pin.replace(/[-\s]/g, "");
    if (!state.hubHost.trim() || !/^\d{6}$/.test(cleanPin)) return "";
    const q = new URLSearchParams();
    q.set("h", state.hubHost.trim());
    q.set("p", cleanPin);
    q.set("r", role);
    if (state.fp) q.set("f", state.fp);
    if (state.hubName) q.set("n", state.hubName);
    return `telax-pair://join?${q.toString()}`;
  }

  function artifactName(role, targetObj) {
    return targetObj.ext
      ? `telax-${role}-${targetObj.key}.${targetObj.ext}`
      : `telax-${role}-${targetObj.key}`;
  }

  function buildCliCommand(role, targetObj) {
    const isWin = targetObj.key.startsWith("windows-");
    const host = effectiveHost();
    const pin = effectivePin();
    const pairURI = buildPairURI(role) || `telax-pair://join?h=${encodeURIComponent(host)}&p=${pin}&r=${role}`;

    if (role === "hub") {
      const pgHint = targetObj.key === "linux-arm32" ? ' --db-dsn "postgres://telax@127.0.0.1:5432/telax"' : "";
      if (isWin) {
        return `irm ${PAGES_ROOT}/install.ps1 -OutFile install.ps1; .\\install.ps1 -Role hub -Arch ${targetObj.key}; telax-hub.exe service install; telax-hub.exe`;
      }
      return `curl -fsSL ${PAGES_ROOT}/install.sh | sh -s -- --role hub --target ${targetObj.key} && ~/.telax/bin/telax-hub service install && ~/.telax/bin/telax-hub serve --addr 0.0.0.0:8798${pgHint}`;
    }

    if (role === "node") {
      if (isWin) {
        return `irm ${PAGES_ROOT}/install.ps1 -OutFile install.ps1; .\\install.ps1 -Role node -Arch ${targetObj.key} -PairUrl "${pairURI}"`;
      }
      return `curl -fsSL ${PAGES_ROOT}/install.sh | sh -s -- --role node --target ${targetObj.key} --pair-url "${pairURI}"`;
    }

    const art = artifactName("client", targetObj);
    if (isWin) {
      return `irm ${CDN_DL_BASE}/${art} -OutFile ${art}; Start-Process msiexec.exe -ArgumentList "/i ${art} /passive"`;
    }
    return `curl -fLO ${CDN_DL_BASE}/${art} && open "${art}" 2>/dev/null || chmod +x "${art}"`;
  }

  function buildAgentPrompt(role, targetObj) {
    const host = effectiveHost();
    const pin = effectivePin();
    const pinFmt = `${pin.slice(0, 3)}-${pin.slice(3)}`;
    const art = artifactName(role, targetObj);
    const dlURL = `${CDN_DL_BASE}/${art}`;
    const isArm32 = targetObj.key === "linux-arm32";

    if (state.lang === "zh") {
      if (role === "hub") {
        return `请在这台机器（目标架构: ${targetObj.key}）上安装并启动 TelaX Studio 主机服务 (telax-hub)：
1. 从 ${dlURL} 下载静态二进制（或执行 ${PAGES_ROOT}/install.sh --role hub --target ${targetObj.key}），赋予可执行权限。
2. ${isArm32 ? "当前为 linux-arm32 设备，请连接本机或局域网外部 PostgreSQL (--db-dsn)，保持 Hub 进程内存 < 25MB。" : "准备本地数据目录并启用 PostgreSQL 存储（无外部 PG 时可先用 --state-file 快速持久化启动）。"}
3. 启动服务监听 0.0.0.0:8788（开启 UDP :8789 局域网发现），运行 \`telax-hub invite --role node --uses 5\` 并将生成的 6 位配对口令与引导链接发给我。`;
      }
      if (role === "node") {
        return `请将这台 GPU 设备（目标架构: ${targetObj.key}）作为算力与 P2P 节点接入 TelaX Studio 主机 (${host})：
1. 检查本机 GPU 驱动（nvidia-smi 或 Apple MPS）及 ffmpeg/ffprobe 可用性，并从 ${dlURL} 下载 telax-node。
2. 使用 6 位配对口令 ${pinFmt} 执行配对接入：\`telax-node join --hub ${host} --pin ${pin}${state.fp ? " --fp " + state.fp : ""} --p2p-addr 0.0.0.0:8790 --share-dir ./shared_models\`。
3. 确认节点已建立 /api/v1/ws/node 长连接且本机共享模型目录已完成 16MiB 分块 P2P 做种广播。`;
      }
      return `请在这台工作站（目标架构: ${targetObj.key}）部署并连接 TelaX Studio 客户端 (telax-client)：
1. 下载安装包 ${dlURL} 完成安装，并通过配对协议 \`telax-pair://join?h=${host}&p=${pin}&r=client\` 绑定工作室主机 ${host}（口令: ${pinFmt}）。
2. 验证 GET http://${host}/api/v1/health 与 /api/v1/nodes 在线状态；后续可通过该主机 API 协助我批量提交多卡渲染任务并导出 ABCD 审片返修报告。`;
    }

    if (role === "hub") {
      return `Install and start the TelaX Studio Hub server (telax-hub) on this machine (target: ${targetObj.key}):
1. Download the static binary from ${dlURL} (or run ${PAGES_ROOT}/install.sh --role hub --target ${targetObj.key}) and make it executable.
2. ${isArm32 ? "On linux-arm32, connect to an external/system PostgreSQL via --db-dsn so Hub RSS stays under 25MB." : "Configure PostgreSQL persistence (or --state-file for instant zero-dependency startup)."}
3. Start \`telax-hub serve --addr 0.0.0.0:8788\` (with UDP :8789 LAN discovery), run \`telax-hub invite --role node --uses 5\`, and return the 6-digit pairing PIN and invite URL.`;
    }
    if (role === "node") {
      return `Onboard this GPU machine (target: ${targetObj.key}) as a TelaX Studio worker & LAN P2P seeder node for Hub ${host}:
1. Verify local GPU availability (nvidia-smi or Apple MPS) and ffmpeg/ffprobe, then download telax-node from ${dlURL}.
2. Pair and start seeding using 6-digit PIN ${pinFmt}: \`telax-node join --hub ${host} --pin ${pin}${state.fp ? " --fp " + state.fp : ""} --p2p-addr 0.0.0.0:8790 --share-dir ./shared_models\`.
3. Confirm /api/v1/ws/node WebSocket registration and verify that shared models are announced in 16MiB P2P chunks.`;
    }
    return `Install and connect TelaX Studio Client (telax-client) on this workstation (target: ${targetObj.key}):
1. Download ${dlURL}, install the desktop app, and bind Studio Hub ${host} (PIN: ${pinFmt}) via \`telax-pair://join?h=${host}&p=${pin}&r=client\`.
2. Verify HTTP reachability of http://${host}/api/v1/health and /api/v1/nodes so you can assist with sharded batch submissions and ABCD review exports.`;
  }

  function copyWithFeedback(btn, text) {
    const t = I18N[state.lang];
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    const prev = btn.innerHTML;
    btn.innerHTML = `${window.pxSvg ? window.pxSvg("check", 11) : ""}<span>${t.copied}</span>`;
    setTimeout(() => { btn.innerHTML = prev; }, 1400);
  }

  function renderOnboardingPanel() {
    const t = I18N[state.lang];
    const px = window.pxSvg || (() => "");
    const tic = window.themeIcon || px;

    $("txtGuideHeader").textContent = t.guideHeader;
    $("txtDetectedArch").innerHTML = `${tic("gpu", 14)}<span>${t.detectedPrefix} ${state.detectedKey.toUpperCase()}</span>`;
    $("btnLangSwitch").innerHTML = `${px("globe", 12)}<span>${t.langToggle}</span>`;

    $("txtPairHeader").textContent = t.pairHeader;
    $("txtPairHint").textContent = state.hasUrlInvite ? t.pairHintLive : t.pairHintEdit;
    $("lblInputHub").textContent = t.lblHubHost;
    $("lblInputPin").textContent = t.lblPin;

    const roles = [
      { role: "hub", num: "01", icon: "server" },
      { role: "node", num: "02", icon: "gpu" },
      { role: "client", num: "03", icon: "client" }
    ];

    // 3-Way Tab Switcher with skin-specific bespoke generated icons in Style B & Style D
    const tabsBox = $("roleSwitchTabs");
    tabsBox.innerHTML = roles.map(({ role, num, icon }) => `
      <button class="role-tab ${state.activeRole === role ? "active" : ""}" type="button" data-switch-role="${role}">
        <span class="rt-num">${num}</span>
        ${tic(icon, 19)}
        <span>${t.tabs[role]}</span>
      </button>
    `).join("");

    tabsBox.querySelectorAll("[data-switch-role]").forEach((btn) => {
      btn.onclick = () => {
        state.activeRole = btn.dataset.switchRole;
        renderOnboardingPanel();
      };
    });

    // Render ONLY the single active role tab content
    const role = state.activeRole;
    const roleSpec = roles.find((r) => r.role === role) || roles[0];
    const meta = t.blocks[role];
    const list = TARGETS[role];
    const curKey = state.selectedArch[role];
    const targetObj = list.find((x) => x.key === curKey) || list[0];
    const isAuto = targetObj.key === state.detectedKey;
    const art = artifactName(role, targetObj);
    const dlHref = `${PRIMARY_DL_BASE}/${art}`;
    const releaseHref = `${RELEASE_BASE}/${art}`;
    const pairURI = buildPairURI(role);

    const optionsHtml = list.map((item) => {
      const label = item[state.lang] || item.zh;
      const suffix = item.key === state.detectedKey ? (state.lang === "zh" ? " [本机]" : " [Auto]") : "";
      return `<option value="${item.key}" ${item.key === targetObj.key ? "selected" : ""}>${label}${suffix}</option>`;
    }).join("");

    const panel = $("activeBlockPanel");
    panel.innerHTML = `
      <section class="install-block" id="block_${role}" data-role="${role}">
        <div class="blk-head">
          <div class="blk-title">
            <span class="blk-num">${roleSpec.num}</span>
            ${tic(roleSpec.icon, 20)}
            <span>${meta.title}</span>
          </div>
          <span class="auto-tag">${isAuto ? t.autoMatched : t.manualSelected}: ${targetObj.key}</span>
        </div>

        <div class="blk-sub">${meta.sub}</div>

        <div>
          <div style="font-family:var(--font-mono);font-size:10px;color:var(--text-muted);margin-bottom:4px;">${t.lblArchSelect}</div>
          <div class="dl-row">
            <select class="sel-arch" id="activeArchSelect" data-arch-role="${role}" aria-label="${meta.title}">
              ${optionsHtml}
            </select>
            <a class="btn-dl" id="activeDownloadBtn" href="${dlHref}" download="${art}" data-dl-role="${role}">
              ${px("download", 13)}
              <span>${t.btnDownload}</span>
            </a>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:5px 8px;background:var(--bg-console);border:1px solid var(--border);border-radius:var(--radius-sm);">
          ${role !== "hub" ? `
            <a href="${pairURI || `telax-pair://join?h=${encodeURIComponent(effectiveHost())}&p=${effectivePin()}&r=${role}`}" style="font-family:var(--font-mono);font-size:10.5px;color:var(--cyan);text-decoration:none;display:inline-flex;align-items:center;gap:5px;">
              ${px("link", 12)}<span>${t.btnDeepLink} (telax-pair://)</span>
            </a>
          ` : `<span style="font-family:var(--font-mono);font-size:10px;color:var(--text-muted);">MIRROR // PAGES CDN + RELEASE</span>`}
          <div style="display:flex;align-items:center;gap:8px;">
            ${role !== "hub" ? `<a href="http://${effectiveHost()}/dl/${art}" style="font-family:var(--font-mono);font-size:10px;color:var(--text-dim);">LAN Mirror</a>` : ""}
            <a href="${releaseHref}" target="_blank" rel="noopener" style="font-family:var(--font-mono);font-size:10px;color:var(--text-dim);">GitHub Release</a>
          </div>
        </div>

        <div class="code-card">
          <div class="code-card-head">
            <span style="display:inline-flex;align-items:center;gap:5px;">${tic("terminal", 14)}<span>${t.lblCli}</span></span>
            <button class="btn-mini-copy" type="button" data-copy-target="activeCliPre">${px("copy", 11)}<span>${t.btnCopy}</span></button>
          </div>
          <pre class="pre-cmd" id="activeCliPre"></pre>
        </div>

        <div class="code-card agent-card">
          <div class="code-card-head">
            <span style="color:var(--cyan);display:inline-flex;align-items:center;gap:5px;">${tic("agent", 16)}<span>${t.lblAgent}</span></span>
            <button class="btn-mini-copy" type="button" data-copy-target="activeAgentPre">${px("copy", 11)}<span>${t.btnCopy}</span></button>
          </div>
          <pre class="pre-agent" id="activeAgentPre"></pre>
        </div>
      </section>
    `;

    $("activeCliPre").textContent = buildCliCommand(role, targetObj);
    $("activeAgentPre").textContent = buildAgentPrompt(role, targetObj);

    $("activeArchSelect").onchange = (e) => {
      state.selectedArch[role] = e.target.value;
      renderOnboardingPanel();
    };

    $("activeDownloadBtn").addEventListener("click", () => {
      const uri = buildPairURI(role) || `telax-pair://join?h=${encodeURIComponent(effectiveHost())}&p=${effectivePin()}&r=${role}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(uri).then(() => {
          const toastEl = $("clipInjectNotice");
          if (toastEl) {
            toastEl.textContent = I18N[state.lang].clipToast;
            toastEl.style.display = "block";
          }
        }).catch(() => {});
      }
    });

    panel.querySelectorAll("button[data-copy-target]").forEach((btn) => {
      btn.onclick = () => {
        const targetEl = $(btn.dataset.copyTarget);
        if (targetEl) copyWithFeedback(btn, targetEl.textContent);
      };
    });

    if (window.TelaShowcase && window.TelaShowcase.syncPairContext) {
      window.TelaShowcase.syncPairContext({ host: effectiveHost(), pin: effectivePin() });
    }
  }

  document.addEventListener("DOMContentLoaded", async () => {
    await detectMachineArch();

    $("inpHubHost").value = state.hubHost;
    $("inpPairPin").value = state.pin ? `${state.pin.slice(0, 3)}${state.pin.length > 3 ? "-" + state.pin.slice(3) : ""}` : "";

    $("inpHubHost").addEventListener("input", () => {
      state.hubHost = $("inpHubHost").value.trim();
      renderOnboardingPanel();
    });
    $("inpPairPin").addEventListener("input", () => {
      state.pin = $("inpPairPin").value.replace(/[-\s]/g, "").slice(0, 6);
      renderOnboardingPanel();
    });

    $("btnLangSwitch").onclick = () => {
      state.lang = state.lang === "zh" ? "en" : "zh";
      try { localStorage.setItem("telax_lang", state.lang); } catch (_) {}
      if (window.TelaShowcase) window.TelaShowcase.setLang(state.lang);
      renderOnboardingPanel();
    };

    if (window.TelaShowcase) {
      window.TelaShowcase.init(state.lang);
    }
    window.addEventListener("telax-theme-change", () => renderOnboardingPanel());
    renderOnboardingPanel();
  });
})();
