/*
    TelaX Studio
    docs/stage3d.js    2026-12-31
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

  function currentThemePalette() {
    const th = document.documentElement.dataset.theme || "e";
    if (th === "b") {
      return {
        th,
        bgTop: "#f9fbff",
        bgBot: "#e9f0f8",
        grid: "rgba(2, 132, 199, 0.16)",
        accent: "#ff5520",
        cyan: "#0284c7",
        joint: "#0f172a",
        hudBg: "rgba(255, 255, 255, 0.88)",
        hudBorder: "rgba(15, 23, 42, 0.14)",
        meshBase: 222
      };
    }
    if (th === "d") {
      return {
        th,
        bgTop: "#071019",
        bgBot: "#04080d",
        grid: "rgba(16, 185, 129, 0.20)",
        accent: "#10b981",
        cyan: "#38bdf8",
        joint: "#f1f5f9",
        hudBg: "rgba(12, 22, 34, 0.76)",
        hudBorder: "rgba(148, 163, 184, 0.24)",
        meshBase: 24
      };
    }
    return {
      th: "e",
      bgTop: "#07080a",
      bgBot: "#07080a",
      grid: "rgba(196, 248, 42, 0.16)",
      accent: "#c4f82a",
      cyan: "#38bdf8",
      joint: "#eef1f6",
      hudBg: "rgba(11, 13, 16, 0.88)",
      hudBorder: "#262b36",
      meshBase: 20
    };
  }

  function projectPoint(p, yaw, pitch, dist, cx, cy, fovScale) {
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    const x1 = p[0] * cosY - p[2] * sinY;
    const z1 = p[0] * sinY + p[2] * cosY;
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch);
    const y2 = p[1] * cosP - z1 * sinP;
    const z2 = p[1] * sinP + z1 * cosP + dist;
    const zSafe = Math.max(0.25, z2);
    const s = fovScale / zSafe;
    return [cx + x1 * s, cy - y2 * s, zSafe];
  }

  function createInteractiveViewport(canvas, modeGetter, onUserInteract) {
    let yaw = 0.56;
    let pitch = 0.22;
    let dist = 4.1;
    let dragging = false;
    let lastX = 0, lastY = 0;
    let armLift = 0.55;
    let wireMode = "shaded_wire";
    let presetName = "char_6k";

    canvas.addEventListener("mousedown", (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      if (onUserInteract) onUserInteract();
    });
    window.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      yaw += (e.clientX - lastX) * 0.012;
      pitch = Math.max(-1.05, Math.min(1.05, pitch + (e.clientY - lastY) * 0.01));
      lastX = e.clientX;
      lastY = e.clientY;
      draw();
    });
    window.addEventListener("mouseup", () => { dragging = false; });
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      dist = Math.max(2.2, Math.min(8.2, dist + e.deltaY * 0.004));
      if (onUserInteract) onUserInteract();
      draw();
    }, { passive: false });

    function drawFloorGrid(ctx, w, h, scale, pal) {
      const cx = w * 0.48, cy = h * 0.58;
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 1;
      for (let i = -4; i <= 4; i++) {
        const a = projectPoint([i * 0.48, -1.02, -1.92], yaw, pitch, dist, cx, cy, scale);
        const b = projectPoint([i * 0.48, -1.02, 1.92], yaw, pitch, dist, cx, cy, scale);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();

        const c = projectPoint([-1.92, -1.02, i * 0.48], yaw, pitch, dist, cx, cy, scale);
        const d = projectPoint([1.92, -1.02, i * 0.48], yaw, pitch, dist, cx, cy, scale);
        ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.stroke();
      }
    }

    function drawPoseRig(ctx, w, h, scale, tSec, pal) {
      const cx = w * 0.48, cy = h * 0.54;
      const dyn = Math.sin(tSec * 2.1) * 0.12;
      const joints = {
        pelvis: [0, -0.08, 0],
        spine: [0, 0.20, 0.02],
        chest: [0, 0.46, 0.03],
        head: [0, 0.84, 0.05],
        lShoulder: [-0.34, 0.44, 0],
        rShoulder: [0.34, 0.44, 0],
        lElbow: [-0.52, 0.24 + armLift * 0.2, 0.14],
        rElbow: [0.50, 0.30 + armLift * 0.25, -0.08],
        lHand: [-0.66, 0.16 + armLift * 0.48 + dyn, 0.28],
        rHand: [0.68, 0.42 + armLift * 0.42 - dyn, -0.18],
        lHip: [-0.18, -0.10, 0],
        rHip: [0.18, -0.10, 0],
        lKnee: [-0.22, -0.56, 0.12],
        rKnee: [0.22, -0.56, -0.09],
        lFoot: [-0.24, -1.02, 0.16],
        rFoot: [0.24, -1.02, -0.12]
      };
      const bones = [
        ["pelvis", "spine"], ["spine", "chest"], ["chest", "head"],
        ["chest", "lShoulder"], ["lShoulder", "lElbow"], ["lElbow", "lHand"],
        ["chest", "rShoulder"], ["rShoulder", "rElbow"], ["rElbow", "rHand"],
        ["pelvis", "lHip"], ["lHip", "lKnee"], ["lKnee", "lFoot"],
        ["pelvis", "rHip"], ["rHip", "rKnee"], ["rKnee", "rFoot"]
      ];
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      bones.forEach(([k1, k2]) => {
        const p1 = projectPoint(joints[k1], yaw, pitch, dist, cx, cy, scale);
        const p2 = projectPoint(joints[k2], yaw, pitch, dist, cx, cy, scale);
        ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
      });
      Object.keys(joints).forEach((k) => {
        const p = projectPoint(joints[k], yaw, pitch, dist, cx, cy, scale);
        ctx.fillStyle = k === "head" ? pal.cyan : (k.includes("Hand") ? pal.accent : pal.joint);
        const r = k === "head" ? 8 : 3.5;
        ctx.fillRect(Math.round(p[0] - r), Math.round(p[1] - r), r * 2, r * 2);
      });

      const hudW = 112, hudH = 68, hx = w - hudW - 10, hy = 30;
      ctx.fillStyle = pal.hudBg;
      ctx.fillRect(hx, hy, hudW, hudH);
      ctx.strokeStyle = pal.hudBorder;
      ctx.lineWidth = 1;
      ctx.strokeRect(hx, hy, hudW, hudH);
      ctx.fillStyle = pal.cyan;
      ctx.font = "700 9.5px monospace";
      ctx.fillText("CAM.DEPTH_PASS", hx + 6, hy + 13);
      ctx.strokeStyle = pal.cyan;
      ctx.strokeRect(hx + 34, hy + 20, 44, 40);
      ctx.fillStyle = pal.th === "b" ? "rgba(2, 132, 199, 0.22)" : "rgba(56, 189, 248, 0.35)";
      ctx.fillRect(hx + 48, hy + 25, 16, 30);
    }

    function drawLowPolyMesh(ctx, w, h, scale, pal) {
      const cx = w * 0.42, cy = h * 0.54;
      const verts = [
        [0, 0.96, 0],
        [-0.36, 0.68, 0.34], [0.36, 0.68, 0.34], [0.36, 0.68, -0.34], [-0.36, 0.68, -0.34],
        [-0.64, 0.22, 0.48], [0.64, 0.22, 0.48], [0.64, 0.22, -0.48], [-0.64, 0.22, -0.48],
        [-0.46, -0.36, 0.38], [0.46, -0.36, 0.38], [0.46, -0.36, -0.38], [-0.46, -0.36, -0.38],
        [-0.28, -0.96, 0.24], [0.28, -0.96, 0.24], [0.28, -0.96, -0.24], [-0.28, -0.96, -0.24]
      ];
      const quads = [
        [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 8, 4], [4, 8, 5, 1],
        [5, 9, 10, 6], [6, 10, 11, 7], [7, 11, 12, 8], [8, 12, 9, 5],
        [9, 13, 14, 10], [10, 14, 15, 11], [11, 15, 16, 12], [12, 16, 13, 9]
      ];
      const tris = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1]];
      const proj = verts.map((v) => projectPoint(v, yaw, pitch, dist, cx, cy, scale));

      const faces = [
        ...tris.map((f, i) => ({ pts: f.map((k) => proj[k]), step: i * 6 })),
        ...quads.map((f, i) => ({ pts: f.map((k) => proj[k]), step: (i * 5) % 26 }))
      ].sort((a, b) => {
        const za = a.pts.reduce((s, p) => s + p[2], 0) / a.pts.length;
        const zb = b.pts.reduce((s, p) => s + p[2], 0) / b.pts.length;
        return zb - za;
      });

      faces.forEach((face) => {
        ctx.beginPath();
        face.pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])));
        ctx.closePath();
        if (wireMode !== "wire_only") {
          if (pal.th === "b") {
            const v = 224 + face.step;
            ctx.fillStyle = `rgba(${v}, ${Math.min(255, v + 5)}, ${Math.min(255, v + 11)}, 0.92)`;
          } else {
            const s = pal.meshBase + face.step;
            ctx.fillStyle = `rgba(${s}, ${s + 14}, ${s + 24}, 0.9)`;
          }
          ctx.fill();
        }
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      });

      const uvW = Math.min(128, Math.floor(w * 0.28));
      const uvH = uvW;
      const ux = w - uvW - 12, uy = Math.max(30, Math.floor((h - uvH) * 0.5));
      ctx.fillStyle = pal.hudBg;
      ctx.fillRect(ux, uy, uvW, uvH);
      ctx.strokeStyle = pal.hudBorder;
      ctx.strokeRect(ux, uy, uvW, uvH);
      ctx.fillStyle = pal.cyan;
      ctx.font = "700 9px monospace";
      ctx.fillText("UV.2048_WEBP", ux + 5, uy + 12);
      const cells = pal.th === "b"
        ? [
            [8, 18, 42, 42, "rgba(2,132,199,0.12)", "#0284c7"],
            [56, 18, 58, 34, "rgba(255,85,32,0.12)", "#ff5520"],
            [8, 66, 52, 48, "rgba(99,102,241,0.12)", "#6366f1"],
            [66, 58, 48, 56, "rgba(22,163,74,0.12)", "#16a34a"]
          ]
        : [
            [8, 18, 42, 42, "#1e293b", "#38bdf8"],
            [56, 18, 58, 34, "#1f2e1c", pal.accent],
            [8, 66, 52, 48, "#292136", "#a78bfa"],
            [66, 58, 48, 56, "#182830", "#22c55e"]
          ];
      const sc = uvW / 124;
      cells.forEach(([cx0, cy0, cw, ch, bg, fg]) => {
        ctx.fillStyle = bg;
        ctx.fillRect(ux + cx0 * sc, uy + cy0 * sc, cw * sc, ch * sc);
        ctx.strokeStyle = fg;
        ctx.strokeRect(ux + cx0 * sc, uy + cy0 * sc, cw * sc, ch * sc);
      });
    }

    function draw(tSec = performance.now() * 0.001) {
      if (!canvas || !canvas.parentElement) return;
      const pal = currentThemePalette();
      const rect = canvas.parentElement.getBoundingClientRect();
      const pad = pal.th === "d" ? 0 : (pal.th === "b" ? 4 : 14);
      const w = Math.max(260, Math.floor(rect.width - pad));
      const h = Math.max(190, Math.floor(rect.height - pad));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const ctx = canvas.getContext("2d");
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, pal.bgTop);
      bg.addColorStop(1, pal.bgBot);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const scale = Math.min(w, h) * (pal.th === "d" ? 0.68 : 0.84);
      drawFloorGrid(ctx, w, h, scale, pal);
      const mode = modeGetter();
      if (mode === "pose3d") {
        drawPoseRig(ctx, w, h, scale, tSec, pal);
      } else {
        drawLowPolyMesh(ctx, w, h, scale, pal);
      }
      if (pal.th !== "d") {
        ctx.fillStyle = pal.accent;
        ctx.font = "700 10.5px monospace";
        const trisLabel = presetName === "prop_3k" ? "3,000" : (presetName === "hero_12k" ? "12,000" : "6,000");
        ctx.fillText(
          mode === "pose3d"
            ? `3D POSE DIRECTOR // YAW ${(yaw * 57.3).toFixed(0)}deg · LMB DRAG · WHEEL ZOOM`
            : `LOW-POLY QUAD MESH // ${trisLabel} TRIS · ${wireMode.toUpperCase()}`,
          10, 18
        );
      }
    }

    return {
      draw,
      isDragging: () => dragging,
      nudgeOrbit(dyaw) {
        if (!dragging) {
          yaw += dyaw;
          draw();
        }
      },
      setPresetName(name) {
        presetName = name;
        draw();
      },
      setCameraPreset(preset) {
        if (preset === "front") { yaw = 0; pitch = 0.14; }
        else if (preset === "three_quarter") { yaw = 0.62; pitch = 0.24; }
        else if (preset === "low_hero") { yaw = 0.36; pitch = -0.30; }
        else if (preset === "top") { yaw = 0.08; pitch = 0.96; }
        draw();
      },
      togglePoseAction() {
        armLift = armLift > 0.6 ? 0.15 : 0.95;
        draw();
      },
      toggleWireMode() {
        wireMode = wireMode === "shaded_wire" ? "wire_only" : "shaded_wire";
        draw();
      }
    };
  }

  window.TelaStage3D = { createInteractiveViewport };
})();
