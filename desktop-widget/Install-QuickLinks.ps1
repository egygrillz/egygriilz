$ErrorActionPreference = 'Stop'

$Documents = [Environment]::GetFolderPath('MyDocuments')
$SkinSource = Join-Path $PSScriptRoot 'Rainmeter\EGYGRILLZ\WorkLinks'
$IconSource = Join-Path $SkinSource '@Resources\Icons'
$SkinTarget = Join-Path $Documents 'Rainmeter\Skins\EGYGRILLZ\WorkLinks'
$IconTarget = Join-Path $SkinTarget '@Resources\Icons'
$Rainmeter = @("$env:ProgramFiles\Rainmeter\Rainmeter.exe", "${env:ProgramFiles(x86)}\Rainmeter\Rainmeter.exe") |
  Where-Object { Test-Path -LiteralPath $_ } |
  Select-Object -First 1

if (-not $Rainmeter) {
  throw 'Rainmeter is not installed. Install the free Rainmeter app, then run this script again.'
}
if (-not (Test-Path -LiteralPath (Join-Path $SkinSource 'WorkLinks.ini')) -or
    -not (Test-Path -LiteralPath $IconSource)) {
  throw 'Work Links files or icon assets are missing. Extract the complete desktop-widget package before running this script.'
}

New-Item -ItemType Directory -Path $SkinTarget, $IconTarget -Force | Out-Null
Copy-Item -Path (Join-Path $SkinSource '*') -Destination $SkinTarget -Recurse -Force
Copy-Item -Path (Join-Path $IconSource '*') -Destination $IconTarget -Recurse -Force
$installedIcons = @(Get-ChildItem -LiteralPath $IconTarget -Filter '*.png' -File)
if ($installedIcons.Count -lt 10) { throw 'The Dock icon files did not install correctly. Re-extract the package and run the installer again.' }
Start-Process -FilePath $Rainmeter -ArgumentList '!DeactivateConfig "EGYGRILLZ\WorkLinks"' -WindowStyle Hidden
Start-Sleep -Milliseconds 400
Start-Process -FilePath $Rainmeter -ArgumentList '!ActivateConfig "EGYGRILLZ\WorkLinks" "WorkLinks.ini"' -WindowStyle Hidden

Write-Host 'EGYGRILLZ Work Links installed and opened.' -ForegroundColor Green
Write-Host 'This is a standalone shortcut launcher. It does not use or modify studio credentials or the appointment monitor.'
