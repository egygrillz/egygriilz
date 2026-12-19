$ErrorActionPreference = 'Stop'

$Documents = [Environment]::GetFolderPath('MyDocuments')
$SkinSource = Join-Path $PSScriptRoot 'Rainmeter\EGYGRILLZ\WorkLinks'
$SkinTarget = Join-Path $Documents 'Rainmeter\Skins\EGYGRILLZ\WorkLinks'
$IconSource = Join-Path $SkinSource '@Resources\Icons'
$IconTarget = Join-Path $SkinTarget '@Resources\Icons'
$RequiredIcons = @('github','cloudflare','firebase','namecheap','editx','support','ordersheet','invoice','quotes','calculator')

# Rainmeter can be installed per-machine or per-user; also reuse the running executable if available.
$Rainmeter = $null
$RunningRainmeter = Get-Process -Name Rainmeter -ErrorAction SilentlyContinue | Select-Object -First 1
if ($RunningRainmeter) {
  try { $Rainmeter = $RunningRainmeter.Path } catch { }
}
if (-not $Rainmeter) {
  $Candidates = @(
    (Join-Path $env:ProgramFiles 'Rainmeter\Rainmeter.exe'),
    (Join-Path ${env:ProgramFiles(x86)} 'Rainmeter\Rainmeter.exe'),
    (Join-Path $env:LOCALAPPDATA 'Programs\Rainmeter\Rainmeter.exe'),
    (Join-Path $env:APPDATA 'Rainmeter\Rainmeter.exe')
  )
  $Rainmeter = $Candidates | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1
}

if (-not $Rainmeter) {
  throw 'Rainmeter.exe was not found. Install Rainmeter, then run this script again.'
}
if (-not (Test-Path -LiteralPath (Join-Path $SkinSource 'WorkLinks.ini'))) {
  throw 'WorkLinks.ini is missing. Extract the complete desktop-widget package before running this installer.'
}
foreach ($Icon in $RequiredIcons) {
  if (-not (Test-Path -LiteralPath (Join-Path $IconSource "$Icon.png"))) {
    throw "Required dock icon is missing: $Icon.png. Extract the complete package again."
  }
}

New-Item -ItemType Directory -Path $SkinTarget -Force | Out-Null
Copy-Item -Path (Join-Path $SkinSource '*') -Destination $SkinTarget -Recurse -Force
foreach ($Icon in $RequiredIcons) {
  if (-not (Test-Path -LiteralPath (Join-Path $IconTarget "$Icon.png"))) {
    throw "Icon installation failed: $Icon.png"
  }
}

# Reload the skin after copying the complete resource folder and INI.
Start-Process -FilePath $Rainmeter -ArgumentList '!RefreshApp' -WindowStyle Hidden
Start-Sleep -Milliseconds 700
Start-Process -FilePath $Rainmeter -ArgumentList '!DeactivateConfig "EGYGRILLZ\WorkLinks"' -WindowStyle Hidden
Start-Sleep -Milliseconds 500
Start-Process -FilePath $Rainmeter -ArgumentList '!ActivateConfig "EGYGRILLZ\WorkLinks" "WorkLinks.ini"' -WindowStyle Hidden

Write-Host 'EGYGRILLZ iOS-inspired Work Links dock installed and loaded.' -ForegroundColor Green
Write-Host 'Click an icon to open its link; hover for a brief tooltip and magnification.'
Write-Host 'This launcher does not use credentials or change Studio Monitor settings.'
