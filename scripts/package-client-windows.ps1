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

Write-Host "[WINDOWS] Compiling native Tauri desktop host ($RustTarget)..."
Push-Location $TauriDir
cargo build --release --target $RustTarget
if ($LASTEXITCODE -ne 0) {
    Pop-Location
    throw "cargo build failed for $RustTarget"
}
Pop-Location

$HostExe = Join-Path $TauriDir "target\$RustTarget\release\telax-client.exe"
$IcoPath = Join-Path $TauriDir "icons\icon.ico"
if (-not (Test-Path $HostExe)) {
    throw "Compiled executable missing at $HostExe"
}

$WixZip = Join-Path $env:TEMP "wix314-binaries.zip"
$WixBin = Join-Path $env:TEMP "wix314-bin"
if (-not (Test-Path (Join-Path $WixBin "candle.exe"))) {
    Write-Host "[WINDOWS] Fetching WiX v3.14.1 binaries..."
    Invoke-WebRequest -Uri "https://github.com/wixtoolset/wix3/releases/download/wix3141rtm/wix314-binaries.zip" -OutFile $WixZip
    New-Item -ItemType Directory -Force -Path $WixBin | Out-Null
    Expand-Archive -Path $WixZip -DestinationPath $WixBin -Force
}

function Build-TelaXMsi {
    param(
        [string]$ProductName,
        [string]$UpgradeGuid,
        [string]$CompGuid,
        [string]$ShortcutGuid,
        [string]$MainExeName,
        [string]$OutMsiName,
        [string]$DaemonSrcPath = "",
        [string]$DaemonDstName = "",
        [bool]$RegisterProtocol = $false
    )

    $StageDir = Join-Path $env:TEMP "telax-msi-$OutMsiName"
    if (Test-Path $StageDir) { Remove-Item -Recurse -Force $StageDir }
    New-Item -ItemType Directory -Force -Path $StageDir | Out-Null

    $DaemonXml = ""
    if ($DaemonSrcPath -ne "" -and (Test-Path $DaemonSrcPath)) {
        $DaemonXml = "<File Id=`"DaemonEXE`" Name=`"$DaemonDstName`" Source=`"$DaemonSrcPath`" />"
    }

    $ProtoXml = ""
    if ($RegisterProtocol) {
        $ProtoXml = @"
        <RegistryKey Root="HKCR" Key="telax-pair">
          <RegistryValue Type="string" Value="URL:TelaX Studio Pairing Protocol" />
          <RegistryValue Name="URL Protocol" Type="string" Value="" />
          <RegistryKey Key="DefaultIcon">
            <RegistryValue Type="string" Value="&quot;[INSTALLFOLDER]$MainExeName&quot;,0" />
          </RegistryKey>
          <RegistryKey Key="shell\open\command">
            <RegistryValue Type="string" Value="&quot;[INSTALLFOLDER]$MainExeName&quot; &quot;%1&quot;" />
          </RegistryKey>
        </RegistryKey>
"@
    }

    $RegSlug = ($ProductName -replace '\s+', '')
    $WxsPath = Join-Path $StageDir "installer.wxs"
    $WixObjPath = Join-Path $StageDir "installer.wixobj"
    $OutMsi = Join-Path $OutDir $OutMsiName

    $WxsXml = @"
<?xml version="1.0" encoding="UTF-8"?>
<Wix xmlns="http://schemas.microsoft.com/wix/2006/wi">
  <Product Id="*"
           Name="$ProductName"
           Language="1033"
           Version="2.0.0.0"
           Manufacturer="TelaX Studio"
           UpgradeCode="$UpgradeGuid">
    <Package InstallerVersion="500" Compressed="yes" InstallScope="perMachine" />
    <MajorUpgrade DowngradeErrorMessage="A newer version of $ProductName is already installed." />
    <MediaTemplate EmbedCab="yes" />
    <Icon Id="ProductIcon" SourceFile="$IcoPath" />
    <Property Id="ARPPRODUCTICON" Value="ProductIcon" />

    <Directory Id="TARGETDIR" Name="SourceDir">
      <Directory Id="ProgramFiles64Folder">
        <Directory Id="INSTALLFOLDER" Name="$ProductName" />
      </Directory>
      <Directory Id="ProgramMenuFolder">
        <Directory Id="ApplicationProgramsFolder" Name="$ProductName" />
      </Directory>
      <Directory Id="DesktopFolder" Name="Desktop" />
    </Directory>

    <DirectoryRef Id="INSTALLFOLDER">
      <Component Id="MainExecutable" Guid="$CompGuid">
        <File Id="PrimaryEXE" Name="$MainExeName" Source="$HostExe" KeyPath="yes" />
        $DaemonXml
        $ProtoXml
      </Component>
    </DirectoryRef>

    <DirectoryRef Id="ApplicationProgramsFolder">
      <Component Id="ApplicationShortcut" Guid="$ShortcutGuid">
        <Shortcut Id="StartMenuShortcut"
                  Name="$ProductName"
                  Description="$ProductName Desktop Console"
                  Target="[INSTALLFOLDER]$MainExeName"
                  WorkingDirectory="INSTALLFOLDER"
                  Icon="ProductIcon" />
        <Shortcut Id="DesktopShortcut"
                  Directory="DesktopFolder"
                  Name="$ProductName"
                  Description="$ProductName Desktop Console"
                  Target="[INSTALLFOLDER]$MainExeName"
                  WorkingDirectory="INSTALLFOLDER"
                  Icon="ProductIcon" />
        <RemoveFolder Id="CleanUpShortCut" Directory="ApplicationProgramsFolder" On="uninstall" />
        <RegistryValue Root="HKCU" Key="Software\$RegSlug" Name="installed" Type="integer" Value="1" KeyPath="yes" />
      </Component>
    </DirectoryRef>

    <Feature Id="ProductFeature" Title="$ProductName" Level="1">
      <ComponentRef Id="MainExecutable" />
      <ComponentRef Id="ApplicationShortcut" />
    </Feature>
  </Product>
</Wix>
"@

    Set-Content -Path $WxsPath -Value $WxsXml -Encoding UTF8

    & (Join-Path $WixBin "candle.exe") -nologo -arch $WixArch -out $WixObjPath $WxsPath
    if ($LASTEXITCODE -ne 0) { throw "WiX candle.exe failed for $OutMsiName" }

    & (Join-Path $WixBin "light.exe") -nologo -sval -spdb -out $OutMsi $WixObjPath
    if ($LASTEXITCODE -ne 0) { throw "WiX light.exe failed for $OutMsiName" }

    Write-Host "[OK] Built $OutMsi"
    Get-Item $OutMsi | Select-Object FullName, Length
}

# 1. Always package TelaX Studio Client MSI
Build-TelaXMsi `
    -ProductName "TelaX Studio" `
    -UpgradeGuid "7B4C9E2A-51D4-4E8B-9A31-6C20F18E1001" `
    -CompGuid "9D3A1F84-62C1-4B7E-8A12-3F50D29C1002" `
    -ShortcutGuid "4E2B8C19-39A5-4F1D-9B73-8A41E30D1003" `
    -MainExeName "telax-client.exe" `
    -OutMsiName "telax-client-$Label.msi" `
    -RegisterProtocol $true

# 2. On windows-x64, also package zero-CLI Desktop MSI installers for TelaX Manager & TelaX Node
if ($Label -eq "windows-x64" -and (Get-Command go -ErrorAction SilentlyContinue)) {
    $ManagerDaemon = Join-Path $OutDir "telax-manager-windows-x64.exe"
    $NodeDaemon = Join-Path $OutDir "telax-node-windows-x64.exe"
    if (-not (Test-Path $ManagerDaemon)) {
        Push-Location (Join-Path $RootDir "telax-manager")
        $env:CGO_ENABLED = "0"; $env:GOOS = "windows"; $env:GOARCH = "amd64"
        go build -trimpath -ldflags="-s -w" -o $ManagerDaemon ./cmd/telax-manager
        Pop-Location
    }
    if (-not (Test-Path $NodeDaemon)) {
        Push-Location (Join-Path $RootDir "telax-node")
        $env:CGO_ENABLED = "0"; $env:GOOS = "windows"; $env:GOARCH = "amd64"
        go build -trimpath -ldflags="-s -w" -o $NodeDaemon ./cmd/telax-node
        Pop-Location
    }

    Build-TelaXMsi `
        -ProductName "TelaX Manager" `
        -UpgradeGuid "7B4C9E2A-51D4-4E8B-9A31-6C20F18E2001" `
        -CompGuid "9D3A1F84-62C1-4B7E-8A12-3F50D29C2002" `
        -ShortcutGuid "4E2B8C19-39A5-4F1D-9B73-8A41E30D2003" `
        -MainExeName "telax-manager.exe" `
        -OutMsiName "telax-manager-windows-x64.msi" `
        -DaemonSrcPath $ManagerDaemon `
        -DaemonDstName "telax-manager-daemon.exe" `
        -RegisterProtocol $false

    Build-TelaXMsi `
        -ProductName "TelaX Node" `
        -UpgradeGuid "7B4C9E2A-51D4-4E8B-9A31-6C20F18E3001" `
        -CompGuid "9D3A1F84-62C1-4B7E-8A12-3F50D29C3002" `
        -ShortcutGuid "4E2B8C19-39A5-4F1D-9B73-8A41E30D3003" `
        -MainExeName "telax-node.exe" `
        -OutMsiName "telax-node-windows-x64.msi" `
        -DaemonSrcPath $NodeDaemon `
        -DaemonDstName "telax-node-daemon.exe" `
        -RegisterProtocol $false
}
