/*
    TelaX Studio
    docs/showcase.js    2026-12-31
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

  const px = (name, sz = 14) => (window.pxIcon ? window.pxIcon(name, sz) : "");
  const $ = (id) => document.getElementById(id);

  const DOMAINS = [
    { idx: "01", key: "video", zh: "视频", en: "Video", icon: "video", defaultScene: "video_swap" },
    { idx: "02", key: "image", zh: "图像", en: "Image", icon: "image", defaultScene: "image_charsheet" },
    { idx: "03", key: "pose3d", zh: "姿态", en: "Pose3D", icon: "pose3d", defaultScene: "image_pose_director" },
    { idx: "04", key: "mesh3d", zh: "低模", en: "Mesh3D", icon: "mesh3d", defaultScene: "mesh_3d" },
    { idx: "05", key: "audio", zh: "配音", en: "Voice", icon: "audio", defaultScene: "audio_tts" },
    { idx: "06", key: "llm", zh: "LLM", en: "LLM", icon: "llm", full: "wsLlm" },
    { idx: "07", key: "assets", zh: "资产", en: "Assets", icon: "assets", full: "wsAssets" },
    { idx: "08", key: "batch", zh: "批处理", en: "Batch", icon: "batch", full: "wsBatch" },
    { idx: "09", key: "review", zh: "审查", en: "Review", icon: "qa", full: "wsReview" }
  ];

  const SUB_SCENES = {
    video: [
      { scene: "video_swap", code: "SWAP", zh: "动作换人", en: "Motion Swap", icon: "swap", cap: "tela_h3_video" },
      { scene: "video_i2v", code: "I2V", zh: "首尾帧", en: "First/Last", icon: "i2v", cap: "tela_h3_video" },
      { scene: "video_multiref", code: "MREF", zh: "多图参考", en: "Multi-Ref", icon: "multiref", cap: "tela_h3_video" },
      { scene: "video_t2v", code: "T2V", zh: "文生视频", en: "Text2Vid", icon: "t2v", cap: "tela_h3_video" },
      { scene: "video_upscale", code: "VSR", zh: "超分修复", en: "4K Upscale", icon: "upscale", cap: "tela_h3_video" },
      { scene: "video_merge", code: "MERGE", zh: "无损拼合", en: "Fast Merge", icon: "merge", cap: "video_merge" }
    ],
    image: [
      { scene: "image_charsheet", code: "SHEET", zh: "多视图设定表", en: "Ortho Sheet", icon: "charsheet", cap: "tela_h3_image" },
      { scene: "image_t2i", code: "T2I", zh: "文生图", en: "Text2Img", icon: "image", cap: "tela_h3_image" },
      { scene: "image_edit", code: "EDIT", zh: "局部重绘", en: "Inpaint", icon: "edit", cap: "tela_h3_image" }
    ],
    pose3d: [
      { scene: "image_pose_director", code: "POSE3D", zh: "3D 骨骼机位导演", en: "3D Skeleton Director", icon: "pose3d", cap: "tela_h3_image" }
    ],
    mesh3d: [
      { scene: "mesh_3d", code: "LOWPOLY", zh: "游戏低模与贴图烘焙", en: "6K Quad Low-Poly & UV", icon: "mesh3d", cap: "mesh3d_hy3d" }
    ],
    audio: [
      { scene: "audio_tts", code: "TTS", zh: "MOSS 语音克隆", en: "MOSS 24-NVQ Voice", icon: "audio", cap: "moss_tts" }
    ]
  };

  // Automated Workflow Tour Steps driving the ACTUAL TelaX Studio UI
  const TOUR_STEPS = [
    {
      id: "wf1",
      domain: "video",
      scene: "video_swap",
      zh: "① 动作换人",
      en: "1. Motion Swap",
      promptZh: "赛博夜雨霓虹巷口，主角稳定转身拔刀，保持面部骨相与风衣反光一致，24fps 电影运镜。",
      promptEn: "Cyber-rain neon alley, hero turns with locked facial identity & wet trenchcoat highlights, 24fps."
    },
    {
      id: "wf2",
      domain: "pose3d",
      scene: "image_pose_director",
      zh: "② 3D骨骼机位",
      en: "2. 3D Pose Rig",
      promptZh: "3D 骨骼视口锁定 35deg 低仰角英雄机位，输出深度骨骼引导帧驱动 H3 角色成片。",
      promptEn: "3D skeleton rig locked to 35deg low-hero angle, feeding depth-pose pass to H3 synthesis."
    },
    {
      id: "wf3",
      domain: "mesh3d",
      scene: "mesh_3d",
      zh: "③ 6K低模烘焙",
      en: "3. 6K Low-Poly",
      promptZh: "由角色正侧背设定表生成白模，自动执行 LATO.2 四边面 6,000 面重拓扑与 2K WebP 贴图展开。",
      promptEn: "Turnaround ortho sheet -> white mesh -> LATO.2 6,000-quad retopology & 2K WebP UV atlas bake."
    },
    {
      id: "wf4",
      domain: "assets",
      scene: "video_swap",
      zh: "④ P2P做种+刮帧",
      en: "4. P2P & 16f Scrub",
      promptZh: "",
      promptEn: ""
    },
    {
      id: "wf5",
      domain: "review",
      scene: "video_swap",
      zh: "⑤ ABCD导演锁",
      en: "5. ABCD Lock",
      promptZh: "",
      promptEn: ""
    }
  ];

  const UI_TEXT = {
    zh: {
      tourLabel: "真实 UI 自动工作流:",
      autoOn: "自动切换: ON",
      autoOff: "自动切换: PAUSED",
      pairKey: "配对",
      syncKey: "刷新",
      purgeKey: "清显存",
      roles: {
        owner: "OWNER 管理员",
        director: "DIRECTOR 导演",
        artist: "ARTIST 制作",
        reviewer: "REVIEW 审片",
        guest: "GUEST 协作"
      },
      projName: "EP01 赛博夜雨",
      paramTitle: "PARAM.MATRIX",
      lblTargetNode: "TARGET.DEVICE // 算力节点路由",
      autoFleetOpt: "AUTO FLEET (按能力标签 + 空闲显存自动调度)",
      lblMeshPreset: "LOWPOLY.PRESET // 一键游戏低模拓扑",
      lblPoseCam: "POSE.CAMERA // 3D 骨骼机位与动作",
      lblPrompt: "PROMPT // 视觉与镜头描述",
      lblFormat: "FORMAT & ENGINE // 画幅 · 档位 · 量化",
      submitBtn: "派发渲染任务",
      railTitle: "ASSET.HISTORY · 16帧刮擦",
      railFilterPh: "过滤镜头 / 场景 / 节点...",
      llmHead: "06 // 算力池节点路由本地 LLM 导演台",
      llmPh: "输入分镜构思，由算力池内空闲 GPU 节点生成 H3 镜头参数...",
      llmSend: "发送指令",
      assetsHead: "07 // 局域网 16MiB P2P 模型做种 & 无 SMB 四层流媒体资产库",
      benchOn: "已开启 10,000 资产压测",
      benchOff: "切换 10,000 资产虚拟滚动压测",
      scrubBanner: "鼠标在任意缩略图上左右移动即可触发 0 解码器 16 帧雪碧图丝滑刮帧（纯代码合成演示产物，0 视频文件）。",
      batchHead: "08 // 多节点并发分片模板批处理 (${a}..${z})",
      batchLaunch: "并发分片派发至集群",
      reviewHead: "09 // 多人协同 ABCD 审片流水线 (乐观锁 + 导演定稿锁 A_LOCKED)",
      reviewExport: "复制结构化报告给 Agent",
      prevFrame: "-1/24s 上一帧",
      nextFrame: "+1/24s 下一帧",
      gradeA: "A 通过 (Key A)",
      gradeB: "B 修细节 (Key B)",
      gradeC: "C 重抽 (Key C)",
      gradeD: "D 攻关 (Key D)",
      lblReviewNote: "审片备注与返修意见",
      lblDirectorLock: "DIRECTOR A_LOCKED (导演定稿锁定，锁定后制作师不可覆盖)",
      saveGrade: "保存评级与锁状态",
      pairModalTitle: "ONBOARD.DEVICE // 扫码 · 6位口令 · GitHub Pages 引导"
    },
    en: {
      tourLabel: "LIVE UI WORKFLOWS:",
      autoOn: "AUTO: ON",
      autoOff: "AUTO: PAUSED",
      pairKey: "Pair",
      syncKey: "Sync",
      purgeKey: "Purge",
      roles: {
        owner: "ROLE: OWNER",
        director: "ROLE: DIRECTOR",
        artist: "ROLE: ARTIST",
        reviewer: "ROLE: REVIEWER",
        guest: "ROLE: GUEST"
      },
      projName: "EP01 Cyber-Rain",
      paramTitle: "PARAM.MATRIX",
      lblTargetNode: "TARGET.DEVICE // COMPUTE NODE",
      autoFleetOpt: "AUTO FLEET (Capability Tag + Free VRAM)",
      lblMeshPreset: "LOWPOLY.PRESET // QUAD RETOPOLOGY",
      lblPoseCam: "POSE.CAMERA // 3D RIG PRESETS",
      lblPrompt: "PROMPT // SHOT DESCRIPTION",
      lblFormat: "FORMAT & ENGINE // RATIO · TIER · QUANT",
      submitBtn: "Dispatch Render",
      railTitle: "ASSET.HISTORY · 16F SCRUB",
      railFilterPh: "Filter shot / scene / node...",
      llmHead: "06 // NODE-ROUTED LOCAL LLM DIRECTOR",
      llmPh: "Enter storyboard idea to route to idle local LLM GPU node...",
      llmSend: "Send",
      assetsHead: "07 // LAN 16MiB P2P MODEL SEEDERS & SMB-FREE 4-TIER CATALOG",
      benchOn: "10,000 Virtual Rows: ON",
      benchOff: "Toggle 10,000-Row Virtual Scroll",
      scrubBanner: "Hover horizontally across any thumbnail for 0-decoder 16-frame sprite scrubbing (100% procedural code, 0 video files).",
      batchHead: "08 // MULTI-NODE PARALLEL SHARDED BATCH (${a}..${z})",
      batchLaunch: "Dispatch Shards to Fleet",
      reviewHead: "09 // COLLABORATIVE ABCD REVIEW (OPTIMISTIC LOCK + DIRECTOR A_LOCKED)",
      reviewExport: "Copy Agent Markdown Report",
      prevFrame: "-1/24s Prev",
      nextFrame: "+1/24s Next",
      gradeA: "A Pass (Key A)",
      gradeB: "B Tweak (Key B)",
      gradeC: "C Reroll (Key C)",
      gradeD: "D Escalate (Key D)",
      lblReviewNote: "REVIEW NOTE & RETAKE SPEC",
      lblDirectorLock: "DIRECTOR A_LOCKED (Artist role cannot overwrite)",
      saveGrade: "Save Grade & Lock",
      pairModalTitle: "ONBOARD.DEVICE // PIXEL QR · 6-DIGIT PIN · PAGES LINK"
    }
  };

  const TOUR_INTERVAL_MS = 5600;

  const state = {
    lang: "zh",
    autoPlay: true,
    tourIdx: 0,
    tourStartedAt: performance.now(),
    role: "director",
    domain: "video",
    scene: "video_swap",
    meshPreset: "char_6k",
    bench10k: false,
    inviteRole: "node",
    pairHost: "192.168.100.10:8788",
    pairPin: "482915",
    dispatchProgress: 0,
    dispatchActive: false,
    reviewFrame: 7,
    vramHistory: [34, 38, 46, 52, 49, 58, 62, 55, 64, 60, 57, 63],
    progHistory: [12, 28, 54, 78, 100, 18, 45, 82, 96, 30, 65, 88],
    viewport3d: null,
    nodes: [
      {
        id: "node-win-5060ti",
        name: "Win-RTX5060Ti-16G",
        os: "windows",
        arch: "x64",
        online: true,
        vram_free_mb: 10400,
        vram_total_mb: 16384,
        seeding_enabled: true,
        seeding_quota_gb: 120,
        p2p_endpoint: "192.168.100.96:8790",
        installed_packs: ["tela_h3_video", "tela_h3_image", "moss_tts"],
        chunks: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
      },
      {
        id: "node-linux-4090x2",
        name: "Linux-Dual4090-48G",
        os: "linux",
        arch: "x64",
        online: true,
        vram_free_mb: 31200,
        vram_total_mb: 49152,
        seeding_enabled: true,
        seeding_quota_gb: 400,
        p2p_endpoint: "192.168.100.42:8790",
        installed_packs: ["tela_h3_video", "mesh3d_hy3d", "video_merge"],
        chunks: [1, 1, 1, 1, 1, 1, 2, 2, 0, 0, 1, 1]
      },
      {
        id: "node-mac-m3ultra",
        name: "MacStudio-M3Ultra",
        os: "macos",
        arch: "arm64",
        online: true,
        vram_free_mb: 44800,
        vram_total_mb: 65536,
        seeding_enabled: false,
        seeding_quota_gb: 80,
        p2p_endpoint: "192.168.100.18:8790",
        installed_packs: ["llm_qwen3_director", "tela_h3_image"],
        chunks: [1, 1, 1, 2, 0, 0, 0, 1, 1, 0, 0, 0]
      }
    ],
    assets: [],
    selectedAssetId: "shot_01",
    batches: [
      {
        id: "bat_01",
        name: "EP01-MultiGPU-Sharded",
        scene: "video_swap",
        prompt_template: "Cinematic medium shot of ${a}, ${b} lighting, anamorphic 35mm",
        shards: [
          { shot: "shot01_cyber-hero_neon-rain.mp4", gpu: "Win-RTX5060Ti #0", pct: 100 },
          { shot: "shot02_mech-pilot_hangar-warm.mp4", gpu: "Linux-4090 #0", pct: 100 },
          { shot: "shot03_street-runner_dawn-fog.mp4", gpu: "Linux-4090 #1", pct: 84 },
          { shot: "shot04_sentinel-guard_sunset.mp4", gpu: "Mac-M3Ultra #0", pct: 68 }
        ]
      }
    ],
    reviewItems: [
      {
        id: "rev_1",
        shot_id: "SHOT-010",
        asset_id: "shot_01",
        grade: "A",
        version: 4,
        locked_by_director: true,
        hue: 196,
        noteZh: "导演已定稿锁定：面部光影与转身披风动态完全达标。",
        noteEn: "Director locked: Facial lighting & cape motion approved."
      },
      {
        id: "rev_2",
        shot_id: "SHOT-020",
        asset_id: "shot_02",
        grade: "B",
        version: 2,
        locked_by_director: false,
        hue: 84,
        noteZh: "第 11-14 帧左手握柄边缘有轻微残影，需局部重绘修复 [BBox 0.61,0.42]。",
        noteEn: "Frames 11-14 left-hand grip shimmer; inpaint retake [BBox 0.61,0.42]."
      },
      {
        id: "rev_3",
        shot_id: "SHOT-030",
        asset_id: "shot_03",
        grade: "A",
        version: 3,
        locked_by_director: true,
        hue: 268,
        noteZh: "3D 低模 6,000 四边面法线烘焙通过。",
        noteEn: "6,000-quad low-poly normal & UV bake passed."
      },
      {
        id: "rev_4",
        shot_id: "SHOT-040",
        asset_id: "shot_04",
        grade: "C",
        version: 1,
        locked_by_director: false,
        hue: 28,
        noteZh: "雨夜镜头推进速度偏慢，改 seed=77412 重抽。",
        noteEn: "Dolly-in pace too slow; reroll with seed=77412."
      }
    ],
    selectedReviewId: "rev_1",
    llmMessages: [
      {
        role: "user",
        node: "",
        zh: "把 EP01 第三场雨夜巷战拆成 3 个连续 H3 动作换人+首尾帧衔接镜头",
        en: "Split EP01 Scene 3 rain alley duel into 3 continuous H3 swap + I2V shots"
      },
      {
        role: "assistant",
        node: "MacStudio-M3Ultra (Qwen3-32B)",
        zh: "[SHOT-03A SWAP] 35mm 中景侧跟拍 -> [SHOT-03B I2V] 尾帧锁定低仰角拔刀 -> [SHOT-03C VSR] 4K 超分与暗部雨丝增强。已预填至 08 批处理队列。",
        en: "[SHOT-03A SWAP] 35mm tracking -> [SHOT-03B I2V] tail-frame locked low-angle draw -> [SHOT-03C VSR] 4K upscale. Queued in 08 Batch."
      }
    ]
  };

  function toast(msg) {
    const el = $("toastBanner");
    if (!el) return;
    el.textContent = msg;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { el.textContent = ""; }, 3400);
  }

  function pauseAutoTourOnUserAction() {
    if (state.autoPlay) {
      state.autoPlay = false;
      renderTourBar();
    }
  }

  // Pure-code procedural 16-frame horizontal sprite strip generator (0 <video> / external images!)
  function synthesizeProceduralSprite(hue, mode, label) {
    const fw = 78, fh = 46, frames = 16;
    const strip = document.createElement("canvas");
    strip.width = fw * frames;
    strip.height = fh;
    const ctx = strip.getContext("2d");

    for (let f = 0; f < frames; f++) {
      const ox = f * fw;
      const p = f / (frames - 1);
      const grad = ctx.createLinearGradient(ox, 0, ox + fw, fh);
      grad.addColorStop(0, `hsl(${hue}, 38%, 10%)`);
      grad.addColorStop(1, `hsl(${(hue + 42) % 360}, 46%, 17%)`);
      ctx.fillStyle = grad;
      ctx.fillRect(ox, 0, fw, fh);

      // Horizon & neon buildings
      ctx.fillStyle = "rgba(8, 10, 14, 0.72)";
      for (let b = 0; b < 5; b++) {
        const bh = 12 + ((b * 9 + Math.round(hue)) % 18);
        ctx.fillRect(ox + b * 16, fh - bh, 13, bh);
      }

      // Moving procedural subject across the 16 frames
      const sx = ox + 14 + p * (fw - 28);
      const sy = fh * 0.54 + Math.sin(p * Math.PI * 2) * 5;
      if (mode === "mesh") {
        ctx.strokeStyle = "#c4f82a";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(sx - 9, sy - 10, 18, 20);
        ctx.beginPath();
        ctx.moveTo(sx - 9, sy - 10); ctx.lineTo(sx + 9, sy + 10);
        ctx.moveTo(sx + 9, sy - 10); ctx.lineTo(sx - 9, sy + 10);
        ctx.stroke();
      } else {
        ctx.fillStyle = `hsl(${hue}, 86%, 62%)`;
        ctx.beginPath();
        ctx.arc(sx, sy - 6, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(sx - 4, sy - 1, 8, 12);
        ctx.strokeStyle = "#c4f82a";
        ctx.strokeRect(sx - 9, sy - 13, 18, 26);
      }

      // Frame stamp F01..F16
      ctx.fillStyle = "#c4f82a";
      ctx.font = "700 8px monospace";
      ctx.fillText(`F${String(f + 1).padStart(2, "0")}`, ox + 3, 9);
      ctx.fillStyle = "rgba(238,241,246,0.65)";
      ctx.fillText(label, ox + 3, fh - 4);
    }

    const thumb = document.createElement("canvas");
    thumb.width = fw;
    thumb.height = fh;
    thumb.getContext("2d").drawImage(strip, fw * 5, 0, fw, fh, 0, 0, fw, fh);

    return {
      scrubDataUrl: strip.toDataURL(),
      thumbDataUrl: thumb.toDataURL()
    };
  }

  function seedInitialProceduralAssets() {
    const specs = [
      { id: "shot_01", name: "shot01_cyber_swap_24fps.mp4", scene: "video_swap", node: "Win-RTX5060Ti", kind: "video", hue: 196, tag: "SWAP" },
      { id: "shot_02", name: "shot02_alley_i2v_tail.mp4", scene: "video_i2v", node: "Linux-Dual4090", kind: "video", hue: 84, tag: "I2V" },
      { id: "shot_03", name: "hero_6k_quad_2k_uv.glb", scene: "mesh_3d", node: "Linux-Dual4090", kind: "mesh", hue: 268, tag: "6K.GLB" },
      { id: "shot_04", name: "shot04_rain_4k_vsr.mp4", scene: "video_upscale", node: "Win-RTX5060Ti", kind: "video", hue: 28, tag: "4K.VSR" },
      { id: "shot_05", name: "char_ortho_turnaround.webp", scene: "image_charsheet", node: "MacStudio-M3", kind: "image", hue: 155, tag: "SHEET" },
      { id: "shot_06", name: "shot06_pose3d_hero_low.mp4", scene: "image_pose_director", node: "Win-RTX5060Ti", kind: "video", hue: 320, tag: "POSE3D" }
    ];
    state.assets = specs.map((s) => {
      const sp = synthesizeProceduralSprite(s.hue, s.kind, s.tag);
      return {
        id: s.id,
        name: s.name,
        scene: s.scene,
        executed_node_id: s.node,
        hue: s.hue,
        thumb_data: sp.thumbDataUrl,
        scrub_data: sp.scrubDataUrl,
        meta: { kind: s.kind, scrub_frames: 16, vertex_count: 3002, face_count: 6000 }
      };
    });
  }

  function mountStaticIcons() {
    $("brandEmblem").innerHTML = px("brand_t", 20);
    $("icCmdK").innerHTML = px("cmdk", 18);
    $("icPairNode").innerHTML = px("plus", 18);
    $("icRefresh").innerHTML = px("refresh", 18);
    $("icPurgeVram").innerHTML = px("purge", 18);
    $("icTelGpu").innerHTML = px("gpu", 11);
    $("icTelP2P").innerHTML = px("p2p", 11);
    $("icTelQueue").innerHTML = px("batch", 11);
    $("icTelCas").innerHTML = px("disk", 11);
    $("icDryRun").innerHTML = px("terminal", 12);
    $("icPlay").innerHTML = px("play", 12);
    $("icGrid").innerHTML = px("grid", 11);
    $("icCopy").innerHTML = px("copy", 11);
  }

  function renderTourBar() {
    const t = UI_TEXT[state.lang];
    $("txtTourPrefix").textContent = t.tourLabel;
    $("tourStepsBox").innerHTML = TOUR_STEPS.map((st, idx) => `
      <button class="tour-pill ${idx === state.tourIdx ? "active" : ""}" type="button" data-tidx="${idx}">
        <span>${st[state.lang]}</span>
        <span class="tour-prog" id="tourProg_${idx}"></span>
      </button>
    `).join("");

    $("tourStepsBox").querySelectorAll("[data-tidx]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.tidx);
        applyTourStep(idx, true);
      };
    });

    const toggleBtn = $("btnToggleAutoPlay");
    toggleBtn.innerHTML = `${px(state.autoPlay ? "pause" : "play", 11)}<span>${state.autoPlay ? t.autoOn : t.autoOff}</span>`;
  }

  function applyTourStep(idx, resumeAuto = false) {
    state.tourIdx = ((idx % TOUR_STEPS.length) + TOUR_STEPS.length) % TOUR_STEPS.length;
    state.tourStartedAt = performance.now();
    if (resumeAuto) state.autoPlay = true;
    const st = TOUR_STEPS[state.tourIdx];
    const promptTxt = state.lang === "zh" ? st.promptZh : st.promptEn;
    if (promptTxt && $("promptInput")) {
      $("promptInput").value = promptTxt;
    }
    if (st.domain === "pose3d" && state.viewport3d) {
      state.viewport3d.setCameraPreset("low_hero");
    }
    switchDomain(st.domain, st.scene, false);
    renderTourBar();
  }

  function applyStaticTranslations() {
    const t = UI_TEXT[state.lang];
    $("lblKeyPair").textContent = t.pairKey;
    $("lblKeySync").textContent = t.syncKey;
    $("lblKeyPurge").textContent = t.purgeKey;

    const roleSel = $("roleSelect");
    const curRole = state.role;
    roleSel.innerHTML = Object.keys(t.roles).map((rk) =>
      `<option value="${rk}" ${rk === curRole ? "selected" : ""}>${t.roles[rk]}</option>`
    ).join("");
    $("projectSelect").innerHTML = `<option value="proj_default">${t.projName}</option>`;

    $("composerTitle").textContent = t.paramTitle;
    $("lblTargetDevice").textContent = t.lblTargetNode;
    $("lblMeshPresets").textContent = t.lblMeshPreset;
    $("lblPoseCamera").textContent = t.lblPoseCam;
    $("lblPromptField").textContent = t.lblPrompt;
    $("lblFormatField").textContent = t.lblFormat;
    $("txtSubmitBtn").textContent = t.submitBtn;
    $("lblRailTitle").textContent = t.railTitle;
    $("railSearchInput").placeholder = t.railFilterPh;

    $("lblLlmHead").textContent = t.llmHead;
    $("llmPromptInput").placeholder = t.llmPh;
    $("btnSendLlm").textContent = t.llmSend;

    $("lblAssetsHead").textContent = t.assetsHead;
    $("btnToggle10kBench").textContent = state.bench10k ? t.benchOn : t.benchOff;
    $("lblScrubBanner").textContent = t.scrubBanner;

    $("lblBatchHead").textContent = t.batchHead;
    $("btnLaunchBatch").textContent = t.batchLaunch;

    $("lblReviewHead").textContent = t.reviewHead;
    $("btnExportAgentReport").textContent = t.reviewExport;
    $("btnStepPrevFrame").textContent = t.prevFrame;
    $("btnStepNextFrame").textContent = t.nextFrame;
    $("btnGradeA").textContent = t.gradeA;
    $("btnGradeB").textContent = t.gradeB;
    $("btnGradeC").textContent = t.gradeC;
    $("btnGradeD").textContent = t.gradeD;
    $("lblReviewNote").textContent = t.lblReviewNote;
    $("txtDirectorLock").textContent = t.lblDirectorLock;
    $("btnSaveGrade").textContent = t.saveGrade;
    $("lblPairModalTitle").textContent = t.pairModalTitle;
  }

  function renderTopDomains() {
    const pendingReview = state.reviewItems.filter((x) => x.grade !== "A").length;
    $("domainBar").innerHTML = DOMAINS.map((d) => {
      let badge = "";
      if (d.key === "batch") {
        badge = `<span class="k-badge">${state.batches[0].shards.length}</span>`;
      } else if (d.key === "review" && pendingReview > 0) {
        badge = `<span class="k-badge">${pendingReview}</span>`;
      }
      return `
        <button class="keycap ${state.domain === d.key ? "active" : ""}" type="button" data-domain="${d.key}">
          <span class="k-idx">${d.idx}</span>
          ${badge}
          ${px(d.icon, 18)}
          <span>${d[state.lang]}</span>
        </button>
      `;
    }).join("");

    $("domainBar").querySelectorAll(".keycap").forEach((btn) => {
      btn.onclick = () => {
        pauseAutoTourOnUserAction();
        switchDomain(btn.dataset.domain);
      };
    });
  }

  function renderSubNav() {
    const subs = SUB_SCENES[state.domain] || [];
    const box = $("subNavTabs");
    if (!subs.length) {
      box.innerHTML = `<span style="font-family:var(--font-mono);font-size:10.5px;color:var(--accent);">WORKSPACE // ${state.domain.toUpperCase()}</span>`;
      return;
    }
    box.innerHTML = subs.map((s) => `
      <button class="sub-btn ${state.scene === s.scene ? "active" : ""}" type="button" data-scene="${s.scene}">
        ${px(s.icon, 12)}
        <span>${s.code}</span>
        <span>${s[state.lang]}</span>
      </button>
    `).join("");
    box.querySelectorAll(".sub-btn").forEach((b) => {
      b.onclick = () => {
        pauseAutoTourOnUserAction();
        state.scene = b.dataset.scene;
        renderSubNav();
        syncCreationPanels();
      };
    });
  }

  function switchDomain(domKey, explicitScene = "", fromUser = false) {
    if (fromUser) pauseAutoTourOnUserAction();
    const spec = DOMAINS.find((d) => d.key === domKey) || DOMAINS[0];
    state.domain = spec.key;
    if (explicitScene) {
      state.scene = explicitScene;
    } else if (spec.defaultScene) {
      state.scene = spec.defaultScene;
    }
    renderTopDomains();
    renderSubNav();

    const isCreation = !spec.full;
    $("creationShell").style.display = isCreation ? "grid" : "none";
    ["wsLlm", "wsAssets", "wsBatch", "wsReview"].forEach((id) => {
      $(id).classList.toggle("active", spec.full === id);
    });

    if (isCreation) {
      syncCreationPanels();
    } else if (spec.key === "llm") {
      renderLlmWorkspace();
    } else if (spec.key === "assets") {
      renderFleetAdmin();
      renderVirtualizedList($("catVirtualViewport"), $("catVirtualSpacer"), $("catVirtualLayer"));
    } else if (spec.key === "batch") {
      renderBatchRuns();
    } else if (spec.key === "review") {
      renderReviewWorkspace();
    }
  }

  function currentCapTag() {
    const subs = SUB_SCENES[state.domain] || [];
    const found = subs.find((s) => s.scene === state.scene);
    return found ? found.cap : "tela_h3_video";
  }

  function syncCreationPanels() {
    $("activeSceneTag").textContent = `SCENE: ${state.scene.toUpperCase()}`;
    $("composerCapBadge").textContent = `CAP: ${currentCapTag().toUpperCase()}`;
    $("boxMeshPresets").style.display = state.domain === "mesh3d" ? "flex" : "none";
    $("boxPoseControls").style.display = state.domain === "pose3d" ? "flex" : "none";

    const show3D = state.domain === "pose3d" || state.domain === "mesh3d";
    $("stage3dCanvas").style.display = show3D ? "block" : "none";
    $("stageProcCanvas").style.display = show3D ? "none" : "block";
    $("btnToggle3DWire").style.display = state.domain === "mesh3d" ? "inline-flex" : "none";
    if (show3D && state.viewport3d) {
      requestAnimationFrame(() => state.viewport3d.draw());
    }
    updateCompiledCli();
  }

  function updateCompiledCli() {
    const ratio = $("ratioSelect").value;
    const res = $("resSelect").value;
    const quant = $("quantSelect").value;
    const prompt = ($("promptInput").value || "").trim().slice(0, 44);
    const target = $("targetNodeSelect").value || "auto-fleet";
    let cmd = "";
    if (state.scene === "mesh_3d") {
      cmd = `$ telax-cli mesh3d --node ${target} --preset ${state.meshPreset} --tex 2048:webp --birefnet`;
    } else if (state.scene === "video_merge") {
      cmd = `$ telax-cli merge --node ${target} --codec copy --faststart`;
    } else if (state.scene === "audio_tts") {
      cmd = `$ telax-cli tts --node ${target} --nvq 24 --text "${prompt}"`;
    } else {
      cmd = `$ telax-cli render --node ${target} --scene ${state.scene} --ratio ${ratio} --res ${res} --quant ${quant}`;
    }
    $("liveCliPre").textContent = cmd;
  }

  // Pure-Code 2D Stage Synthesizer for Video (SWAP/I2V/VSR/MERGE), Image (SHEET/T2I/EDIT), and Voice (TTS)
  function drawProcedural2DStage(tSec) {
    const canvas = $("stageProcCanvas");
    if (!canvas || canvas.style.display === "none" || !canvas.parentElement) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(260, Math.floor(rect.width - 14));
    const h = Math.max(190, Math.floor(rect.height - 14));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#06070a";
    ctx.fillRect(0, 0, w, h);

    const selAsset = state.assets.find((a) => a.id === state.selectedAssetId) || state.assets[0];
    const hue = selAsset ? selAsset.hue : 196;

    if (state.domain === "audio") {
      // Pure-code MOSS 24-NVQ Neural Voice Cloning Waveform & Spectrogram
      ctx.fillStyle = "#c4f82a";
      ctx.font = "700 10.5px monospace";
      ctx.fillText("MOSS-TTS 24-NVQ // ZERO-SHOT VOICE CLONE SYNTHESIZER (24kHz PCM)", 12, 18);

      const bars = 40;
      const bw = Math.max(4, Math.floor((w - 32) / bars) - 2);
      for (let i = 0; i < bars; i++) {
        const amp = (0.25 + 0.72 * Math.abs(Math.sin(tSec * 3.8 + i * 0.42) * Math.cos(tSec * 1.6 - i * 0.19)));
        const bh = Math.round(amp * (h * 0.48));
        const x = 16 + i * (bw + 2);
        const y = Math.round(h * 0.56 - bh / 2);
        ctx.fillStyle = i % 3 === 0 ? "#38bdf8" : "#c4f82a";
        ctx.fillRect(x, y, bw, bh);
      }
      ctx.strokeStyle = "rgba(56,189,248,0.4)";
      ctx.strokeRect(12, h - 34, w - 24, 22);
      ctx.fillStyle = "#929ab0";
      ctx.font = "10px monospace";
      ctx.fillText("PHONEME_ALIGN: [zh-CN] 赛博夜雨 · 情感权重 0.86 · LATENCY 140ms · 0 AUDIO FILES", 18, h - 19);
      return;
    }

    if (state.scene === "image_charsheet") {
      // Pure-code Front / Side / Back Character Ortho Turnaround Sheet
      ctx.fillStyle = "#c4f82a";
      ctx.font = "700 10.5px monospace";
      ctx.fillText("CHARACTER ORTHO SHEET // FRONT · SIDE · BACK (LOCKED PROPORTION)", 12, 18);

      const cols = ["FRONT 0deg", "SIDE 90deg", "BACK 180deg"];
      const pad = 12;
      const cw = Math.floor((w - pad * 4) / 3);
      const ch = h - 42;

      // Alignment reference lines across all 3 views
      [0.24, 0.48, 0.76, 0.92].forEach((ry) => {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(pad, 28 + ch * ry);
        ctx.lineTo(w - pad, 28 + ch * ry);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      cols.forEach((lbl, idx) => {
        const x = pad + idx * (cw + pad);
        const y = 28;
        ctx.fillStyle = "rgba(18, 22, 30, 0.84)";
        ctx.fillRect(x, y, cw, ch);
        ctx.strokeStyle = idx === 0 ? "#c4f82a" : "#262b36";
        ctx.strokeRect(x, y, cw, ch);

        const cx = x + cw / 2;
        const headY = y + ch * 0.24;
        ctx.fillStyle = idx === 2 ? "#334155" : "#38bdf8";
        ctx.beginPath();
        ctx.arc(cx, headY, Math.min(16, cw * 0.14), 0, Math.PI * 2);
        ctx.fill();

        // Torso & tactical jacket silhouette
        const tw = idx === 1 ? cw * 0.22 : cw * 0.36;
        ctx.fillStyle = idx === 2 ? "#1e293b" : "#c4f82a";
        ctx.fillRect(cx - tw / 2, y + ch * 0.34, tw, ch * 0.30);
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(cx - tw * 0.4, y + ch * 0.65, tw * 0.32, ch * 0.25);
        ctx.fillRect(cx + tw * 0.08, y + ch * 0.65, tw * 0.32, ch * 0.25);

        ctx.fillStyle = "#eef1f6";
        ctx.font = "700 9.5px monospace";
        ctx.fillText(lbl, x + 6, y + 14);
      });
      return;
    }

    // Default Procedural Cinema Viewport (SWAP / I2V / VSR / MERGE / T2I / EDIT)
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, `hsl(${hue}, 42%, 9%)`);
    sky.addColorStop(0.65, `hsl(${(hue + 28) % 360}, 48%, 15%)`);
    sky.addColorStop(1, "#06080c");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Animated cyber skyline & neon rain streaks
    const scroll = (tSec * 22) % 48;
    ctx.fillStyle = "rgba(7, 9, 13, 0.82)";
    for (let i = -1; i < 12; i++) {
      const bx = i * 48 - scroll;
      const bh = 42 + ((i * 23 + 17) % 64);
      ctx.fillRect(bx, h * 0.72 - bh, 38, bh + h * 0.28);
      ctx.fillStyle = i % 2 === 0 ? "rgba(56,189,248,0.28)" : "rgba(196,248,42,0.24)";
      ctx.fillRect(bx + 6, h * 0.72 - bh + 8, 10, 3);
      ctx.fillStyle = "rgba(7, 9, 13, 0.82)";
    }

    ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
    ctx.lineWidth = 1;
    for (let r = 0; r < 28; r++) {
      const rx = ((r * 47 + tSec * 140) % (w + 30)) - 15;
      const ry = ((r * 31 + tSec * 260) % h);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 14);
      ctx.stroke();
    }

    // Articulated Cyber-Noir Hero Character + Motion-Swap Tracking Rig
    const phase = tSec * 2.4;
    const cx = w * 0.54 + Math.sin(tSec * 1.1) * (w * 0.09);
    const cy = h * 0.54;
    const stride = Math.sin(phase) * 16;

    // Wet street neon reflection puddle under character
    const refl = ctx.createRadialGradient(cx, cy + 56, 4, cx, cy + 56, 56);
    refl.addColorStop(0, "rgba(56, 189, 248, 0.34)");
    refl.addColorStop(0.55, "rgba(196, 248, 42, 0.14)");
    refl.addColorStop(1, "rgba(6, 8, 12, 0)");
    ctx.fillStyle = refl;
    ctx.fillRect(cx - 64, cy + 44, 128, 26);

    // Volumetric cyan rim backlight beam
    const beam = ctx.createLinearGradient(cx - 50, cy - 80, cx + 40, cy + 50);
    beam.addColorStop(0, "rgba(56, 189, 248, 0.14)");
    beam.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx - 68, 28);
    ctx.lineTo(cx + 28, 28);
    ctx.lineTo(cx + 76, h - 24);
    ctx.lineTo(cx - 32, h - 24);
    ctx.closePath();
    ctx.fill();

    // Tactical armored trenchcoat & limbs (shaded polygon)
    ctx.fillStyle = "#141d2b";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - 17, cy - 24);
    ctx.lineTo(cx + 17, cy - 24);
    ctx.lineTo(cx + 30 - stride * 0.45, cy + 32);
    ctx.lineTo(cx - 32 - stride * 0.55, cy + 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cyber-blade / prop light streak in right hand
    ctx.strokeStyle = "#c4f82a";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx + 22, cy - 10 - stride * 0.25);
    ctx.lineTo(cx + 58, cy - 30 - stride * 0.35);
    ctx.stroke();

    // Legs & boots
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy + 16); ctx.lineTo(cx - 14 + stride * 0.6, cy + 50);
    ctx.moveTo(cx + 7, cy + 16); ctx.lineTo(cx + 14 - stride * 0.6, cy + 50);
    ctx.stroke();

    // Hooded head + glowing cyan visor
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(cx, cy - 37, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = "#c4f82a";
    ctx.fillRect(cx - 2, cy - 39, 10, 3);

    // Pose-guided keypoint nodes overlay
    const kpts = [
      [cx, cy - 37], [cx, cy - 20], [cx - 18, cy - 6 + stride * 0.3],
      [cx + 22, cy - 10 - stride * 0.25], [cx - 14 + stride * 0.6, cy + 50], [cx + 14 - stride * 0.6, cy + 50]
    ];
    ctx.fillStyle = "#c4f82a";
    kpts.forEach(([kx, ky]) => ctx.fillRect(Math.round(kx - 2), Math.round(ky - 2), 4, 4));

    // Source Motion Reference Mini-PIP in top-left of viewport
    if (state.scene === "video_swap" || state.scene === "video_i2v" || state.scene === "video_multiref") {
      const pw = 98, ph = 64, px0 = 12, py0 = 36;
      ctx.fillStyle = "rgba(9, 12, 17, 0.9)";
      ctx.fillRect(px0, py0, pw, ph);
      ctx.strokeStyle = "#262b36";
      ctx.lineWidth = 1;
      ctx.strokeRect(px0, py0, pw, ph);
      ctx.fillStyle = "#929ab0";
      ctx.font = "700 8.5px monospace";
      ctx.fillText(state.scene === "video_i2v" ? "REF.KEYFRAMES" : "SRC.POSE_REF", px0 + 5, py0 + 11);
      const rcx = px0 + pw * 0.5, rcy = py0 + 38;
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(rcx, rcy - 13, 4, 0, Math.PI * 2);
      ctx.moveTo(rcx, rcy - 9); ctx.lineTo(rcx, rcy + 7);
      ctx.moveTo(rcx - 10, rcy - 3); ctx.lineTo(rcx + 12, rcy - 6);
      ctx.moveTo(rcx, rcy + 7); ctx.lineTo(rcx - 7 + stride * 0.25, rcy + 19);
      ctx.moveTo(rcx, rcy + 7); ctx.lineTo(rcx + 7 - stride * 0.25, rcy + 19);
      ctx.stroke();
    }

    // Scene-specific procedural overlay
    if (state.scene === "video_upscale") {
      const splitX = Math.round(w * (0.5 + 0.32 * Math.sin(tSec * 1.4)));
      ctx.fillStyle = "rgba(8, 9, 11, 0.36)";
      ctx.fillRect(0, 0, splitX, h);
      ctx.strokeStyle = "#c4f82a";
      ctx.beginPath(); ctx.moveTo(splitX, 0); ctx.lineTo(splitX, h); ctx.stroke();
      ctx.fillStyle = "#c4f82a";
      ctx.font = "700 10px monospace";
      ctx.fillText("540P RAW", Math.max(8, splitX - 64), 36);
      ctx.fillText("4K VSR RESTORED", splitX + 8, 36);
    } else if (state.scene === "image_edit") {
      ctx.strokeStyle = "#c4f82a";
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(cx - 34, cy - 52, 68, 56);
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(196, 248, 42, 0.16)";
      ctx.fillRect(cx - 34, cy - 52, 68, 56);
    } else {
      ctx.strokeStyle = "rgba(196, 248, 42, 0.72)";
      ctx.lineWidth = 1.1;
      ctx.strokeRect(cx - 38, cy - 54, 76, 110);
    }

    // Top & bottom cinema HUD
    const frameNum = (Math.floor(tSec * 24) % 120);
    const tc = `00:00:0${Math.floor(frameNum / 24)}:${String(frameNum % 24).padStart(2, "0")}`;
    ctx.fillStyle = "rgba(8, 9, 11, 0.78)";
    ctx.fillRect(8, 8, w - 16, 22);
    ctx.fillStyle = "#c4f82a";
    ctx.font = "700 10px monospace";
    ctx.fillText(`PROCEDURAL.STAGE // ${state.scene.toUpperCase()} · NODE: Win-RTX5060Ti`, 14, 22);
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(`TC ${tc} @ 24FPS`, Math.max(14, w - 134), 22);

    // Progress scrub bar at bottom
    ctx.fillStyle = "rgba(8, 9, 11, 0.82)";
    ctx.fillRect(8, h - 22, w - 16, 14);
    const pct = state.dispatchActive ? state.dispatchProgress : ((frameNum / 120) * 100);
    ctx.fillStyle = "#c4f82a";
    ctx.fillRect(10, h - 18, Math.round(((w - 20) * pct) / 100), 6);
  }

  // Frame-accurate procedural canvas inside Domain 09 (ABCD Review) — 0 <video> files!
  function drawReviewFrameCanvas() {
    const canvas = $("reviewProcCanvas");
    if (!canvas || !canvas.parentElement) return;
    const it = state.reviewItems.find((x) => x.id === state.selectedReviewId) || state.reviewItems[0];
    const w = 360, h = 216;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    const f = ((state.reviewFrame % 24) + 24) % 24;
    const p = f / 23;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, `hsl(${it.hue}, 42%, 11%)`);
    grad.addColorStop(1, `hsl(${(it.hue + 38) % 360}, 46%, 18%)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const sx = 70 + p * (w - 140);
    const sy = h * 0.56 + Math.sin(p * Math.PI * 2) * 10;
    ctx.fillStyle = "#eef1f6";
    ctx.beginPath(); ctx.arc(sx, sy - 28, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `hsl(${it.hue}, 82%, 58%)`;
    ctx.fillRect(sx - 14, sy - 16, 28, 44);

    // Spatial retake BBox annotation
    ctx.strokeStyle = it.locked_by_director ? "#c4f82a" : "#f59e0b";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(sx - 24, sy - 42, 48, 78);

    ctx.fillStyle = "rgba(8, 9, 11, 0.84)";
    ctx.fillRect(8, 8, w - 16, 22);
    ctx.fillStyle = "#c4f82a";
    ctx.font = "700 10.5px monospace";
    ctx.fillText(`${it.shot_id} · [${it.grade}] ${it.locked_by_director ? "A_LOCKED" : "OPEN"} · FRAME ${String(f + 1).padStart(2, "0")}/24`, 14, 23);
  }

  function activeAssetSource() {
    const q = (($("railSearchInput") && $("railSearchInput").value) || "").trim().toLowerCase();
    let base = state.assets;
    if (q) {
      base = base.filter((a) => a.name.toLowerCase().includes(q) || a.scene.toLowerCase().includes(q));
    }
    if (!state.bench10k) return base;
    const synth = base.slice();
    const seed = state.assets[0];
    for (let i = synth.length; i < 10000; i++) {
      synth.push({
        id: `virt_${i}`,
        name: `shot_${String(i + 1).padStart(5, "0")}_faststart.mp4`,
        scene: "video_swap",
        executed_node_id: i % 2 === 0 ? "Win-RTX5060Ti" : "Linux-Dual4090",
        thumb_data: seed.thumb_data,
        scrub_data: seed.scrub_data,
        meta: { kind: "video", scrub_frames: 16 }
      });
    }
    return synth;
  }

  function renderVirtualizedList(viewport, spacer, layer) {
    if (!viewport || !spacer || !layer) return;
    const items = activeAssetSource();
    const ROW_H = 64;
    spacer.style.height = `${items.length * ROW_H}px`;
    if ($("railAssetCount")) $("railAssetCount").textContent = `${items.length} ITEMS`;

    const scrollTop = viewport.scrollTop;
    const viewH = viewport.clientHeight || 560;
    const first = Math.max(0, Math.floor(scrollTop / ROW_H) - 2);
    const last = Math.min(items.length - 1, Math.ceil((scrollTop + viewH) / ROW_H) + 2);

    const html = [];
    for (let i = first; i <= last; i++) {
      const a = items[i];
      if (!a) continue;
      const metaLine = a.meta.kind === "mesh"
        ? `${a.meta.vertex_count}v · ${a.meta.face_count}f`
        : `${a.meta.kind.toUpperCase()} · ${a.executed_node_id}`;

      html.push(`
        <div class="asset-row ${state.selectedAssetId === a.id ? "active" : ""}" style="top:${i * ROW_H + 4}px;" data-aid="${a.id}" data-idx="${i}">
          <div class="scrub-thumb" style="background-image:url('${a.thumb_data}');">
            <div class="scrub-bar"></div>
          </div>
          <div style="flex:1;min-width:0;font-family:var(--font-mono);">
            <div style="font-size:10.5px;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${a.name}</div>
            <div style="font-size:9px;color:var(--text-muted);margin-top:2px;">${metaLine}</div>
          </div>
        </div>
      `);
    }
    layer.innerHTML = html.join("");

    layer.querySelectorAll(".asset-row").forEach((row) => {
      const item = items[Number(row.dataset.idx)];
      if (!item) return;
      const thumb = row.querySelector(".scrub-thumb");
      const bar = row.querySelector(".scrub-bar");
      const frames = 16;

      thumb.addEventListener("mousemove", (e) => {
        const r = thumb.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(0.999, (e.clientX - r.left) / Math.max(1, r.width)));
        const fIdx = Math.floor(ratio * frames);
        const pct = (fIdx / (frames - 1)) * 100;
        thumb.style.backgroundImage = `url('${item.scrub_data}')`;
        thumb.style.backgroundSize = `${frames * 100}% 100%`;
        thumb.style.backgroundPosition = `${pct}% 0`;
        bar.style.width = `${Math.round(ratio * 100)}%`;
      });
      thumb.addEventListener("mouseleave", () => {
        bar.style.width = "0%";
        thumb.style.backgroundSize = "cover";
        thumb.style.backgroundPosition = "center";
        thumb.style.backgroundImage = `url('${item.thumb_data}')`;
      });

      row.onclick = () => {
        pauseAutoTourOnUserAction();
        if (!String(item.id).startsWith("virt_")) {
          state.selectedAssetId = item.id;
        }
        if (state.domain === "assets") {
          switchDomain(item.meta.kind === "mesh" ? "mesh3d" : "video", item.scene);
        } else {
          renderVirtualizedList(viewport, spacer, layer);
        }
      };
    });
  }

  function renderTelemetryAndNodes() {
    const t = UI_TEXT[state.lang];
    let totalFree = 0, totalCap = 0;
    state.nodes.forEach((n) => {
      totalFree += n.vram_free_mb;
      totalCap += n.vram_total_mb;
    });
    const seeders = state.nodes.filter((n) => n.seeding_enabled).length;

    $("txtFleet").textContent = `3 GPU`;
    $("txtP2P").textContent = `${seeders} SEED`;
    $("txtQueue").textContent = state.dispatchActive ? `RUN ${state.dispatchProgress}%` : "READY";

    const usedGB = ((totalCap - totalFree) / 1024).toFixed(1);
    const capGB = (totalCap / 1024).toFixed(1);
    $("sparkVramLabel").textContent = `${usedGB}/${capGB}GB`;

    const toPoints = (arr) => arr.map((v, idx) => {
      const x = Math.round((idx / Math.max(1, arr.length - 1)) * 240);
      const y = Math.round(44 - (v / 100) * 38);
      return `${x},${y}`;
    }).join(" ");
    $("sparkVramPoly").setAttribute("points", toPoints(state.vramHistory));
    $("sparkJobPoly").setAttribute("points", toPoints(state.progHistory));

    const sel = $("targetNodeSelect");
    const prev = sel.value;
    sel.innerHTML = `<option value="">${t.autoFleetOpt}</option>` +
      state.nodes.map((n) => `<option value="${n.id}">PIN: ${n.name} (${n.os}-${n.arch})</option>`).join("");
    sel.value = prev;
  }

  function renderLlmWorkspace() {
    $("llmNodeBadge").textContent = "ROUTED: MacStudio-M3Ultra";
    $("llmMessagesBox").innerHTML = state.llmMessages.map((m) => `
      <div class="field-box" style="border-color:${m.role === "assistant" ? "var(--accent-border)" : "var(--border)"};">
        <div style="font-family:var(--font-mono);font-size:10px;color:var(--accent);">${m.role.toUpperCase()} ${m.node ? "· " + m.node : ""}</div>
        <div style="font-size:12px;">${m[state.lang] || m.zh}</div>
      </div>
    `).join("");
  }

  function renderFleetAdmin() {
    const isZh = state.lang === "zh";
    $("fleetAdminList").innerHTML = `
      <div class="field-box" style="margin-bottom:8px;border-color:var(--cyan);">
        <div style="font-family:var(--font-mono);font-size:10.5px;color:var(--cyan);font-weight:800;">
          HUB TRACKER // 0-BYTE MODEL STORAGE (16MiB HTTP 206 P2P SWARM)
        </div>
        <div style="font-size:11px;color:var(--text-dim);">
          ${isZh ? "主机不存大体积权重；任意子设备开启共享做种后，其他算力节点并发拉取 16MiB 分块并经 BLAKE3 校验入库。" : "Hub stores 0 bytes of weights; nodes pull 16MiB chunks directly from peer GPU machines over LAN."}
        </div>
      </div>
    ` + state.nodes.map((n) => `
      <div class="field-box" style="margin-bottom:8px;">
        <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-weight:800;color:var(--accent);font-size:11px;">
          <span>${n.name}</span>
          <span>ONLINE · ${n.os}/${n.arch}</span>
        </div>
        <div style="font-family:var(--font-mono);font-size:10px;color:var(--text-dim);">
          P2P: ${n.seeding_enabled ? (isZh ? "做种中 (" + n.seeding_quota_gb + "GB)" : "SEEDING (" + n.seeding_quota_gb + "GB)") : (isZh ? "仅拉取" : "LEECHER")} · ${n.p2p_endpoint}
        </div>
        <div style="display:grid;grid-template-columns:repeat(12,1fr);gap:2px;margin:2px 0;">
          ${n.chunks.map((c) => `<span style="height:7px;background:${c === 1 ? "var(--accent)" : (c === 2 ? "var(--cyan)" : "#1e2430")};"></span>`).join("")}
        </div>
        <div style="display:flex;gap:5px;">
          <button class="btn" type="button" data-seed-node="${n.id}" style="height:22px;font-size:10px;">
            ${n.seeding_enabled ? (isZh ? "关闭 P2P 做种" : "Disable Seeding") : (isZh ? "开启 P2P 做种" : "Enable Seeding")}
          </button>
        </div>
      </div>
    `).join("");

    $("fleetAdminList").querySelectorAll("[data-seed-node]").forEach((btn) => {
      btn.onclick = () => {
        pauseAutoTourOnUserAction();
        const nd = state.nodes.find((x) => x.id === btn.dataset.seedNode);
        if (nd) {
          nd.seeding_enabled = !nd.seeding_enabled;
          renderTelemetryAndNodes();
          renderFleetAdmin();
        }
      };
    });
  }

  function renderBatchRuns() {
    const b = state.batches[0];
    $("batchCountBadge").textContent = `${state.batches.length} RUNS`;
    $("batchRunsList").innerHTML = state.batches.map((run) => `
      <div class="field-box" style="margin-bottom:8px;font-family:var(--font-mono);">
        <div style="display:flex;justify-content:space-between;color:var(--accent);font-weight:800;">
          <span>${run.name} (${run.scene})</span>
          <span>SHARDS: ${run.shards.length} GPUS</span>
        </div>
        <div style="font-size:10px;color:var(--text-dim);margin-bottom:4px;">TPL: ${run.prompt_template}</div>
        ${run.shards.map((s) => `
          <div style="margin-top:4px;">
            <div style="display:flex;justify-content:space-between;font-size:10px;">
              <span style="color:var(--text);">${s.shot}</span>
              <span style="color:var(--cyan);">${s.gpu} · ${s.pct}%</span>
            </div>
            <div style="height:5px;background:#151922;margin-top:2px;">
              <div style="height:100%;width:${s.pct}%;background:${s.pct >= 100 ? "var(--accent)" : "var(--cyan)"};"></div>
            </div>
          </div>
        `).join("")}
      </div>
    `).join("");
  }

  function buildReviewMarkdown() {
    const lines = [`# TelaX Studio ABCD Review Export (EP01 · Round 2)`];
    state.reviewItems.forEach((it) => {
      const note = state.lang === "zh" ? it.noteZh : it.noteEn;
      lines.push(`- **${it.shot_id}** [${it.grade}] v${it.version}${it.locked_by_director ? " (DIRECTOR A_LOCKED)" : ""}: ${note}`);
    });
    return lines.join("\n");
  }

  function renderReviewWorkspace() {
    $("reviewPipelineSelect").innerHTML = `<option value="pipe_1">[QA] EP01-CyberRain (Round 2)</option>`;
    $("reviewShotsList").innerHTML = state.reviewItems.map((it) => {
      const note = state.lang === "zh" ? it.noteZh : it.noteEn;
      return `
        <div class="field-box" data-rit="${it.id}" style="margin-bottom:6px;cursor:pointer;border-color:${it.id === state.selectedReviewId ? "var(--accent)" : "var(--border)"};">
          <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-weight:800;font-size:10.5px;">
            <span style="color:var(--accent);">${it.shot_id} · v${it.version}</span>
            <span style="color:${it.locked_by_director ? "var(--cyan)" : "var(--text)"};">[${it.grade}] ${it.locked_by_director ? "LOCKED" : ""}</span>
          </div>
          <div style="font-size:10px;color:var(--text-dim);">${note}</div>
        </div>
      `;
    }).join("");

    $("reviewShotsList").querySelectorAll("[data-rit]").forEach((el) => {
      el.onclick = () => {
        pauseAutoTourOnUserAction();
        state.selectedReviewId = el.dataset.rit;
        renderReviewWorkspace();
      };
    });

    const cur = state.reviewItems.find((x) => x.id === state.selectedReviewId) || state.reviewItems[0];
    $("reviewShotHeader").textContent = `${cur.shot_id} // GRADE: ${cur.grade} · v${cur.version} ${cur.locked_by_director ? "[A_LOCKED]" : ""}`;
    $("reviewNoteInput").value = state.lang === "zh" ? cur.noteZh : cur.noteEn;
    $("chkDirectorLock").checked = cur.locked_by_director;
    $("reviewAgentPreview").textContent = buildReviewMarkdown();
    drawReviewFrameCanvas();
  }

  function submitReviewGrade(explicitGrade) {
    pauseAutoTourOnUserAction();
    const cur = state.reviewItems.find((x) => x.id === state.selectedReviewId);
    if (!cur) return;
    if (cur.locked_by_director && state.role !== "owner" && state.role !== "director") {
      toast(state.lang === "zh"
        ? `[403 FORBIDDEN] ${cur.shot_id} 已被导演定稿锁定 (A_LOCKED)，当前角色 (${state.role.toUpperCase()}) 不可覆盖`
        : `[403 FORBIDDEN] ${cur.shot_id} is DIRECTOR A_LOCKED; role ${state.role.toUpperCase()} cannot overwrite`);
      return;
    }
    if (explicitGrade) cur.grade = explicitGrade;
    if (state.lang === "zh") cur.noteZh = $("reviewNoteInput").value;
    else cur.noteEn = $("reviewNoteInput").value;
    if (state.role === "owner" || state.role === "director") {
      cur.locked_by_director = $("chkDirectorLock").checked;
    }
    cur.version += 1;
    renderTopDomains();
    renderReviewWorkspace();
    toast(`${cur.shot_id} -> [${cur.grade}] v${cur.version}`);
  }

  function triggerSimulatedJobDispatch() {
    pauseAutoTourOnUserAction();
    if (state.dispatchActive) return;
    state.dispatchActive = true;
    state.dispatchProgress = 8;
    const targetName = $("targetNodeSelect").value || "Win-RTX5060Ti-16G";
    $("cliJobStatus").textContent = `DISPATCHED -> ${targetName}`;
    toast(state.lang === "zh" ? `已派发渲染至 ${targetName}` : `Dispatched to ${targetName}`);

    const timer = setInterval(() => {
      state.dispatchProgress = Math.min(100, state.dispatchProgress + 23);
      state.vramHistory.push(Math.min(94, 58 + Math.round(Math.random() * 28)));
      state.vramHistory.shift();
      state.progHistory.push(state.dispatchProgress);
      state.progHistory.shift();
      renderTelemetryAndNodes();

      if (state.dispatchProgress >= 100) {
        clearInterval(timer);
        state.dispatchActive = false;
        const hue = (state.assets.length * 57 + 140) % 360;
        const kind = state.domain === "mesh3d" ? "mesh" : "video";
        const sp = synthesizeProceduralSprite(hue, kind, state.scene.slice(0, 6).toUpperCase());
        const newId = `shot_live_${Date.now().toString().slice(-4)}`;
        state.assets.unshift({
          id: newId,
          name: `${state.scene}_${state.assets.length + 1}.${kind === "mesh" ? "glb" : "mp4"}`,
          scene: state.scene,
          executed_node_id: "Win-RTX5060Ti",
          hue,
          thumb_data: sp.thumbDataUrl,
          scrub_data: sp.scrubDataUrl,
          meta: { kind, scrub_frames: 16, vertex_count: 3002, face_count: 6000 }
        });
        state.selectedAssetId = newId;
        $("cliJobStatus").textContent = `COMPLETED: ${newId} (16-FRAME SPRITE READY)`;
        renderTelemetryAndNodes();
        renderVirtualizedList($("railVirtualViewport"), $("railVirtualSpacer"), $("railVirtualLayer"));
      }
    }, 260);
  }

  function openPairingModal(role) {
    pauseAutoTourOnUserAction();
    state.inviteRole = role || state.inviteRole || "node";
    $("pairModal").classList.add("open");
    document.querySelectorAll("[data-inv-role]").forEach((b) => {
      b.classList.toggle("active", b.dataset.invRole === state.inviteRole);
    });
    const pinFmt = `${state.pairPin.slice(0, 3)}-${state.pairPin.slice(3)}`;
    const url = `https://shezw.github.io/telax/join?h=${encodeURIComponent(state.pairHost)}&p=${state.pairPin}&r=${state.inviteRole}&f=9c4e2a1b`;
    $("pairPinValue").textContent = pinFmt;
    $("pairPagesUrl").value = url;
    $("pairQrContainer").innerHTML = window.pxQrSvg ? window.pxQrSvg(url, 152) : "";
  }

  function animationLoop(now) {
    const tSec = now * 0.001;

    // Auto-tour progression across the real TelaX Studio UI
    if (state.autoPlay) {
      const elapsed = now - state.tourStartedAt;
      const pct = Math.min(100, (elapsed / TOUR_INTERVAL_MS) * 100);
      const bar = $(`tourProg_${state.tourIdx}`);
      if (bar) bar.style.width = `${pct.toFixed(1)}%`;
      if (elapsed >= TOUR_INTERVAL_MS) {
        applyTourStep(state.tourIdx + 1, false);
      }
    }

    // Live procedural rendering on whichever workspace is currently active
    if (state.domain === "pose3d" || state.domain === "mesh3d") {
      if (state.viewport3d && !state.viewport3d.isDragging()) {
        state.viewport3d.nudgeOrbit(0.0045);
      }
    } else if (state.domain === "video" || state.domain === "image" || state.domain === "audio") {
      drawProcedural2DStage(tSec);
    } else if (state.domain === "review" && state.autoPlay) {
      const nextFrame = Math.floor(tSec * 6) % 24;
      if (nextFrame !== state.reviewFrame) {
        state.reviewFrame = nextFrame;
        drawReviewFrameCanvas();
      }
    }

    requestAnimationFrame(animationLoop);
  }

  function bindEvents() {
    $("btnToggleAutoPlay").onclick = () => {
      state.autoPlay = !state.autoPlay;
      state.tourStartedAt = performance.now();
      renderTourBar();
    };

    $("roleSelect").onchange = () => {
      pauseAutoTourOnUserAction();
      state.role = $("roleSelect").value;
      toast(`RBAC -> ${state.role.toUpperCase()}`);
    };

    ["promptInput", "ratioSelect", "resSelect", "quantSelect", "targetNodeSelect"].forEach((id) => {
      $(id).addEventListener("input", () => { pauseAutoTourOnUserAction(); updateCompiledCli(); });
      $(id).addEventListener("change", () => { pauseAutoTourOnUserAction(); updateCompiledCli(); });
    });

    $("meshPresetChips").querySelectorAll(".chip").forEach((c) => {
      c.onclick = () => {
        pauseAutoTourOnUserAction();
        state.meshPreset = c.dataset.preset;
        $("meshPresetChips").querySelectorAll(".chip").forEach((x) => x.classList.toggle("active", x === c));
        if (state.viewport3d) state.viewport3d.setPresetName(state.meshPreset);
        updateCompiledCli();
      };
    });

    $("poseCamChips").querySelectorAll("[data-cam]").forEach((c) => {
      c.onclick = () => {
        pauseAutoTourOnUserAction();
        $("poseCamChips").querySelectorAll("[data-cam]").forEach((x) => x.classList.toggle("active", x === c));
        if (state.viewport3d) state.viewport3d.setCameraPreset(c.dataset.cam);
      };
    });
    $("btnTogglePoseArm").onclick = () => { pauseAutoTourOnUserAction(); state.viewport3d.togglePoseAction(); };
    $("btnToggle3DWire").onclick = () => { pauseAutoTourOnUserAction(); state.viewport3d.toggleWireMode(); };
    $("btnSubmitJob").onclick = triggerSimulatedJobDispatch;
    $("btnCopyCli").onclick = () => {
      if (navigator.clipboard) navigator.clipboard.writeText($("liveCliPre").textContent).catch(() => {});
      toast("CLI COPIED");
    };
    $("btnDryRunCopy").onclick = $("btnCopyCli").onclick;

    $("btnOpenPairModal").onclick = () => openPairingModal("node");
    $("btnClosePairModal").onclick = () => $("pairModal").classList.remove("open");
    document.querySelectorAll("[data-inv-role]").forEach((b) => {
      b.onclick = () => openPairingModal(b.dataset.invRole);
    });
    $("btnCopyPairLink").onclick = () => {
      if (navigator.clipboard) navigator.clipboard.writeText($("pairPagesUrl").value).catch(() => {});
      toast("INVITE URL COPIED");
    };

    $("btnCmdPalette").onclick = () => {
      pauseAutoTourOnUserAction();
      $("cmdModal").classList.add("open");
      $("cmdResultsList").innerHTML = DOMAINS.map((d) => `
        <button class="btn" type="button" data-cmd-dom="${d.key}" style="justify-content:space-between;width:100%;">
          <span>${d.idx} // ${d[state.lang]}</span>
          <span style="color:var(--accent);">${d.key.toUpperCase()}</span>
        </button>
      `).join("");
      $("cmdResultsList").querySelectorAll("[data-cmd-dom]").forEach((b) => {
        b.onclick = () => {
          $("cmdModal").classList.remove("open");
          switchDomain(b.dataset.cmdDom, "", true);
        };
      });
    };
    $("btnCloseCmdModal").onclick = () => $("cmdModal").classList.remove("open");
    $("btnSyncAll").onclick = () => { pauseAutoTourOnUserAction(); renderTelemetryAndNodes(); toast("FLEET SYNCED"); };
    $("btnFreeFleetVram").onclick = () => {
      pauseAutoTourOnUserAction();
      state.vramHistory.push(18);
      state.vramHistory.shift();
      renderTelemetryAndNodes();
      toast("VRAM PURGED");
    };

    $("railVirtualViewport").addEventListener("scroll", () => {
      renderVirtualizedList($("railVirtualViewport"), $("railVirtualSpacer"), $("railVirtualLayer"));
    }, { passive: true });
    $("catVirtualViewport").addEventListener("scroll", () => {
      renderVirtualizedList($("catVirtualViewport"), $("catVirtualSpacer"), $("catVirtualLayer"));
    }, { passive: true });
    $("railSearchInput").oninput = () => {
      renderVirtualizedList($("railVirtualViewport"), $("railVirtualSpacer"), $("railVirtualLayer"));
    };
    $("btnToggle10kBench").onclick = () => {
      pauseAutoTourOnUserAction();
      state.bench10k = !state.bench10k;
      applyStaticTranslations();
      renderVirtualizedList($("catVirtualViewport"), $("catVirtualSpacer"), $("catVirtualLayer"));
    };

    $("btnSendLlm").onclick = () => {
      pauseAutoTourOnUserAction();
      const val = ($("llmPromptInput").value || "").trim();
      if (!val) return;
      $("llmPromptInput").value = "";
      state.llmMessages.push({ role: "user", node: "", zh: val, en: val });
      state.llmMessages.push({
        role: "assistant",
        node: "MacStudio-M3Ultra (Qwen3-32B)",
        zh: `已按「${val}」生成 H3 镜头参数：ratio=16:9, quant=int8, 建议路由至 Win-RTX5060Ti。`,
        en: `Compiled H3 shot spec for "${val}": ratio=16:9, quant=int8 -> routed to Win-RTX5060Ti.`
      });
      renderLlmWorkspace();
    };

    $("btnLaunchBatch").onclick = () => {
      pauseAutoTourOnUserAction();
      const lines = ($("batchFilesInput").value || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      const gpus = ["Win-RTX5060Ti #0", "Linux-4090 #0", "Linux-4090 #1", "Mac-M3Ultra #0"];
      state.batches.unshift({
        id: `bat_${Date.now()}`,
        name: $("batchNameInput").value || "Sharded-Batch",
        scene: "video_swap",
        prompt_template: $("batchTemplateInput").value,
        shards: lines.map((shot, idx) => ({ shot, gpu: gpus[idx % gpus.length], pct: 100 }))
      });
      renderTopDomains();
      renderBatchRuns();
      toast(`SHARDED ${lines.length} SHOTS`);
    };

    document.querySelectorAll("[data-grade]").forEach((b) => {
      b.onclick = () => submitReviewGrade(b.dataset.grade);
    });
    $("btnSaveGrade").onclick = () => submitReviewGrade("");
    $("btnStepPrevFrame").onclick = () => {
      pauseAutoTourOnUserAction();
      state.reviewFrame = (state.reviewFrame - 1 + 24) % 24;
      drawReviewFrameCanvas();
    };
    $("btnStepNextFrame").onclick = () => {
      pauseAutoTourOnUserAction();
      state.reviewFrame = (state.reviewFrame + 1) % 24;
      drawReviewFrameCanvas();
    };
    $("btnExportAgentReport").onclick = () => {
      const md = buildReviewMarkdown();
      $("reviewAgentPreview").textContent = md;
      if (navigator.clipboard) navigator.clipboard.writeText(md).catch(() => {});
      toast("AGENT REPORT COPIED");
    };
  }

  function init(initialLang = "zh") {
    state.lang = initialLang === "en" ? "en" : "zh";
    seedInitialProceduralAssets();
    mountStaticIcons();
    state.viewport3d = window.TelaStage3D.createInteractiveViewport(
      $("stage3dCanvas"),
      () => state.domain,
      pauseAutoTourOnUserAction
    );
    applyStaticTranslations();
    renderTelemetryAndNodes();
    bindEvents();
    applyTourStep(0, true);
    renderVirtualizedList($("railVirtualViewport"), $("railVirtualSpacer"), $("railVirtualLayer"));
    requestAnimationFrame(animationLoop);
  }

  function setLang(lang) {
    state.lang = lang === "en" ? "en" : "zh";
    applyStaticTranslations();
    renderTourBar();
    renderTopDomains();
    renderSubNav();
    renderTelemetryAndNodes();
    if (state.domain === "llm") renderLlmWorkspace();
    if (state.domain === "assets") renderFleetAdmin();
    if (state.domain === "review") renderReviewWorkspace();
    const st = TOUR_STEPS[state.tourIdx];
    const promptTxt = state.lang === "zh" ? st.promptZh : st.promptEn;
    if (promptTxt && $("promptInput")) {
      $("promptInput").value = promptTxt;
      updateCompiledCli();
    }
  }

  function syncPairContext({ host, pin }) {
    if (host) state.pairHost = host;
    if (pin && /^\d{6}$/.test(pin)) state.pairPin = pin;
  }

  window.TelaShowcase = { init, setLang, syncPairContext };
})();
