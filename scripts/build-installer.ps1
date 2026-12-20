<#
.SYNOPSIS
  Builds the unpacked Electron app and compiles the Inno Setup installer.

.DESCRIPTION
  Runs `npm run app:build` (Vite production bundle + electron-builder --dir),
  then calls ISCC.exe on installer/supercalc-ultra.iss. The finished setup
  program is written to installer/output/.

  Inno Setup 6 is required. The script looks in the default install folders
  and on PATH, and fails with a clear message when it cannot be found.

.PARAMETER SkipAppBuild
  Reuse an existing release/win-unpacked folder instead of rebuilding it.
#>
[CmdletBinding()]
param(
  [switch]$SkipAppBuild
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $root

if (-not $SkipAppBuild) {
  Write-Host "Building the app..." -ForegroundColor Cyan
  npm run app:build
  if ($LASTEXITCODE -ne 0) { throw "npm run app:build failed with exit code $LASTEXITCODE" }
}

$iss = Join-Path $root "installer\supercalc-ultra.iss"
if (-not (Test-Path -LiteralPath $iss)) { throw "Installer script not found: $iss" }

$isccCandidates = @(
  (Join-Path ${env:ProgramFiles(x86)} "Inno Setup 6\ISCC.exe"),
  (Join-Path $env:ProgramFiles "Inno Setup 6\ISCC.exe"),
  (Get-Command ISCC.exe -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source -ErrorAction SilentlyContinue)
) | Where-Object { $_ -and (Test-Path -LiteralPath $_) }

$iscc = $isccCandidates | Select-Object -First 1
if (-not $iscc) {
  throw "Inno Setup 6 (ISCC.exe) was not found. Install it from https://jrsoftware.org/isdl.php or add ISCC.exe to PATH."
}

Write-Host "Compiling installer with $iscc" -ForegroundColor Cyan
& $iscc $iss
if ($LASTEXITCODE -ne 0) { throw "ISCC failed with exit code $LASTEXITCODE" }

$output = Join-Path $root "installer\output"
Write-Host "Installer written to $output" -ForegroundColor Green
Get-ChildItem -LiteralPath $output -Filter "*.exe" | Select-Object Name, Length, LastWriteTime
