// Grundbestand an Lektionen und Aufgaben, aus allgemein zugänglichem Fachwissen geschrieben.
// Bewusst NICHT aus den eigenen Lernzetteln: die kommen nur per Import in die App-Datenbank.
// check: true heißt, der Wert soll mit dem eigenen Tabellenbuch abgeglichen werden.

import { EXPLAIN, CALC_IDS, MC_ITEMS, TOPIC_SOURCE } from './extra.js';
import { ITEM_FORMULA, ITEM_DIAGRAM_DATA } from './formulas.js';

const L = (lf, title, points) => ({ lf, title, points });
// Karte: [Lernfeld, Thema, Frage, Antwort, check?]
// Offene Frage: [Lernfeld, Thema, Frage, Musterlösung mit Punkten]

export const BASIS_LESSONS = [
  L('lf1', 'Elektrische Grundlagen und Signale', [
    'Ohmsches Gesetz: U = R · I. Leistung: P = U · I.',
    'Reihenschaltung: gleicher Strom überall, R_ges = R1 + R2 + …, Teilspannungen addieren sich.',
    'Parallelschaltung: gleiche Spannung, 1/R_ges = 1/R1 + 1/R2 + …, Teilströme addieren sich.',
    'Symmetrische Leitung: zwei gegenphasige Signaladern plus Schirm. Eingestreute Störungen sind auf beiden Adern gleich und heben sich am Differenzeingang auf.',
    'XLR (Audio): Pin 1 Masse/Schirm, Pin 2 heiß (+), Pin 3 kalt (−).',
    'DI-Box: macht aus einem unsymmetrischen, hochohmigen Instrumentensignal ein symmetrisches, niederohmiges Signal. Ground-Lift trennt die Masse gegen Brummschleifen.',
    'Stufenlinse (Fresnel): weiches Licht mit weichem Rand. Profilscheinwerfer: scharfe Kanten, Blendenschieber, Gobo, Iris. PC: Plankonvexlinse, etwas schärfer als Fresnel.',
  ]),
  L('lf2', 'Schutz gegen elektrischen Schlag', [
    'Fünf Sicherheitsregeln: freischalten, gegen Wiedereinschalten sichern, Spannungsfreiheit feststellen, erden und kurzschließen, benachbarte spannungsführende Teile abdecken oder abschranken.',
    'Zulässige Berührungsspannung: 50 V AC, 120 V DC.',
    'Schutzklasse I: Schutzleiter. Schutzklasse II: doppelte oder verstärkte Isolierung. Schutzklasse III: Betrieb mit Schutzkleinspannung (SELV).',
    'RCD 30 mA: darf ab 15 mA (halber Bemessungsfehlerstrom) auslösen und muss bei 30 mA auslösen. Prüftaste regelmäßig betätigen.',
    'Geräteprüfung: DIN EN 50678 (VDE 0701) nach Reparatur, DIN EN 50699 (VDE 0702) für Wiederholungsprüfungen. Die alte gemeinsame Norm DIN VDE 0701-0702 ist ersetzt.',
    'Ablauf: Sichtprüfung, Schutzleiterwiderstand, Isolationswiderstand, Schutzleiter- bzw. Berührungsstrom, Funktionsprüfung, Dokumentation.',
  ]),
  L('lf3', 'Versammlungsstätten', [
    'Die Muster-Versammlungsstättenverordnung (MVStättV) gilt u. a. für Versammlungsräume mit mehr als 200 Besuchern und für Freiluft-Veranstaltungsstätten mit Szenenflächen und mehr als 1000 Besuchern. Maßgeblich ist die Fassung des jeweiligen Bundeslandes.',
    'Rettungswegbreite: mindestens 1,20 m je 200 Personen, in Schritten von 0,60 m. Im Freien und in Sportstadien 1,20 m je 600 Personen.',
    'Rettungsweglänge im Raum: höchstens 30 m bis zum nächsten Ausgang. Je 2,50 m zusätzlicher lichter Höhe über 5 m darf sie um 5 m länger sein, höchstens 60 m.',
    'Großbühne: Szenenfläche hinter der Bühnenöffnung über 200 m², oder Oberbühne mit mehr als 2,50 m lichter Höhe über der Bühnenöffnung, oder eine Unterbühne.',
    'Baustoffklassen (DIN 4102): A nichtbrennbar, B1 schwer entflammbar, B2 normal entflammbar, B3 leicht entflammbar. Ausstattungen auf Bühnen mindestens schwer entflammbar.',
    'Brandklassen: A feste glutbildende Stoffe, B Flüssigkeiten, C Gase, D Metalle, F Speiseöle und -fette.',
  ]),
  L('lf4', 'Auf- und Abbau sicher', [
    'Anschlagmittel vor jedem Einsatz durch Sichtprüfung kontrollieren, mindestens jährlich durch eine befähigte Person prüfen lassen.',
    'Ablegereife Drahtseil: Drahtbrüche, Litzenbruch, Quetschungen, Knicke, Korbbildung, starke Korrosion, Hitzeschäden. Rundschlinge: beschädigte Hülle, sichtbare Tragfasern, fehlendes oder unlesbares Etikett.',
    'Je größer der Neigungswinkel β zur Senkrechten, desto größer die Kraft im Strang: F_Strang = F / (n · cos β). Neigungswinkel höchstens 60°.',
    'Anlegeleiter: Anstellwinkel 65° bis 75°, mindestens 1 m Überstand über die Austrittsstelle. Stehleiter: die obersten Stufen nicht als Standplatz nutzen.',
    'Absturzsicherung nach ASR A2.1 grundsätzlich ab mehr als 1 m Absturzhöhe. Persönliche Schutzausrüstung gegen Absturz nur mit Unterweisung und Rettungskonzept.',
    'Ladungssicherung: Verlader und Fahrzeugführer sind verantwortlich. Formschlüssig (lückenlos laden) ist besser als kraftschlüssig (Niederzurren).',
  ]),
  L('lf5', 'Licht messen und steuern', [
    'Lichtstrom Φ in Lumen (lm), Lichtstärke I in Candela (cd), Beleuchtungsstärke E in Lux (lx), Leuchtdichte L in cd/m².',
    'Beleuchtungsstärke: E = Φ / A. Photometrisches Entfernungsgesetz: E = I / r², bei schrägem Einfall E = I · cos ε / r².',
    'Farbtemperatur: Halogen etwa 3200 K, Tageslicht etwa 5600 K. Farbwiedergabe als Ra bzw. CRI, 100 ist ideal.',
    'Phasenanschnitt-Dimmer: ohmsche und induktive Lasten (konventionelle Trafos). Phasenabschnitt: kapazitive Lasten (elektronische Trafos).',
    'DMX512: 512 Kanäle je Universe, Werte 0 bis 255, RS-485, 250 kbit/s, 5-polig XLR, 120 Ω Abschlusswiderstand am Ende der Linie, bis 32 Geräte je Strang ohne Splitter.',
    'Nächste freie Startadresse = Startadresse + Kanalzahl des Geräts.',
    'Drei-Punkt-Licht: Führungslicht (Key), Aufhelllicht (Fill), Gegen- bzw. Spitzlicht (Back).',
  ]),
  L('lf6', 'Medien und Netzwerk', [
    'Abtasttheorem: Abtastfrequenz größer als das Doppelte der höchsten Signalfrequenz.',
    'Datenrate (unkomprimiert) = Abtastrate · Bittiefe · Kanäle. Datenmenge = Datenrate · Zeit.',
    'Projektionsabstand = Bildbreite · Projektionsverhältnis (Throw Ratio).',
    'Lens Shift verschiebt das Bild optisch ohne Verzerrung, vertikal nach oben/unten, horizontal zur Seite. Digitale Trapezkorrektur kostet Auflösung.',
    'IPv4-Adressen haben 32 Bit. Nutzbare Hosts = 2^(32 − Präfix) − 2. /24 = 255.255.255.0 = 254 Hosts.',
    'Switch arbeitet auf Schicht 2 (MAC-Adressen), Router auf Schicht 3 (IP-Adressen). VLANs trennen ein physisches Netz logisch.',
  ]),
  L('lf7', 'Bühnentechnik und Kräfte', [
    'Hebelgesetz: F1 · a1 = F2 · a2.',
    'Träger auf zwei Stützen mit Punktlast F: F_A = F · b / l und F_B = F · a / l (a, b = Abstände der Last zu A bzw. B).',
    'Kettenzug D8: Last nicht über Personen bewegen, über Personen nur mit zusätzlicher Sicherung halten. D8+: darf Last ohne zweite Sicherung über Personen halten. C1: darf Last auch über Personen bewegen.',
    'Flaschenzug (ohne Reibung): Zugkraft = Last / Anzahl der tragenden Seilstränge.',
    'Bridle: zwei Stränge zu einem Punkt. Mit steigendem Winkel steigen die Kräfte in den Strängen deutlich über die halbe Last.',
    'Handkonterzug beladen: erst die Last an die Stange, dann das Gegengewicht. Entladen: erst das Gegengewicht runter, dann die Last.',
  ]),
  L('lf8', 'Schall und Pegel', [
    'Schallgeschwindigkeit in Luft bei 20 °C etwa 343 m/s. Wellenlänge λ = c / f. Laufzeit t = s / c, etwa 2,9 ms pro Meter.',
    'Schalldruck in Pascal, Schalldruckpegel in Dezibel: L = 20 · log(p / p0), p0 = 20 µPa.',
    'Doppelte Entfernung: −6 dB (Punktquelle im Freifeld), −3 dB (Linienquelle).',
    'Doppelte Leistung: +3 dB. Doppelte Spannung oder doppelter Schalldruck: +6 dB. Zwei gleich laute Quellen: +3 dB.',
    'Lärm am Arbeitsplatz: unterer Auslösewert 80 dB(A) (Gehörschutz bereitstellen), oberer 85 dB(A) (Gehörschutz tragen).',
    'Publikum nach DIN 15905-5: Beurteilungspegel höchstens 99 dB(A) über 30 Minuten, Spitzenpegel höchstens 135 dB(C).',
    'Kompressor: oberhalb des Thresholds wird der Pegelanstieg durch die Ratio geteilt. Make-up-Gain hebt danach wieder an.',
    'Intermodulation dritter Ordnung bei Funkstrecken: 2·f1 − f2 und 2·f2 − f1.',
  ]),
  L('lf9', 'Produktion planen', [
    'Gantt-Diagramm: Vorgänge als Balken auf einer Zeitachse, Abhängigkeiten als Pfeile.',
    'Netzplan: Vorgänge mit frühester und spätester Lage. Kritischer Pfad = Vorgänge ohne Puffer; Verzug dort verschiebt das Ende.',
    'Angebotskalkulation (vereinfacht): Material- und Personalkosten + Gemeinkosten = Selbstkosten; + Gewinn = Nettopreis; + Umsatzsteuer = Angebotspreis.',
    'Rider: technische und organisatorische Anforderungen des Künstlers an den Veranstalter.',
    'Ablauf einer Theaterproduktion (typisch): Bauprobe, Werkstattabgabe, technische Einrichtung, Beleuchtungsproben, Endproben, Haupt- und Generalprobe, Premiere.',
  ]),
  L('lf10', 'Energie planen', [
    'Einphasiger Strom: I = P / (U · cos φ). Drehstrom: I = P / (√3 · 400 V · cos φ).',
    'Scheinleistung S in VA, Wirkleistung P in W, Blindleistung Q in var. S² = P² + Q², cos φ = P / S.',
    'Außenleiterspannung 400 V, Strangspannung 230 V. Lasten gleichmäßig auf L1, L2, L3 verteilen, damit der Neutralleiter entlastet wird.',
    'Spannungsfall einphasig: ΔU = 2 · l · I · cos φ / (κ · A), bezogen auf 230 V.',
    'Spannungsfall Drehstrom: ΔU = √3 · l · I · cos φ / (κ · A), bezogen auf 400 V (nicht auf 230 V!). κ Kupfer = 56 m/(Ω·mm²).',
    'Leitungsschutz: I_b ≤ I_n ≤ I_z (Betriebsstrom ≤ Bemessungsstrom der Sicherung ≤ Belastbarkeit der Leitung).',
    'Abschaltbedingung: Z_s · I_a ≤ U_0. Für B16: I_a = 5 · 16 A = 80 A, also Z_s ≤ 230 V / 80 A ≈ 2,88 Ω.',
    'Errichtungsprüfung nach DIN VDE 0100-600: besichtigen, erproben, messen (Schutzleiter, Isolation, Schleifenimpedanz, RCD, Drehfeld). Für Veranstaltungen gilt zusätzlich DIN VDE 0100-711.',
  ]),
  L('lf11', 'Arbeitsschutz organisieren', [
    'Der Arbeitgeber trägt die Verantwortung für den Arbeitsschutz (ArbSchG). Pflichten können schriftlich an zuverlässige, fachkundige Personen übertragen werden.',
    'Gefährdungsbeurteilung (§ 5 ArbSchG): Tätigkeiten erfassen, Gefährdungen ermitteln und beurteilen, Maßnahmen festlegen und umsetzen, Wirksamkeit prüfen, dokumentieren, fortschreiben.',
    'STOP-Rangfolge: Substitution, technische, organisatorische, personenbezogene Maßnahmen.',
    'Unterweisung (§ 12 ArbSchG): vor Aufnahme der Tätigkeit und danach regelmäßig, mindestens jährlich, Jugendliche halbjährlich. Dokumentieren und unterschreiben lassen.',
    'DGUV Vorschrift 17/18 regelt Veranstaltungs- und Produktionsstätten für szenische Darstellung.',
  ]),
  L('wiso', 'Ausbildung, Arbeit, Verträge', [
    'Probezeit in der Ausbildung: 1 bis 4 Monate. In der Probezeit kündigen beide Seiten jederzeit ohne Frist, schriftlich.',
    'Nach der Probezeit kann der Azubi mit 4 Wochen Frist kündigen, wenn er die Ausbildung aufgibt oder den Beruf wechselt. Sonst nur aus wichtigem Grund.',
    'Jugendarbeitsschutz: höchstens 8 Stunden täglich und 40 Stunden wöchentlich. Pausen: 30 Minuten bei mehr als 4,5 Stunden, 60 Minuten bei mehr als 6 Stunden.',
    'Arbeitszeitgesetz (Erwachsene): 8 Stunden werktäglich, bis 10 bei Ausgleich. 11 Stunden Ruhezeit. Pause 30 Minuten ab mehr als 6 Stunden, 45 ab mehr als 9.',
    'Geschäftsfähigkeit: unter 7 geschäftsunfähig, 7 bis 17 beschränkt geschäftsfähig (Taschengeldparagraf), ab 18 voll.',
    'Ein Vertrag entsteht durch zwei übereinstimmende Willenserklärungen: Angebot und Annahme.',
    'Betriebsrat ab 5 ständigen wahlberechtigten Arbeitnehmern, Amtszeit 4 Jahre. Jugend- und Auszubildendenvertretung ab 5 Jugendlichen oder Azubis unter 25.',
    'Sozialversicherung: Kranken-, Pflege-, Renten-, Arbeitslosen- und Unfallversicherung. Die Unfallversicherung zahlt der Arbeitgeber allein.',
  ]),
];

const CARDS = [
  // LF 1
  ['lf1', 'Elektrische Grundgrößen', 'Ein Scheinwerfer nimmt an 230 V einen Strom von 4,35 A auf. Welche Leistung hat er?', 'P = U · I = 230 V · 4,35 A ≈ 1000 W'],
  ['lf1', 'Reihen- und Parallelschaltung', 'Zwei Widerstände mit je 100 Ω sind parallel geschaltet. Wie groß ist der Gesamtwiderstand?', '50 Ω (bei zwei gleichen Widerständen: R / 2)'],
  ['lf1', 'Reihen- und Parallelschaltung', 'Was ist in einer Reihenschaltung überall gleich groß?', 'Der Strom.'],
  ['lf1', 'Audiosignale und Kabel', 'Wie ist ein XLR-Stecker für Audio belegt?', 'Pin 1 Masse/Schirm, Pin 2 heiß (+), Pin 3 kalt (−).'],
  ['lf1', 'Audiosignale und Kabel', 'Warum ist eine symmetrische Leitung störsicherer?', 'Störungen streuen auf beide Adern gleich ein. Der Differenzeingang wertet nur den Unterschied aus, die Störung hebt sich auf.'],
  ['lf1', 'Audiosignale und Kabel', 'Wozu dient eine DI-Box?', 'Sie wandelt ein unsymmetrisches, hochohmiges Signal (z. B. E-Bass) in ein symmetrisches, niederohmiges Signal für den Mikrofoneingang. Ground-Lift trennt die Masse gegen Brummschleifen.'],
  ['lf1', 'Optik und Scheinwerfertypen', 'Welcher Scheinwerfer erzeugt scharfe Kanten und kann Gobos projizieren?', 'Der Profilscheinwerfer (Ellipsenspiegel-Scheinwerfer).'],
  ['lf1', 'Optik und Scheinwerfertypen', 'Was kennzeichnet einen Stufenlinsenscheinwerfer?', 'Weiches Licht mit weichem Rand, Fresnel-Linse, Lichtkegel über Spot/Flood veränderbar.'],
  // LF 2
  ['lf2', 'Schutzmaßnahmen', 'Nenne die fünf Sicherheitsregeln in der richtigen Reihenfolge.', '1. Freischalten 2. Gegen Wiedereinschalten sichern 3. Spannungsfreiheit feststellen 4. Erden und kurzschließen 5. Benachbarte, unter Spannung stehende Teile abdecken oder abschranken.'],
  ['lf2', 'Gefahren des Stroms', 'Wie hoch ist die dauernd zulässige Berührungsspannung bei Wechselspannung und bei Gleichspannung?', '50 V AC und 120 V DC.'],
  ['lf2', 'Schutzmaßnahmen', 'Wodurch unterscheiden sich die Schutzklassen I, II und III?', 'I: Schutzleiter. II: doppelte oder verstärkte Isolierung, kein Schutzleiter. III: Betrieb mit Schutzkleinspannung (SELV).'],
  ['lf2', 'Fehlerstromschutz (RCD)', 'Bei welchem Fehlerstrom darf und bei welchem muss ein 30-mA-RCD auslösen?', 'Er darf ab 15 mA auslösen und muss spätestens bei 30 mA auslösen.'],
  ['lf2', 'Prüfung ortsveränderlicher Geräte', 'Nach welchen Normen werden ortsveränderliche Geräte heute geprüft?', 'DIN EN 50678 (VDE 0701) nach Reparatur, DIN EN 50699 (VDE 0702) bei der Wiederholungsprüfung.'],
  ['lf2', 'Prüfung ortsveränderlicher Geräte', 'Nenne die Prüfschritte der Wiederholungsprüfung eines Geräts der Schutzklasse I.', 'Sichtprüfung, Schutzleiterwiderstand, Isolationswiderstand, Schutzleiterstrom (oder Ersatzableitstrom), Funktionsprüfung, Dokumentation.'],
  ['lf2', 'Prüfung ortsveränderlicher Geräte', 'Welchen Isolationswiderstand muss ein Gerät der Schutzklasse I mindestens haben?', 'Mindestens 1 MΩ (Schutzklasse II: 2 MΩ).', true],
  ['lf2', 'Prüfung ortsveränderlicher Geräte', 'Grenzwert für den Schutzleiterwiderstand einer Anschlussleitung bis 5 m?', '0,3 Ω, je weitere 7,5 m plus 0,1 Ω, höchstens 1 Ω.', true],
  // LF 3
  ['lf3', 'Rettungswege', 'Wie breit müssen Rettungswege in Versammlungsräumen nach MVStättV sein?', 'Mindestens 1,20 m je 200 Personen, in Schritten von 0,60 m.'],
  ['lf3', 'Rettungswege', 'Ein Saal hat 700 Plätze. Wie breit müssen die Rettungswege insgesamt mindestens sein?', '700 / 200 = 3,5 → in 0,60-m-Schritten: 3,5 · 1,20 m = 4,20 m. (4,20 m ist ein Vielfaches von 0,60 m.)'],
  ['lf3', 'Rettungswege', 'Wie lang darf der Rettungsweg von einem Besucherplatz bis zum nächsten Ausgang höchstens sein?', '30 m. Bei mehr als 5 m lichter Höhe je 2,50 m zusätzliche Höhe 5 m mehr, höchstens 60 m.'],
  ['lf3', 'Bühnen und Szenenflächen', 'Wann ist eine Bühne eine Großbühne?', 'Szenenfläche hinter der Bühnenöffnung über 200 m², oder Oberbühne mit mehr als 2,50 m lichter Höhe über der Bühnenöffnung, oder eine Unterbühne.'],
  ['lf3', 'Brandschutz', 'Was bedeutet die Baustoffklasse B1?', 'Schwer entflammbar (DIN 4102).'],
  ['lf3', 'Brandschutz', 'Für welche Brandklasse steht F?', 'Brände von Speiseölen und -fetten.'],
  ['lf3', 'Versammlungsstättenverordnung', 'Ab wie vielen Besuchern gilt die MVStättV für einen Versammlungsraum?', 'Bei mehr als 200 Besuchern.'],
  // LF 4
  ['lf4', 'Anschlagmittel und Ablegereife', 'Nenne vier Gründe für die Ablegereife eines Drahtseils.', 'z. B. Drahtbrüche, Litzenbruch, Quetschungen, Knicke, Korbbildung, starke Korrosion, Hitzeschäden.'],
  ['lf4', 'Anschlagmittel und Ablegereife', 'Wann ist eine Rundschlinge abzulegen?', 'Bei beschädigter Hülle, sichtbaren Tragfasern, Hitze- oder Chemikalienschäden, fehlendem oder unlesbarem Etikett.'],
  ['lf4', 'Anschlagmittel und Ablegereife', 'Eine Last von 500 kg hängt an zwei Strängen mit 45° Neigungswinkel. Welche Kraft hat ein Strang?', 'F = 500 kg / (2 · cos 45°) ≈ 354 kg (≈ 3,5 kN).'],
  ['lf4', 'Leitern und Arbeiten in der Höhe', 'In welchem Winkel wird eine Anlegeleiter aufgestellt?', '65° bis 75°, mit mindestens 1 m Überstand über der Austrittsstelle.'],
  ['lf4', 'Leitern und Arbeiten in der Höhe', 'Ab welcher Absturzhöhe ist nach ASR A2.1 grundsätzlich eine Absturzsicherung nötig?', 'Ab mehr als 1 m Absturzhöhe.', true],
  ['lf4', 'Lagern und Verladen', 'Was ist der Unterschied zwischen formschlüssiger und kraftschlüssiger Ladungssicherung?', 'Formschlüssig: Ladung liegt lückenlos an Wänden und anderen Teilen an. Kraftschlüssig: Ladung wird durch Niederzurren an den Boden gepresst (Reibung).'],
  // LF 5
  ['lf5', 'Lichttechnische Größen', 'Wie berechnet man die Beleuchtungsstärke aus dem Lichtstrom?', 'E = Φ / A (Lichtstrom durch Fläche), Einheit Lux.'],
  ['lf5', 'Lichttechnische Größen', 'Ein Scheinwerfer hat 20 000 cd und steht 10 m entfernt senkrecht zur Fläche. Wie hoch ist die Beleuchtungsstärke?', 'E = I / r² = 20 000 / 100 = 200 lx.'],
  ['lf5', 'Lichttechnische Größen', 'Ordne die Einheiten zu: Lichtstrom, Lichtstärke, Beleuchtungsstärke, Leuchtdichte.', 'Lumen, Candela, Lux, cd/m².'],
  ['lf5', 'Dimmer', 'Welches Dimmverfahren braucht ein elektronischer Trafo (kapazitive Last)?', 'Phasenabschnitt. Phasenanschnitt ist für ohmsche und induktive Lasten.'],
  ['lf5', 'DMX und Steuerung', 'Ein Gerät mit 16 Kanälen hat die Startadresse 33. Welche Startadresse bekommt das nächste Gerät?', '33 + 16 = 49.'],
  ['lf5', 'DMX und Steuerung', 'Warum gehört ans Ende einer DMX-Linie ein Abschlusswiderstand, und welchen Wert hat er?', '120 Ω. Er verhindert Reflexionen auf der Leitung, die Daten verfälschen.'],
  ['lf5', 'DMX und Steuerung', 'Wie viele Kanäle hat ein DMX-Universe, und welchen Wertebereich hat ein Kanal?', '512 Kanäle, Werte 0 bis 255 (8 Bit).'],
  ['lf5', 'Lichtgestaltung', 'Nenne die drei Lichter der Drei-Punkt-Ausleuchtung.', 'Führungslicht (Key), Aufhelllicht (Fill), Gegen- bzw. Spitzlicht (Back).'],
  ['lf5', 'Leuchtmittel und Farbe', 'Welche Farbtemperatur hat Halogenlicht etwa, welche Tageslicht?', 'Halogen etwa 3200 K, Tageslicht etwa 5600 K.'],
  // LF 6
  ['lf6', 'Digitalisierung', 'Wie groß muss die Abtastfrequenz mindestens sein?', 'Größer als das Doppelte der höchsten Signalfrequenz (Abtasttheorem).'],
  ['lf6', 'Digitalisierung', 'Welche Datenrate hat unkomprimiertes Stereo-Audio mit 48 kHz und 24 Bit?', '48 000 · 24 · 2 = 2 304 000 bit/s ≈ 2,3 Mbit/s.'],
  ['lf6', 'Projektion', 'Ein Projektor hat ein Projektionsverhältnis von 1,5:1. Das Bild soll 4 m breit sein. Wie weit steht er weg?', '4 m · 1,5 = 6 m.'],
  ['lf6', 'Projektion', 'Mit welcher Funktion verschiebt man das Bild nach oben, ohne es zu verzerren?', 'Mit dem vertikalen Lens Shift.'],
  ['lf6', 'Netzwerk', 'Wie viele Hosts passen in ein /26-Netz?', '2^(32−26) − 2 = 64 − 2 = 62.'],
  ['lf6', 'Netzwerk', 'Auf welcher OSI-Schicht arbeiten Switch und Router?', 'Switch: Schicht 2 (MAC). Router: Schicht 3 (IP).'],
  ['lf6', 'Netzwerk', 'Wozu dient ein VLAN?', 'Es teilt ein physisches Netz in getrennte logische Netze, z. B. Audio, Licht und Video.'],
  // LF 7
  ['lf7', 'Kettenzüge', 'Was unterscheidet einen D8-, einen D8+- und einen C1-Kettenzug?', 'D8: Last nicht über Personen bewegen, über Personen nur mit zweiter Sicherung halten. D8+: darf Last ohne zweite Sicherung über Personen halten. C1: darf Last auch über Personen bewegen.'],
  ['lf7', 'Kräfte und Hebel', 'Wie lautet das Hebelgesetz?', 'F1 · a1 = F2 · a2 (Kraft mal Kraftarm = Last mal Lastarm).'],
  ['lf7', 'Kräfte und Hebel', 'Eine 8 m lange Traverse liegt auf zwei Punkten. 200 kg hängen 2 m von Punkt A entfernt. Welche Last trägt A?', 'F_A = F · b / l = 200 · 6 / 8 = 150 kg. B trägt 50 kg.'],
  ['lf7', 'Kräfte und Hebel', 'Welche Zugkraft braucht ein reibungsfreier Flaschenzug mit 4 tragenden Strängen für 100 kg?', '100 kg / 4 = 25 kg (≈ 245 N).'],
  ['lf7', 'Obermaschinerie', 'In welcher Reihenfolge belädt man einen Handkonterzug?', 'Erst die Last an die Stange hängen, dann das Gegengewicht auflegen. Beim Entladen umgekehrt: erst Gegengewicht runter, dann Last.'],
  ['lf7', 'Bridle und Traversen', 'Was passiert mit den Strangkräften eines Bridles, wenn der Winkel zwischen den Strängen größer wird?', 'Sie steigen. Bei 120° Öffnungswinkel trägt jeder Strang schon die volle Last.'],
  // LF 8
  ['lf8', 'Akustische Grundlagen', 'Welche Wellenlänge hat ein Ton von 100 Hz in Luft?', 'λ = c / f = 343 / 100 ≈ 3,43 m.'],
  ['lf8', 'Akustische Grundlagen', 'Ein Delay-Turm steht 34 m hinter der Hauptbeschallung. Wie viel Verzögerung braucht er etwa?', 't = 34 m / 343 m/s ≈ 99 ms (ca. 100 ms).'],
  ['lf8', 'Pegel und Dezibel', 'Wie ändert sich der Pegel einer Punktquelle, wenn sich die Entfernung verdoppelt?', 'Er sinkt um 6 dB.'],
  ['lf8', 'Pegel und Dezibel', 'In welcher Einheit gibt man Schalldruck an, in welcher Schalldruckpegel?', 'Schalldruck in Pascal, Schalldruckpegel in Dezibel.'],
  ['lf8', 'Pegel und Dezibel', 'Zwei gleich laute Lautsprecher spielen zusammen. Um wie viel steigt der Pegel?', 'Um 3 dB.'],
  ['lf8', 'Dynamikbearbeitung', 'Ein Signal liegt 12 dB über dem Threshold, Ratio 4:1. Wie weit liegt es nach dem Kompressor über dem Threshold?', '12 / 4 = 3 dB.'],
  ['lf8', 'Mikrofone und Funk', 'Wie berechnet man Intermodulationsprodukte dritter Ordnung zweier Funkfrequenzen?', '2 · f1 − f2 und 2 · f2 − f1.'],
  ['lf8', 'Mikrofone und Funk', 'Welches Mikrofon braucht Phantomspeisung, und wie hoch ist sie meist?', 'Das Kondensatormikrofon, 48 V.'],
  ['lf8', 'Lautsprechersysteme und Lärmschutz', 'Was bedeuten 80 dB(A) und 85 dB(A) nach der Lärm- und Vibrations-Arbeitsschutzverordnung?', '80 dB(A): Gehörschutz bereitstellen. 85 dB(A): Gehörschutz tragen.'],
  ['lf8', 'Lautsprechersysteme und Lärmschutz', 'Welcher Beurteilungspegel gilt für Publikum nach DIN 15905-5?', 'Höchstens 99 dB(A), gemittelt über 30 Minuten. Spitzenpegel höchstens 135 dB(C).', true],
  // LF 9
  ['lf9', 'Projektplanung und Gantt', 'Was ist der kritische Pfad?', 'Die Kette von Vorgängen ohne Puffer. Verzögert sich einer davon, verschiebt sich das Projektende.'],
  ['lf9', 'Kalkulation und Angebot', 'Wie kommt man von den Selbstkosten zum Angebotspreis (vereinfacht)?', 'Selbstkosten + Gewinnzuschlag = Nettopreis, + Umsatzsteuer = Angebotspreis.'],
  ['lf9', 'Kalkulation und Angebot', 'Material 2000 €, Personal 3000 €, Gemeinkosten 20 % darauf, Gewinn 10 %. Nettopreis?', 'Selbstkosten 5000 · 1,2 = 6000 €. Nettopreis 6000 · 1,1 = 6600 €.'],
  ['lf9', 'Produktionsablauf', 'Was ist ein Rider?', 'Die technischen und organisatorischen Anforderungen eines Künstlers an den Veranstalter.'],
  ['lf9', 'Produktionsablauf', 'Wozu dient eine Bauprobe?', 'Das Bühnenbild wird mit einfachen Mitteln auf der Bühne markiert, um Maße, Sichtlinien und Machbarkeit früh zu prüfen.'],
  // LF 10
  ['lf10', 'Leistungsarten', 'Wie hängen Schein-, Wirk- und Blindleistung zusammen?', 'S² = P² + Q². cos φ = P / S.'],
  ['lf10', 'Leistungsarten', 'Ein Gerät nimmt 3,68 kW bei cos φ = 1 an 230 V auf. Welcher Strom fließt?', 'I = P / (U · cos φ) = 3680 / 230 = 16 A.'],
  ['lf10', 'Drehstrom und Lastverteilung', 'Welche Leistung kann ein CEE-Drehstromanschluss mit 32 A bei cos φ = 1 liefern?', 'P = √3 · 400 V · 32 A ≈ 22,2 kW.'],
  ['lf10', 'Drehstrom und Lastverteilung', 'Warum verteilt man Lasten gleichmäßig auf L1, L2 und L3?', 'Damit sich die Ströme im Neutralleiter weitgehend aufheben und kein Außenleiter überlastet wird.'],
  ['lf10', 'Spannungsfall', 'Drehstrom, 32 A, 50 m, 6 mm² Kupfer, cos φ = 1. Wie groß ist der Spannungsfall in Volt und Prozent?', 'ΔU = √3 · 50 · 32 / (56 · 6) ≈ 8,25 V. Bezogen auf 400 V: ≈ 2,1 %.'],
  ['lf10', 'Spannungsfall', 'Auf welche Spannung bezieht man den prozentualen Spannungsfall bei Drehstrom?', 'Auf 400 V. Die Formel mit √3 liefert den Wert zwischen zwei Außenleitern.'],
  ['lf10', 'Leitungsdimensionierung', 'Welche Bedingung müssen Betriebsstrom, Sicherung und Leitung erfüllen?', 'I_b ≤ I_n ≤ I_z.'],
  ['lf10', 'Errichtungsprüfung', 'Welche Schleifenimpedanz darf ein mit B16 abgesicherter Stromkreis höchstens haben?', 'I_a = 5 · 16 A = 80 A. Z_s ≤ 230 V / 80 A ≈ 2,88 Ω.'],
  ['lf10', 'Errichtungsprüfung', 'Nenne die drei Teile der Erstprüfung nach DIN VDE 0100-600.', 'Besichtigen, Erproben, Messen.'],
  // LF 11
  ['lf11', 'Gefährdungsbeurteilung', 'Nenne die Schritte einer Gefährdungsbeurteilung.', 'Tätigkeiten erfassen, Gefährdungen ermitteln, beurteilen, Maßnahmen festlegen, umsetzen, Wirksamkeit prüfen, dokumentieren, fortschreiben.'],
  ['lf11', 'Gefährdungsbeurteilung', 'Wofür steht STOP?', 'Substitution, technische, organisatorische, personenbezogene Maßnahmen (in dieser Rangfolge).'],
  ['lf11', 'Unterweisung', 'Wie oft muss unterwiesen werden?', 'Vor Aufnahme der Tätigkeit und danach mindestens jährlich, Jugendliche mindestens halbjährlich.'],
  ['lf11', 'Verantwortung und Delegation', 'Wer ist für den Arbeitsschutz im Betrieb verantwortlich, und wie kann er Pflichten übertragen?', 'Der Arbeitgeber. Er kann Pflichten schriftlich auf zuverlässige und fachkundige Personen übertragen; die Aufsichtspflicht bleibt.'],
  ['lf11', 'Arbeitsschutzrecht', 'Welche DGUV-Vorschrift gilt speziell für Veranstaltungs- und Produktionsstätten?', 'DGUV Vorschrift 17 (bzw. 18).'],
  // WiSo
  ['wiso', 'Ausbildungsvertrag und BBiG', 'Wie lang darf die Probezeit in der Ausbildung sein?', 'Mindestens 1, höchstens 4 Monate.'],
  ['wiso', 'Ausbildungsvertrag und BBiG', 'Wann kann ein Azubi nach der Probezeit ordentlich kündigen?', 'Mit 4 Wochen Frist, wenn er die Ausbildung aufgibt oder einen anderen Beruf lernen will. Schriftlich.'],
  ['wiso', 'Arbeitszeit und Jugendschutz', 'Wie viele Stunden dürfen Jugendliche täglich und wöchentlich höchstens arbeiten?', '8 Stunden täglich, 40 Stunden wöchentlich.'],
  ['wiso', 'Arbeitszeit und Jugendschutz', 'Wie lang muss die Ruhezeit für Erwachsene nach Arbeitsende mindestens sein?', '11 Stunden.'],
  ['wiso', 'Verträge und Geschäftsfähigkeit', 'Ein 16-Jähriger kauft von seinem Taschengeld Kopfhörer. Ist der Vertrag wirksam?', 'Ja, nach dem Taschengeldparagrafen (§ 110 BGB), wenn er mit eigenen, ihm dafür überlassenen Mitteln voll bezahlt.'],
  ['wiso', 'Verträge und Geschäftsfähigkeit', 'Wie kommt ein Kaufvertrag zustande?', 'Durch zwei übereinstimmende Willenserklärungen: Angebot und Annahme.'],
  ['wiso', 'Verträge und Geschäftsfähigkeit', 'Was gilt, wenn eine Individualabrede den AGB widerspricht?', 'Die Individualabrede hat Vorrang.'],
  ['wiso', 'Betriebsrat und Tarifrecht', 'Ab wie vielen Arbeitnehmern kann ein Betriebsrat gewählt werden?', 'Ab 5 ständigen wahlberechtigten Arbeitnehmern.'],
  ['wiso', 'Betriebsrat und Tarifrecht', 'Wer schließt einen Flächentarifvertrag ab?', 'Eine Gewerkschaft und ein Arbeitgeberverband.'],
  ['wiso', 'Sozialversicherung', 'Nenne die fünf Zweige der Sozialversicherung.', 'Kranken-, Pflege-, Renten-, Arbeitslosen- und Unfallversicherung.'],
  ['wiso', 'Sozialversicherung', 'Wer zahlt die Beiträge zur gesetzlichen Unfallversicherung?', 'Der Arbeitgeber allein (an die Berufsgenossenschaft).'],
];

const OPEN = [
  ['lf2', 'Prüfung ortsveränderlicher Geräte', 'Ein Kollege bringt einen reparierten Scheinwerfer (Schutzklasse I) zurück. Beschreibe, wie du ihn prüfst, bevor er wieder eingesetzt wird.',
    'Norm DIN EN 50678 nennen (1 P). Sichtprüfung: Gehäuse, Leitung, Stecker, Zugentlastung (2 P). Schutzleiterwiderstand messen mit Grenzwert (2 P). Isolationswiderstand ≥ 1 MΩ (2 P). Schutzleiterstrom oder Ersatzableitstrom (1 P). Funktionsprüfung (1 P). Ergebnis dokumentieren und Prüfplakette (1 P).'],
  ['lf3', 'Rettungswege', 'In einer Halle sollen 1000 Gäste an Tischen sitzen. Welche Anforderungen an die Rettungswege prüfst du?',
    'Gesamtbreite: 1000 / 200 · 1,20 m = 6,00 m (3 P). Mindestens zwei getrennte Ausgänge, je mindestens 1,20 m (2 P). Rettungsweglänge höchstens 30 m bis zum Ausgang (2 P). Gänge freihalten, keine Einbauten, Türen in Fluchtrichtung (2 P). Sicherheitsbeleuchtung und Kennzeichnung (1 P).'],
  ['lf4', 'Ablauf von Auf- und Abbau', 'Plane den Aufbau einer Traverse mit Scheinwerfern, die an zwei Kettenzügen geflogen wird. Nenne die Schritte und die Sicherheitsmaßnahmen.',
    'Gefährdungsbeurteilung und Unterweisung (2 P). Anschlagpunkte und Lasten prüfen, Tragfähigkeit (2 P). Material prüfen: Anschlagmittel, Kettenzüge, Traverse (2 P). Bestücken am Boden, Sekundärsicherungen (2 P). Bereich absperren beim Heben, nicht unter schwebender Last aufhalten (2 P).'],
  ['lf5', 'DMX und Steuerung', 'Du sollst 8 Moving Heads mit je 24 Kanälen und 12 PARs mit je 7 Kanälen auf einem Universe patchen. Passt das, und wie gehst du vor?',
    'Kanalbedarf: 8 · 24 = 192, 12 · 7 = 84, zusammen 276 ≤ 512, passt (3 P). Adressen fortlaufend: Moving Heads 1, 25, 49 … 169; PARs ab 193 in 7er-Schritten (3 P). Patchliste anlegen (1 P). Linie mit 120 Ω abschließen, max. 32 Geräte je Strang beachten, sonst Splitter (3 P).'],
  ['lf8', 'Lautsprechersysteme und Lärmschutz', 'Bei einem Konzert beschweren sich Gäste über die Lautstärke. Welche Vorschriften gelten, und was tust du?',
    'DIN 15905-5 nennen: 99 dB(A) über 30 min, 135 dB(C) Spitze (3 P). Pegel messen und protokollieren am lautesten Publikumsplatz (2 P). Pegel senken bzw. Lautsprecher anders ausrichten (2 P). Gehörschutz anbieten, Hinweis an Publikum (2 P). Ruhezone (1 P).'],
  ['lf10', 'Spannungsfall', 'Ein Bühnenverteiler wird über 80 m Leitung mit 16 mm² Kupfer an Drehstrom 63 A versorgt. Berechne den Spannungsfall und bewerte ihn.',
    'Formel mit √3 (2 P). ΔU = √3 · 80 · 63 / (56 · 16) ≈ 9,74 V (3 P). Prozent auf 400 V: ≈ 2,4 % (3 P). Bewertung: unter üblichem Planungswert von 3 %, also zulässig; Grenzwert im Tabellenbuch prüfen (2 P).'],
  ['lf10', 'Drehstrom und Lastverteilung', 'Verteile 12 Scheinwerfer mit je 1 kW (230 V) auf einen 32-A-Drehstromanschluss. Wie viel Strom fließt je Außenleiter?',
    'Gleichmäßig: 4 Scheinwerfer je Außenleiter (3 P). 4000 W / 230 V ≈ 17,4 A je Außenleiter (3 P). Unter 32 A, passt (2 P). Bei symmetrischer Last fließt im Neutralleiter nahezu kein Strom (2 P).'],
  ['lf11', 'Gefährdungsbeurteilung', 'Für einen Aufbau mit Arbeiten auf der Hubarbeitsbühne sollst du eine Gefährdungsbeurteilung erstellen. Nenne Gefährdungen und Maßnahmen nach STOP.',
    'Gefährdungen: Absturz, Umkippen, Quetschen, herabfallende Teile (3 P). Technisch: geprüfte Arbeitsbühne, Abstützung, Absperrung (2 P). Organisatorisch: Unterweisung, Befähigung, Bereich sperren, Rettungsplan (3 P). Personenbezogen: PSA gegen Absturz, Helm (2 P).'],
  ['wiso', 'Arbeitszeit und Jugendschutz', 'Eine 17-jährige Auszubildende soll bei einer Abendveranstaltung bis 23 Uhr arbeiten. Was musst du beachten?',
    'Jugendarbeitsschutzgesetz gilt (2 P). Nachtruhe: grundsätzlich nur von 6 bis 20 Uhr. Für über 16-Jährige gibt es nur eng begrenzte Ausnahmen (z. B. mehrschichtige Betriebe bis 23 Uhr); greift keine, ist der Einsatz unzulässig (3 P). Höchstens 8 h am Tag (2 P). 12 h Freizeit bis zum nächsten Arbeitsbeginn (2 P). Pausen 30/60 min (1 P).'],
];

function id(prefix, i) {
  return `${prefix}${String(i + 1).padStart(3, '0')}`;
}

const withExtra = (it) => ({
  ...it,
  erkl: EXPLAIN[it.id] || '',
  calc: CALC_IDS.has(it.id),
  formula: ITEM_FORMULA[it.id] || null,
  dd: ITEM_DIAGRAM_DATA[it.id] || null,
  quelle: TOPIC_SOURCE[it.topic] || '',
});

export const BASIS_ITEMS = [
  ...MC_ITEMS.map((it) => ({ ...it, calc: false, quelle: TOPIC_SOURCE[it.topic] || '' })),
  ...CARDS.map(([lf, topic, q, a, check], i) => withExtra({ id: id('b', i), type: 'card', lf, topic, q, a, check: !!check, src: 'basis' })),
  ...OPEN.map(([lf, topic, q, a], i) => withExtra({ id: id('o', i), type: 'open', lf, topic, q, a, src: 'basis' })),
];

export const BASIS_LESSON_LIST = BASIS_LESSONS.map((l, i) => ({ ...l, id: `bl${i + 1}`, topic: 'Überblick', src: 'basis' }));

// Typische Fehler aus Lernzetteln, als eigene Lektion.
export const KNOWN_ERRORS = [
  ['Geräteprüfung nach DIN VDE 0701-0702', 'Norm wurde geteilt: DIN EN 50678 nach Reparatur, DIN EN 50699 für Wiederholungsprüfungen'],
  ['Phasenabschnitt für induktive Lasten', 'Für kapazitive Lasten (elektronische Trafos). Induktive Lasten brauchen den Phasenanschnitt'],
  ['RCD löst ab 30 mA aus', 'Er darf ab 15 mA und muss bei 30 mA auslösen'],
  ['Schalldruckpegel in Pascal', 'Schalldruck in Pascal, Schalldruckpegel in Dezibel'],
  ['Beleuchtungsstärke E = Ω / A', 'E = Φ / A, also Lichtstrom durch Fläche'],
  ['Horizontaler Lens Shift für die obere Bildkante', 'Nach oben und unten ist es der vertikale Lens Shift'],
  ['Drehstrom-Spannungsfall in % auf 230 V bezogen', 'Die Formel mit √3 liefert den Wert zwischen zwei Außenleitern, Bezug 400 V'],
];
