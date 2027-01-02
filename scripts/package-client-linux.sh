#!/usr/bin/env bash
# TelaX Studio
# scripts/package-client-linux.sh    2026-12-31
#
# @link    : https://github.com/shezw/telax
# @author  : shezw
# @email   : hello@shezw.com

set -euo pipefail

RUST_TARGET="${1:-x86_64-unknown-linux-gnu}"
LABEL="${2:-linux-x64}"
APPIMAGE_ARCH="${3:-x86_64}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TAURI_DIR="${ROOT_DIR}/telax-client/src-tauri"
OUT_DIR="${ROOT_DIR}/dist"
mkdir -p "${OUT_DIR}"

echo "[LINUX] Compiling native Tauri desktop host (${RUST_TARGET})..."
(
  cd "${TAURI_DIR}"
  cargo build --release --target "${RUST_TARGET}"
)

HOST_BIN="${TAURI_DIR}/target/${RUST_TARGET}/release/telax-client"
ICON_PATH="${TAURI_DIR}/icons/128x128@2x.png"
[[ -f "${ICON_PATH}" ]] || ICON_PATH="${TAURI_DIR}/icons/icon.png"

TOOL_STAGE="$(mktemp -d)"
trap 'rm -rf "${TOOL_STAGE}"' EXIT
TOOL_BIN="${TOOL_STAGE}/appimagetool-${APPIMAGE_ARCH}.AppImage"
curl -fsSL "https://github.com/AppImage/appimagetool/releases/download/continuous/appimagetool-${APPIMAGE_ARCH}.AppImage" -o "${TOOL_BIN}"
chmod +x "${TOOL_BIN}"

build_appimage() {
  local desktop_name="$1"
  local bin_id="$2"
  local out_file="$3"
  local daemon_src="${4:-}"
  local daemon_dst="${5:-}"
  local headless_sub="${6:-}"

  local stage_dir="${TOOL_STAGE}/stage-${bin_id}"
  local appdir="${stage_dir}/AppDir"
  mkdir -p "${appdir}/usr/bin" "${appdir}/usr/share/applications" "${appdir}/usr/share/icons/hicolor/256x256/apps"

  cp "${HOST_BIN}" "${appdir}/usr/bin/${bin_id}"
  chmod 755 "${appdir}/usr/bin/${bin_id}"
  strip "${appdir}/usr/bin/${bin_id}" 2>/dev/null || true

  if [[ -n "${daemon_src}" && -f "${daemon_src}" ]]; then
    cp "${daemon_src}" "${appdir}/usr/bin/${daemon_dst}"
    chmod 755 "${appdir}/usr/bin/${daemon_dst}"
  fi

  cp "${ICON_PATH}" "${appdir}/${bin_id}.png"
  cp "${ICON_PATH}" "${appdir}/.DirIcon"
  cp "${ICON_PATH}" "${appdir}/usr/share/icons/hicolor/256x256/apps/${bin_id}.png"

  if [[ -n "${daemon_dst}" ]]; then
    cat > "${appdir}/AppRun" <<EOF
#!/usr/bin/env sh
HERE="\$(dirname "\$(readlink -f "\${0}")")"
export PATH="\${HERE}/usr/bin:\${PATH}"
for arg in "\$@"; do
  if [ "\$arg" = "--headless" ]; then
    exec "\${HERE}/usr/bin/${daemon_dst}" ${headless_sub} --headless
  fi
done
exec "\${HERE}/usr/bin/${bin_id}" "\$@"
EOF
  else
    cat > "${appdir}/AppRun" <<EOF
#!/usr/bin/env sh
HERE="\$(dirname "\$(readlink -f "\${0}")")"
export PATH="\${HERE}/usr/bin:\${PATH}"
exec "\${HERE}/usr/bin/${bin_id}" "\$@"
EOF
  fi
  chmod 755 "${appdir}/AppRun"

  cat > "${appdir}/${bin_id}.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=${desktop_name}
Comment=${desktop_name} Multi-Device AIGC Platform
Exec=${bin_id} %u
Icon=${bin_id}
Terminal=false
Categories=Graphics;AudioVideo;Development;
MimeType=x-scheme-handler/telax-pair;
EOF
  cp "${appdir}/${bin_id}.desktop" "${appdir}/usr/share/applications/${bin_id}.desktop"

  local out_path="${OUT_DIR}/${out_file}"
  rm -f "${out_path}"
  ARCH="${APPIMAGE_ARCH}" "${TOOL_BIN}" --appimage-extract-and-run --no-appstream "${appdir}" "${out_path}"
  chmod +x "${out_path}"
  echo "[OK] Built ${out_path}"
  ls -lh "${out_path}"
}

# 1. Always package TelaX Studio Client AppImage
build_appimage "TelaX Studio" "telax-client" "telax-client-${LABEL}.AppImage"

# 2. Also package GUI AppImages for Manager (x64 & arm64) and Node (x64)
GOARCH_VAL="amd64"
[[ "${LABEL}" == "linux-arm64" ]] && GOARCH_VAL="arm64"

if command -v go >/dev/null 2>&1; then
  if [[ ! -f "${OUT_DIR}/telax-manager-${LABEL}" ]]; then
    (cd "${ROOT_DIR}/telax-manager" && CGO_ENABLED=0 GOOS=linux GOARCH="${GOARCH_VAL}" go build -trimpath -ldflags="-s -w" -o "${OUT_DIR}/telax-manager-${LABEL}" ./cmd/telax-manager)
  fi
  build_appimage "TelaX Manager" "telax-manager-gui" "telax-manager-${LABEL}.AppImage" "${OUT_DIR}/telax-manager-${LABEL}" "telax-manager-daemon" "serve"

  if [[ "${LABEL}" == "linux-x64" ]]; then
    if [[ ! -f "${OUT_DIR}/telax-node-linux-x64" ]]; then
      (cd "${ROOT_DIR}/telax-node" && CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -trimpath -ldflags="-s -w" -o "${OUT_DIR}/telax-node-linux-x64" ./cmd/telax-node)
    fi
    build_appimage "TelaX Node" "telax-node-gui" "telax-node-linux-x64.AppImage" "${OUT_DIR}/telax-node-linux-x64" "telax-node-daemon" "daemon"
  fi
fi
