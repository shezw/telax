<!--
    TelaX Studio
    docs/aster-shadow-report.md    2026-12-31
     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/telax
    @author  : shezw
    @email   : hello@shezw.com
-->

# TelaX Studio · Aster `.astp` 备选替换轨实机影子核验报告

## 1. 实测基线与结果（`PASS · 0 JS Exceptions`）

- **打包产物**：`dist/telax-client.astp`（由 `Aster-web3d/tools/pack.py` 生成，总包体积 **`29 KiB`**）
- **运行引擎**：`Aster-web3d/build-xjs/runtime/aster_document`（纯 C11 自研 `XJS` 引擎 + HTML5/CSS/内联 SVG 树）
- **实测输出指标**：
  - `status`: **`ok`**
  - `exceptions`: **`0`**（`pixel_icons.js`、`host_bridge.js`、`stage3d.js`、`app.js` 全量脚本零异常执行完成）
  - 挂载节点：顶栏 **`13` 个 `56px` 像素键帽** 与首屏 **`29` 个 `16×16` `<svg class="px-ic">` 像素图标** 完整渲染进 DOM（`DOM length: 39,030 chars`）
  - `heap_peak`: **`7,279,745` bytes (`6.94 MiB`)** —— 直接落入 Aster 最严苛的 **`8 MiB` (`8,388,608` bytes)** 受限预算线以内！
  - `process_peak_rss`: **`14,139,392` bytes (`13.48 MiB`)**（对比桌面 WebKit/Chromium 低 10×～50×）

## 2. 推给 Aster 主线跟进的桌面全面替换清单

由于 `telax-client` 已通过 `window.TelaHost`（`ui/host_bridge.js`）完成宿主完全解耦，且 `ui/stage3d.js` 采用零依赖 Canvas 2D 透视投影消除了 600KB `Three.js` 包袱，后续从 Tauri v2 切换至纯 Aster 桌面端仅需在 Aster 路线图中对齐以下 3 项桌面宿主能力：

1. **Windows 桌面全功能宿主（`Win32 / Windows x64 & arm64`）**：补齐与 macOS/Linux 对齐的窗口宿主、高分屏 DPI 连续缩放、Windows 中文 IME 候选框定位、系统剪贴板图像读取及原生文件拖入/拖出（`IDropTarget` / `IDropSource`）。
2. **`<video>` HTTP 206 Range 硬解与 `1/24s` 精确单帧步进**：在桌面宿主将 `media.h` 模块化媒体 ABI 对接 VideoToolbox (macOS) / MediaFoundation或D3D11VA (Windows) / VAAPI (Linux)，通过 `DirectTextureLayer` 支持 `09 审查` 区的 `currentTime ± 1/24` 逐帧核验。
3. **`window.aster.studio` 桌面 C11 宿主扩展挂载**：在桌面 Profile 下绑定 `discoverLanHubs`（UDP `:8789`）、`consumePairingPayload`（`telax-pair://`）、`cacheGetOrPrefetch`（20GB 本地 CAS）与 `exportHardlinkOrCopy`（`link()` / `CreateHardLinkW`）。
