# Build System

Otonom build sistemi: `projects.json` kaydındaki projeleri tek komutla build/test/install eder, log ve durum üretir.

## Komutlar

```powershell
# Liste
powershell -ExecutionPolicy Bypass -File build-system/build.ps1 -List

# Ortam kontrolü
powershell -ExecutionPolicy Bypass -File build-system/build.ps1 -Doctor

# Tek proje build
powershell -ExecutionPolicy Bypass -File build-system/build.ps1 -Name agent-office-premium

# Tüm projeler
powershell -ExecutionPolicy Bypass -File build-system/build.ps1 -All

# Dry run
powershell -ExecutionPolicy Bypass -File build-system/build.ps1 -All -DryRun

# Install / Test
powershell -ExecutionPolicy Bypass -File build-system/build.ps1 -Name greenware -Test
powershell -ExecutionPolicy Bypass -File build-system/build.ps1 -Name cadam -Install
```

## Çıktılar
- `build-system/logs/*.log` — komut çıktısı
- `build-system/logs/latest-status.json` — son çalıştırma özeti
- `build-system/logs/history.jsonl` — çalıştırma geçmişi

## Yeni proje ekleme
`projects.json` içine kayıt ekle:
`name`, `path`, `build`, `type`, `install`, `test`, `enabled`, `tags`, `note`.

## Not
`build-office.ps1` eski wrapper’dır; `build.ps1` kullanılmalı.
