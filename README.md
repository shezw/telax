<!--
    TelaX Studio
    README.md    2026-12-31
     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/telax
    @author  : shezw
    @email   : hello@shezw.com
-->

# TelaX Studio (`telax` · v1.0.0)

**Multi-Role & Multi-Device AIGC Production Platform** — Studio control plane (PostgreSQL + 5-role RBAC), WebSocket lease-based multi-GPU fleet scheduler, decentralized `16 MiB` chunked LAN P2P model/asset swarm (0-byte Hub Tracker), 4-tier SMB-free media streaming (`faststart` + `HTTP 206 Range` + 16-frame hover-scrub sprite strips + local LRU CAS hardlink export), and cross-platform `72px` pixel-matrix desktop workbench.

## Repository Topology (`git submodule`)

| Repository | Submodule Path | Version | Responsibility |
| --- | --- | --- | --- |
| [`shezw/telax`](https://github.com/shezw/telax) | `/` | `v1.0.0` | Umbrella workspace, `go.work`, 14-target build/CI matrix, live 2-node cluster E2E verifier, and GitHub Pages personalized installer (`docs/join`) |
| [`shezw/telax-proto`](https://github.com/shezw/telax-proto) | `telax-proto/` | `v1.0.0` | Zero-CGO RFC 6455 WebSocket, 5-role RBAC & stream tokens, `${a}..${z}` batch templates, QR renderer, and 64-bit safe `16 MiB` CAS/Range primitives |
| [`shezw/telax-hub`](https://github.com/shezw/telax-hub) | `telax-hub/` | `v1.0.0` | Studio server: `pgx/v5` PostgreSQL & file snapshot repos, 6-digit PIN + QR pairing, WS node scheduler with lease failover, UDP `:8789` discovery, and zero-disk `HTTP 206 Range` media gateway |
| [`shezw/telax-node`](https://github.com/shezw/telax-node) | `telax-node/` | `v1.0.0` | Worker daemon: CUDA/MPS hardware probe, per-GPU VRAM residency state machine, capability packs, `ffmpeg`/`ffprobe` WebP/JPEG 16-frame scrub derivatives, incremental `FSWatcher`, and `HTTP 206 Range` P2P seeder |
| [`shezw/telax-client`](https://github.com/shezw/telax-client) | `telax-client/` | `v1.0.0` | 9-domain `72px` pixel-keycap workbench, 16-frame hover-scrubbing virtualized catalog, zero-bloat 3D Pose/Mesh viewports, ABCD review with Director `A_LOCKED`, Tauri v2 Rust CAS/UDP host, and Aster `.astp` drop-in track |

## 14-Target Platform Support Matrix

- **Client (`telax-client` — 6 Targets)**: `macOS (x64, arm64)`, `Windows (x64, arm64)`, `Linux (x64, arm64)` (Tauri v2 primary + [Aster `.astp` shadow-verified](docs/aster-shadow-report.md) at `29 KiB` / `6.94 MiB` peak heap / `0` exceptions)
- **Node (`telax-node` — 3 Targets)**: `Windows (x64)`, `macOS (arm64)`, `Linux (x64)`
- **Server (`telax-hub` — 5 Targets)**: `Windows (x64)`, `macOS (arm64)`, `Linux (x64, arm64, arm32)`

## Build, Verify & Run

```sh
git clone --recurse-submodules https://github.com/shezw/telax.git
cd telax

# 1. Cross-compile all 5 Hub targets (incl. linux/arm32) and 3 Node targets
./scripts/build-matrix.sh

# 2. Run the automated 6-stage multi-process live cluster E2E verification
python3 ./scripts/verify-cluster.py

# 3. Start TelaX Studio Hub serving the 9-domain workbench UI
./dist/telax-hub-macos-arm64 serve --addr 0.0.0.0:8788 --ui-dir ./telax-client/ui
```

## Personalized Onboarding & One-Line Installers

- **GitHub Pages Personalized Bootstrap**: `https://shezw.github.io/telax/join?h=<hub_ip:port>&p=<6_digit_pin>&r=<node|client>&f=<tls_thumbprint>`
- **POSIX (`macOS` / `Linux`)**: `curl -fsSL https://shezw.github.io/telax/install.sh | sh -s -- --role node --pair-url "<PAIR_URI>"`
- **Windows (`PowerShell`)**: `irm https://shezw.github.io/telax/install.ps1 -OutFile install.ps1; .\install.ps1 -Role node -PairUrl "<PAIR_URI>"`
