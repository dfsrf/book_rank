@echo off
echo 正在启动图书排行榜应用...
echo.
cd /d "c:\Users\Admin\Desktop\前端考核\book-rank"

echo 检查依赖...
if not exist node_modules (
    echo 首次运行，正在安装依赖...
    npm install
)

echo 启动开发服务器...
npm run dev

pause