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
SIGN_HELPER="${ROOT_DIR}/scripts/sign-and-notarize-macos.sh"
chmod +x "${SIGN_HELPER}"
mkdir -p "${OUT_DIR}"

echo "[MACOS] Compiling native Tauri desktop host (${RUST_TARGET})..."
(
  cd "${TAURI_DIR}"
  cargo build --release --target "${RUST_TARGET}"
)

HOST_BIN="${TAURI_DIR}/target/${RUST_TARGET}/release/telax-client"
ICNS_PATH="${TAURI_DIR}/icons/icon.icns"

build_macos_dmg_bundle() {
  local app_display_name="$1"
  local bundle_id="$2"
  local main_exec_name="$3"
  local out_dmg_name="$4"
  local daemon_src="${5:-}"
  local daemon_dst_name="${6:-}"
  local register_url_scheme="${7:-no}"

  local stage_root
  stage_root="$(mktemp -d)"
  local dmg_root="${stage_root}/dmg"
  local app_dir="${dmg_root}/${app_display_name}.app"
  mkdir -p "${app_dir}/Contents/MacOS" "${app_dir}/Contents/Resources"

  cp "${HOST_BIN}" "${app_dir}/Contents/MacOS/${main_exec_name}"
  chmod 755 "${app_dir}/Contents/MacOS/${main_exec_name}"

  if [[ -n "${daemon_src}" && -f "${daemon_src}" ]]; then
    cp "${daemon_src}" "${app_dir}/Contents/MacOS/${daemon_dst_name}"
    chmod 755 "${app_dir}/Contents/MacOS/${daemon_dst_name}"
  fi

  if [[ -f "${ICNS_PATH}" ]]; then
    cp "${ICNS_PATH}" "${app_dir}/Contents/Resources/icon.icns"
  fi

  local url_types_xml=""
  if [[ "${register_url_scheme}" == "yes" ]]; then
    url_types_xml='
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
  </array>'
  fi

  cat > "${app_dir}/Contents/Info.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key>
  <string>zh_CN</string>
  <key>CFBundleDisplayName</key>
  <string>${app_display_name}</string>
  <key>CFBundleExecutable</key>
  <string>${main_exec_name}</string>
  <key>CFBundleIconFile</key>
  <string>icon</string>
  <key>CFBundleIdentifier</key>
  <string>${bundle_id}</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundleName</key>
  <string>${app_display_name}</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleShortVersionString</key>
  <string>2.0.0</string>
  <key>CFBundleVersion</key>
  <string>2.0.0</string>
  <key>LSMinimumSystemVersion</key>
  <string>11.0</string>
  <key>NSHighResolutionCapable</key>
  <true/>
  <key>NSAppTransportSecurity</key>
  <dict>
    <key>NSAllowsArbitraryLoads</key>
    <true/>
    <key>NSAllowsLocalNetworking</key>
    <true/>
  </dict>${url_types_xml}
</dict>
</plist>
EOF

  "${SIGN_HELPER}" app "${app_dir}"
  ln -s /Applications "${dmg_root}/Applications"

  local out_dmg="${OUT_DIR}/${out_dmg_name}"
  rm -f "${out_dmg}"
  hdiutil create \
    -volname "${app_display_name}" \
    -srcfolder "${dmg_root}" \
    -ov \
    -format UDZO \
    "${out_dmg}"

  "${SIGN_HELPER}" dmg "${out_dmg}"
  rm -rf "${stage_root}"
  echo "[OK] Built ${out_dmg}"
  ls -lh "${out_dmg}"
}

# 1. Always package TelaX Studio Desktop Client DMG
build_macos_dmg_bundle \
  "TelaX Studio" \
  "com.shezw.telax.studio" \
  "telax-client" \
  "telax-client-${LABEL}.dmg" \
  "" "" "yes"

# 2. On macos-arm64, also package zero-CLI native GUI DMGs for TelaX Manager & TelaX Node
if [[ "${LABEL}" == "macos-arm64" ]]; then
  if [[ ! -f "${OUT_DIR}/telax-manager-macos-arm64" || ! -f "${OUT_DIR}/telax-node-macos-arm64" ]]; then
    echo "[MACOS] Building Go Manager & Node daemons for macos-arm64..."
    (cd "${ROOT_DIR}/telax-manager" && CGO_ENABLED=0 GOOS=darwin GOARCH=arm64 go build -trimpath -ldflags="-s -w" -o "${OUT_DIR}/telax-manager-macos-arm64" ./cmd/telax-manager)
    (cd "${ROOT_DIR}/telax-node" && CGO_ENABLED=0 GOOS=darwin GOARCH=arm64 go build -trimpath -ldflags="-s -w" -o "${OUT_DIR}/telax-node-macos-arm64" ./cmd/telax-node)
  fi

  build_macos_dmg_bundle \
    "TelaX Manager" \
    "com.shezw.telax.manager" \
    "telax-manager-app" \
    "telax-manager-macos-arm64.dmg" \
    "${OUT_DIR}/telax-manager-macos-arm64" \
    "telax-manager-daemon" \
    "no"

  build_macos_dmg_bundle \
    "TelaX Node" \
    "com.shezw.telax.node" \
    "telax-node-app" \
    "telax-node-macos-arm64.dmg" \
    "${OUT_DIR}/telax-node-macos-arm64" \
    "telax-node-daemon" \
    "yes"
fi
