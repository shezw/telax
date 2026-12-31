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

echo "[CLIENT-LINUX] Compiling telax-client (${RUST_TARGET})..."
(
  cd "${TAURI_DIR}"
  cargo build --release --target "${RUST_TARGET}"
)

BIN_PATH="${TAURI_DIR}/target/${RUST_TARGET}/release/telax-client"
ICON_PATH="${TAURI_DIR}/icons/128x128@2x.png"
if [[ ! -f "${ICON_PATH}" ]]; then
  ICON_PATH="${TAURI_DIR}/icons/icon.png"
fi

STAGE_ROOT="$(mktemp -d)"
trap 'rm -rf "${STAGE_ROOT}"' EXIT

APPDIR="${STAGE_ROOT}/TelaXStudio.AppDir"
mkdir -p "${APPDIR}/usr/bin" "${APPDIR}/usr/share/applications" "${APPDIR}/usr/share/icons/hicolor/256x256/apps"

cp "${BIN_PATH}" "${APPDIR}/usr/bin/telax-client"
chmod 755 "${APPDIR}/usr/bin/telax-client"
strip "${APPDIR}/usr/bin/telax-client" 2>/dev/null || true

cp "${ICON_PATH}" "${APPDIR}/telax-client.png"
cp "${ICON_PATH}" "${APPDIR}/.DirIcon"
cp "${ICON_PATH}" "${APPDIR}/usr/share/icons/hicolor/256x256/apps/telax-client.png"

cat > "${APPDIR}/AppRun" <<'EOF'
#!/usr/bin/env sh
HERE="$(dirname "$(readlink -f "${0}")")"
export PATH="${HERE}/usr/bin:${PATH}"
exec "${HERE}/usr/bin/telax-client" "$@"
EOF
chmod 755 "${APPDIR}/AppRun"

cat > "${APPDIR}/telax-client.desktop" <<'EOF'
[Desktop Entry]
Type=Application
Name=TelaX Studio
Comment=TelaX Studio Multi-Device AIGC Workbench
Exec=telax-client %u
Icon=telax-client
Terminal=false
Categories=Graphics;AudioVideo;Development;
MimeType=x-scheme-handler/telax-pair;
EOF
cp "${APPDIR}/telax-client.desktop" "${APPDIR}/usr/share/applications/telax-client.desktop"

TOOL_BIN="${STAGE_ROOT}/appimagetool-${APPIMAGE_ARCH}.AppImage"
curl -fsSL "https://github.com/AppImage/appimagetool/releases/download/continuous/appimagetool-${APPIMAGE_ARCH}.AppImage" -o "${TOOL_BIN}"
chmod +x "${TOOL_BIN}"

OUT_APPIMAGE="${OUT_DIR}/telax-client-${LABEL}.AppImage"
rm -f "${OUT_APPIMAGE}"
ARCH="${APPIMAGE_ARCH}" "${TOOL_BIN}" --appimage-extract-and-run --no-appstream "${APPDIR}" "${OUT_APPIMAGE}"
chmod +x "${OUT_APPIMAGE}"

echo "[OK] Built ${OUT_APPIMAGE}"
ls -lh "${OUT_APPIMAGE}"
