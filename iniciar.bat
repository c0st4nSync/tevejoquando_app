@echo off
cd /d "%~dp0"
if not exist "app\dist\index.html" (
  echo Primeira vez: instalando e gerando o site...
  pushd app
  call npm install
  call npm run build
  popd
)
start "" http://localhost:8321
node server.js
pause
