@echo off
cd /d "%~dp0"
start "" http://localhost:3140
python -m http.server 3140
