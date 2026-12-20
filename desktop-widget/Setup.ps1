$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$ProjectId = 'egygrillz-studio'
$ApiKey = 'AIzaSyDg8i3Bk1LVvScITFL1rDd5NSa0B5TjBZk'
$SkinName = 'EGYGRILLZ\StudioMonitor'
$TaskName = 'EGYGRILLZ Studio Desktop Monitor'
$LocalRoot = Join-Path $env:LOCALAPPDATA 'EGYGRILLZ\DesktopMonitor'
$Documents = [Environment]::GetFolderPath('MyDocuments')
$SkinTarget = Join-Path $Documents 'Rainmeter\Skins\EGYGRILLZ\StudioMonitor'
$SkinSource = Join-Path $PSScriptRoot 'Rainmeter\EGYGRILLZ\StudioMonitor'
$RefreshSource = Join-Path $PSScriptRoot 'Refresh-Data.ps1'
$AuthPath = Join-Path $LocalRoot 'auth.xml'

$Rainmeter = @("$env:ProgramFiles\Rainmeter\Rainmeter.exe", "${env:ProgramFiles(x86)}\Rainmeter\Rainmeter.exe") | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
if (-not $Rainmeter) {
  Write-Host 'Rainmeter is not installed yet. Install the free Rainmeter app, then run Setup.ps1 again.' -ForegroundColor Yellow
  exit 1
}
if (-not (Test-Path -LiteralPath $SkinSource) -or -not (Test-Path -LiteralPath $RefreshSource)) {
  throw 'The widget files are incomplete. Re-download the complete desktop-widget folder from the repository.'
}

$credential = Get-Credential -Message 'Sign in with the existing EGYGRILLZ studio Firebase staff account. Password is not saved.'
if (-not $credential) { throw 'Setup cancelled; no changes made.' }
$email = $credential.UserName
$password = $credential.GetNetworkCredential().Password
$authUri = "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=$ApiKey"
try {
  $auth = Invoke-RestMethod -Method Post -Uri $authUri -ContentType 'application/json' -Body (@{
    email = $email
    password = $password
    returnSecureToken = $true
  } | ConvertTo-Json -Compress)
} catch {
  $password = $null
  throw 'Firebase sign-in failed. Check the staff login and try again; no password was saved.'
}
$password = $null

New-Item -ItemType Directory -Path $LocalRoot -Force | Out-Null
New-Item -ItemType Directory -Path (Split-Path -Parent $SkinTarget) -Force | Out-Null
New-Item -ItemType Directory -Path $SkinTarget -Force | Out-Null
Copy-Item -Path (Join-Path $SkinSource '*') -Destination $SkinTarget -Recurse -Force
Copy-Item -LiteralPath $RefreshSource -Destination (Join-Path $SkinTarget '@Resources\Refresh-Data.ps1') -Force

$refreshSecure = ConvertTo-SecureString ([string]$auth.refreshToken) -AsPlainText -Force
$idSecure = ConvertTo-SecureString ([string]$auth.idToken) -AsPlainText -Force
[pscustomobject]@{
  RefreshToken = $refreshSecure
  IdToken = $idSecure
  ExpiresAtUtc = [DateTime]::UtcNow.AddSeconds([int]$auth.expiresIn).ToString('o')
} | Export-Clixml -LiteralPath $AuthPath -Force

# The scheduled job must use Windows PowerShell 5.1 even when Setup was launched from PowerShell 7.
$PowerShellExe = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
if (-not (Test-Path -LiteralPath $PowerShellExe)) {
  $PowerShellExe = (Get-Command powershell.exe -ErrorAction SilentlyContinue | Select-Object -First 1).Source
}
if (-not $PowerShellExe -or -not (Test-Path -LiteralPath $PowerShellExe)) {
  throw 'Windows PowerShell was not found. Install or enable Windows PowerShell 5.1, then run Setup.ps1 again.'
}
$RefreshScript = Join-Path $SkinTarget '@Resources\Refresh-Data.ps1'
$taskCommand = '"' + $PowerShellExe + '" -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + $RefreshScript + '"'
& schtasks.exe /Create /SC MINUTE /MO 5 /TN $TaskName /TR $taskCommand /F /IT | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Could not register the per-user refresh task. Try running PowerShell as your normal Windows user, not as another account.' }

$startup = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\Startup'
New-Item -ItemType Directory -Path $startup -Force | Out-Null
$shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $startup 'EGYGRILLZ Studio Monitor.lnk'))
$shortcut.TargetPath = $Rainmeter
$shortcut.Save()
Start-Process -FilePath $Rainmeter -ArgumentList '!ActivateConfig "EGYGRILLZ\StudioMonitor" "StudioMonitor.ini"' -WindowStyle Hidden
Start-Sleep -Milliseconds 800
$initialRefresh = Start-Process -FilePath $PowerShellExe -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$RefreshScript`"" -WindowStyle Hidden -Wait -PassThru
if ($initialRefresh.ExitCode -ne 0) {
  Write-Warning "Initial data refresh failed. Check $LocalRoot\sync-error.log for details."
}
Write-Host ''
Write-Host 'EGYGRILLZ desktop monitor installed.' -ForegroundColor Green
Write-Host 'It refreshes every 5 minutes while you are signed in. Locking Windows hides the widget; generic alerts may appear if Windows notifications are enabled.'
Write-Host 'The staff password was not saved. The refresh token is encrypted for this Windows user with DPAPI.'
