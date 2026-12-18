param(
  [string]$Name = "agent-office-premium",
  [string]$Config = "",
  [string]$LogDir = "",
  [switch]$All,
  [switch]$List,
  [switch]$Doctor,
  [switch]$Install,
  [switch]$Test,
  [switch]$DryRun,
  [switch]$SkipMissing,
  [int]$TimeoutSec = 900
)
$ErrorActionPreference = "Stop"
if (-not $Config) {
  $repoConfig = Join-Path $PSScriptRoot "projects.json"
  $localConfig = "C:\Users\User\agent-office\build-system\projects.json"
  if (Test-Path $repoConfig) { $Config = $repoConfig } elseif (Test-Path $localConfig) { $Config = $localConfig } else { throw "projects.json not found" }
}
if (-not $LogDir) { $LogDir = Join-Path $PSScriptRoot "logs" }
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
$cfg = Get-Content $Config -Raw -Encoding UTF8 | ConvertFrom-Json
$projects = @($cfg.projects)

if ($List) {
  $projects | Select-Object name,type,enabled,path,build,install,test | Format-Table -AutoSize | Out-String | Write-Output
  exit 0
}

if ($Doctor) {
  $report = foreach ($p in $projects) {
    $hasPath = Test-Path $p.path
    $hasNode = Test-Path (Join-Path $p.path "package.json")
    $hasPy = Test-Path (Join-Path $p.path "pyproject.toml")
    $hasNodeModules = Test-Path (Join-Path $p.path "node_modules")
    [pscustomobject]@{ name=$p.name; enabled=$p.enabled; path=$hasPath; packageJson=$hasNode; pyproject=$hasPy; node_modules=$hasNodeModules }
  }
  $report | Format-Table -AutoSize | Out-String | Write-Output
  exit 0
}

$targets = if ($All) { $projects | Where-Object { $_.enabled -ne $false } } else { $projects | Where-Object { $_.name -eq $Name } }
if (-not $targets) { throw "Project not found: $Name" }

$results = @()
foreach ($p in $targets) {
  $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
  $log = Join-Path $LogDir "$($p.name)-$stamp.log"
  $entry = [ordered]@{ name=$p.name; path=$p.path; ok=$false; skipped=$false; log=$log; time=(Get-Date -Format o); action="" }
  $cmd = $p.build
  if ($Install) { $cmd = $p.install }
  if ($Test) { $cmd = $p.test }
  $entry.action = if ($Install) { "install" } elseif ($Test) { "test" } else { "build" }
  "[$(Get-Date -Format o)] START $($p.name) action=$($entry.action) path=$($p.path) cmd=$cmd" | Out-File -FilePath $log -Append -Encoding utf8
  if (!(Test-Path $p.path)) {
    $entry.error = "path missing"
    if ($SkipMissing -or $All) { $entry.skipped = $true; "SKIP $($p.name) path missing" | Tee-Object -FilePath $log -Append | Write-Output; $results += [pscustomobject]$entry; continue }
    $results += [pscustomobject]$entry; "FAIL $($p.name) path missing" | Write-Output; continue
  }
  if (-not $cmd) {
    $entry.skipped = $true; $entry.ok = $true; $entry.note = "no command for action"
    $msg = "SKIP $($p.name) no $($entry.action) command"; $msg | Out-File -FilePath $log -Append -Encoding utf8; Write-Output $msg
    $results += [pscustomobject]$entry; continue
  }
  if ($DryRun) {
    $entry.skipped = $true; $entry.ok = $true; $entry.note = "dry-run"
    $msg = "DRYRUN $($p.name) [$($entry.action)] $cmd"; $msg | Out-File -FilePath $log -Append -Encoding utf8; Write-Output $msg
    $results += [pscustomobject]$entry; continue
  }
  Push-Location $p.path
  try {
    $proc = Start-Process -FilePath "cmd.exe" -ArgumentList "/c", $cmd -NoNewWindow -PassThru -RedirectStandardOutput "$log.stdout" -RedirectStandardError "$log.stderr"
    $exited = $proc.WaitForExit($TimeoutSec * 1000)
    if (-not $exited) { try { $proc.Kill() } catch {}; throw "timeout after ${TimeoutSec}s" }
    $proc.WaitForExit()
    $proc.Refresh()
    $exitCode = [int]$proc.ExitCode
    if (Test-Path "$log.stdout") { Get-Content "$log.stdout" -Raw | Out-File -FilePath $log -Append -Encoding utf8; Remove-Item "$log.stdout" -Force -ErrorAction SilentlyContinue }
    if (Test-Path "$log.stderr") { Get-Content "$log.stderr" -Raw | Out-File -FilePath $log -Append -Encoding utf8; Remove-Item "$log.stderr" -Force -ErrorAction SilentlyContinue }
    if ($exitCode -ne 0) { $entry.error = "exit $exitCode" } else { $entry.ok = $true }
  } catch {
    $_.Exception.Message | Out-File -FilePath $log -Append -Encoding utf8
    $entry.error = $_.Exception.Message
  } finally { Pop-Location }
  $results += [pscustomobject]$entry
  $line = if ($entry.ok) { "OK $($p.name) [$($entry.action)]" } else { "FAIL $($p.name) [$($entry.action)] $($entry.error)" }
  $line | Out-File -FilePath $log -Append -Encoding utf8; Write-Output $line
}
$actionName = if ($Install) { "install" } elseif ($Test) { "test" } else { "build" }
$status = [ordered]@{ time=(Get-Date -Format o); config=$Config; action=$actionName; results=$results }
$status | ConvertTo-Json -Depth 8 | Set-Content (Join-Path $LogDir "latest-status.json") -Encoding utf8
$history = [ordered]@{ time=$status.time; action=$status.action; ok=@($results | Where-Object {$_.ok}).Count; fail=@($results | Where-Object {-not $_.ok -and -not $_.skipped}).Count; skip=@($results | Where-Object {$_.skipped}).Count; projects=@($results | ForEach-Object {$_.name}) }
($history | ConvertTo-Json -Compress -Depth 6) | Out-File -FilePath (Join-Path $LogDir "history.jsonl") -Append -Encoding utf8
if ($results | Where-Object { -not $_.ok -and -not $_.skipped }) { exit 1 }
