# TelaX Studio
# scripts/package-client-windows.ps1    2026-12-31
#
# @link    : https://github.com/shezw/telax
# @author  : shezw
# @email   : hello@shezw.com

param(
    [string]$RustTarget = "x86_64-pc-windows-msvc",
    [string]$Label = "windows-x64",
    [string]$WixArch = "x64"
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $PSScriptRoot
$TauriDir = Join-Path $RootDir "telax-client\src-tauri"
$OutDir = Join-Path $RootDir "dist"
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

Write-Host "[CLIENT-WINDOWS] Compiling telax-client ($RustTarget)..."
Push-Location $TauriDir
cargo build --release --target $RustTarget
if ($LASTEXITCODE -ne 0) {
    Pop-Location
    throw "cargo build failed for $RustTarget"
}
Pop-Location

$ExePath = Join-Path $TauriDir "target\$RustTarget\release\telax-client.exe"
$IcoPath = Join-Path $TauriDir "icons\icon.ico"
if (-not (Test-Path $ExePath)) {
    throw "Compiled executable missing at $ExePath"
}

# Use WiX v3.14.1 (supports both x64 and arm64 MSI targets)
$WixZip = Join-Path $env:TEMP "wix314-binaries.zip"
$WixBin = Join-Path $env:TEMP "wix314-bin"
if (-not (Test-Path (Join-Path $WixBin "candle.exe"))) {
    Write-Host "[CLIENT-WINDOWS] Fetching WiX v3.14.1 binaries..."
    Invoke-WebRequest -Uri "https://github.com/wixtoolset/wix3/releases/download/wix3141rtm/wix314-binaries.zip" -OutFile $WixZip
    New-Item -ItemType Directory -Force -Path $WixBin | Out-Null
    Expand-Archive -Path $WixZip -DestinationPath $WixBin -Force
}

$StageDir = Join-Path $env:TEMP "telax-msi-$Label"
if (Test-Path $StageDir) { Remove-Item -Recurse -Force $StageDir }
New-Item -ItemType Directory -Force -Path $StageDir | Out-Null

$WxsPath = Join-Path $StageDir "telax-client.wxs"
$WixObjPath = Join-Path $StageDir "telax-client.wixobj"
$OutMsi = Join-Path $OutDir "telax-client-$Label.msi"

$WxsXml = @"
<?xml version="1.0" encoding="UTF-8"?>
<Wix xmlns="http://schemas.microsoft.com/wix/2006/wi">
  <Product Id="*"
           Name="TelaX Studio"
           Language="1033"
           Version="1.0.0.0"
           Manufacturer="TelaX Studio"
           UpgradeCode="7B4C9E2A-51D4-4E8B-9A31-6C20F18E1001">
    <Package InstallerVersion="500" Compressed="yes" InstallScope="perMachine" />
    <MajorUpgrade DowngradeErrorMessage="A newer version of TelaX Studio is already installed." />
    <MediaTemplate EmbedCab="yes" />
    <Icon Id="ProductIcon" SourceFile="$IcoPath" />
    <Property Id="ARPPRODUCTICON" Value="ProductIcon" />

    <Directory Id="TARGETDIR" Name="SourceDir">
      <Directory Id="ProgramFiles64Folder">
        <Directory Id="INSTALLFOLDER" Name="TelaX Studio" />
      </Directory>
      <Directory Id="ProgramMenuFolder">
        <Directory Id="ApplicationProgramsFolder" Name="TelaX Studio" />
      </Directory>
    </Directory>

    <DirectoryRef Id="INSTALLFOLDER">
      <Component Id="MainExecutable" Guid="9D3A1F84-62C1-4B7E-8A12-3F50D29C1002">
        <File Id="TelaXClientEXE" Name="telax-client.exe" Source="$ExePath" KeyPath="yes" />
        <RegistryKey Root="HKCR" Key="telax-pair">
          <RegistryValue Type="string" Value="URL:TelaX Studio Pairing Protocol" />
          <RegistryValue Name="URL Protocol" Type="string" Value="" />
          <RegistryKey Key="DefaultIcon">
            <RegistryValue Type="string" Value="&quot;[INSTALLFOLDER]telax-client.exe&quot;,0" />
          </RegistryKey>
          <RegistryKey Key="shell\open\command">
            <RegistryValue Type="string" Value="&quot;[INSTALLFOLDER]telax-client.exe&quot; &quot;%1&quot;" />
          </RegistryKey>
        </RegistryKey>
      </Component>
    </DirectoryRef>

    <DirectoryRef Id="ApplicationProgramsFolder">
      <Component Id="ApplicationShortcut" Guid="4E2B8C19-39A5-4F1D-9B73-8A41E30D1003">
        <Shortcut Id="StartMenuShortcut"
                  Name="TelaX Studio"
                  Description="TelaX Studio Multi-Device AIGC Workbench"
                  Target="[INSTALLFOLDER]telax-client.exe"
                  WorkingDirectory="INSTALLFOLDER"
                  Icon="ProductIcon" />
        <RemoveFolder Id="CleanUpShortCut" Directory="ApplicationProgramsFolder" On="uninstall" />
        <RegistryValue Root="HKCU" Key="Software\TelaXStudio" Name="installed" Type="integer" Value="1" KeyPath="yes" />
      </Component>
    </DirectoryRef>

    <Feature Id="ProductFeature" Title="TelaX Studio" Level="1">
      <ComponentRef Id="MainExecutable" />
      <ComponentRef Id="ApplicationShortcut" />
    </Feature>
  </Product>
</Wix>
"@

Set-Content -Path $WxsPath -Value $WxsXml -Encoding UTF8

& (Join-Path $WixBin "candle.exe") -nologo -arch $WixArch -out $WixObjPath $WxsPath
if ($LASTEXITCODE -ne 0) { throw "WiX candle.exe failed for $Label" }

& (Join-Path $WixBin "light.exe") -nologo -sval -spdb -out $OutMsi $WixObjPath
if ($LASTEXITCODE -ne 0) { throw "WiX light.exe failed for $Label" }

Write-Host "[OK] Built $OutMsi"
Get-Item $OutMsi | Select-Object FullName, Length
