$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$ProjectId = 'egygrillz-studio'
$ApiKey = 'AIzaSyDg8i3Bk1LVvScITFL1rDd5NSa0B5TjBZk'
$WorkerHealthUrl = 'https://egygillz-api.egygillz.workers.dev/api/health'
$SkinName = 'EGYGRILLZ\StudioMonitor'
$Resources = $PSScriptRoot
$LocalRoot = Join-Path $env:LOCALAPPDATA 'EGYGRILLZ\DesktopMonitor'
$AuthPath = Join-Path $LocalRoot 'auth.xml'
$NotifyPath = Join-Path $LocalRoot 'notification-state.json'
$MetricsPath = Join-Path $LocalRoot 'insights-cache.json'
$ErrorLogPath = Join-Path $LocalRoot 'sync-error.log'
$DataPath = [IO.Path]::GetFullPath((Join-Path $Resources '..\StudioMonitor.ini'))

function Convert-SecureToPlain([Security.SecureString] $Value) {
  $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($Value)
  try { [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer) }
}

function Save-AuthCache($RefreshToken, $IdToken, $ExpiresAt) {
  [pscustomobject]@{
    RefreshToken = ConvertTo-SecureString $RefreshToken -AsPlainText -Force
    IdToken = ConvertTo-SecureString $IdToken -AsPlainText -Force
    ExpiresAtUtc = $ExpiresAt.ToUniversalTime().ToString('o')
  } | Export-Clixml -LiteralPath $AuthPath -Force
}

function Get-IdToken {
  if (-not (Test-Path -LiteralPath $AuthPath)) { throw 'Run Setup.ps1 to connect the studio account.' }
  $cache = Import-Clixml -LiteralPath $AuthPath
  $expiresAt = [DateTime]::MinValue
  [void][DateTime]::TryParse([string]$cache.ExpiresAtUtc, [ref]$expiresAt)
  if ($expiresAt.ToUniversalTime() -gt [DateTime]::UtcNow.AddMinutes(5) -and $cache.IdToken) {
    return Convert-SecureToPlain $cache.IdToken
  }
  $refreshToken = Convert-SecureToPlain $cache.RefreshToken
  try {
    $token = Invoke-RestMethod -Method Post `
      -Uri "https://securetoken.googleapis.com/v1/token?key=$ApiKey" `
      -ContentType 'application/x-www-form-urlencoded' `
      -Body @{ grant_type = 'refresh_token'; refresh_token = $refreshToken }
  } finally { $refreshToken = $null }
  $expiresAt = [DateTime]::UtcNow.AddSeconds([Math]::Max(60, [int]$token.expires_in))
  Save-AuthCache $token.refresh_token $token.access_token $expiresAt
  return [string]$token.access_token
}

function Get-FieldValue($Fields, [string]$Name) {
  if (-not $Fields) { return '' }
  $property = $Fields.PSObject.Properties[$Name]
  if (-not $property) { return '' }
  $field = $property.Value
  foreach ($kind in @('stringValue', 'integerValue', 'doubleValue', 'booleanValue', 'timestampValue')) {
    $valueProperty = $field.PSObject.Properties[$kind]
    if ($valueProperty) { return [string]$valueProperty.Value }
  }
  return ''
}

function Get-NestedFieldValue($Fields, [string]$MapName, [string]$Name) {
  if (-not $Fields) { return '' }
  $mapProperty = $Fields.PSObject.Properties[$MapName]
  if (-not $mapProperty -or -not $mapProperty.Value.mapValue) { return '' }
  return Get-FieldValue $mapProperty.Value.mapValue.fields $Name
}

function Get-NumberField($Fields, [string]$Name, [string]$MapName = '') {
  $raw = if ($MapName) { Get-NestedFieldValue $Fields $MapName $Name } else { Get-FieldValue $Fields $Name }
  if (-not $raw) { return [decimal]0 }
  $number = [decimal]0
  if ([decimal]::TryParse([string]$raw, [Globalization.NumberStyles]::Any, [Globalization.CultureInfo]::InvariantCulture, [ref]$number)) { return $number }
  return [decimal]0
}

function Get-CairoNow {
  $zone = [TimeZoneInfo]::FindSystemTimeZoneById('Egypt Standard Time')
  [TimeZoneInfo]::ConvertTimeFromUtc([DateTime]::UtcNow, $zone)
}

function Get-CairoDate { (Get-CairoNow).ToString('yyyy-MM-dd') }

function Get-TimeMinutes([string]$Value) {
  if ($Value -notmatch '^(?<hour>\d{1,2}):(?<minute>\d{2})\s*(?<ampm>AM|PM)$') { return 0 }
  $hour = [int]$Matches.hour
  if ($Matches.ampm -eq 'AM' -and $hour -eq 12) { $hour = 0 }
  elseif ($Matches.ampm -eq 'PM' -and $hour -lt 12) { $hour += 12 }
  return $hour * 60 + [int]$Matches.minute
}

function Safe-RainmeterText([string]$Value) {
  $text = [string]$Value
  $text = $text -replace '[\r\n\t]', ' ' -replace '[#%|;="\[\]]', ''
  $text = $text -replace '\s{2,}', ' '
  return $text.Trim()
}

function Set-WidgetData([hashtable]$Values) {
  $keys = @('SyncStatus','WorkerStatus','TodayCount','WeekCount','InvoiceCount','Outstanding','QuoteCount','MouldCount','NextOne','NextTwo','NextThree','NextFour','NextFive','UpdatedAt','Day1','Day2','Day3','Day4','Day5','Day6','Day7','Bar1','Bar2','Bar3','Bar4','Bar5','Bar6','Bar7','BarY1','BarY2','BarY3','BarY4','BarY5','BarY6','BarY7','PipeInvoice','PipeQuote','PipeMould','Collected','RecentInvoiceTotal','CashCollectedW','CashDueW','CashDueX')
  $lines = [System.Collections.Generic.List[string]]::new([string[]][IO.File]::ReadAllLines($DataPath))
  foreach ($key in $keys) {
    if (-not $Values.ContainsKey($key)) { continue }
    $found = $false
    for ($i = 0; $i -lt $lines.Count; $i++) {
      if ($lines[$i] -match "^$key=") {
        $lines[$i] = "$key=$(Safe-RainmeterText ([string]$Values[$key]))"
        $found = $true
        break
      }
    }
    if (-not $found) { throw "Rainmeter variable '$key' is missing from StudioMonitor.ini." }
  }
  $temporary = "$DataPath.tmp"
  [IO.File]::WriteAllLines($temporary, $lines.ToArray(), (New-Object Text.UTF8Encoding $true))
  Move-Item -LiteralPath $temporary -Destination $DataPath -Force
}

function Read-Collection([string]$Name, [int]$Limit, [string[]]$Fields, [string]$Token) {
  $selectFields = @($Fields | ForEach-Object { @{ fieldPath = $_ } })
  $query = @{
    structuredQuery = @{
      from = @(@{ collectionId = $Name })
      orderBy = @(@{ field = @{ fieldPath = 'createdAt' }; direction = 'DESCENDING' })
      limit = $Limit
      select = @{ fields = $selectFields }
    }
  }
  $url = "https://firestore.googleapis.com/v1/projects/$ProjectId/databases/(default)/documents:runQuery?key=$ApiKey"
  try {
    return Invoke-RestMethod -Method Post -Uri $url -Headers @{ Authorization = "Bearer $Token" } -ContentType 'application/json' -Body ($query | ConvertTo-Json -Depth 12)
  } catch {
    $query.structuredQuery.Remove('orderBy')
    return Invoke-RestMethod -Method Post -Uri $url -Headers @{ Authorization = "Bearer $Token" } -ContentType 'application/json' -Body ($query | ConvertTo-Json -Depth 12)
  }
}

function Safe-SnapshotText($Value) {
  $text = [string]$Value
  return $text -replace '[\r\n\t]', ' ' -replace '[#%|;="\[\]]', ''
}

function Show-PrivateSafeAlert([string]$Text) {
  try {
    Add-Type -AssemblyName System.Windows.Forms -ErrorAction Stop
    Add-Type -AssemblyName System.Drawing -ErrorAction Stop
    $icon = New-Object System.Windows.Forms.NotifyIcon
    $icon.Icon = [System.Drawing.SystemIcons]::Information
    $icon.BalloonTipTitle = 'EGYGRILLZ Studio'
    $icon.BalloonTipText = $Text
    $icon.BalloonTipIcon = [System.Windows.Forms.ToolTipIcon]::Info
    $icon.Visible = $true
    $icon.ShowBalloonTip(7000)
    Start-Sleep -Milliseconds 7500
    $icon.Dispose()
  } catch { }
}

function Update-Notifications($Appointments, [string]$Problem) {
  $state = @{ Notified = @(); LastProblem = '' }
  if (Test-Path -LiteralPath $NotifyPath) {
    try { $saved = Get-Content -LiteralPath $NotifyPath -Raw | ConvertFrom-Json; $state.Notified = @($saved.Notified); $state.LastProblem = [string]$saved.LastProblem } catch { }
  }
  $now = [DateTime]::UtcNow
  $cairoNow = Get-CairoNow
  $recent = @($state.Notified | Where-Object { $_.At -and ([DateTime]$_.At).ToUniversalTime() -gt $now.AddDays(-2) })
  foreach ($appointment in $Appointments) {
    $start = [DateTime]::ParseExact("$($appointment.Date) $($appointment.Time)", @('yyyy-MM-dd hh:mm tt','yyyy-MM-dd h:mm tt'), [Globalization.CultureInfo]::InvariantCulture, [Globalization.DateTimeStyles]::None)
    $minutes = ($start - $cairoNow).TotalMinutes
    $id = "$($appointment.Date)|$($appointment.Time)"
    if ($minutes -gt 0 -and $minutes -le 60 -and -not ($recent.Id -contains $id)) {
      Show-PrivateSafeAlert "Studio appointment in $([Math]::Ceiling($minutes)) minutes. Unlock the computer to view details."
      $recent += [pscustomobject]@{ Id = $id; At = $now.ToString('o') }
    }
  }
  if ($Problem -and $Problem -ne $state.LastProblem) {
    Show-PrivateSafeAlert 'The studio monitor needs attention. Unlock the computer to see the sync status.'
  }
  [pscustomobject]@{ Notified = @($recent); LastProblem = $(if ($Problem) { $Problem } else { '' }) } |
    ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $NotifyPath -Encoding UTF8
}

function Load-InsightMetrics([string]$Token) {
  $cache = $null
  if (Test-Path -LiteralPath $MetricsPath) {
    try {
      $candidate = Get-Content -LiteralPath $MetricsPath -Raw | ConvertFrom-Json
      if ($candidate.savedAt -and $null -ne $candidate.Collected -and $null -ne $candidate.RecentInvoiceTotal -and ([DateTime]$candidate.savedAt).ToUniversalTime() -gt [DateTime]::UtcNow.AddMinutes(-30)) { $cache = $candidate }
    } catch { }
  }
  if ($cache) { return @{ data = $cache; stale = $false } }

  $problem = $false
  try {
    $invoiceRows = Read-Collection 'invoices' 100 @('total','amount','subtotal','deposit','paid','status','createdAt','order.total') $Token
    $unpaidCount = 0
    $outstanding = [decimal]0
    $collected = [decimal]0
    $recentInvoiceTotal = [decimal]0
    foreach ($row in $invoiceRows) {
      if (-not $row.document) { continue }
      $f = $row.document.fields
      $status = (Get-FieldValue $f 'status').ToLowerInvariant()
      if ($status -eq 'cancelled') { continue }
      $total = Get-NumberField $f 'total'
      if ($total -le 0) { $total = Get-NumberField $f 'total' 'order' }
      if ($total -le 0) { $total = Get-NumberField $f 'amount' }
      if ($total -le 0) { $total = Get-NumberField $f 'subtotal' }
      $paid = (Get-FieldValue $f 'paid') -eq 'true' -or $status -eq 'paid'
      $deposit = Get-NumberField $f 'deposit'
      if ($total -gt 0) { $recentInvoiceTotal += $total }
      $received = if ($paid) { $total } else { [Math]::Min($total, [Math]::Max([decimal]0, $deposit)) }
      $collected += $received
      $due = [Math]::Max([decimal]0, $total - $received)
      if ($due -gt 0) { $unpaidCount++; $outstanding += $due }
    }

    $quoteRows = Read-Collection 'quotes' 50 @('status','createdAt','total','order.total') $Token
    $pendingQuotes = @($quoteRows | Where-Object {
      $_.document -and (Get-FieldValue $_.document.fields 'status').ToLowerInvariant() -notin @('accepted','rejected','cancelled','paid','completed','converted')
    }).Count

    $mouldRows = Read-Collection 'mould_orders' 50 @('status','createdAt') $Token
    $pendingMoulds = @($mouldRows | Where-Object {
      $_.document -and (Get-FieldValue $_.document.fields 'status').ToLowerInvariant() -notin @('delivered','cancelled','complete','completed')
    }).Count

    $cache = [pscustomobject]@{
      InvoiceCount = $unpaidCount
      Outstanding = [Math]::Round($outstanding, 0).ToString('N0', [Globalization.CultureInfo]::InvariantCulture)
      Collected = [Math]::Round($collected, 0).ToString('N0', [Globalization.CultureInfo]::InvariantCulture)
      RecentInvoiceTotal = [Math]::Round($recentInvoiceTotal, 0).ToString('N0', [Globalization.CultureInfo]::InvariantCulture)
      QuoteCount = $pendingQuotes
      MouldCount = $pendingMoulds
      savedAt = [DateTime]::UtcNow.ToString('o')
    }
    $cache | ConvertTo-Json | Set-Content -LiteralPath $MetricsPath -Encoding UTF8
    return @{ data = $cache; stale = $false }
  } catch {
    $problem = $true
    if ($cache) { return @{ data = $cache; stale = $true } }
    throw
  }
}

$script:RefreshFailed = $false
try {
  if (-not (Test-Path -LiteralPath $LocalRoot)) { New-Item -ItemType Directory -Path $LocalRoot -Force | Out-Null }
  if (-not (Test-Path -LiteralPath $DataPath)) { throw 'Rainmeter skin config is missing; run Setup.ps1 to reinstall the desktop monitor.' }

  $idToken = Get-IdToken
  $today = Get-CairoDate
  $lastDay = (Get-CairoNow).Date.AddDays(6).ToString('yyyy-MM-dd')
  $appointmentQuery = @{
    structuredQuery = @{
      from = @(@{ collectionId = 'appointments' })
      where = @{ compositeFilter = @{ op = 'AND'; filters = @(
        @{ fieldFilter = @{ field = @{ fieldPath = 'date' }; op = 'GREATER_THAN_OR_EQUAL'; value = @{ stringValue = $today } } },
        @{ fieldFilter = @{ field = @{ fieldPath = 'date' }; op = 'LESS_THAN_OR_EQUAL'; value = @{ stringValue = $lastDay } } }
      ) } }
      orderBy = @(@{ field = @{ fieldPath = 'date' }; direction = 'ASCENDING' })
      limit = 60
      select = @{ fields = @(
        @{ fieldPath = 'date' }, @{ fieldPath = 'time' }, @{ fieldPath = 'name' },
        @{ fieldPath = 'service' }, @{ fieldPath = 'status' }, @{ fieldPath = 'showedUp' }
      ) }
    }
  } | ConvertTo-Json -Depth 12
  $firestoreUrl = "https://firestore.googleapis.com/v1/projects/$ProjectId/databases/(default)/documents:runQuery?key=$ApiKey"
  $rows = Invoke-RestMethod -Method Post -Uri $firestoreUrl -Headers @{ Authorization = "Bearer $idToken" } -ContentType 'application/json' -Body $appointmentQuery
  $appointments = @()
  foreach ($row in $rows) {
    if (-not $row.document) { continue }
    $fields = $row.document.fields
    $status = Get-FieldValue $fields 'status'
    $date = Get-FieldValue $fields 'date'
    $time = Get-FieldValue $fields 'time'
    $showedUp = Get-FieldValue $fields 'showedUp'
    if ($showedUp -eq 'true' -or $status -notmatch '^(confirmed|pending|booked|scheduled)$') { continue }
    if ($date -notmatch '^\d{4}-\d{2}-\d{2}$' -or $time -notmatch '^\d{1,2}:\d{2}\s*(AM|PM)$') { continue }
    $appointments += [pscustomobject]@{
      Date = $date
      Time = $time
      Minutes = Get-TimeMinutes $time
      Name = Get-FieldValue $fields 'name'
      Service = Get-FieldValue $fields 'service'
    }
  }
  $appointments = @($appointments | Sort-Object Date, Minutes)
  $todayCount = @($appointments | Where-Object Date -eq $today).Count
  $weekCount = $appointments.Count
  $chart = @{}
  $cairoDate = (Get-CairoNow).Date
  for ($i = 0; $i -lt 7; $i++) {
    $date = $cairoDate.AddDays($i).ToString('yyyy-MM-dd')
    $count = @($appointments | Where-Object Date -eq $date).Count
    $slot = $i + 1
    $chart["Day$slot"] = "$($cairoDate.AddDays($i).ToString('ddd').ToUpperInvariant()) $count"
    $height = [int][Math]::Min(100, 4 + ($count * 16))
    $chart["Bar$slot"] = [string]$height
    $chart["BarY$slot"] = [string](398 - $height)
  }
  $metrics = Load-InsightMetrics $idToken
  $invoiceOpen = [int]$metrics.data.InvoiceCount
  $quoteOpen = [int]$metrics.data.QuoteCount
  $mouldOpen = [int]$metrics.data.MouldCount
  $pipelineMax = [Math]::Max(1, [Math]::Max($invoiceOpen, [Math]::Max($quoteOpen, $mouldOpen)))
  $pipeInvoice = [int][Math]::Max(4, [Math]::Round(360 * $invoiceOpen / $pipelineMax))
  $pipeQuote = [int][Math]::Max(4, [Math]::Round(360 * $quoteOpen / $pipelineMax))
  $pipeMould = [int][Math]::Max(4, [Math]::Round(360 * $mouldOpen / $pipelineMax))
  $cashCollected = [decimal]::Parse([string]$metrics.data.Collected, [Globalization.NumberStyles]::Number, [Globalization.CultureInfo]::InvariantCulture)
  $cashDue = [decimal]::Parse([string]$metrics.data.Outstanding, [Globalization.NumberStyles]::Number, [Globalization.CultureInfo]::InvariantCulture)
  $cashTotal = [Math]::Max([decimal]1, $cashCollected + $cashDue)
  $cashCollectedW = [int][Math]::Round(360 * $cashCollected / $cashTotal)
  $cashDueW = 360 - $cashCollectedW
  $cashDueX = $cashCollectedW
  if (($cashCollected + $cashDue) -eq 0) { $cashCollectedW = 4; $cashDueW = 4; $cashDueX = 4 }
  $workerStatus = 'Worker reachable · Firebase synced'
  $problem = if ($metrics.stale) { 'insights-stale' } else { '' }
  try {
    $health = Invoke-RestMethod -Method Get -Uri $WorkerHealthUrl -TimeoutSec 10
    if (-not $health.ok) { throw 'Worker health endpoint returned not-ok.' }
    if ($health.channels.telegram_cron -eq $false) {
      $workerStatus = 'Worker online · Telegram configuration needs attention'
      $problem = 'worker-config'
    }
  } catch {
    $workerStatus = 'Worker unreachable · check Cloudflare'
    $problem = 'worker-unreachable'
  }

  $display = @()
  foreach ($appointment in ($appointments | Select-Object -First 5)) {
    $dateLabel = if ($appointment.Date -eq $today) { 'TODAY' } else { ([DateTime]::ParseExact($appointment.Date,'yyyy-MM-dd',[Globalization.CultureInfo]::InvariantCulture)).ToString('ddd, dd MMM').ToUpperInvariant() }
    $service = if ($appointment.Service) { " · $($appointment.Service)" } else { '' }
    $display += "$dateLabel  $($appointment.Time)$service · $($appointment.Name)"
  }
  while ($display.Count -lt 5) { $display += 'No more scheduled appointments' }
  $syncStatus = if ($metrics.stale) { 'Some insights are stale · retrying next refresh' } else { 'Live data connected · appointments refreshed' }
  Set-WidgetData @{
    SyncStatus=$syncStatus; WorkerStatus=$workerStatus
    TodayCount=[string]$todayCount; WeekCount=[string]$weekCount
    InvoiceCount=[string]$metrics.data.InvoiceCount; Outstanding=[string]$metrics.data.Outstanding
    QuoteCount=[string]$metrics.data.QuoteCount; MouldCount=[string]$metrics.data.MouldCount
    Collected=[string]$metrics.data.Collected; RecentInvoiceTotal=[string]$metrics.data.RecentInvoiceTotal
    CashCollectedW=[string]$cashCollectedW; CashDueW=[string]$cashDueW; CashDueX=[string]$cashDueX
    NextOne=$display[0]; NextTwo=$display[1]; NextThree=$display[2]; NextFour=$display[3]; NextFive=$display[4]
    UpdatedAt=(Get-Date).ToString('HH:mm')
    Day1=$chart.Day1; Day2=$chart.Day2; Day3=$chart.Day3; Day4=$chart.Day4; Day5=$chart.Day5; Day6=$chart.Day6; Day7=$chart.Day7
    Bar1=$chart.Bar1; Bar2=$chart.Bar2; Bar3=$chart.Bar3; Bar4=$chart.Bar4; Bar5=$chart.Bar5; Bar6=$chart.Bar6; Bar7=$chart.Bar7
    BarY1=$chart.BarY1; BarY2=$chart.BarY2; BarY3=$chart.BarY3; BarY4=$chart.BarY4; BarY5=$chart.BarY5; BarY6=$chart.BarY6; BarY7=$chart.BarY7
    PipeInvoice=[string]$pipeInvoice; PipeQuote=[string]$pipeQuote; PipeMould=[string]$pipeMould
  }
  Update-Notifications $appointments $problem
} catch {
  $script:RefreshFailed = $true
  $message = [string]$_.Exception.Message
  try {
    $logLines = @(
      ('[{0}] {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $message)
      [string]$_.InvocationInfo.PositionMessage
    ) | Where-Object { $_ }
    Add-Content -LiteralPath $ErrorLogPath -Value ($logLines -join [Environment]::NewLine) -Encoding UTF8
  } catch { }
  $publicProblem = if ($message -match 'Run Setup|sign in|auth|token|credential|401|403') { 'login' } else { 'sync' }
  $status = if ($publicProblem -eq 'login') { 'Firebase login needs attention · rerun Setup.ps1' } else { 'Data sync failed · check internet or Firestore' }
  $worker = 'Worker: status unavailable'
  try {
    $health = Invoke-RestMethod -Method Get -Uri $WorkerHealthUrl -TimeoutSec 10
    $worker = if ($health.ok) { 'Worker reachable' } else { 'Worker needs attention' }
  } catch { $worker = 'Worker unreachable' }
  try {
    $updates = @{
      SyncStatus=$status
      WorkerStatus=$worker
      UpdatedAt=(Get-Date).ToString('HH:mm')
    }
    # Keep the last known dashboard values instead of replacing them with -- on a temporary outage.
    if (Test-Path -LiteralPath $MetricsPath) {
      try {
        $cachedMetrics = Get-Content -LiteralPath $MetricsPath -Raw | ConvertFrom-Json
        foreach ($key in @('InvoiceCount','Outstanding','Collected','RecentInvoiceTotal','QuoteCount','MouldCount')) {
          if ($null -ne $cachedMetrics.$key) { $updates[$key] = [string]$cachedMetrics.$key }
        }
      } catch { }
    }
    Set-WidgetData $updates
    Update-Notifications @() $publicProblem
  } catch { }
}

# Reload inline Rainmeter variables. Rainmeter runs hidden in the current user's session.
try {
  $rainmeter = @("$env:ProgramFiles\Rainmeter\Rainmeter.exe", "${env:ProgramFiles(x86)}\Rainmeter\Rainmeter.exe") | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
  if ($rainmeter) { Start-Process -FilePath $rainmeter -ArgumentList "!Refresh `"$SkinName`"" -WindowStyle Hidden }
} catch { }

if ($script:RefreshFailed) { exit 1 }
