# Baukasten für die eigene Antje

`src/antje/baukasten.js` enthält Köpfe, Mützen, Kopfbedeckungen und Körper für den Antje-Designer. Die Teile entstehen aus den
Original-Motiven (Paket antje-svg-v3): getrennt, von Farbresten befreit, geglättet und neu als Kurven nachgezogen.
Die Warnweste ist auf den Körper aus Motiv 020 gelegt, weil im Original ein Absperrgitter davor steht.

Neu bauen (braucht Playwright und `pip install numpy scipy opencv-python-headless potracer`):

```
node scripts/antje-rohbild.cjs <antje-svg-v3>/svg /tmp/roh antje_001_moin_begruessung …   # alle Motive aus GES, HUT und KOE
python3 scripts/antje-baukasten.py /tmp/roh src/antje/baukasten.js
```

Kamera, Tonangel, Filmklappe, Kopfhörer und Regie-Kappe haben kein Original-Motiv, sie sind im Skript gezeichnet (`NEU`).
Die Kappe im Motiv 213 ist dieselbe Zeichnung, gesetzt auf Motiv 061.

Ein neues Teil: Funktion in `NEU` oder Eintrag in `GES`, `HUT` oder `KOE` im Skript und Titel in `src/antje/designer.js`. Liegt es in Truhen, gehört dazu ein Outfit in `src/data/sammelkarten.js`,
mit `beruf`, wenn es nur ein Beruf sammelt.
