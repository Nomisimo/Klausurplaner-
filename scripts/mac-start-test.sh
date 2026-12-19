#!/usr/bin/env bash
# Startet die gebaute Mac-App und prüft, dass sie nach 20 Sekunden noch läuft.
set -u
APP=$(ls -d release/mac*/*.app | head -1)
echo "App: $APP"
file "$APP"/Contents/MacOS/*
codesign --verify --deep --strict --verbose=2 "$APP"
BIN=$(ls "$APP"/Contents/MacOS/* | head -1)
ELECTRON_ENABLE_LOGGING=1 "$BIN" --enable-logging=stderr > start.log 2>&1 &
PID=$!
sleep 20
if kill -0 "$PID" 2>/dev/null; then
  echo "läuft nach 20 s"
  kill "$PID"
  tail -40 start.log
  exit 0
fi
wait "$PID"
echo "::error::App beendet mit Code $? innerhalb von 20 s"
cat start.log
f=$(ls -t ~/Library/Logs/DiagnosticReports/*.ips 2>/dev/null | head -1)
[ -n "$f" ] && head -c 6000 "$f"
exit 1
