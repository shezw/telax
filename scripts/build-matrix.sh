#!/usr/bin/env bash
# TelaX Studio
# scripts/build-matrix.sh    2027-01-01
#
# @link    : https://github.com/shezw/telax
# @author  : shezw
# @email   : hello@shezw.com

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT_DIR="${ROOT_DIR}/dist"
mkdir -p "${OUT_DIR}"
rm -f "${OUT_DIR}"/telax-hub-*

build_go_target() {
  local comp="$1"
  local mod_dir="$2"
  local pkg="$3"
  local label="$4"
  local goos="$5"
  local goarch="$6"
  local goarm="${7:-}"
  local ext=""
  if [[ "${goos}" == "windows" ]]; then
    ext=".exe"
  fi
  local out_bin="${OUT_DIR}/telax-${comp}-${label}${ext}"
  echo "[BUILD] telax-${comp} -> ${label} (${goos}/${goarch}${goarm:+/v${goarm}})"
  (
    cd "${mod_dir}"
    CGO_ENABLED=0 GOOS="${goos}" GOARCH="${goarch}" GOARM="${goarm}" \
      go build -trimpath -ldflags="-s -w" -o "${out_bin}" "${pkg}"
  )
}

# 1. Manager Server — 5 Targets (win x64, mac arm64, linux x64, linux arm64, linux arm32)
build_go_target "manager" "${ROOT_DIR}/telax-manager" "./cmd/telax-manager" "windows-x64" "windows" "amd64"
build_go_target "manager" "${ROOT_DIR}/telax-manager" "./cmd/telax-manager" "macos-arm64" "darwin"  "arm64"
build_go_target "manager" "${ROOT_DIR}/telax-manager" "./cmd/telax-manager" "linux-x64"   "linux"   "amd64"
build_go_target "manager" "${ROOT_DIR}/telax-manager" "./cmd/telax-manager" "linux-arm64" "linux"   "arm64"
build_go_target "manager" "${ROOT_DIR}/telax-manager" "./cmd/telax-manager" "linux-arm32" "linux"   "arm" "7"

# 2. Worker Node — 3 Targets (win x64, mac arm64, linux x64)
build_go_target "node" "${ROOT_DIR}/telax-node" "./cmd/telax-node" "windows-x64" "windows" "amd64"
build_go_target "node" "${ROOT_DIR}/telax-node" "./cmd/telax-node" "macos-arm64" "darwin"  "arm64"
build_go_target "node" "${ROOT_DIR}/telax-node" "./cmd/telax-node" "linux-x64"   "linux"   "amd64"

echo "[OK] Built 8 cross-platform static Go binaries in ${OUT_DIR}:"
ls -lh "${OUT_DIR}"
