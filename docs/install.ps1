# TelaX Studio
# docs/install.ps1    2026-12-31
#
# @link    : https://github.com/shezw/telax
# @author  : shezw
# @email   : hello@shezw.com

param(
    [string]$Role = "node",
    [string]$Arch = "windows-x64",
    [string]$PairUrl = ""
)

$ErrorActionPreference = "Stop"
$CdnBase = if ($env:TELAX_CDN_BASE) { $env:TELAX_CDN_BASE } else { "https://shezw.github.io/telax/dl" }
$ReleaseBase = if ($env:TELAX_RELEASE_BASE) { $env:TELAX_RELEASE_BASE } else { "https://github.com/shezw/telax/releases/latest/download" }
$InstallDir = Join-Path $env:LOCALAPPDATA "TelaX\bin"
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null

if ($Role -eq "hub") { $Role = "manager" }
$Ext = if ($Role -eq "client") { "msi" } else { "exe" }
$Artifact = "telax-$Role-$Arch.$Ext"
$DestPath = Join-Path $InstallDir "telax-$Role.$Ext"

try {
    Write-Host "[TelaX] Downloading $Artifact via Pages CDN ($CdnBase)..."
    Invoke-WebRequest -Uri "$CdnBase/$Artifact" -OutFile $DestPath -TimeoutSec 30
} catch {
    Write-Host "[TelaX] CDN fallback -> GitHub Release ($ReleaseBase)..."
    Invoke-WebRequest -Uri "$ReleaseBase/$Artifact" -OutFile $DestPath
}

if ($PairUrl -ne "" -and $Role -eq "node") {
    Write-Host "[TelaX] Pairing worker node with Studio Hub..."
    & $DestPath join --pair-url $PairUrl
}
