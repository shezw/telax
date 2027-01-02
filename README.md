<!--
    TelaX Studio
    README.md    2027-01-02
     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/telax
    @author  : shezw
    @email   : hello@shezw.com
-->

# TelaX Studio (`telax` · v2.1.1)

**Multi-Role & Multi-Device AIGC Studio Platform** with strict 3-end separation across **`telax-manager`**, **`telax-node`**, and **`telax-client`**. Every program natively supports **3 distinct spatial skins (`E 矩阵 / Volt Matrix`, `B 清透 / Daylight Air`, `D 玻璃 / Tahoe Spatial Glass`)** and live **Chinese / English (`中文 / EN`)** switching:

1. **`telax-manager` (`:8798`, UDP `:8799`)** — **Studio Governance & Control Plane (System Tray Resident)**: defaults to residing in the **OS System Tray** on launch (closing the console window hides it back to the tray while `:8798` stays online; choosing **Quit / 退出 TelaX Manager** in either the Tray Menu or System Menu Bar cleanly stops both UI and `:8798` daemon). Manages user accounts (each matching **one or multiple identities** plus capability overrides), compute node fleet, OS boot autostart, 6-digit PIN + QR pairing, and public shared resources with **manual per-user 6-level resource ACLs**.
2. **`telax-node` (`:8791` GUI, `:8790` P2P/Dir Ceiling)** — **Compute & Directory Ceiling Workstation**: registers **compute types and quantitative metrics** (`FP16 TFLOPS`, `INT8 TOPS`, `VRAM`, concurrency), **`install_dir`**, **`download_dir`**, and **shared resource directories with local physical `MaxPermission` ceilings** (a read-only shared directory physically rejects deletion or overwrite with `403 NODE_CEILING_BLOCKED` even from `telax-manager` administrators).
3. **`telax-client`** — **Creative Multi-Device Workbench**: supports **account registration & login**, **1-month (30-day) session keep-alive with automatic sliding renewal**, **dynamic RBAC/ACL UI visibility**, structured permission error prompts, zero-decoder 16-frame hover scrubbing, `HTTP 206 Range` P2P playback, sharded multi-GPU batches, and ABCD review pipelines.

---

## 3-End Interface Showcase (Skins `E / B / D` & Bilingual `中文 / EN`)

### 1. `TelaX Manager` — Governance, Multi-Role IAM & Per-User Resource ACLs (`:8798`)

**`Style E · Volt Matrix` (`中文`) — Cluster Overview, 6-Digit Pairing PIN & QR Code, Boot Autostart**
![TelaX Manager — Style E Overview (ZH)](docs/screenshots/telax-manager-overview-e.png)

**`Style B · Daylight Air` (`English`) — Public Resources & Manual Per-User 6-Level ACL Matrix (Capped by Node Physical Ceiling)**
![TelaX Manager — Style B Resource ACL Matrix (EN)](docs/screenshots/telax-manager-acl-b.png)

---

### 2. `TelaX Node` — Compute Metrics & Physical Directory Ceilings (`:8791`)

**`Style E · Volt Matrix` (`中文`) — Compute Types, `FP16 TFLOPS / INT8 TOPS`, `install_dir / download_dir` & Physical `MaxPermission` Locks**
![TelaX Node — Style E Workstation (ZH)](docs/screenshots/telax-node-workstation-e.png)

**`Style D · Tahoe Spatial Glass` (`English`) — Floating Top Dynamic Island & Spatial Glass Workstation Bays**
![TelaX Node — Style D Spatial Glass (EN)](docs/screenshots/telax-node-glass-d.png)

---

### 3. `TelaX Client` — Multi-Device Creative Workbench (3 Spatial Architectures)

**`Style E · Volt Matrix` (`中文`) — 72px Pixel-Keycap Header + 1px Zero-Gap 3-Column Matrix + Live Compiled CLI & GPU Telemetry**
![TelaX Client — Style E Volt Matrix (ZH)](docs/screenshots/telax-client-matrix-e.png)

**`Style B · Daylight Air` (`中文`) — 48px 16-LED Instrument Header + 64px Vertical 3D-Icon Rail + Daylight Viewfinder + Polaroid Contact Sheet**
![TelaX Client — Style B Daylight Air (ZH)](docs/screenshots/telax-client-daylight-b.png)

**`Style D · Tahoe Spatial Glass` (`English`) — Full-Bleed Stage Canvas + Floating Dynamic Island + Glass Parameter Pod + Emerald Spotlight Dock**
![TelaX Client — Style D Tahoe Spatial Glass (EN)](docs/screenshots/telax-client-spatial-d.png)

---

## Spatial Skin & Multilingual Matrix

| Skin ID | Name (`中文 / EN`) | Spatial Architecture & Layering | Supported Apps |
| --- | --- | --- | --- |
| **`e`** | `E 矩阵 / E Matrix` | `#08090B` 1px zero-gap carbon grid, `#C4F82A` volt-lime accent, sharp `2–3px` mechanical frames & keycaps | `telax-manager`, `telax-node`, `telax-client` |
| **`b`** | `B 清透 / B Daylight` | `#F1F6FC` daylight sky backdrop, `#FF5520` tactile orange accent, `48–50px` LED instrument bar + **narrow left vertical icon/bay rail** + frosted white cards | `telax-manager`, `telax-node`, `telax-client` |
| **`d`** | `D 玻璃 / D Glass` | `#05090E` ambient emerald/cyan night backdrop, `#10B981` emerald accent, **floating Z-50/Z-60 top-center Dynamic Island** + `blur(24px)` translucent spatial pods | `telax-manager`, `telax-node`, `telax-client` |

All three applications persist theme (`localStorage.telax_theme`) and language (`localStorage.telax_lang`, `中文 / EN`) and support URL deep-linking (`?theme=e|b|d&lang=zh|en`).

---

## Repository Topology (`git submodule`)

| Repository | Submodule Path | Version | Responsibility |
| --- | --- | --- | --- |
| [`shezw/telax`](https://github.com/shezw/telax) | `/` | `v2.1.0` | Umbrella workspace, `go.work`, 14-target GUI/CLI build matrix, 7-stage multi-binary cluster verifier, UI screenshots, and GitHub Pages personalized installer (`docs/join`) |
| [`shezw/telax-proto`](https://github.com/shezw/telax-proto) | `telax-proto/` | `v2.1.0` | Multi-role RBAC union, password hashing, 30-day session tokens, 6-level `ResourcePerm` lattice, OS boot autostart, QR renderer, and `16 MiB` CAS/Range primitives |
| [`shezw/telax-manager`](https://github.com/shezw/telax-manager) | `telax-manager/` | `v2.1.0` | Dedicated Manager server & embedded Admin UI (`E/B/D` skins + `ZH/EN`): `pgx/v5` PostgreSQL & snapshot persistence, multi-role IAM, per-user public resource ACL matrix, 6-digit PIN + QR pairing, and WS fleet scheduler |
| [`shezw/telax-node`](https://github.com/shezw/telax-node) | `telax-node/` | `v2.1.0` | Dedicated Node daemon & embedded Workstation UI (`E/B/D` skins + `ZH/EN`): compute type/metric registration, `install_dir`/`download_dir`, physical directory `MaxPermission` ceiling server, and `HTTP 206 Range` P2P seeder |
| [`shezw/telax-client`](https://github.com/shezw/telax-client) | `telax-client/` | `v2.1.0` | Dedicated creative client (`Tauri v2`, `E/B/D` skins + `ZH/EN`): account login/registration, 30-day sliding auto-renewal, RBAC-driven visibility & permission error dialogs |

---

## 14-Target Platform Support Matrix

- **Client (`telax-client` — 6 Targets)**: `macOS (x64, arm64)`, `Windows (x64, arm64)`, `Linux (x64, arm64)`
- **Node (`telax-node` — 3 Targets)**: `Windows (x64)`, `macOS (arm64)`, `Linux (x64)`
- **Manager (`telax-manager` — 5 Targets)**: `Windows (x64)`, `macOS (arm64)`, `Linux (x64, arm64, arm32)`

### Build & Live Cluster Verification

```bash
# 1. Cross-compile all 8 Manager & Node static binaries
./scripts/build-matrix.sh

# 2. Package native macOS Desktop GUI DMGs (TelaX Studio, TelaX Manager, TelaX Node)
./scripts/package-client-macos.sh aarch64-apple-darwin macos-arm64

# 3. Run the 7-stage multi-binary E2E cluster verification suite
python3 ./scripts/verify-cluster.py
```
