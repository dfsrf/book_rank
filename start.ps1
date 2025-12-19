# PowerShell 启动脚本
Write-Host "🚀 启动图书排行榜应用..." -ForegroundColor Green

Set-Location "c:\Users\Admin\Desktop\前端考核\book-rank"

# 检查依赖
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 首次运行，正在安装依赖..." -ForegroundColor Yellow
    npm install
}

Write-Host "🌟 启动开发服务器..." -ForegroundColor Blue
Write-Host "服务器将在 http://localhost:3000 启动" -ForegroundColor Cyan

npm run dev