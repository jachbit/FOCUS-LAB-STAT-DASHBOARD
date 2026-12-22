@echo off
title F.O.C.U.S. Human Body Lab - Jachbit 2026
rem Serves the page to this computer only, on port 8147. Keep this window open while using it.
rem Always open it this way: the browser keeps the data under this address.
cd /d "%~dp0"
start "" "http://127.0.0.1:8147/index.html"
python -m http.server 8147 --bind 127.0.0.1
pause
