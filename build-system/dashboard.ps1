param(
  [string]$LogDir = "",
  [string]$OutFile = ""
)
if (-not $LogDir) { $LogDir = Join-Path $PSScriptRoot "logs" }
if (-not $OutFile) { $OutFile = Join-Path $LogDir "dashboard.html" }
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
$status = if (Test-Path (Join-Path $LogDir "latest-status.json")) { Get-Content (Join-Path $LogDir "latest-status.json") -Raw -Encoding UTF8 } else { "null" }
$doctor = if (Test-Path (Join-Path $LogDir "doctor.json")) { Get-Content (Join-Path $LogDir "doctor.json") -Raw -Encoding UTF8 } else { "null" }
$history = @()
if (Test-Path (Join-Path $LogDir "history.jsonl")) { $history = Get-Content (Join-Path $LogDir "history.jsonl") -Encoding UTF8 | Where-Object { $_.Trim() } }
$historyJson = "[" + ($history -join ",") + "]"
$html = @"
<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Build System Dashboard</title>
<style>
body{font-family:system-ui,Segoe UI,Arial,sans-serif;background:#0f141a;color:#e8eef5;margin:0;padding:24px}
h1{margin:0 0 8px;font-size:28px} .muted{color:#9aa7b5} .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:20px 0}
.card{background:#171d25;border:1px solid #2a3441;border-radius:12px;padding:16px}
.big{font-size:28px;font-weight:700} table{width:100%;border-collapse:collapse;margin-top:10px}
th,td{padding:10px;border-bottom:1px solid #2a3441;text-align:left;font-size:14px}
.ok{color:#7ee787} .fail{color:#ff8a8a} .skip{color:#f2cc60}
.pill{display:inline-block;padding:2px 8px;border-radius:999px;background:#243041;font-size:12px}
</style></head><body>
<h1>OpenBot Build System</h1>
<div class="muted">Otonom build/test durumu</div>
<div class="grid">
  <div class="card"><div class="muted">Son aksiyon</div><div id="action" class="big">-</div></div>
  <div class="card"><div class="muted">Başarılı</div><div id="ok" class="big ok">0</div></div>
  <div class="card"><div class="muted">Hatalı</div><div id="fail" class="big fail">0</div></div>
  <div class="card"><div class="muted">Atlanan</div><div id="skip" class="big skip">0</div></div>
</div>
<div class="card"><h3>Son çalıştırma</h3><div id="meta" class="muted"></div>
<table><thead><tr><th>Proje</th><th>Durum</th><th>Aksiyon</th><th>Gerekli</th><th>Not</th></tr></thead><tbody id="rows"></tbody></table></div>
<div class="card" style="margin-top:12px"><h3>Doctor</h3><table><thead><tr><th>Proje</th><th>Path</th><th>package.json</th><th>pyproject</th><th>node_modules</th><th>needsInstall</th></tr></thead><tbody id="doctor"></tbody></table></div>
<div class="card" style="margin-top:12px"><h3>Geçmiş</h3><table><thead><tr><th>Zaman</th><th>Aksiyon</th><th>OK</th><th>Fail</th><th>Skip</th></tr></thead><tbody id="history"></tbody></table></div>
<script>
const status = $status;
const doctor = $doctor;
const history = $historyJson;
function esc(s){return String(s??'').replace(/[&<>]/g,m=>({ '&':'&amp;','<':'&lt;','>':'&gt;' }[m]))}
if(status){
  document.getElementById('action').textContent=status.action||'-';
  const rs=status.results||[];
  document.getElementById('ok').textContent=rs.filter(r=>r.ok).length;
  document.getElementById('fail').textContent=rs.filter(r=>!r.ok&&!r.skipped).length;
  document.getElementById('skip').textContent=rs.filter(r=>r.skipped).length;
  document.getElementById('meta').textContent = (status.time||'') + ' | ' + (status.config||'');
  document.getElementById('rows').innerHTML = rs.map(r=>`<tr><td>${esc(r.name)}</td><td class="${r.ok?'ok':(r.skipped?'skip':'fail')}">${r.ok?'OK':(r.skipped?'SKIP':'FAIL')}</td><td>${esc(r.action)}</td><td>${r.required?'evet':'hayır'}</td><td>${esc(r.error||r.note||'')}</td></tr>`).join('');
}
if(Array.isArray(doctor)){
  document.getElementById('doctor').innerHTML = doctor.map(d=>`<tr><td>${esc(d.name)}</td><td>${d.path?'✓':'✗'}</td><td>${d.packageJson?'✓':'-'}</td><td>${d.pyproject?'✓':'-'}</td><td>${d.node_modules?'✓':'-'}</td><td>${d.needsInstall?'evet':'hayır'}</td></tr>`).join('');
}
document.getElementById('history').innerHTML = history.slice(-20).reverse().map(h=>`<tr><td>${esc(h.time)}</td><td>${esc(h.action)}</td><td>${esc(h.ok)}</td><td>${esc(h.fail)}</td><td>${esc(h.skip)}</td></tr>`).join('');
</script></body></html>
"@
$html | Set-Content $OutFile -Encoding UTF8
Write-Output "DASHBOARD $OutFile"
