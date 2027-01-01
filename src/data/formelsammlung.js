// Die Formelsammlung der App: Formeln zum Nachschlagen mit Schaubild, Legende und Buchseite.
// Reine Nachschlage-Einträge, keine Aufgaben. „5 Aufgaben“ gibt es nur, wo formulas.js schon einen Generator hat (fk).
//
//   key     eindeutig            gruppe  id aus FS_GRUPPEN       seite  Seite in BOOK (7. Auflage 2019)
//   fk      Schlüssel aus formulas.js    rw  Schlüssel aus rechenwege.js (Rechenweg zum Üben)
//   f, z    Formel und Legende, ohne Angabe die des ersten Rechenwegs
//   g       Schaubild (SVG)      h  Hinweis     lex  passender Lexikon-Eintrag     tabelle {kopf, zeilen}
//
// Rechenwege, die hier nicht vorkommen, hängt das Ende der Datei automatisch an. So fehlt keiner.
import { FORMEL_GRAFIKEN as F } from './formel-grafiken.js';
import { GRAFIKEN as L } from './lexikon-grafiken.js';
import { FORMULAS } from './formulas.js';
import { RECHENWEGE, seitenKey } from './rechenwege.js';

export const FS_GRUPPEN = [
  ['mathe', 'Mathe und Einheiten'],
  ['kraefte', 'Kräfte und Statik'],
  ['anschlagen', 'Festigkeit und Anschlagen'],
  ['bewegung', 'Bewegung, Arbeit, Leistung'],
  ['strom', 'Elektrotechnik: Grundlagen'],
  ['netz', 'Wechsel- und Drehstrom'],
  ['schutz', 'Leitungen und Schutz'],
  ['licht', 'Licht und Optik'],
  ['ton', 'Ton und Akustik'],
  ['medien', 'Medien und Netzwerk'],
  ['planung', 'Planung, Sicherheit, Kosten'],
].map(([id, name]) => ({ id, name }));

const EINTRAEGE = [
  // ── Mathe und Einheiten ───────────────────────────────
  { key: 'vorsaetze', name: 'Vorsätze: Milli, Kilo, Mega', gruppe: 'mathe', seite: 11, f: '1 kW = 1000 W\n1 mA = 0,001 A', h: 'Vor dem Rechnen alles in Grundeinheiten umwandeln: W, A, V, m, s.', tabelle: { kopf: ['Vorsatz', 'Zeichen', 'Faktor'], zeilen: [['Mega', 'M', '1 000 000'], ['Kilo', 'k', '1000'], ['Dezi', 'd', '0,1'], ['Zenti', 'c', '0,01'], ['Milli', 'm', '0,001'], ['Mikro', 'µ', '0,000 001'], ['Nano', 'n', '0,000 000 001']] } },
  { key: 'zoll', name: 'Zoll und Fuß', gruppe: 'mathe', seite: 12, f: '1 Zoll = 2,54 cm\n1 Fuß = 30,48 cm', h: '12 Zoll sind ein Fuß. Bilddiagonalen gibt man oft in Zoll an, Traversen und Lautsprecher auch.' },
  { key: 'zahlensysteme', name: 'Binär- und Hexadezimalzahlen', gruppe: 'mathe', seite: 14, f: 'Binär zu dezimal: 10110 = 16 + 4 + 2 = 22\nHexadezimal zu dezimal: 2C = 2 · 16 + 12 = 44', h: 'Hex-Ziffern: 0 bis 9, dann A = 10, B = 11, C = 12, D = 13, E = 14, F = 15. Von dezimal zurück: immer wieder durch 2 teilen (hexadezimal durch 16) und die Reste von unten nach oben lesen.', tabelle: { kopf: ['Stelle von rechts', 'Wert binär', 'Wert hexadezimal'], zeilen: [['1', '1', '1'], ['2', '2', '16'], ['3', '4', '256'], ['4', '8', '4096'], ['5', '16', '65 536'], ['6', '32', ''], ['7', '64', ''], ['8', '128', '']] }, lex: 'zahlensysteme' },
  { key: 'prozent', name: 'Prozentrechnung', gruppe: 'mathe', seite: 17, rw: ['prozent'] },
  { key: 'steigung', name: 'Steigung und Gefälle', gruppe: 'mathe', seite: 24, f: 'Steigung in Prozent: p = h / l · 100 %\nWinkel: tan α = h / l', z: 'h Höhenunterschied in m, l waagerechte Strecke in m, α Neigungswinkel', g: F.steigung, h: '100 % sind 45°, nicht 90°.' },
  { key: 'winkel', name: 'Sinus, Kosinus, Tangens', gruppe: 'mathe', seite: 30, f: 'sin α = a / c\ncos α = b / c\ntan α = a / b', z: 'a Gegenkathete, b Ankathete, c Hypotenuse, α Winkel', g: F.winkel, h: 'Gilt nur im rechtwinkligen Dreieck. Taschenrechner auf Grad (DEG) stellen.', lex: 'kraefte-zerlegen' },
  { key: 'pythagoras', name: 'Satz des Pythagoras', gruppe: 'mathe', seite: 32, f: 'c² = a² + b²\nc = √(a² + b²)\na = √(c² − b²)', z: 'a, b Katheten am rechten Winkel, c Hypotenuse', g: F.pythagoras, h: 'Rechten Winkel auf der Bühne prüfen: 3 m, 4 m und in der Diagonale 5 m.' },
  { key: 'flaechen', name: 'Flächen', gruppe: 'mathe', seite: '31–35', f: 'Rechteck: A = l · b\nDreieck: A = g · h / 2\nTrapez: A = (a + c) / 2 · h\nKreis: A = π · r²', z: 'A Fläche in m², g Grundseite, h Höhe, r Radius', g: F.flaechen },
  { key: 'kreis', name: 'Kreis: Umfang, Fläche, Ausschnitt', gruppe: 'mathe', seite: '35, 36', f: 'Umfang: U = π · d\nFläche: A = π · d² / 4\nBogenlänge: b = π · d · α / 360°\nRing: A = π / 4 · (D² − d²)', z: 'd Durchmesser, D Außendurchmesser, α Winkel des Ausschnitts', g: F.kreis },
  { key: 'koerper', name: 'Volumen von Körpern', gruppe: 'mathe', seite: '37–40', f: 'Quader: V = l · b · h\nZylinder: V = π · r² · h\nKegel: V = π · r² · h / 3\nKugel: V = 4 / 3 · π · r³', z: 'V Volumen in m³, r Radius, h Höhe', g: F.koerper, rw: ['volumen'], h: '1 m³ = 1000 dm³ = 1000 Liter.' },
  { key: 'dichte', name: 'Masse aus Volumen und Dichte', gruppe: 'mathe', seite: 42, f: 'm = ρ · V', z: 'm Masse in kg, ρ Dichte in kg/dm³, V Volumen in dm³', h: 'Gerundete Werte. 1 Liter Wasser wiegt rund 1 kg.', tabelle: { kopf: ['Stoff', 'Dichte in kg/dm³'], zeilen: [['Aluminium', '2,7'], ['Stahl', '7,85'], ['Wasser', '1,0'], ['Beton', 'rund 2,4']] } },
  { key: 'massstab', name: 'Maßstab', gruppe: 'mathe', seite: 47, f: 'wirkliche Länge = Länge im Plan · Maßstabszahl', g: F.massstab, h: 'Bei 1 : 50 ist die Maßstabszahl 50. Je größer sie ist, desto kleiner ist die Zeichnung.' },

  // ── Kräfte und Statik ─────────────────────────────────
  { key: 'gewicht', name: 'Gewichtskraft', gruppe: 'kraefte', seite: 54, rw: ['gewicht'], g: F.gewicht, h: 'g = 9,81 m/s². Überschlagen darf man mit 10.', lex: 'hebelgesetz' },
  { key: 'lager', name: 'Lagerarten', gruppe: 'kraefte', seite: 56, f: 'Loslager: 1 Kraft\nFestlager: 2 Kräfte\nEinspannung: 2 Kräfte und 1 Moment', g: F.lager },
  { key: 'drehmoment', name: 'Drehmoment', gruppe: 'kraefte', seite: 56, f: 'M = F · l', z: 'M Drehmoment in Nm, F Kraft in N, l Hebelarm in m', g: F.drehmoment, h: 'Der Hebelarm steht immer senkrecht auf der Kraft.', lex: 'hebelgesetz' },
  { key: 'hebel', name: 'Hebelgesetz', gruppe: 'kraefte', seite: 56, rw: ['hebel'], g: L.hebel, lex: 'hebelgesetz' },
  { key: 'gleichgewicht', name: 'Gleichgewicht', gruppe: 'kraefte', seite: '55, 60', f: 'Waagerecht: Σ F_x = 0\nSenkrecht: Σ F_y = 0\nMomente: Σ M = 0', z: 'Σ Summe aller Kräfte oder Momente', g: F.gleichgewicht, h: 'Nur wenn alle drei Summen null sind, bewegt sich nichts.' },
  { key: 'kraefte-zerlegen', name: 'Kraft zerlegen', gruppe: 'kraefte', seite: 59, f: 'F_x = F · cos α\nF_y = F · sin α', z: 'F Kraft in N, F_x waagerechter Anteil, F_y senkrechter Anteil, α Winkel zur Waagerechten', g: F['kraefte-zerlegen'], h: 'Ist der Winkel zur Senkrechten angegeben, tauschen Sinus und Kosinus die Plätze.', lex: 'kraefte-zerlegen' },
  { key: 'resultierende', name: 'Resultierende Kraft', gruppe: 'kraefte', seite: 59, rw: ['resultierende'], g: F.resultierende, lex: 'kraefte-zerlegen' },
  { key: 'auflager', name: 'Auflagerkräfte bei einer Last', gruppe: 'kraefte', seite: 60, fk: ['auflager'], rw: ['auflager'], f: 'F_A = F · b / l\nF_B = F · a / l\nProbe: F_A + F_B = F', z: 'F Last in N, a Abstand der Last von A, b Abstand der Last von B, l Stützweite in m', g: F.auflager, h: 'Das nähere Lager trägt mehr.', lex: 'hebelgesetz' },
  { key: 'auflager-mehrere', name: 'Auflagerkräfte bei mehreren Lasten', gruppe: 'kraefte', seite: 60, f: 'F_B = (F₁ · a₁ + F₂ · a₂ + F_E · l / 2) / l\nF_A = F₁ + F₂ + F_E − F_B', z: 'F₁, F₂ Lasten in N, a₁, a₂ Abstände vom Lager A in m, F_E Eigengewicht des Trägers in N, l Stützweite in m', g: F['auflager-mehrere'], h: 'Drehpunkt ist A. Das gleichmäßige Eigengewicht rechnet man in der Mitte.', lex: 'traversen' },
  { key: 'streckenlast', name: 'Streckenlast', gruppe: 'kraefte', seite: 54, f: 'q = F / l\nF = q · l', z: 'q Streckenlast in N/m, F gesamte Last in N, l belastete Länge in m', g: F.streckenlast, lex: 'traversen' },
  { key: 'schwerpunkt', name: 'Schwerpunkt', gruppe: 'kraefte', seite: 61, f: 'Rechteck: y₀ = h / 2\nDreieck: y₀ = h / 3', z: 'y₀ Abstand des Schwerpunkts von der Grundseite, h Höhe', g: F.schwerpunkt, h: 'Eine Last hängt nur gerade, wenn der Haken über dem Schwerpunkt sitzt.' },
  { key: 'kippen', name: 'Standsicherheit (Kippen)', gruppe: 'kraefte', seite: 62, rw: ['kippen'], g: F.kippen, h: 'ν unter 1 heißt: Es kippt. Welche Sicherheit nötig ist, steht in der Aufbauanleitung oder Statik.', lex: 'hebelgesetz' },

  // ── Festigkeit und Anschlagen ─────────────────────────
  { key: 'zugspannung', name: 'Zugspannung', gruppe: 'anschlagen', seite: 78, f: 'σ = F / A\nnötiger Querschnitt: A = F / σ_zul', z: 'σ Spannung in N/mm², F Zugkraft in N, A Querschnitt in mm², σ_zul zulässige Spannung in N/mm²', g: F.zugspannung },
  { key: 'biegung', name: 'Biegemoment am Träger', gruppe: 'anschlagen', seite: '81, 82', f: 'Einzellast mittig: M = F · l / 4\nLast gleichmäßig verteilt: M = F · l / 8\nEinzellast außermittig: M = F · a · b / l', z: 'M größtes Biegemoment in Nm, F gesamte Last in N, l Stützweite in m, a, b Abstände der Last von den Lagern in m', g: F.biegetraeger, h: 'Dieselbe Last biegt mittig doppelt so stark wie verteilt. Bei Traversen gilt immer die Tabelle des Herstellers.', lex: 'traversen' },
  { key: 'biegespannung', name: 'Biegespannung', gruppe: 'anschlagen', seite: 80, f: 'σ_b = M / W', z: 'σ_b Biegespannung in N/mm², M Biegemoment in Nmm, W Widerstandsmoment in mm³' },
  { key: 'durchlauftraeger', name: 'Träger auf drei Stützen', gruppe: 'anschlagen', seite: 85, f: 'Außen: F_A = 0,375 · q · l\nMitte: F_B = 1,25 · q · l', z: 'q Streckenlast in N/m, l Länge eines Feldes in m', g: F.durchlauftraeger, h: 'Gilt für zwei gleich lange Felder mit gleichmäßiger Last. Der mittlere Punkt trägt mehr als dreimal so viel wie ein äußerer.', lex: 'traversen' },
  { key: 'knicken', name: 'Knicklänge', gruppe: 'anschlagen', seite: 86, f: 'Unten fest, oben frei: l_K = 2 · l\nBeide Enden gelenkig: l_K = l\nEin Ende fest, eins gelenkig: l_K = 0,7 · l\nBeide Enden fest: l_K = 0,5 · l', z: 'l_K Knicklänge in m, l Länge der Stütze in m', g: F.knickfaelle, h: 'Doppelte Knicklänge heißt: Die Stütze knickt schon bei einem Viertel der Last.' },
  { key: 'anschlagart', name: 'Anschlagart und Tragfähigkeit', gruppe: 'anschlagen', seite: 95, rw: ['anschlagart'], g: F.anschlagarten, h: 'Faktoren für eine Rundschlinge. Maßgeblich ist das Etikett des Anschlagmittels.', lex: 'anschlagwinkel' },
  { key: 'anschlag', name: 'Kraft im Anschlagstrang', gruppe: 'anschlagen', seite: 95, fk: ['anschlag'], rw: ['zweistrang'], f: 'F_S = F_G / (n · cos β)', z: 'F_S Kraft je Strang in N, F_G Gewichtskraft in N, n tragende Stränge, β Neigungswinkel zur Senkrechten', g: L.anschlagwinkel, h: 'Über 60° ist verboten. Bei drei oder vier Strängen im Zweifel mit n = 2 rechnen.', lex: 'anschlagwinkel' },
  { key: 'betriebskoeffizient', name: 'Betriebskoeffizient über Personen', gruppe: 'anschlagen', seite: 96, f: 'WLL = Mindestbruchkraft / Betriebskoeffizient', h: 'WLL ist die zulässige Last. Über Personen gilt der doppelte Koeffizient, also die halbe zulässige Last. Textile Rundschlingen dürfen dort nur zusammen mit einer Sekundärsicherung hängen.', tabelle: { kopf: ['Anschlagmittel', 'normal', 'über Personen'], zeilen: [['Stahldrahtseil', '5', '10'], ['Rundstahlkette', '4', '8'], ['Textile Rundschlinge', '7', '14 und Sekundärsicherung']] }, lex: 'lasten-personen' },
  { key: 'bridle', name: 'Bridle', gruppe: 'anschlagen', seite: 59, rw: ['bridle'], g: L.bridle, h: 'Die Formel gilt für gleich hohe Anschlagpunkte mit der Last in der Mitte.', lex: 'bridle' },
  { key: 'umlenkrolle', name: 'Kraft an der Umlenkrolle', gruppe: 'anschlagen', seite: 59, rw: ['rolle'], g: F.umlenkrolle, h: 'Laufen beide Stränge parallel, trägt der Punkt die doppelte Seilkraft.', lex: 'kraefte-zerlegen' },

  // ── Bewegung, Arbeit, Leistung ────────────────────────
  { key: 'geschwindigkeit', name: 'Geschwindigkeit', gruppe: 'bewegung', seite: 65, rw: ['weg-zeit'], f: 'v = s / t\ns = v · t\nt = s / v', z: 'v Geschwindigkeit in m/s, s Weg in m, t Zeit in s', g: F.bewegung, h: '1 m/s = 3,6 km/h.' },
  { key: 'beschleunigung', name: 'Beschleunigung', gruppe: 'bewegung', seite: 65, f: 'a = Δv / t\nWeg aus dem Stand: s = a · t² / 2\nKraft: F = m · a', z: 'a Beschleunigung in m/s², Δv Änderung der Geschwindigkeit in m/s, t Zeit in s, m Masse in kg', g: F.bewegung },
  { key: 'bremsen', name: 'Bremsweg und Anhalteweg', gruppe: 'bewegung', seite: 66, f: 'Bremsweg: s = v² / (2 · a)\nReaktionsweg: s = v · t\nAnhalteweg = Reaktionsweg + Bremsweg', z: 'v Geschwindigkeit in m/s, a Bremsverzögerung in m/s², t Reaktionszeit in s', g: F.bremsen, h: 'Doppelte Geschwindigkeit, vierfacher Bremsweg.' },
  { key: 'freier-fall', name: 'Freier Fall', gruppe: 'bewegung', seite: 67, f: 'v = √(2 · g · h)\nt = √(2 · h / g)', z: 'v Aufprallgeschwindigkeit in m/s, h Fallhöhe in m, g = 9,81 m/s², t Fallzeit in s', g: F['freier-fall'], h: 'Aus 5 m Höhe schlägt ein Werkzeug mit rund 36 km/h auf.' },
  { key: 'drehzahl', name: 'Umfangsgeschwindigkeit', gruppe: 'bewegung', seite: 68, rw: ['kreis'], g: F.trommel, h: 'n in 1/min ergibt v in m/min. Für m/s durch 60 teilen.', lex: 'geschwindigkeit-anlagen' },
  { key: 'reibung', name: 'Reibungskraft', gruppe: 'bewegung', seite: 70, f: 'F_R = µ · F_N', z: 'F_R Reibungskraft in N, µ Reibungszahl, F_N Normalkraft in N', g: F.reibung, h: 'Auf waagerechtem Boden ist F_N gleich der Gewichtskraft. Haftreibung ist größer als Gleitreibung.', lex: 'ladungssicherung' },
  { key: 'schiefe-ebene', name: 'Schiefe Ebene', gruppe: 'bewegung', seite: '67, 70', f: 'Hangabtrieb: F_H = F_G · sin α\nNormalkraft: F_N = F_G · cos α', z: 'F_G Gewichtskraft in N, α Neigungswinkel der Rampe', g: F['schiefe-ebene'], h: 'Beim Hochschieben kommt die Reibung zum Hangabtrieb dazu.' },
  { key: 'arbeit', name: 'Mechanische Arbeit und Energie', gruppe: 'bewegung', seite: '71, 72', f: 'Arbeit: W = F · s\nLageenergie: W = m · g · h\nBewegungsenergie: W = m · v² / 2', z: 'W Arbeit oder Energie in J, F Kraft in N, s Weg in m, m Masse in kg, h Höhe in m, v Geschwindigkeit in m/s', g: F.energie, h: '1 J = 1 Nm = 1 Ws.' },
  { key: 'wirkungsgrad', name: 'Wirkungsgrad', gruppe: 'bewegung', seite: '72, 112', rw: ['wirkungsgrad'], g: F.wirkungsgrad, h: 'Mehrere Geräte hintereinander: Wirkungsgrade malnehmen.', lex: 'wirkungsgrad' },
  { key: 'hubleistung', name: 'Hubleistung', gruppe: 'bewegung', seite: 73, rw: ['hubleistung'], g: F.hubleistung, h: 'v in m/s einsetzen, nicht in m/min.', lex: 'flaschenzug' },
  { key: 'motormoment', name: 'Leistung und Drehmoment', gruppe: 'bewegung', seite: 73, f: 'P = M · ω\nω = 2 · π · n', z: 'P Leistung in W, M Drehmoment in Nm, ω Winkelgeschwindigkeit in 1/s, n Drehzahl in 1/s' },
  { key: 'flaschenzug', name: 'Rollen und Flaschenzug', gruppe: 'bewegung', seite: 74, fk: ['flaschenzug'], rw: ['flaschenzug'], f: 'Zugkraft: F = F_G / n\nMit Reibung: F = F_G / (n · η)\nSeilweg: s = n · h', z: 'F_G Gewichtskraft der Last in N, n tragende Stränge, η Wirkungsgrad, h Hubhöhe in m', g: F.rollen, h: 'Eine feste Rolle lenkt nur um. Eine lose Rolle halbiert die Kraft und verdoppelt den Weg.', lex: 'flaschenzug' },
  { key: 'uebersetzung', name: 'Übersetzung', gruppe: 'bewegung', seite: 75, f: 'i = n₁ / n₂ = d₂ / d₁', z: 'i Übersetzungsverhältnis, n₁, n₂ Drehzahlen, d₁, d₂ Durchmesser', g: F.uebersetzung, h: 'Das größere Rad dreht langsamer.' },
  { key: 'laengenausdehnung', name: 'Längenausdehnung bei Wärme', gruppe: 'bewegung', seite: 100, f: 'Δl = l₁ · α · ΔT', z: 'Δl Längenänderung in m, l₁ Anfangslänge in m, α Ausdehnungskoeffizient in 1/K, ΔT Temperaturänderung in K', g: F.laengenausdehnung, h: 'Aluminium dehnt sich rund doppelt so stark aus wie Stahl: 10 m bei 40 K rund 9 mm.' },
  { key: 'waerme', name: 'Wärmemenge', gruppe: 'bewegung', seite: 103, f: 'Q = m · c · ΔT', z: 'Q Wärmemenge in kJ, m Masse in kg, c spezifische Wärmekapazität in kJ/(kg·K), ΔT Temperaturänderung in K', h: 'Wasser: c rund 4,2 kJ/(kg·K). 1 kWh = 3600 kJ.' },

  // ── Elektrotechnik: Grundlagen ────────────────────────
  { key: 'ohm', name: 'Ohmsches Gesetz', gruppe: 'strom', seite: 108, fk: ['ohm'], rw: ['ohm'], g: L['ohm-dreieck'], lex: 'ohm-leistung' },
  { key: 'leistung', name: 'Elektrische Leistung', gruppe: 'strom', seite: 111, fk: ['leistung'], rw: ['leistung'], g: L['ohm-formeln'], lex: 'elektrische-leistung' },
  { key: 'messen', name: 'Strom und Spannung messen', gruppe: 'strom', seite: 108, f: 'R = U / I', z: 'U gemessene Spannung in V, I gemessener Strom in A', g: F.stromkreis, h: 'Strommesser in Reihe, Spannungsmesser parallel.', lex: 'stromkreis' },
  { key: 'stromarbeit', name: 'Ladung, Arbeit und Stromkosten', gruppe: 'strom', seite: 112, rw: ['ladung-energie'], h: 'Mit P in kW und t in h kommt W direkt in kWh heraus.', lex: 'elektrische-leistung' },
  { key: 'leiterwiderstand', name: 'Leiterwiderstand', gruppe: 'strom', seite: 108, rw: ['leiterwiderstand'], g: F.leiterwiderstand, h: 'Kupfer: κ = 56 m/(Ω·mm²). Im Buch steht 57, der Unterschied ist klein.', lex: 'leiterwiderstand' },
  { key: 'stromdichte', name: 'Stromdichte', gruppe: 'strom', seite: 108, f: 'J = I / A', z: 'J Stromdichte in A/mm², I Strom in A, A Querschnitt in mm²' },
  { key: 'reihe', name: 'Reihenschaltung', gruppe: 'strom', seite: 108, fk: ['reihe'], rw: ['reihe'], g: L['reihe-parallel'], lex: 'reihe-parallel' },
  { key: 'parallel', name: 'Parallelschaltung', gruppe: 'strom', seite: 109, fk: ['parallel'], rw: ['parallel'], g: L['reihe-parallel'], h: 'Der Gesamtwiderstand ist immer kleiner als der kleinste Einzelwiderstand.', lex: 'reihe-parallel' },
  { key: 'kirchhoff', name: 'Knoten- und Maschenregel', gruppe: 'strom', seite: 109, f: 'Knoten: Σ I_zu = Σ I_ab\nMasche: Σ U = 0', g: F['knoten-masche'], lex: 'reihe-parallel' },
  { key: 'spannungsteiler', name: 'Spannungsteiler', gruppe: 'strom', seite: 110, f: 'Unbelastet: U₂ = U · R₂ / (R₁ + R₂)\nBelastet, Ersatz für R₂: R_2L = R₂ · R_L / (R₂ + R_L)', z: 'U gesamte Spannung in V, U₂ Spannung an R₂, R_L Lastwiderstand in Ω', g: F.spannungsteiler, h: 'Belastet setzt man R_2L statt R₂ in die erste Formel ein. Die Spannung sinkt.', lex: 'reihe-parallel' },
  { key: 'innenwiderstand', name: 'Innenwiderstand einer Quelle', gruppe: 'strom', seite: 110, f: 'U = U₀ − I · R_i\nR_i = (U₀ − U) / I\nKurzschlussstrom: I_K = U₀ / R_i', z: 'U Klemmenspannung in V, U₀ Leerlaufspannung in V, R_i Innenwiderstand in Ω', g: F.innenwiderstand },
  { key: 'vorwiderstand', name: 'LED-Vorwiderstand', gruppe: 'strom', seite: 108, rw: ['vorwiderstand'], g: F.vorwiderstand, h: 'Im Buch steht dazu die Reihenschaltung, die Formel folgt daraus.', lex: 'reihe-parallel' },
  { key: 'batterien', name: 'Batterien in Reihe und parallel', gruppe: 'strom', seite: 121, f: 'Reihe: U_ges = n · U\nParallel: K_ges = n · K', z: 'n Anzahl gleicher Batterien, U Spannung je Batterie in V, K Kapazität je Batterie in Ah', g: F.batterien, h: 'Nur gleiche Batterien mit gleichem Ladezustand zusammenschalten.', lex: 'stromkreis' },
  { key: 'kondensator', name: 'Kondensator laden und entladen', gruppe: 'strom', seite: 119, f: 'Zeitkonstante: τ = R · C\nvoll oder leer nach: t = 5 · τ\nLadung: Q = C · U', z: 'τ Zeitkonstante in s, R Widerstand in Ω, C Kapazität in F, Q Ladung in As', g: F.kondensator, h: 'Vorsicht bei Netzteilen und Endstufen: Kondensatoren können nach dem Abschalten noch geladen sein.' },
  { key: 'kondensatoren', name: 'Kondensatoren zusammenschalten', gruppe: 'strom', seite: 120, f: 'Parallel: C = C₁ + C₂\nReihe: C = C₁ · C₂ / (C₁ + C₂)', z: 'C Gesamtkapazität in F, C₁, C₂ einzelne Kapazitäten', h: 'Genau umgekehrt wie bei Widerständen.' },

  // ── Wechsel- und Drehstrom ────────────────────────────
  { key: 'scheitelwert', name: 'Scheitelwert, Effektivwert, Frequenz', gruppe: 'netz', seite: 123, rw: ['scheitelwert'], f: 'û = U · √2\nU = û / √2\nf = 1 / T', z: 'û Scheitelwert in V, U Effektivwert in V, f Frequenz in Hz, T Periodendauer in s', g: L['sinus-effektiv'], h: 'Der Faktor √2 gilt nur für Sinus.', lex: 'wechselspannung' },
  { key: 'trafo', name: 'Transformator', gruppe: 'netz', seite: 124, f: 'U₁ / U₂ = N₁ / N₂ = I₂ / I₁', z: 'U₁, U₂ Spannungen in V, N₁, N₂ Windungszahlen, I₁, I₂ Ströme in A', g: F.trafo, h: 'Idealer Trafo ohne Verluste. Kleinere Spannung heißt größerer Strom.' },
  { key: 'blindwiderstand', name: 'Blindwiderstand und Resonanz', gruppe: 'netz', seite: '124, 127', f: 'Spule: X_L = 2 · π · f · L\nKondensator: X_C = 1 / (2 · π · f · C)\nResonanz: f₀ = 1 / (2 · π · √(L · C))', z: 'X Blindwiderstand in Ω, f Frequenz in Hz, L Induktivität in H, C Kapazität in F', g: F.blindwiderstand },
  { key: 'impedanz', name: 'Scheinwiderstand (Impedanz)', gruppe: 'netz', seite: '125, 127', f: 'Reihe: Z = √(R² + (X_L − X_C)²)\nZ = U / I\ncos φ = R / Z', z: 'Z Scheinwiderstand in Ω, R Wirkwiderstand in Ω, X_L, X_C Blindwiderstände in Ω' },
  { key: 'leistungsarten', name: 'Schein-, Wirk- und Blindleistung', gruppe: 'netz', seite: 133, rw: ['leistungsarten'], g: L.leistungsdreieck, lex: 'leistungsarten' },
  { key: 'strom1', name: 'Strom bei Wechselstrom', gruppe: 'netz', seite: 133, fk: ['strom1'], f: 'P = U · I · cos φ\nI = P / (U · cos φ)', z: 'P Wirkleistung in W, U = 230 V, cos φ Leistungsfaktor', g: L.leistungsdreieck, lex: 'leistungsarten' },
  { key: 'drehstrom', name: 'Drehstromleistung', gruppe: 'netz', seite: 133, fk: ['drehstrom'], rw: ['drehstrom'], g: L.drehstrom, h: 'U ist die Spannung zwischen zwei Außenleitern, also 400 V.', lex: 'drehstrom' },
  { key: 'stern-dreieck', name: 'Stern- und Dreieckschaltung', gruppe: 'netz', seite: '130, 131', f: 'Stern: U = √3 · U_Str\nStern: I = I_Str\nDreieck: U = U_Str\nDreieck: I = √3 · I_Str\nLeistung: P_Dreieck = 3 · P_Stern', z: 'U Außenleiterspannung (400 V), I Strom im Außenleiter, U_Str, I_Str Spannung und Strom im Strang', g: F['stern-dreieck'], h: 'Dieselben Widerstände nehmen im Dreieck die dreifache Leistung auf.', lex: 'drehstrom' },
  { key: 'neutralleiter', name: 'Strom im Neutralleiter', gruppe: 'netz', seite: 132, f: 'Erst das Quadrat: I_N² = I₁² + I₂² + I₃² − I₁ · I₂ − I₂ · I₃ − I₁ · I₃\nDann die Wurzel: I_N = √(I_N²)', z: 'I_N Strom im Neutralleiter in A, I₁, I₂, I₃ Ströme in den Außenleitern in A', g: F.neutralleiterstrom, h: 'Alle drei gleich: I_N = 0. Gilt bei gleichem cos φ. Oberschwingungen von LED- und Dimmerlasten kommen dazu, dann kann I_N sogar größer sein als der Außenleiterstrom.', lex: 'drehstrom' },
  { key: 'lastverteilung', name: 'Lastverteilung auf L1 bis L3', gruppe: 'netz', seite: 132, fk: ['lastverteilung'], rw: ['lastverteilung'], g: L.drehstrom, lex: 'drehstrom' },
  { key: 'kompensation', name: 'Blindleistung kompensieren', gruppe: 'netz', seite: 133, f: 'Q_C = P · (tan φ₁ − tan φ₂)', z: 'Q_C Blindleistung des Kondensators in var, P Wirkleistung in W, φ₁ Winkel vorher, φ₂ Winkel nachher', g: F.kompensation, h: 'Der Kondensator liefert die Blindleistung vor Ort. Die Leitung führt weniger Strom.', lex: 'leistungsarten' },
  { key: 'generator', name: 'Stromerzeuger auswählen', gruppe: 'netz', seite: 158, f: 'S = P / cos φ', z: 'S nötige Scheinleistung in kVA, P Wirkleistung der Last in kW', h: 'Auf dem Aggregat steht die Scheinleistung in kVA. Reserve für Einschaltströme einplanen.', lex: 'mobile-anlage' },

  // ── Leitungen und Schutz ──────────────────────────────
  { key: 'du1', name: 'Spannungsfall Wechselstrom', gruppe: 'schutz', seite: 134, fk: ['du1'], rw: ['spannungsfall'], g: F['spannungsfall-arten'], h: 'Faktor 2: Der Strom fließt hin und zurück.', lex: 'spannungsfall' },
  { key: 'du3', name: 'Spannungsfall Drehstrom', gruppe: 'schutz', seite: 134, fk: ['du3'], rw: ['spannungsfall-dreh'], g: F['spannungsfall-arten'], h: 'Bei gleichmäßiger Last gibt es keinen Rückstrom, deshalb √3 statt 2.', lex: 'spannungsfall' },
  { key: 'du0', name: 'Spannungsfall Gleichstrom', gruppe: 'schutz', seite: 134, f: 'ΔU = 2 · l · I / (κ · A)', z: 'ΔU Spannungsfall in V, l einfache Länge in m, I Strom in A, κ Leitfähigkeit (Kupfer 56 m/(Ω·mm²)), A Querschnitt in mm²', g: F['spannungsfall-arten'], h: 'Bei 12 V oder 24 V fallen schon wenige Volt stark ins Gewicht.', lex: 'spannungsfall' },
  { key: 'querschnitt', name: 'Querschnitt aus dem Spannungsfall', gruppe: 'schutz', seite: 134, f: 'Wechselstrom: A = 2 · l · I · cos φ / (κ · ΔU)\nDrehstrom: A = √3 · l · I · cos φ / (κ · ΔU)', z: 'A nötiger Querschnitt in mm², ΔU erlaubter Spannungsfall in V, l einfache Länge in m, I Strom in A', g: F.leiterwiderstand, h: 'Immer auf den nächsten Normquerschnitt aufrunden: 1,5 · 2,5 · 4 · 6 · 10 · 16 · 25 · 35 mm². Danach die Strombelastbarkeit prüfen.', lex: 'spannungsfall' },
  { key: 'belastbarkeit', name: 'Strombelastbarkeit und Sicherung', gruppe: 'schutz', seite: '139, 146', rw: ['belastbarkeit'], g: F.dimensionierung, h: 'Die Tabelle für I_r steht auf Seite 139, die Faktoren auf Seite 140.', lex: 'ueberlastschutz' },
  { key: 'ls-schalter', name: 'Leitungsschutzschalter B, C, D', gruppe: 'schutz', seite: '143, 144', f: 'Typ B: I_a = 5 · I_n\nTyp C: I_a = 10 · I_n\nTyp D: I_a = 20 · I_n', z: 'I_a Strom, der sicher sofort auslöst, I_n Nennstrom in A', g: F['ls-kennlinie'], lex: 'leitungsschutz' },
  { key: 'schleife', name: 'Schleifenimpedanz und Abschaltung', gruppe: 'schutz', seite: 153, fk: ['zs'], rw: ['schleife'], f: 'Bedingung: Z_S · I_a ≤ U₀\nGrenzwert: Z_S ≤ U₀ / I_a\nKurzschlussstrom: I_k = U₀ / Z_S', z: 'Z_S Schleifenimpedanz in Ω, I_a Abschaltstrom in A, U₀ = 230 V gegen Erde', g: F.fehlerschleife, lex: 'errichtungspruefung' },
  { key: 'abschaltzeiten', name: 'Abschaltzeiten bei 230 V', gruppe: 'schutz', seite: 146, f: 'TN-System: t ≤ 0,4 s\nTT-System: t ≤ 0,2 s', z: 't längste erlaubte Zeit bis zum Abschalten', h: 'Gilt für Endstromkreise mit Steckdosen bis 63 A und fest angeschlossene Geräte bis 32 A. Für Verteilungsstromkreise 5 s (TN) und 1 s (TT).', g: F.netzsysteme, lex: 'netzsysteme' },
  { key: 'erdung', name: 'Erdungswiderstand beim RCD', gruppe: 'schutz', seite: 153, rw: ['erdung'], g: F['erdung-rcd'], lex: 'rcd' },
  { key: 'koerperstrom', name: 'Körperstrom', gruppe: 'schutz', seite: 147, rw: ['koerperstrom'], g: L.koerperstrom, h: 'Als Körperwiderstand rechnet man meist mit 1000 Ω.', lex: 'koerperstrom' },
  { key: 'leitungscode', name: 'Leitungsbezeichnung', gruppe: 'schutz', seite: 138, f: 'H07RN-F 5G2,5', g: F.leitungscode, h: 'G heißt mit grün-gelber Ader, X ohne.', lex: 'leitungsbezeichnung' },

  // ── Licht und Optik ───────────────────────────────────
  { key: 'e-dist', name: 'Photometrisches Entfernungsgesetz', gruppe: 'licht', seite: 164, fk: ['e-dist'], rw: ['beleuchtung'], g: L.entfernungsgesetz, lex: 'entfernungsgesetz' },
  { key: 'abstand-licht', name: 'Beleuchtungsstärke in anderem Abstand', gruppe: 'licht', seite: 164, rw: ['abstand-licht'], g: L.entfernungsgesetz, h: 'Doppelter Abstand, ein Viertel der Beleuchtungsstärke.', lex: 'entfernungsgesetz' },
  { key: 'schraeges-licht', name: 'Schräger Lichteinfall', gruppe: 'licht', seite: 164, f: 'E = I · cos ε / r²', z: 'E Beleuchtungsstärke in lx, I Lichtstärke in cd, r Entfernung in m, ε Winkel zum Lot auf die Fläche', g: F['schraeges-licht'], lex: 'entfernungsgesetz' },
  { key: 'e-flux', name: 'Lichtstrom, Fläche, Lichtausbeute', gruppe: 'licht', seite: 164, fk: ['e-flux'], rw: ['lichtstrom'], g: L.lichtgroessen, lex: 'lichtgroessen' },
  { key: 'lichtstaerke', name: 'Lichtstärke und Leuchtdichte', gruppe: 'licht', seite: 163, f: 'Lichtstärke: I = Φ / Ω\nRaumwinkel: Ω = A / r²\nLeuchtdichte: L = I / A', z: 'I Lichtstärke in cd, Φ Lichtstrom in lm, Ω Raumwinkel in sr, A Fläche in m², r Entfernung in m, L Leuchtdichte in cd/m²', g: L.lichtgroessen, lex: 'lichtgroessen' },
  { key: 'lichtkegel', name: 'Lichtkegel und Abstrahlwinkel', gruppe: 'licht', rw: ['lichtkegel'], g: F.lichtkegel, lex: 'linsen-spiegel' },
  { key: 'reflexion', name: 'Reflexion und Brechung', gruppe: 'licht', seite: 160, f: 'Reflexion: Einfallswinkel = Ausfallswinkel\nBrechung: n₁ · sin α = n₂ · sin β', z: 'α Winkel zum Lot im ersten Stoff, β Winkel zum Lot im zweiten Stoff, n₁, n₂ Brechzahlen (Luft 1, Glas rund 1,5)', g: F.reflexion, h: 'Winkel immer zum Lot messen, nicht zur Fläche.', lex: 'linsen-spiegel' },
  { key: 'linse', name: 'Linsengleichung', gruppe: 'licht', seite: 161, f: '1/f = 1/g + 1/b\nAbbildungsmaßstab: B / G = b / g\nKamera: B / G ≈ f / g', z: 'f Brennweite, g Abstand zum Gegenstand, b Abstand zum Bild, G Größe des Gegenstands, B Größe des Bildes', g: F.linse, h: 'Bei der Kamera ist G der Bildausschnitt und B der Sensor, beides in derselben Richtung gemessen (Breite oder Höhe).', lex: 'linsen-spiegel' },
  { key: 'mired', name: 'Mired und Farbtemperatur', gruppe: 'licht', seite: 165, rw: ['mired'], g: L.farbtemperatur, lex: 'farbtemperatur' },
  { key: 'farbmischung', name: 'Farbmischung', gruppe: 'licht', seite: 166, f: 'Additiv: Rot + Grün + Blau = Weiß\nSubtraktiv: Cyan + Magenta + Gelb = Schwarz', g: F.farbmischung, h: 'Je zwei Grundfarben der einen Art ergeben eine Grundfarbe der anderen.', lex: 'farbmischung' },
  { key: 'dmx', name: 'DMX-Startadressen', gruppe: 'licht', fk: ['dmx'], rw: ['dmx'], g: L['dmx-kette'], lex: 'dmx512' },

  // ── Ton und Akustik ───────────────────────────────────
  { key: 'wellenlaenge', name: 'Wellenlänge, Frequenz, Periode', gruppe: 'ton', seite: 168, fk: ['wellenlaenge'], rw: ['wellenlaenge'], g: L.wellenlaenge, lex: 'wellenlaenge' },
  { key: 'schallgeschwindigkeit', name: 'Schallgeschwindigkeit in Luft', gruppe: 'ton', seite: 169, f: 'c ≈ 331,6 + 0,6 · ϑ', z: 'c Schallgeschwindigkeit in m/s, ϑ Lufttemperatur in °C', h: 'Bei 20 °C rund 343 m/s. Im Freien ändert sich das Delay also mit dem Wetter.', g: F.laufzeit, lex: 'wellenlaenge' },
  { key: 'laufzeit', name: 'Laufzeit und Delay', gruppe: 'ton', seite: 169, fk: ['laufzeit'], rw: ['laufzeit'], g: F.laufzeit, h: 'Faustregel: rund 3 ms je Meter.', lex: 'wellenlaenge' },
  { key: 'schallpegel', name: 'Schalldruckpegel und Spannungspegel', gruppe: 'ton', seite: 169, f: 'Schalldruck: L_p = 20 · lg(p / p₀)\nSpannung: L_u = 20 · lg(U / U₀)\nLeistung: L_P = 10 · lg(P / P₀)', z: 'p Schalldruck in Pa, p₀ = 20 µPa (Hörschwelle), U₀ = 0,775 V bei dBu, U₀ = 1 V bei dBV', h: '20 bei Druck und Spannung, 10 bei Leistung.', lex: 'spannungspegel' },
  { key: 'pegel-abstand', name: 'Schallpegel und Entfernung', gruppe: 'ton', seite: 170, fk: ['pegel-abstand'], rw: ['pegel-abstand'], f: 'Punktquelle: L₂ = L₁ − 20 · lg(r₂ / r₁)\nLinienquelle: L₂ = L₁ − 10 · lg(r₂ / r₁)', z: 'L₁ Pegel im Abstand r₁, L₂ Pegel im Abstand r₂, beide in dB', g: F.abstandsgesetz, h: 'Gilt im Freien. Im Raum kommt der Nachhall dazu. Ein Line-Array verhält sich nur im Nahfeld wie eine Linienquelle.', lex: 'pegel' },
  { key: 'absorption', name: 'Absorption und Nachhall', gruppe: 'ton', seite: 170, f: 'Absorptionsgrad: α = (P_a − P_r) / P_a\nAbsorptionsfläche: A = α · S\nNachhallzeit: T = 0,163 · V / A', z: 'P_a auftreffende Schallleistung, P_r reflektierte Schallleistung, S Wandfläche in m², A Absorptionsfläche in m², V Raumvolumen in m³, T Nachhallzeit in s', g: F.absorption, h: 'α = 0 wirft alles zurück, α = 1 schluckt alles. Ein offenes Fenster hat α = 1.', lex: 'raumakustik' },
  { key: 'filter', name: 'Hochpass und Tiefpass', gruppe: 'ton', seite: 129, f: 'RC-Glied: f_c = 1 / (2 · π · R · C)\nRL-Glied: f_c = R / (2 · π · L)', z: 'f_c Grenzfrequenz in Hz, R Widerstand in Ω, C Kapazität in F, L Induktivität in H', g: F.filter, h: 'Bei der Grenzfrequenz ist das Signal um 3 dB leiser. Danach fällt es um 6 dB je Oktave.', lex: 'equalizer' },
  { key: 'kompressor', name: 'Kompressor', gruppe: 'ton', fk: ['kompressor'], rw: ['kompressor'], g: L.kompressor, lex: 'kompressor' },

  // ── Medien und Netzwerk ───────────────────────────────
  { key: 'throw', name: 'Projektionsabstand', gruppe: 'medien', seite: 161, fk: ['throw'], rw: ['projektion'], g: L.projektion, lex: 'projektionsverhaeltnis' },
  { key: 'hosts', name: 'Hosts im Subnetz', gruppe: 'medien', fk: ['hosts'], rw: ['hosts'], g: L.subnetz, lex: 'subnetz' },
  { key: 'datenrate', name: 'Datenrate Audio', gruppe: 'medien', fk: ['datenrate'], rw: ['datenrate-audio'], g: L.abtastung, lex: 'abtastung' },

  // ── Planung, Sicherheit, Kosten ───────────────────────
  { key: 'treppe', name: 'Treppe: Schrittmaß', gruppe: 'planung', seite: 97, f: '2 · s + a = 63 cm', z: 's Steigung (Stufenhöhe) in cm, a Auftritt (Stufentiefe) in cm', g: F.treppe, h: 'Üblich sind 60 bis 66 cm. Alle Stufen einer Treppe gleich hoch bauen.' },
  { key: 'rettungsweg', name: 'Rettungswegbreite', gruppe: 'planung', fk: ['rettungsweg'], rw: ['rettungsweg'], g: L.rettungsweg, lex: 'rettungswege' },
  { key: 'ladung', name: 'Ladungssicherung', gruppe: 'planung', rw: ['ladung'], g: L.ladungssicherung, lex: 'ladungssicherung' },
  { key: 'leiter', name: 'Anlegeleiter und Fallraum', gruppe: 'planung', rw: ['leiter'], g: L.leiter, lex: 'leitern' },
  { key: 'kalkulation', name: 'Angebotskalkulation', gruppe: 'planung', fk: ['kalkulation'], rw: ['kalkulation'], f: 'Personalkosten = Personen · Stunden · Stundensatz\nAngebotspreis = Selbstkosten · (1 + Gewinn) · (1 + USt)', g: L.kalkulation, lex: 'kalkulation' },
];

// Rechenweg-Gruppen → Gruppen hier, für alle Rechenwege ohne eigenen Eintrag oben
const GRUPPE_VON = { kraefte: 'kraefte', anschlagen: 'anschlagen', heben: 'bewegung', bewegen: 'bewegung', lasten: 'anschlagen', strom: 'strom', netz: 'netz', schutz: 'schutz', licht: 'licht', medien: 'medien', ton: 'ton', sicherheit: 'planung', planung: 'planung', geld: 'planung' };
const formelVon = Object.fromEntries(FORMULAS.map((x) => [x.key, x]));
const wegVon = Object.fromEntries(RECHENWEGE.map((x) => [x.key, x]));
const belegt = new Set(EINTRAEGE.flatMap((e) => e.rw || []));

const fertig = (e) => {
  const r = wegVon[(e.rw || [])[0]];
  const x = formelVon[(e.fk || [])[0]];
  const quelle = r ? { f: r.formel, z: r.zeichen } : x ? { f: x.f, z: x.vars } : {};
  // Unter diesen Schlüsseln stehen eigene Seitenzahlen in den Einstellungen (formulaPages)
  const seitenKeys = [...(e.fk || []), ...(e.rw || []).map((k) => seitenKey({ key: k }))];
  return { ...quelle, ...e, seitenKeys: seitenKeys.length ? seitenKeys : ['fs-' + e.key] };
};

export const FORMELSAMMLUNG = [
  ...EINTRAEGE.map(fertig),
  ...RECHENWEGE.filter((r) => !belegt.has(r.key)).map((r) => fertig({ key: 'weg-' + r.key, name: r.name, gruppe: GRUPPE_VON[r.gruppe] || 'planung', rw: [r.key] })),
];

const VORGABE = Object.fromEntries(FORMELSAMMLUNG.flatMap((e) => (e.seite ? e.seitenKeys.map((k) => [k, String(e.seite)]) : [])));

// Seite zu einem Schlüssel: die eigene Eingabe geht vor, sonst die geprüfte Seite aus der 7. Auflage
export const eigeneSeite = (settings, keys) => [keys].flat().map((k) => ((settings && settings.formulaPages) || {})[k]).find(Boolean) || '';
export const seiteZu = (settings, keys) => eigeneSeite(settings, keys) || [keys].flat().map((k) => VORGABE[k]).find(Boolean) || '';

const klein = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// Suche über Name, Formel und Legende, alle Wörter müssen vorkommen
export function sucheFormeln(text, liste = FORMELSAMMLUNG) {
  const w = klein(text).split(/\s+/).filter(Boolean);
  if (!w.length) return liste;
  return liste.filter((e) => {
    const s = klein([e.name, e.f, e.z, e.h].join(' '));
    return w.every((x) => s.includes(x));
  });
}
