#!/usr/bin/env bash
# TelaX Studio
# scripts/package-client-macos.sh    2026-12-31
#
# @link    : https://github.com/shezw/telax
# @author  : shezw
# @email   : hello@shezw.com

set -euo pipefail

RUST_TARGET="${1:-aarch64-apple-darwin}"
LABEL="${2:-macos-arm64}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TAURI_DIR="${ROOT_DIR}/telax-client/src-tauri"
OUT_DIR="${ROOT_DIR}/dist"
mkdir -p "${OUT_DIR}"

echo "[CLIENT-MACOS] Compiling telax-client (${RUST_TARGET})..."
(
  cd "${TAURI_DIR}"
  cargo build --release --target "${RUST_TARGET}"
)

BIN_PATH="${TAURI_DIR}/target/${RUST_TARGET}/release/telax-client"
ICNS_PATH="${TAURI_DIR}/icons/icon.icns"

STAGE_ROOT="$(mktemp -d)"
trap 'rm -rf "${STAGE_ROOT}"' EXIT

DMG_ROOT="${STAGE_ROOT}/dmg"
APP_DIR="${DMG_ROOT}/TelaX Studio.app"
mkdir -p "${APP_DIR}/Contents/MacOS" "${APP_DIR}/Contents/Resources"

cp "${BIN_PATH}" "${APP_DIR}/Contents/MacOS/telax-client"
chmod 755 "${APP_DIR}/Contents/MacOS/telax-client"
if [[ -f "${ICNS_PATH}" ]]; then
  cp "${ICNS_PATH}" "${APP_DIR}/Contents/Resources/icon.icns"
fi

cat > "${APP_DIR}/Contents/Info.plist" <<'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key>
  <string>en</string>
  <key>CFBundleDisplayName</key>
  <string>TelaX Studio</string>
  <key>CFBundleExecutable</key>
  <string>telax-client</string>
  <key>CFBundleIconFile</key>
  <string>icon</string>
  <key>CFBundleIdentifier</key>
  <string>com.shezw.telax.studio</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundleName</key>
  <string>TelaX Studio</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleShortVersionString</key>
  <string>1.0.0</string>
  <key>CFBundleVersion</key>
  <string>1.0.0</string>
  <key>LSMinimumSystemVersion</key>
  <string>11.0</string>
  <key>NSHighResolutionCapable</key>
  <true/>
  <key>CFBundleURLTypes</key>
  <array>
    <dict>
      <key>CFBundleURLName</key>
      <string>TelaX Studio Pairing Protocol</string>
      <key>CFBundleURLSchemes</key>
      <array>
        <string>telax-pair</string>
      </array>
    </dict>
  </array>
</dict>
</plist>
EOF

codesign --force --deep --sign - "${APP_DIR}"
ln -s /Applications "${DMG_ROOT}/Applications"

OUT_DMG="${OUT_DIR}/telax-client-${LABEL}.dmg"
rm -f "${OUT_DMG}"
hdiutil create \
  -volname "TelaX Studio" \
  -srcfolder "${DMG_ROOT}" \
  -ov \
  -format UDZO \
  "${OUT_DMG}"

echo "[OK] Built ${OUT_DMG}"
ls -lh "${OUT_DMG}"
