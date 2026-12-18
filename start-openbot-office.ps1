# Starts the Agent Office server and the OpenBot bridge if they are not already up.
$ErrorActionPreference = 'Continue'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$project = Join-Path $env:USERPROFILE 'OpenBot\Shared\agent-office-live'
$node = (Get-Command node -ErrorAction SilentlyContinue).Source
if (-not $node) { Write-Host 'Node.js 22.5 or newer is required.'; exit 1 }
$ver = (& $node --version).TrimStart('v') -split '\.'
$nodeOk = ([int]$ver[0] -gt 22) -or ([int]$ver[0] -eq 22 -and [int]$ver[1] -ge 5)
if (-not $nodeOk) { Write-Host "Node.js 22.5 or newer is required (found $(& $node --version)); node:sqlite is used by the server."; exit 1 }
New-Item -ItemType Directory -Force -Path $project | Out-Null
$env:AGENT_OFFICE_PROJECT = $project

function Get-Office {
  try {
    $r = Invoke-RestMethod -Uri 'http://127.0.0.1:4777/health' -TimeoutSec 2
    if ($r.ok) { return $r }
  } catch {}
  return $null
}

$office = Get-Office
if ($office) {
  if ($office.project -ne $project) {
    Write-Host "Another Agent Office server is already using port 4777 (project: $($office.project), pid: $($office.pid))."
    Write-Host 'Stop that process first, then run this launcher again so the fixed OpenBot fork is served.'
    exit 1
  }
} else {
  Start-Process -FilePath $node -ArgumentList @('--experimental-sqlite', (Join-Path $root 'plugin\office\ctl.mjs'), 'start', $project) -WindowStyle Hidden -WorkingDirectory $project
  $i = 0
  while ($i -lt 30) {
    Start-Sleep -Milliseconds 400
    $office = Get-Office
    if ($office -and $office.project -eq $project) { break }
    $i++
  }
  if (-not $office -or $office.project -ne $project) {
    Write-Host 'Agent Office server did not come up with the expected project on port 4777. Run: node plugin\office\ctl.mjs doctor'
    exit 1
  }
}

$bridge = Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" | Where-Object { $_.CommandLine -like '*openbot-bridge.mjs*' }
if (-not $bridge) {
  $out = Join-Path $env:TEMP 'agent-office-openbot-bridge.log'
  $err = Join-Path $env:TEMP 'agent-office-openbot-bridge.err.log'
  Start-Process -FilePath $node -ArgumentList @('--experimental-sqlite', (Join-Path $root 'plugin\office\openbot-bridge.mjs')) -WindowStyle Hidden -WorkingDirectory $project -RedirectStandardOutput $out -RedirectStandardError $err
}
Write-Host 'Agent Office is running at http://127.0.0.1:4777/premium/'
