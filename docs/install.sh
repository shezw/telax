#!/usr/bin/env sh
# TelaX Studio
# docs/install.sh    2026-12-31
#
# @link    : https://github.com/shezw/telax
# @author  : shezw
# @email   : hello@shezw.com

set -eu

ROLE="node"
TARGET=""
PAIR_URL=""
CDN_BASE="${TELAX_CDN_BASE:-https://shezw.github.io/telax/dl}"
RELEASE_BASE="${TELAX_RELEASE_BASE:-https://github.com/shezw/telax/releases/latest/download}"
INSTALL_DIR="${TELAX_INSTALL_DIR:-$HOME/.telax/bin}"

while [ "$#" -gt 0 ]; do
  case "$1" in
    --role) ROLE="$2"; shift 2 ;;
    --target) TARGET="$2"; shift 2 ;;
    --pair-url) PAIR_URL="$2"; shift 2 ;;
    *) echo "Unknown flag: $1" >&2; exit 2 ;;
  esac
done

if [ -z "${TARGET}" ]; then
  OS_RAW="$(uname -s)"
  ARCH_RAW="$(uname -m)"
  case "${OS_RAW}" in
    Darwin) OS_NAME="macos" ;;
    Linux)  OS_NAME="linux" ;;
    *) echo "Unsupported POSIX OS: ${OS_RAW}" >&2; exit 1 ;;
  esac
  case "${ARCH_RAW}" in
    x86_64|amd64) ARCH_NAME="x64" ;;
    arm64|aarch64) ARCH_NAME="arm64" ;;
    armv7l|armv7|armhf) ARCH_NAME="arm32" ;;
    *) echo "Unsupported CPU arch: ${ARCH_RAW}" >&2; exit 1 ;;
  esac
  TARGET="${OS_NAME}-${ARCH_NAME}"
fi

if [ "${ROLE}" = "hub" ]; then
  ROLE="manager"
fi

BIN_NAME="telax-${ROLE}"
ARTIFACT="telax-${ROLE}-${TARGET}"
mkdir -p "${INSTALL_DIR}"

echo "[TelaX] Downloading ${ARTIFACT} via Pages CDN (${CDN_BASE})..."
if ! curl -fL --retry 2 --connect-timeout 8 "${CDN_BASE}/${ARTIFACT}" -o "${INSTALL_DIR}/${BIN_NAME}"; then
  echo "[TelaX] CDN unavailable, falling back to GitHub Release (${RELEASE_BASE})..."
  curl -fL --retry 3 --retry-delay 2 "${RELEASE_BASE}/${ARTIFACT}" -o "${INSTALL_DIR}/${BIN_NAME}"
fi
chmod +x "${INSTALL_DIR}/${BIN_NAME}"
echo "[TelaX] Installed ${INSTALL_DIR}/${BIN_NAME}"

if [ -n "${PAIR_URL}" ] && [ "${ROLE}" = "node" ]; then
  echo "[TelaX] Starting auto-pairing with Studio Hub..."
  exec "${INSTALL_DIR}/${BIN_NAME}" join --pair-url "${PAIR_URL}"
fi
