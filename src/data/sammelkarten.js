// Sammelkarten mit Merkhilfen aus dem Netz. Nicht selbst ausgedacht: spruch ist wörtlich aus der Quelle,
// heisst erklärt nur, was gemeint ist und wo die Merkhilfe an Grenzen stößt.
// selten: Holo-Karte, liegt nur in mittleren und großen Truhen. lf: passt zur Truhe dieses Lernfelds.
export const KARTEN = [
  { id: 'uri', titel: 'Ohmsches Gesetz', lf: ['lf1'], motiv: 'antje_110_vt_ohmsches_gesetz_formel', selten: true,
    spruch: 'URI', heisst: 'U = R · I. Spannung ist Widerstand mal Strom.', quelle: 'karrierebibel.de', url: 'https://karrierebibel.de/eselsbruecken/' },
  { id: 'pui', titel: 'Elektrische Leistung', lf: ['lf1', 'lf10'], motiv: 'antje_152_stromverteiler_fisch',
    spruch: 'PUI', heisst: 'P = U · I. Leistung ist Spannung mal Strom, so direkt bei Gleichstrom und ohmscher Last.', quelle: 'karrierebibel.de', url: 'https://karrierebibel.de/eselsbruecken/' },
  { id: 'oehmchen', titel: 'Widerstand und Strom', lf: ['lf1', 'lf2'], motiv: 'antje_089_vt_elektrischer_funke',
    spruch: 'Kleines Öhmchen - großes Strömchen', heisst: 'Bei gleicher Spannung fließt umso mehr Strom, je kleiner der Widerstand ist.', quelle: 'Nitram L., mikrocontroller.net', url: 'https://www.mikrocontroller.net/topic/213765' },
  { id: 'kondensator', titel: 'Kondensator', lf: ['lf10', 'lf1'], motiv: 'antje_055_schneller_sprint', selten: true,
    spruch: 'KondensatOR, Strom eilt vOR.', heisst: 'Am idealen Kondensator ist der Strom der Spannung um 90° voraus.', quelle: 'Acoustic Design Magazin', url: 'https://www.acoustic-design-magazin.de/grundlagen/elektrik-fuer-nichtelektriker/' },
  { id: 'spule', titel: 'Spule', lf: ['lf10', 'lf7'], motiv: 'antje_016_stoppuhr_speed', selten: true,
    spruch: 'Bei Induktivitäten, die Ströme sich verspäten.', heisst: 'An Spulen, etwa in Motoren und Trafos, kommt der Strom nach der Spannung, ideal um 90°.', quelle: 'Acoustic Design Magazin', url: 'https://www.acoustic-design-magazin.de/grundlagen/elektrik-fuer-nichtelektriker/' },
  { id: 'spule-bass', titel: 'Frequenzweiche', lf: ['lf8'], motiv: 'antje_146_soundcheck_tablet_fisch',
    spruch: 'Spulen leiten Bass', heisst: 'Eine Spule in Reihe lässt tiefe Frequenzen durch und bremst hohe. So kommt der Bass zum Tieftöner.', quelle: 'Acoustic Design Magazin', url: 'https://www.acoustic-design-magazin.de/grundlagen/elektrik-fuer-nichtelektriker/' },
  { id: 'diode', titel: 'Diode', lf: ['lf1'], motiv: 'antje_015_zeigefinger_aha',
    spruch: 'Eine Diode leitet „in Pfeilrichtung“.', heisst: 'Das Dreieck im Schaltzeichen zeigt die technische Stromrichtung, von der Anode zur Kathode.', quelle: 'Acoustic Design Magazin', url: 'https://www.acoustic-design-magazin.de/grundlagen/elektrik-fuer-nichtelektriker/' },
  { id: 'kathode', titel: 'Kathode', lf: ['lf1', 'lf5'], motiv: 'antje_008_nachdenklich_gluehbirne',
    spruch: 'Die Katze macht miau, Kathode minus', heisst: 'Bei LED und Diode in Durchlassrichtung liegt die Kathode an Minus. Beim Akku, der Strom liefert, ist es umgekehrt.', quelle: 'Nitram L., mikrocontroller.net', url: 'https://www.mikrocontroller.net/topic/213765' },
  { id: 'ntc', titel: 'Heißleiter', lf: ['lf1', 'lf5'], motiv: 'antje_030_balkendiagramm_statistik',
    spruch: 'NTC: Negativ, also fallende Kurve (Heissleiter)', heisst: 'Wird ein NTC warm, sinkt sein Widerstand. Beim PTC (Kaltleiter) steigt er.', quelle: 'B. S., mikrocontroller.net', url: 'https://www.mikrocontroller.net/topic/213765' },
  { id: 'xlr', titel: 'XLR-Belegung', lf: ['lf1', 'lf8'], motiv: 'antje_085_vt_mikrofon_soundcheck', selten: true,
    spruch: 'X = earth, L = live, R = return', heisst: 'Pin 1 Schirm, Pin 2 heiß (+), Pin 3 kalt (−). Nur eine Merkhilfe: Der Name XLR kommt nicht daher.', quelle: 'Wikipedia-Diskussion zu XLR', url: 'https://wikipedia2006.classicistranieri.com/en/x/l/r/Talk%7EXLR_connector_a89d.html' },
  { id: 'rechts', titel: 'Stereo-Stecker', lf: ['lf1', 'lf8'], motiv: 'antje_082_vt_digitales_mischpult',
    spruch: 'Rot = Rechts, das andere ist dann Links', heisst: 'Bei Cinch-Kabeln und Kopfhörern ist Rot der rechte Kanal.', quelle: 'Vlad T., mikrocontroller.net', url: 'https://www.mikrocontroller.net/topic/213765' },
  { id: 'laufzeit', titel: 'Delay-Line', lf: ['lf8'], motiv: 'antje_153_mikrofon_test_fisch', selten: true,
    spruch: '1 m = 3 ms', heisst: 'So lange braucht der Schall ungefähr. Genauer sind es bei 20 °C rund 2,9 ms je Meter (343 m/s).', quelle: 'bonedo.de', url: 'https://www.bonedo.de/artikel/einzelansicht/schall-laufzeiten-bei-pa-systemen-praxistipps-fuer-das-time-alignment.html' },
  { id: 'abstand', titel: 'Schall und Abstand', lf: ['lf8'], motiv: 'antje_010_ueberrascht_staunen',
    spruch: 'Doppelter Abstand = halbe Lautstärke (-6dB)', heisst: 'Genau genommen halbiert sich der Schalldruck. Halb so laut klingt es erst bei etwa −10 dB. Gilt für eine Punktquelle im Freien.', quelle: 'Lernkarten Tontechnik, Brainscape', url: 'https://www.brainscape.com/flashcards/tontechnik-6523003/packs/10252780' },
  { id: 'sicherheitsregeln', titel: 'Fünf Sicherheitsregeln', lf: ['lf2', 'lf10'], motiv: 'antje_102_vt_isolierhandschuhe_vde', selten: true,
    spruch: 'Zuerst ziehst du den Stecker raus. … Und am Ende baust du einen Zaun um die Gefahr.', heisst: 'Freischalten, gegen Wiedereinschalten sichern, Spannungsfreiheit feststellen, erden und kurzschließen, benachbarte unter Spannung stehende Teile abdecken oder abschranken. Das ganze Merkgedicht steht in der Quelle.', quelle: 'kreativekiste.de', url: 'https://www.kreativekiste.de/5-sicherheitsregeln-der-elektrotechnik-mit-mange-comic-bildern' },
  { id: 'stop', titel: 'Schutzmaßnahmen', lf: ['lf11', 'lf4'], motiv: 'antje_150_absperrgitter_warnweste_fisch', selten: true,
    spruch: 'STOP', heisst: 'Reihenfolge der Schutzmaßnahmen: Substitution, Technisch, Organisatorisch, Persönlich. Die PSA kommt zuletzt.', quelle: 'DGUV', url: 'https://dguv.de/ifa/praxishilfen/taetigkeiten-mit-krebserzeugenden-gefahrstoffen/lexikon/stop-prinzip/index.jsp' },
  { id: 'palstek', titel: 'Palstek', lf: ['lf4', 'lf7'], motiv: 'antje_001_moin_begruessung',
    spruch: 'Die Schlange kommt aus dem Loch, um den Baum und verschwindet wieder im Loch.', heisst: 'So läuft das freie Ende beim Palstek. Das Ergebnis ist eine feste Schlinge, die sich nicht zuzieht.', quelle: 'bootsschule1.de', url: 'https://bootsschule1.de/lexikon/palstek/' },
  { id: 'seilklemme', titel: 'Drahtseilklemme', lf: ['lf7', 'lf4'], motiv: 'antje_100_vt_stahlseil_kettenzug', selten: true,
    spruch: 'Never saddle a dead horse', heisst: 'Sattle nie ein totes Pferd: Die Klemmbacke (Sattel) gehört auf das belastete Seil, der Bügel auf das tote Ende.', quelle: 'Hackaday', url: 'https://hackaday.com/2024/12/29/wire-rope-never-saddle-a-dead-horse' },
];

export const karteVon = (id) => KARTEN.find((k) => k.id === id);

// Outfits: vorhandene Antje-Motive, die man im Pfad und im Kopf „anziehen“ kann
export const OUTFITS = [
  { id: 'helm', titel: 'Schutzhelm', motiv: 'antje_081_vt_schutzhelm_klemmbrett' },
  { id: 'friesennerz', titel: 'Friesennerz', motiv: 'antje_033_gelber_friesennerz' },
  { id: 'warnweste', titel: 'Warnweste', motiv: 'antje_150_absperrgitter_warnweste_fisch' },
  { id: 'handschuhe', titel: 'VDE-Handschuhe', motiv: 'antje_102_vt_isolierhandschuhe_vde' },
  { id: 'klettergurt', titel: 'Klettergurt', motiv: 'antje_097_vt_klettergurt_psa' },
  { id: 'sonnenbrille', titel: 'Sonnenbrille', motiv: 'antje_003_sonnenbrille_daumen_hoch' },
  { id: 'doktorhut', titel: 'Doktorhut', motiv: 'antje_020_doktorhut_abschluss' },
  { id: 'krone', titel: 'Krone und Umhang', motiv: 'antje_129_erfolg_krone_umhang' },
];
export const outfitVon = (id) => OUTFITS.find((o) => o.id === id);
