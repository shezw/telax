#!/usr/bin/env bash
# TelaX Studio
# scripts/sign-and-notarize-macos.sh    2026-12-31
#
# @link    : https://github.com/shezw/telax
# @author  : shezw
# @email   : hello@shezw.com

set -euo pipefail

MODE="${1:-app}" # "app" <app_dir> OR "dmg" <dmg_path>
TARGET_PATH="${2:?target path required}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENTITLEMENTS="${ROOT_DIR}/scripts/macos-entitlements.plist"

# Auto-detect Developer ID Application certificate if APPLE_SIGNING_IDENTITY is unset
SIGN_ID="${APPLE_SIGNING_IDENTITY:-}"
if [[ -z "${SIGN_ID}" ]]; then
  SIGN_ID="$(security find-identity -v -p codesigning 2>/dev/null | sed -n 's/.*"\(Developer ID Application:[^"]*\)".*/\1/p' | head -n 1 || true)"
fi

if [[ "${MODE}" == "app" ]]; then
  if [[ -n "${SIGN_ID}" ]]; then
    echo "[MACOS-SIGN] Signing ${TARGET_PATH} with Developer ID: ${SIGN_ID}"
    for bin in "${TARGET_PATH}/Contents/MacOS/"*; do
      [[ -f "${bin}" ]] || continue
      codesign --force --options runtime --timestamp --entitlements "${ENTITLEMENTS}" --sign "${SIGN_ID}" "${bin}"
    done
    codesign --force --deep --options runtime --timestamp --entitlements "${ENTITLEMENTS}" --sign "${SIGN_ID}" "${TARGET_PATH}"
  else
    echo "[MACOS-SIGN] No Developer ID Application identity present; applying ad-hoc signature to ${TARGET_PATH}"
    codesign --force --deep --sign - "${TARGET_PATH}"
  fi
  exit 0
fi

if [[ "${MODE}" == "dmg" ]]; then
  if [[ -z "${SIGN_ID}" ]]; then
    echo "[MACOS-NOTARIZE] Skipping Apple Notarization (no Developer ID Application certificate configured yet)."
    exit 0
  fi

  echo "[MACOS-SIGN] Signing DMG ${TARGET_PATH} with ${SIGN_ID}..."
  codesign --force --timestamp --sign "${SIGN_ID}" "${TARGET_PATH}"

  # Mode A (Recommended for CI & Local): App Store Connect API Key (.p8)
  if [[ -n "${APPLE_API_KEY_ID:-}" && -n "${APPLE_API_ISSUER_ID:-}" ]]; then
    KEY_FILE="${APPLE_API_KEY_PATH:-}"
    CLEAN_TEMP_KEY=0
    if [[ -z "${KEY_FILE}" && -n "${APPLE_API_KEY_P8:-}" ]]; then
      KEY_FILE="$(mktemp -t AuthKey.XXXXXX.p8)"
      printf '%s\n' "${APPLE_API_KEY_P8}" > "${KEY_FILE}"
      CLEAN_TEMP_KEY=1
    fi
    if [[ -f "${KEY_FILE}" ]]; then
      echo "[MACOS-NOTARIZE] Submitting ${TARGET_PATH} via App Store Connect API Key (${APPLE_API_KEY_ID})..."
      xcrun notarytool submit "${TARGET_PATH}" \
        --key "${KEY_FILE}" \
        --key-id "${APPLE_API_KEY_ID}" \
        --issuer "${APPLE_API_ISSUER_ID}" \
        --wait
      [[ "${CLEAN_TEMP_KEY}" -eq 1 ]] && rm -f "${KEY_FILE}"
      xcrun stapler staple "${TARGET_PATH}"
      xcrun stapler validate "${TARGET_PATH}"
      echo "[MACOS-NOTARIZE] Stapled & validated ${TARGET_PATH}"
      exit 0
    fi
  fi

  # Mode B: Keychain profile stored via `xcrun notarytool store-credentials`
  if [[ -n "${APPLE_NOTARY_PROFILE:-}" ]]; then
    echo "[MACOS-NOTARIZE] Submitting ${TARGET_PATH} via Keychain profile ${APPLE_NOTARY_PROFILE}..."
    xcrun notarytool submit "${TARGET_PATH}" --keychain-profile "${APPLE_NOTARY_PROFILE}" --wait
    xcrun stapler staple "${TARGET_PATH}"
    xcrun stapler validate "${TARGET_PATH}"
    exit 0
  fi

  # Mode C: Apple ID + Team ID + App-Specific Password
  if [[ -n "${APPLE_ID:-}" && -n "${APPLE_APP_SPECIFIC_PASSWORD:-}" ]]; then
    TEAM_ID="${APPLE_TEAM_ID:-53CSGFA936}"
    echo "[MACOS-NOTARIZE] Submitting ${TARGET_PATH} via Apple ID (${APPLE_ID}, Team ${TEAM_ID})..."
    xcrun notarytool submit "${TARGET_PATH}" \
      --apple-id "${APPLE_ID}" \
      --team-id "${TEAM_ID}" \
      --password "${APPLE_APP_SPECIFIC_PASSWORD}" \
      --wait
    xcrun stapler staple "${TARGET_PATH}"
    xcrun stapler validate "${TARGET_PATH}"
    exit 0
  fi

  echo "[MACOS-NOTARIZE] DMG signed with Developer ID, but notarization credentials not set; skipping notarytool."
fi
