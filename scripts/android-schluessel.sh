#!/usr/bin/env bash
# Erzeugt einmalig den Signaturschlüssel der Android-App (Mac oder Linux, braucht nur openssl).
#   bash scripts/android-schluessel.sh [Ordner]      Standard: ~/Pruefungsplaner-Schluessel
# Danach die drei Werte als Secrets im Repo eintragen (README, Android-App). Der Ordner gehört
# in eine Sicherung und nie ins Repo: Geht der Schlüssel verloren, müssen alle die App neu installieren.
set -euo pipefail
umask 077
ZIEL="${1:-$HOME/Pruefungsplaner-Schluessel}"
if [ -e "$ZIEL/pruefungsplaner.keystore" ]; then
  echo "Es gibt schon einen Schlüssel in $ZIEL. Er bleibt, wie er ist." >&2
  exit 1
fi
mkdir -p "$ZIEL"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
openssl rand -hex 24 > "$ZIEL/ANDROID_KEYSTORE_PASSWORD.txt"
echo "pruefungsplaner" > "$ZIEL/ANDROID_KEY_ALIAS.txt"
openssl req -x509 -newkey rsa:4096 -sha256 -days 10000 -nodes -subj "/CN=Pruefungsplaner" \
  -keyout "$TMP/key.pem" -out "$TMP/cert.pem" 2>/dev/null
openssl pkcs12 -export -name pruefungsplaner -inkey "$TMP/key.pem" -in "$TMP/cert.pem" \
  -passout "file:$ZIEL/ANDROID_KEYSTORE_PASSWORD.txt" -out "$TMP/neu.keystore"
openssl base64 -A -in "$TMP/neu.keystore" > "$ZIEL/ANDROID_KEYSTORE_BASE64.txt"
mv "$TMP/neu.keystore" "$ZIEL/pruefungsplaner.keystore"
echo "Fertig. In $ZIEL liegt je Secret eine Datei, der Dateiname ist der Name des Secrets:"
ls "$ZIEL"
echo "Eintragen unter https://github.com/Nomisimo/Klausurplaner-/settings/secrets/actions"
