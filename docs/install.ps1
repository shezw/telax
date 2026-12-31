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
$ReleaseBase = if ($env:TELAX_RELEASE_BASE) { $env:TELAX_RELEASE_BASE } else { "https://github.com/shezw/telax/releases/latest/download" }
$InstallDir = Join-Path $env:LOCALAPPDATA "TelaX\bin"
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null

$Ext = if ($Role -eq "client") { "msi" } else { "exe" }
$Artifact = "telax-$Role-$Arch.$Ext"
$DestPath = Join-Path $InstallDir "telax-$Role.$Ext"

Write-Host "[TelaX] Downloading $Artifact..."
Invoke-WebRequest -Uri "$ReleaseBase/$Artifact" -OutFile $DestPath

if ($PairUrl -ne "" -and $Role -eq "node") {
    Write-Host "[TelaX] Pairing worker node with Studio Hub..."
    & $DestPath join --pair-url $PairUrl
}
