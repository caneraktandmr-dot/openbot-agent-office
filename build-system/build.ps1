param(
  [string]$Name = "agent-office-premium",
  [string]$Config = "",
  [string]$LogDir = "",
  [switch]$All,
  [switch]$List,
  [switch]$Doctor,
  [switch]$Install,
  [switch]$EnsureDeps,
  [switch]$Test,
  [switch]$Lint,
  [switch]$Typecheck,
  [switch]$Smoke,
  [switch]$DryRun,
  [switch]$SkipMissing,
  [switch]$Report,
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

function Get-ActionName {
  if ($EnsureDeps) { return "ensure-deps" }
  if ($Install) { return "install" }
  if ($Lint) { return "lint" }
  if ($Typecheck) { return "typecheck" }
  if ($Smoke) { return "smoke" }
  if ($Test) { return "test" }
  return "build"
}
function Get-CommandFor($p, $action) {
  switch ($action) {
    "install" { return $p.install }
    "ensure-deps" {
      if ($p.install) {
        if (Test-Path (Join-Path $p.path "package.json")) { if (!(Test-Path (Join-Path $p.path "node_modules"))) { return $p.install } }
        if (Test-Path (Join-Path $p.path "pyproject.toml")) { return $p.install }
      }
      return ""
    }
    "lint" { return $p.lint }
    "typecheck" { return $p.typecheck }
    "smoke" { return $p.smoke }
    "test" { return $p.test }
    default { return $p.build }
  }
}

if ($Report) {
  $statusPath = Join-Path $LogDir "latest-status.json"
  $historyPath = Join-Path $LogDir "history.jsonl"
  if (!(Test-Path $statusPath)) { throw "No status found. Run a build first." }
  $status = Get-Content $statusPath -Raw -Encoding UTF8 | ConvertFrom-Json
  $lines = @("# Build Report", "", "- Time: $($status.time)", "- Action: $($status.action)", "- Config: $($status.config)", "", "| Project | Result | Action | Note |", "|---|---|---|---|")
  foreach ($r in $status.results) {
    $res = if ($r.ok) { "OK" } elseif ($r.skipped) { "SKIP" } else { "FAIL" }
    $note = if ($r.error) { $r.error } elseif ($r.note) { $r.note } else { "" }
    $lines += "| $($r.name) | $res | $($r.action) | $note |"
  }
  $reportPath = Join-Path $LogDir "report.md"
  $lines -join "`n" | Set-Content $reportPath -Encoding UTF8
  Write-Output "REPORT $reportPath"
  exit 0
}

if ($List) {
  $projects | Select-Object name,type,enabled,required,path,build,install,test,lint,typecheck,smoke | Format-Table -AutoSize | Out-String | Write-Output
  exit 0
}

if ($Doctor) {
  $report = foreach ($p in $projects) {
    $hasPath = Test-Path $p.path
    $hasNode = Test-Path (Join-Path $p.path "package.json")
    $hasPy = Test-Path (Join-Path $p.path "pyproject.toml")
    $hasNodeModules = Test-Path (Join-Path $p.path "node_modules")
    $needsInstall = $false
    if ($hasNode -and -not $hasNodeModules) { $needsInstall = $true }
    [pscustomobject]@{ name=$p.name; enabled=$p.enabled; required=$p.required; path=$hasPath; packageJson=$hasNode; pyproject=$hasPy; node_modules=$hasNodeModules; needsInstall=$needsInstall }
  }
  $report | Format-Table -AutoSize | Out-String | Write-Output
  $report | ConvertTo-Json -Depth 6 | Set-Content (Join-Path $LogDir "doctor.json") -Encoding UTF8
  exit 0
}

$actionName = Get-ActionName
$targets = if ($All) { $projects | Where-Object { $_.enabled -ne $false } } else { $projects | Where-Object { $_.name -eq $Name } }
if (-not $targets) { throw "Project not found: $Name" }

$results = @()
foreach ($p in $targets) {
  $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
  $rand = [Guid]::NewGuid().ToString('N').Substring(0,6)
  $log = Join-Path $LogDir "$($p.name)-$stamp-$rand.log"
  $entry = [ordered]@{ name=$p.name; path=$p.path; ok=$false; skipped=$false; log=$log; time=(Get-Date -Format o); action=$actionName; required=[bool]$p.required }
  $cmd = Get-CommandFor $p $actionName
  "[$(Get-Date -Format o)] START $($p.name) action=$actionName path=$($p.path) cmd=$cmd" | Out-File -FilePath $log -Append -Encoding utf8
  if (!(Test-Path $p.path)) {
    $entry.error = "path missing"
    if ($SkipMissing -or $All) { $entry.skipped = $true; $msg="SKIP $($p.name) path missing"; $msg | Out-File -FilePath $log -Append -Encoding utf8; Write-Output $msg; $results += [pscustomobject]$entry; continue }
    $results += [pscustomobject]$entry; "FAIL $($p.name) path missing" | Write-Output; continue
  }
  if (-not $cmd) {
    $entry.skipped = $true; $entry.ok = $true; $entry.note = "no command for action"
    $msg = "SKIP $($p.name) no $actionName command"; $msg | Out-File -FilePath $log -Append -Encoding utf8; Write-Output $msg
    $results += [pscustomobject]$entry; continue
  }
  if ($DryRun) {
    $entry.skipped = $true; $entry.ok = $true; $entry.note = "dry-run"
    $msg = "DRYRUN $($p.name) [$actionName] $cmd"; $msg | Out-File -FilePath $log -Append -Encoding utf8; Write-Output $msg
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
  $line = if ($entry.ok) { "OK $($p.name) [$actionName]" } else { "FAIL $($p.name) [$actionName] $($entry.error)" }
  $line | Out-File -FilePath $log -Append -Encoding utf8; Write-Output $line
}
$status = [ordered]@{ time=(Get-Date -Format o); config=$Config; action=$actionName; results=$results }
$status | ConvertTo-Json -Depth 8 | Set-Content (Join-Path $LogDir "latest-status.json") -Encoding UTF8
$history = [ordered]@{ time=$status.time; action=$status.action; ok=@($results | Where-Object {$_.ok}).Count; fail=@($results | Where-Object {-not $_.ok -and -not $_.skipped}).Count; skip=@($results | Where-Object {$_.skipped}).Count; projects=@($results | ForEach-Object {$_.name}) }
($history | ConvertTo-Json -Compress -Depth 6) | Out-File -FilePath (Join-Path $LogDir "history.jsonl") -Append -Encoding utf8
# fail only on required failures or explicit single-target failures
$failed = @($results | Where-Object { -not $_.ok -and -not $_.skipped })
$requiredFailed = @($failed | Where-Object { $_.required })
if (-not $All -and $failed.Count -gt 0) { exit 1 }
if ($All -and $requiredFailed.Count -gt 0) { exit 1 }
