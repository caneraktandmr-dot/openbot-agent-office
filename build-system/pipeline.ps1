param(
  [string]$Source = "",
  [string]$Target = "C:\Users\User\agent-office\caneraktandmr-dot\openbot-agent-office\premium-app\public\models",
  [switch]$ListOnly
)
$ErrorActionPreference = "Stop"
if (-not $Source) { throw "Provide -Source folder with .glb/.gltf/.png files" }
if (!(Test-Path $Source)) { throw "Source not found: $Source" }
New-Item -ItemType Directory -Force -Path $Target | Out-Null
$files = Get-ChildItem $Source -File | Where-Object { $_.Extension -in '.glb','.gltf','.png','.jpg','.jpeg','.webp' }
if ($ListOnly) { $files | Select-Object Name,Length,LastWriteTime | Format-Table -AutoSize | Out-String | Write-Output; exit 0 }
$copied = @()
foreach ($f in $files) {
  Copy-Item $f.FullName (Join-Path $Target $f.Name) -Force
  $copied += $f.Name
}
# update extras manifest if target is extras folder
$manifest = Join-Path $Target "manifest.json"
if ((Split-Path $Target -Leaf) -eq "extras") {
  $names = Get-ChildItem $Target -Filter *.glb | Select-Object -ExpandProperty BaseName
  $names | ConvertTo-Json | Set-Content $manifest -Encoding UTF8
}
[pscustomobject]@{ copied=$copied.Count; target=$Target; files=$copied } | ConvertTo-Json -Depth 5 | Write-Output
