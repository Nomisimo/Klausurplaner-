// Nachschlagewerk: kurze Einträge zum schnellen Nachlesen. Admins ergänzen oder ersetzen Einträge
// über den Server (Konto → Nachschlagewerk, gleiche Felder). Format je Eintrag:
// { id, titel, fach, stichworte: [...], text, tabelle?: { kopf: [...], zeilen: [[...]] }, quelle }
// text: Absätze mit Leerzeile, Zeilen mit „- “ werden Aufzählung, „- 1. “ nummeriert, „## “ ist eine Zwischenüberschrift.
// Steht in einem Punkt vorn ein kurzer Begriff mit Doppelpunkt, zeigt die App ihn fett.
// Dazu optional: themen (Themen der Lernfelder), grafik (SVG-Schaubild), bildtext, siehe (ids verwandter Einträge),
// zeichen (ids aus zeichen.js: der Eintrag zeigt sie als Tafel).

import { AUS_FORMELSAMMLUNG, ERGAENZUNG, ZU_BESTEHENDEN } from './lexikon-ergaenzung.js';
import { PRAXIS } from './lexikon-praxis.js';
import { ZEICHEN_EINTRAEGE } from './zeichen.js';

const GRUNDEINTRAEGE = [
  {
    id: 'brandklassen',
    titel: 'Brandklassen',
    fach: 'planorg',
    stichworte: ['Brandklasse', 'Brandklassen', 'Fettbrand', 'Metallbrand'],
    text: 'Brände werden nach dem brennenden Stoff eingeteilt. Die Brandklasse steht als Piktogramm auf jedem Feuerlöscher und zeigt, wofür er geeignet ist. Eine Brandklasse E gibt es nicht mehr.',
    tabelle: {
      kopf: ['Klasse', 'Brennender Stoff', 'Beispiele'],
      zeilen: [
        ['A', 'feste Stoffe, meist mit Glut', 'Holz, Papier, Textilien, Molton'],
        ['B', 'flüssige oder flüssig werdende Stoffe', 'Benzin, Öl, Lacke, Kunststoffe'],
        ['C', 'Gase', 'Propan, Butan, Erdgas'],
        ['D', 'Metalle', 'Aluminium-, Magnesiumspäne'],
        ['F', 'Speiseöle und -fette', 'Fritteuse im Catering'],
      ],
    },
    quelle: 'DIN EN 2 (Brandklassen)',
  },
  {
    id: 'feuerloescher',
    titel: 'Feuerlöscher und Löschmittel',
    fach: 'planorg',
    stichworte: ['Feuerlöscher', 'Löschmittel', 'CO2-Löscher', 'Pulverlöscher', 'Schaumlöscher'],
    text: 'Den Löscher nach Brandklasse wählen. Bei elektrischen Anlagen die Mindestabstände beachten, die auf dem Löscher stehen.\n\n- Von unten nach oben und von vorn nach hinten löschen, mit dem Wind.\n- Mehrere Löscher gleichzeitig statt nacheinander einsetzen.\n- Nach dem Löschen die Brandstelle beobachten, benutzte Löscher nicht wieder aufhängen.',
    tabelle: {
      kopf: ['Löscher', 'Brandklassen', 'Hinweis'],
      zeilen: [
        ['Pulver (ABC)', 'A, B, C', 'sehr verbreitet, Pulver verschmutzt Technik stark'],
        ['Schaum', 'A, B', 'gut für Flüssigkeiten und feste Stoffe'],
        ['Kohlendioxid (CO2)', 'B', 'rückstandsfrei, gut für elektrische Geräte; Erstickungsgefahr in kleinen Räumen'],
        ['Wasser', 'A', 'nicht bei Fett und nicht an Spannung führenden Teilen'],
        ['Fettbrand', 'F (und A, B)', 'für Speisefett in Küchen'],
      ],
    },
    quelle: 'DIN EN 3 (tragbare Feuerlöscher); ASR A2.2; DIN VDE 0132',
  },
  {
    id: 'ip-schutzarten',
    titel: 'IP-Schutzarten',
    fach: 'elektro',
    stichworte: ['IP-Schutzart', 'IP-Code', 'Schutzart', 'IP65', 'IP44', 'IP20'],
    text: 'Der IP-Code hat zwei Ziffern. Die erste sagt, wie gut das Gerät gegen Berühren und Fremdkörper geschützt ist (0 bis 6), die zweite gegen Wasser (0 bis 9). Ein X steht für „nicht geprüft“.',
    tabelle: {
      kopf: ['Ziffer', 'Erste: Fremdkörper', 'Zweite: Wasser'],
      zeilen: [
        ['0', 'kein Schutz', 'kein Schutz'],
        ['2', 'Finger, ab 12,5 mm', 'Tropfwasser schräg bis 15°'],
        ['4', 'Draht, ab 1 mm', 'Spritzwasser von allen Seiten'],
        ['5', 'staubgeschützt', 'Strahlwasser'],
        ['6', 'staubdicht', 'starkes Strahlwasser'],
        ['7', '–', 'zeitweiliges Untertauchen'],
      ],
    },
    quelle: 'DIN EN 60529 (IP-Code)',
  },
  {
    id: 'schutzklassen',
    titel: 'Schutzklassen',
    fach: 'elektro',
    stichworte: ['Schutzklasse', 'Schutzklassen', 'Schutzisolierung', 'Schutzkleinspannung'],
    text: 'Schutzklassen beschreiben, wie ein Gerät gegen elektrischen Schlag geschützt ist.',
    tabelle: {
      kopf: ['Klasse', 'Schutz', 'Erkennen'],
      zeilen: [
        ['I', 'Gehäuse am Schutzleiter (PE)', 'Schutzleiteranschluss, Schuko-Stecker'],
        ['II', 'doppelte oder verstärkte Isolierung', 'Symbol zwei Quadrate ineinander, Euro-Stecker'],
        ['III', 'Betrieb mit Schutzkleinspannung (SELV/PELV)', 'Symbol römische III in Raute'],
      ],
    },
    quelle: 'DIN EN 61140 (Schutzklassen)',
  },
  {
    id: 'sicherheitsregeln',
    titel: 'Fünf Sicherheitsregeln',
    fach: 'elektro',
    stichworte: ['Sicherheitsregeln', 'Freischalten', 'spannungsfrei', 'Spannungsfreiheit'],
    text: 'Vor Arbeiten an elektrischen Anlagen in dieser Reihenfolge, danach in umgekehrter Reihenfolge aufheben:\n\n- 1. Freischalten\n- 2. Gegen Wiedereinschalten sichern\n- 3. Spannungsfreiheit feststellen (allpolig)\n- 4. Erden und kurzschließen\n- 5. Benachbarte, unter Spannung stehende Teile abdecken oder abschranken',
    quelle: 'DIN VDE 0105-100',
  },
  {
    id: 'leiterfarben',
    titel: 'Aderfarben',
    fach: 'elektro',
    stichworte: ['Aderfarbe', 'Aderfarben', 'Schutzleiter', 'Neutralleiter', 'Außenleiter'],
    text: 'Farben der Adern in Niederspannungsleitungen.',
    tabelle: {
      kopf: ['Leiter', 'Kurzzeichen', 'Farbe'],
      zeilen: [
        ['Außenleiter', 'L1, L2, L3', 'braun, schwarz, grau'],
        ['Neutralleiter', 'N', 'blau'],
        ['Schutzleiter', 'PE', 'grün-gelb'],
      ],
    },
    quelle: 'DIN EN 60445 (Leiterkennzeichnung)',
  },
  {
    id: 'dmx512',
    titel: 'DMX512',
    fach: 'licht',
    stichworte: ['DMX', 'DMX512', 'Universe', 'Startadresse', 'Abschlusswiderstand'],
    text: 'Digitales Steuerprotokoll für Licht. Ein Universe hat 512 Kanäle mit je 8 Bit (Werte 0 bis 255).\n\n## Signal und Stecker\n\n- Übertragung nach RS-485 mit 250 kbit/s, nur in eine Richtung.\n- Stecker: XLR 5-polig (Pin 1 Masse, 2 Daten −, 3 Daten +).\n\n## Verkabelung\n\n- Linie, keine Sterne: mit Splitter aufteilen.\n- Am Ende der Linie ein Abschlusswiderstand von 120 Ω.\n- Höchstens 32 Geräte je Linie ohne Verstärker.\n\n## Adressieren\n\n- Startadresse des nächsten Geräts = Startadresse + Kanalzahl.',
    quelle: 'DIN 56930-2; ANSI E1.11 (DMX512-A)',
  },
  {
    id: 'sicherheitszeichen',
    titel: 'Sicherheitszeichen und Farben',
    fach: 'planorg',
    stichworte: ['Sicherheitszeichen', 'Rettungszeichen', 'Verbotszeichen', 'Gebotszeichen', 'Warnzeichen'],
    text: 'Form und Farbe zeigen die Art des Zeichens.',
    tabelle: {
      kopf: ['Farbe', 'Form', 'Bedeutung'],
      zeilen: [
        ['Rot', 'Kreis mit Balken', 'Verbot'],
        ['Rot', 'Quadrat', 'Brandschutz (z. B. Feuerlöscher)'],
        ['Blau', 'Kreis', 'Gebot (z. B. Helm tragen)'],
        ['Gelb', 'Dreieck', 'Warnung'],
        ['Grün', 'Quadrat oder Rechteck', 'Rettungsweg, Erste Hilfe'],
      ],
    },
    quelle: 'DIN EN ISO 7010; ASR A1.3',
  },
  {
    id: 'pegel',
    titel: 'Pegel: Faustregeln',
    fach: 'ton',
    stichworte: ['Schallpegel', 'Pegelerhöhung', 'Bewertungskurven', 'Frequenzbewertung', 'Pegel', 'Dezibel', 'dB', 'Schalldruckpegel', 'Abstandsgesetz'],
    text: '## Was dB-Schritte bedeuten\n\n- +3 dB: doppelte Leistung\n- +6 dB: doppelter Schalldruck (doppelte Spannung)\n- +10 dB: wird etwa doppelt so laut empfunden\n\n## Abstand und mehrere Quellen\n\n- Abstand verdoppeln bei einer Punktquelle im Freien: −6 dB\n- Abstand verdoppeln bei einer Linienquelle (Line-Array im Nahfeld): −3 dB\n- Zwei gleich laute, nicht korrelierte Quellen: +3 dB\n\n## Bewertung\n\n- Aufnahme wie das Ohr: dB(A) senkt Bässe stark ab, dB(C) kaum (für Spitzenpegel)',
    quelle: 'Akustik-Grundlagen (Pegelrechnung)',
  },
  {
    id: 'rettungswege',
    titel: 'Rettungswege in Versammlungsstätten',
    fach: 'planorg',
    stichworte: ['Rettungsweg', 'Rettungswege', 'Notausgang', 'MVStättV'],
    text: 'Die lichte Breite jedes Teils eines Rettungswegs richtet sich nach der Zahl der Personen, die auf ihn angewiesen sind.\n\n- mindestens 1,20 m je 200 Personen\n- Staffelung in Schritten von 0,60 m\n- Rettungswege frei halten, Türen in Fluchtrichtung öffnen lassen\n- Landesfassung der Versammlungsstättenverordnung beachten',
    quelle: 'MVStättV § 7 (Bemessung der Rettungswege)',
  },
  {
    id: 'ohm-leistung',
    titel: 'Ohmsches Gesetz und Leistung',
    fach: 'elektro',
    stichworte: ['Ohmsches Gesetz', 'Leistung', 'Spannung', 'Stromstärke', 'Widerstand'],
    text: '- U = R · I (Spannung in V, Widerstand in Ω, Strom in A)\n- P = U · I (Leistung in W)\n- P = I² · R = U² / R\n- Drehstrom: P = √3 · U · I · cos φ (U = 400 V Außenleiterspannung)',
    quelle: 'Elektrotechnik-Grundlagen',
  },
  {
    id: 'anschlagwinkel',
    titel: 'Anschlagen: Neigungswinkel',
    fach: 'montage',
    stichworte: ['Neigungswinkel', 'Anschlagmittel', 'Zweistrang', 'Spreizwinkel'],
    text: 'Je größer der Neigungswinkel β (gemessen zur Senkrechten), desto größer die Kraft im Strang.\n\n- Kraft je Strang: F = G / (n · cos β)\n- β über 60° ist nicht zulässig.\n- Bei Mehrstranggehängen tragen oft nur zwei Stränge sicher: mit n = 2 rechnen, wenn die Last nicht gleichmäßig verteilt ist.',
    quelle: 'DGUV Regel 109-005; DGUV Regel 100-500 Kap. 2.8',
  },
];

const mitBild = (e) => (AUS_FORMELSAMMLUNG[e.id] ? { ...e, grafik: AUS_FORMELSAMMLUNG[e.id][0], bildtext: AUS_FORMELSAMMLUNG[e.id][1] } : e);
export const NACHSCHLAGEWERK = [...GRUNDEINTRAEGE.map((e) => ({ ...e, ...(ZU_BESTEHENDEN[e.id] || {}) })), ...ERGAENZUNG, ...PRAXIS, ...ZEICHEN_EINTRAEGE].map(mitBild);
