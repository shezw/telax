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

# TelaX Studio (`telax`)

**Multi-Role & Multi-Device AIGC Production Platform** — Studio control plane, capability-aware multi-GPU fleet scheduler, decentralized `16 MiB` chunked LAN P2P model/asset swarm, 4-tier SMB-free media streaming, and cross-platform pixel-matrix desktop workbench.

## Repository Topology (`git submodule`)

| Repository | Path | Responsibility |
| --- | --- | --- |
| [`shezw/telax`](https://github.com/shezw/telax) | `/` | Umbrella workspace, `go.work`, cross-platform build matrix, and GitHub Pages personalized installer (`docs/join`) |
| [`shezw/telax-proto`](https://github.com/shezw/telax-proto) | `telax-proto/` | Zero-CGO wire protocol, 6-digit pairing URL codec, QR renderer, and 64-bit safe `16 MiB` CAS/Range primitives |
| [`shezw/telax-hub`](https://github.com/shezw/telax-hub) | `telax-hub/` | Studio server: PostgreSQL RBAC & catalog, 6-digit PIN + QR pairing, GPU fleet scheduler, and 0-byte P2P Blob Tracker |
| [`shezw/telax-node`](https://github.com/shezw/telax-node) | `telax-node/` | Compute worker daemon: per-GPU VRAM residency state machine, capability packs, and `HTTP 206 Range` P2P seeder |
| [`shezw/telax-client`](https://github.com/shezw/telax-client) | `telax-client/` | `72px` pixel-keycap workbench UI, `window.TelaHost` bridge, Tauri v2 desktop shell, and Aster `.astp` drop-in compatibility |

## 14-Target Platform Support Matrix

- **Client (`telax-client` — 6 Targets)**: `macOS (x64, arm64)`, `Windows (x64, arm64)`, `Linux (x64, arm64)`
- **Node (`telax-node` — 3 Targets)**: `Windows (x64)`, `macOS (arm64)`, `Linux (x64)`
- **Server (`telax-hub` — 5 Targets)**: `Windows (x64)`, `macOS (arm64)`, `Linux (x64, arm64, arm32)`

## Clone & Build

```sh
git clone --recurse-submodules https://github.com/shezw/telax.git
cd telax

# Cross-compile all 5 Hub targets (incl. linux/arm32) and 3 Node targets
./scripts/build-matrix.sh

# Generate an onboarding QR code, 6-digit PIN, and personalized GitHub Pages link
go run ./telax-hub/cmd/telax-hub invite --host 192.168.100.10:8788 --role node
```

## Personalized Onboarding Page

Hosted statically via GitHub Pages from `docs/join/`:
`https://shezw.github.io/telax/join?h=<hub_ip:port>&p=<6_digit_pin>&r=<node|client>&f=<tls_thumbprint>`
