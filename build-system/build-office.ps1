# Legacy wrapper. Prefer build.ps1.
param(
  [string]$Project = "",
  [string]$LogDir = ""
)
$script = Join-Path $PSScriptRoot "build.ps1"
$args = @("-Name", "agent-office-premium")
if ($LogDir) { $args += @("-LogDir", $LogDir) }
& powershell -ExecutionPolicy Bypass -File $script @args
exit $LASTEXITCODE
