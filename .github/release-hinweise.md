
---

### Download

| System | Datei |
|---|---|
| Windows 10/11 (x64) | `Pruefungsplaner-…-win-x64.exe` |
| macOS Apple Silicon (M1–M4) | `Pruefungsplaner-…-mac-arm64.dmg` |
| macOS Intel | `Pruefungsplaner-…-mac-x64.dmg` |
| Android 8 oder neuer | `Pruefungsplaner-…-android.apk` |
| Web-App für den Planer-Server | `pruefungsplaner.html` (holt der Server selbst: in der App unter Profil → Server-Einstellungen → Web-App auf dem Server) |

**Hinweis:** Die Installer sind nicht mit einem Entwicklerzertifikat signiert.

- **Windows:** SmartScreen meldet „Unbekannter Herausgeber“ → „Weitere Informationen“ → „Trotzdem ausführen“.
- **macOS:** Beim ersten Start die App im Finder mit Rechtsklick → „Öffnen“ starten. Meldet macOS „beschädigt“, einmal im Terminal ausführen: `xattr -cr /Applications/Prüfungsplaner.app`
- **Android:** Die APK im Browser laden und antippen. Beim ersten Mal fragt Android, ob der Browser Apps installieren darf: erlauben.

Die App prüft beim Start, ob hier eine neuere Version liegt. Unter Windows lädt sie das Update selbst und installiert es nach Bestätigung, am Mac lädt sie das DMG, unter Android die APK.
