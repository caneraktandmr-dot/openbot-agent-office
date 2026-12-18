param(
  [string]$Project = "C:\Users\User\agent-office\caneraktandmr-dot\openbot-agent-office\premium-app",
  [string]$LogDir = "C:\Users\User\agent-office\build-system\logs"
)
$ErrorActionPreference = "Stop"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$log = Join-Path $LogDir "build-$stamp.log"
function Write-Log($msg) { $line = "[$(Get-Date -Format o)] $msg"; $line | Tee-Object -FilePath $log -Append }
Write-Log "START build project=$Project"
Push-Location $Project
try {
  $out = & npm run build 2>&1 | Out-String
  $out | Out-File -FilePath $log -Append -Encoding utf8
  if ($LASTEXITCODE -ne 0) { Write-Log "FAIL exit=$LASTEXITCODE"; exit $LASTEXITCODE }
  Write-Log "OK build passed"
  $status = @{ ok=$true; project=$Project; time=(Get-Date -Format o); log=$log }
  $status | ConvertTo-Json | Set-Content (Join-Path $LogDir "latest-status.json") -Encoding utf8
  Write-Output "BUILD_OK log=$log"
} catch {
  Write-Log "ERROR $($_.Exception.Message)"
  $status = @{ ok=$false; project=$Project; time=(Get-Date -Format o); log=$log; error=$_.Exception.Message }
  $status | ConvertTo-Json | Set-Content (Join-Path $LogDir "latest-status.json") -Encoding utf8
  throw
} finally {
  Pop-Location
}
