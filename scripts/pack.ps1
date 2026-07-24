# 打包扩展：将 src/ 内容压成 dist/doh-switcher-<版本>.zip（manifest 位于 zip 根目录）
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$manifest = Get-Content (Join-Path $root "src\manifest.json") -Raw | ConvertFrom-Json
$version = $manifest.version
$dist = Join-Path $root "dist"
New-Item -ItemType Directory -Force -Path $dist | Out-Null
$out = Join-Path $dist "doh-switcher-$version.zip"
if (Test-Path $out) { Remove-Item $out }
Compress-Archive -Path (Join-Path $root "src\*") -DestinationPath $out
Write-Host "已生成 $out"
