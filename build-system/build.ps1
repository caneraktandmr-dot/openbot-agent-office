param(
  [string]$Name = "agent-office-premium",
  [string]$Config = "C:\Users\User\agent-office\build-system\projects.json",
  [string]$LogDir = "C:\Users\User\agent-office\build-system\logs",
  [switch]$All
)
$ErrorActionPreference = "Stop"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
$cfg = Get-Content $Config -Raw | ConvertFrom-Json
$targets = if ($All) { $cfg.projects } else { $cfg.projects | Where-Object { $_.name -eq $Name } }
if (-not $targets) { throw "Project not found: $Name" }
$results = @()
foreach ($p in $targets) {
  $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
  $log = Join-Path $LogDir "$($p.name)-$stamp.log"
  $entry = @{ name=$p.name; path=$p.path; ok=$false; log=$log; time=(Get-Date -Format o) }
  "[$(Get-Date -Format o)] START $($p.name) path=$($p.path) cmd=$($p.build)" | Tee-Object -FilePath $log -Append | Out-Null
  if (!(Test-Path $p.path)) { $entry.error = "path missing"; $results += $entry; continue }
  Push-Location $p.path
  try {
    $out = Invoke-Expression $p.build 2>&1 | Out-String
    $out | Out-File -FilePath $log -Append -Encoding utf8
    if ($LASTEXITCODE -ne 0) { $entry.error = "exit $LASTEXITCODE" } else { $entry.ok = $true }
  } catch {
    $_.Exception.Message | Out-File -FilePath $log -Append -Encoding utf8
    $entry.error = $_.Exception.Message
  } finally { Pop-Location }
  $results += $entry
  $line = if ($entry.ok) { "OK $($p.name)" } else { "FAIL $($p.name) $($entry.error)" }
  Write-Output $line
}
$status = @{ time=(Get-Date -Format o); results=$results }
$status | ConvertTo-Json -Depth 6 | Set-Content (Join-Path $LogDir "latest-status.json") -Encoding utf8
if ($results | Where-Object { -not $_.ok }) { exit 1 }
