<!--
    TelaX Studio
    README.md    2027-01-01
     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/telax
    @author  : shezw
    @email   : hello@shezw.com
-->

# TelaX Studio (`telax` · v2.0.0)

**Multi-Role & Multi-Device AIGC Studio Platform** with strict 3-end separation across **`telax-manager`**, **`telax-node`**, and **`telax-client`**:

1. **`telax-manager` (`:8798`, UDP `:8799`)**: Dedicated Studio Governance & Control Plane — manages user accounts (each matching **one or multiple identities** plus fine-grained capability overrides), compute node fleet, and public shared resources with **manual per-user 6-level resource ACLs**.
2. **`telax-node` (`:8791` GUI, `:8790` P2P/Dir Ceiling)**: Dedicated Compute & Storage Workstation — registers **compute types and quantitative metrics** (`FP16 TFLOPS`, `INT8 TOPS`, `VRAM`, concurrency), **`install_dir`**, **`download_dir`**, and **shared resource directories with local physical `MaxPermission` ceilings** (e.g., a read-only shared directory physically rejects deletion or overwrite even from `telax-manager` administrators).
3. **`telax-client`**: Dedicated Creative Workbench — supports **account registration & login**, **1-month (30-day) session keep-alive with automatic sliding renewal**, **dynamic RBAC/ACL UI visibility**, structured permission error prompts, and 3 spatial layouts (`Style E` / `Style B` / `Style D`).

## Repository Topology (`git submodule`)

| Repository | Submodule Path | Version | Responsibility |
| --- | --- | --- | --- |
| [`shezw/telax`](https://github.com/shezw/telax) | `/` | `v2.0.0` | Umbrella workspace, `go.work`, 14-target GUI/CLI build matrix, 7-stage multi-binary cluster verifier, and GitHub Pages personalized installer (`docs/join`) |
| [`shezw/telax-proto`](https://github.com/shezw/telax-proto) | `telax-proto/` | `v2.0.0` | Multi-role RBAC union, password hashing, 30-day session tokens, 6-level `ResourcePerm` lattice, OS boot autostart, QR renderer, and `16 MiB` CAS/Range primitives |
| [`shezw/telax-manager`](https://github.com/shezw/telax-manager) | `telax-manager/` | `v2.0.0` | Dedicated Manager server & embedded Admin UI: `pgx/v5` PostgreSQL & snapshot persistence, multi-role IAM, per-user public resource ACL matrix, 6-digit PIN + QR pairing, and WS fleet scheduler |
| [`shezw/telax-node`](https://github.com/shezw/telax-node) | `telax-node/` | `v2.0.0` | Dedicated Node daemon & embedded Workstation UI: compute type/metric registration, `install_dir`/`download_dir`, physical directory `MaxPermission` ceiling server, and `HTTP 206 Range` P2P seeder |
| [`shezw/telax-client`](https://github.com/shezw/telax-client) | `telax-client/` | `v2.0.0` | Dedicated creative client (Tauri v2): account login/registration, 30-day sliding auto-renewal, RBAC-driven visibility & permission error dialogs across Style E/B/D |

## 14-Target Platform Support Matrix

- **Client (`telax-client` — 6 Targets)**: `macOS (x64, arm64)`, `Windows (x64, arm64)`, `Linux (x64, arm64)`
- **Node (`telax-node` — 3 Targets)**: `Windows (x64)`, `macOS (arm64)`, `Linux (x64)`
- **Manager (`telax-manager` — 5 Targets)**: `Windows (x64)`, `macOS (arm64)`, `Linux (x64, arm64, arm32)`
