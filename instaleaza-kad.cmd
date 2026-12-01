@echo off
setlocal
title Instalare K.A.D
echo.
echo   Instalare K.A.D - ERP Forja
echo   ---------------------------
echo.
set "URL=https://kad-system.ro/login.html"
set "DIR=%LOCALAPPDATA%\KAD"
if not exist "%DIR%" mkdir "%DIR%"

rem browserul: Chrome daca exista, altfel Edge (exista pe orice Windows 10/11)
set "BR="
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "BR=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined BR if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "BR=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined BR if exist "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" set "BR=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
if not defined BR if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "BR=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not defined BR if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" set "BR=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not defined BR (
  echo   Nu am gasit Chrome sau Edge pe acest calculator.
  echo   Instaleaza Google Chrome si ruleaza din nou.
  pause
  exit /b 1
)

echo   Descarc iconita...
powershell -NoProfile -ExecutionPolicy Bypass -Command "try{[Net.ServicePointManager]::SecurityProtocol='Tls12';Invoke-WebRequest -UseBasicParsing 'https://kad-system.ro/kad-app.ico' -OutFile '%DIR%\kad.ico'}catch{}"

echo   Creez scurtaturile (Desktop si meniul Start)...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
 "$w=New-Object -ComObject WScript.Shell;" ^
 "$paths=@([Environment]::GetFolderPath('Desktop'),[Environment]::GetFolderPath('Programs'));" ^
 "foreach($p in $paths){$s=$w.CreateShortcut((Join-Path $p 'K.A.D.lnk'));$s.TargetPath='%BR%';$s.Arguments='--app=%URL%';$s.Description='K.A.D - ERP Forja';if(Test-Path '%DIR%\kad.ico'){$s.IconLocation='%DIR%\kad.ico,0'};$s.Save()}"

echo.
echo   Gata! K.A.D apare pe Desktop si in meniul Start.
echo   Se deschide acum...
start "" "%BR%" --app=%URL%
timeout /t 3 >nul
endlocal
