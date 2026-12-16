@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo [Erreur] Node.js n'est pas installe. Installez Node.js LTS depuis https://nodejs.org puis relancez start.bat.
  pause
  exit /b 1
)
netstat -ano | findstr ":3001 " | findstr "LISTENING" >nul 2>&1
if not errorlevel 1 (
  echo Le serveur Khotwa semble deja demarre sur le port 3001. Ouverture du navigateur...
  start "" "http://localhost:3001/index.html"
  exit /b 0
)
echo Demarrage de Khotwa... le site s'ouvrira des que l'API sera prete.
start "" /b node -e "const http=require('http'),cp=require('child_process');let n=0;const t=setInterval(function(){n++;const req=http.get('http://localhost:3001/news',function(r){r.resume();clearInterval(t);cp.exec('start http://localhost:3001/index.html')});req.on('error',function(){if(n===30)clearInterval(t)});req.setTimeout(800,function(){req.destroy()})},1000)"
call npm start
pause
