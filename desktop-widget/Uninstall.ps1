$TaskName = 'EGYGRILLZ Studio Desktop Monitor'
$SkinPath = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Rainmeter\Skins\EGYGRILLZ\StudioMonitor'
$LocalRoot = Join-Path $env:LOCALAPPDATA 'EGYGRILLZ\DesktopMonitor'
$StartupShortcut = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\Startup\EGYGRILLZ Studio Monitor.lnk'
$answer = Read-Host 'Remove the EGYGRILLZ desktop widget, scheduled task, and this Windows user’s locally encrypted widget credentials? Type REMOVE to confirm'
if ($answer -cne 'REMOVE') { Write-Host 'Cancelled. Nothing was removed.'; exit 0 }
& schtasks.exe /End /TN $TaskName 2>$null | Out-Null
& schtasks.exe /Delete /TN $TaskName /F 2>$null | Out-Null
$ownedFiles = @(
  (Join-Path $SkinPath 'StudioMonitor.ini'),
  (Join-Path $SkinPath '@Resources\WidgetData.inc'),
  (Join-Path $SkinPath '@Resources\Refresh-Data.ps1')
)
foreach ($file in $ownedFiles) { if (Test-Path -LiteralPath $file) { Remove-Item -LiteralPath $file -Force } }
foreach ($folder in @((Join-Path $SkinPath '@Resources'), $SkinPath)) {
  if ((Test-Path -LiteralPath $folder) -and -not (Get-ChildItem -LiteralPath $folder -Force | Select-Object -First 1)) {
    Remove-Item -LiteralPath $folder -Force
  }
}
if (Test-Path -LiteralPath $StartupShortcut) { Remove-Item -LiteralPath $StartupShortcut -Force }
if (Test-Path -LiteralPath $LocalRoot) { Remove-Item -LiteralPath $LocalRoot -Recurse -Force }
Write-Host 'Widget files, scheduled task, and local widget credentials removed. Rainmeter and studio records were not changed.' -ForegroundColor Green
