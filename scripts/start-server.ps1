# Chạy Christmas World và tự khởi động lại nếu tiến trình bị dừng (NFR-007).
# Dùng với Windows Task Scheduler: "At startup" → powershell.exe -ExecutionPolicy Bypass -File "<thư mục dự án>\scripts\start-server.ps1"
$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$logDir = Join-Path $root "data\logs"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$log = Join-Path $logDir "supervisor.log"

while ($true) {
  Add-Content -Path $log -Value "$(Get-Date -Format s) Khởi động Christmas World"
  & node "dist\server\index.js"
  Add-Content -Path $log -Value "$(Get-Date -Format s) Tiến trình dừng (mã $LASTEXITCODE) – khởi động lại sau 5 giây"
  Start-Sleep -Seconds 5
}
