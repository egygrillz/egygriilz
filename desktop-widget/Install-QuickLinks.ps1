$ErrorActionPreference = 'Stop'

$Documents = [Environment]::GetFolderPath('MyDocuments')
$SkinSource = Join-Path $PSScriptRoot 'Rainmeter\EGYGRILLZ\WorkLinks'
$SkinTarget = Join-Path $Documents 'Rainmeter\Skins\EGYGRILLZ\WorkLinks'
$Rainmeter = @("$env:ProgramFiles\Rainmeter\Rainmeter.exe", "${env:ProgramFiles(x86)}\Rainmeter\Rainmeter.exe") |
  Where-Object { Test-Path -LiteralPath $_ } |
  Select-Object -First 1

if (-not $Rainmeter) {
  throw 'Rainmeter is not installed. Install the free Rainmeter app, then run this script again.'
}
if (-not (Test-Path -LiteralPath (Join-Path $SkinSource 'WorkLinks.ini'))) {
  throw 'Work Links files are missing. Extract the complete desktop-widget package before running this script.'
}

New-Item -ItemType Directory -Path $SkinTarget -Force | Out-Null
Copy-Item -Path (Join-Path $SkinSource '*') -Destination $SkinTarget -Recurse -Force
Start-Process -FilePath $Rainmeter -ArgumentList '!DeactivateConfig "EGYGRILLZ\WorkLinks"' -WindowStyle Hidden
Start-Sleep -Milliseconds 400
Start-Process -FilePath $Rainmeter -ArgumentList '!ActivateConfig "EGYGRILLZ\WorkLinks" "WorkLinks.ini"' -WindowStyle Hidden

Write-Host 'EGYGRILLZ Work Links installed and opened.' -ForegroundColor Green
Write-Host 'This is a standalone shortcut launcher. It does not use or modify studio credentials or the appointment monitor.'
