import { BERUF, berufVonLf } from './curriculum.js';

// Sammelkarten mit Merkhilfen aus dem Netz. Nicht selbst ausgedacht: spruch ist wörtlich aus der Quelle,
// oder eine Idee aus der Community (dann ohne url). heisst erklärt nur, was gemeint ist und wo die Merkhilfe an Grenzen stößt.
// selten: Holo-Karte, liegt nur in mittleren und großen Truhen. lf: passt zur Truhe dieses Lernfelds.
// Eine Karte gehört zu jedem Beruf, aus dem ein Lernfeld in lf steht. karten() sind die des gewählten Berufs, KARTEN alle.
export const KARTEN = [
  { id: 'uri', titel: 'Ohmsches Gesetz', lf: ['lf1'], motiv: 'antje_110_vt_ohmsches_gesetz_formel', selten: true,
    spruch: 'URI', heisst: 'U = R · I. Spannung ist Widerstand mal Strom.', quelle: 'karrierebibel.de', url: 'https://karrierebibel.de/eselsbruecken/' },
  { id: 'loeffel', titel: 'Verbogene Löffel', lf: ['lf1'], motiv: 'antje_201_verbogene_loeffel', selten: true,
    spruch: 'Uri Geller', heisst: 'Uri wie U\u00a0=\u00a0R\u00a0·\u00a0I: Spannung ist Widerstand mal Strom. Uri Geller ist der mit den verbogenen Löffeln.', quelle: 'Idee aus der Community' },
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
  { id: 'xlr', titel: 'XLR-Belegung', lf: ['lf1', 'lf8', 'but2', 'but5'], motiv: 'antje_085_vt_mikrofon_soundcheck', selten: true,
    spruch: 'X = earth, L = live, R = return', heisst: 'Pin 1 Schirm, Pin 2 heiß (+), Pin 3 kalt (−). Nur eine Merkhilfe: Der Name XLR kommt nicht daher.', quelle: 'Wikipedia-Diskussion zu XLR', url: 'https://wikipedia2006.classicistranieri.com/en/x/l/r/Talk%7EXLR_connector_a89d.html' },
  { id: 'rechts', titel: 'Stereo-Stecker', lf: ['lf1', 'lf8', 'but2', 'but5'], motiv: 'antje_082_vt_digitales_mischpult',
    spruch: 'Rot = Rechts, das andere ist dann Links', heisst: 'Bei Cinch-Kabeln und Kopfhörern ist Rot der rechte Kanal.', quelle: 'Vlad T., mikrocontroller.net', url: 'https://www.mikrocontroller.net/topic/213765' },
  { id: 'laufzeit', titel: 'Delay-Line', lf: ['lf8', 'but5'], motiv: 'antje_153_mikrofon_test_fisch', selten: true,
    spruch: '1 m = 3 ms', heisst: 'So lange braucht der Schall ungefähr. Genauer sind es bei 20 °C rund 2,9 ms je Meter (343 m/s).', quelle: 'bonedo.de', url: 'https://www.bonedo.de/artikel/einzelansicht/schall-laufzeiten-bei-pa-systemen-praxistipps-fuer-das-time-alignment.html' },
  { id: 'sicherheitsregeln', titel: 'Fünf Sicherheitsregeln', lf: ['lf2', 'lf10'], motiv: 'antje_102_vt_isolierhandschuhe_vde', selten: true,
    spruch: 'Zuerst ziehst du den Stecker raus. … Und am Ende baust du einen Zaun um die Gefahr.', heisst: 'Freischalten, gegen Wiedereinschalten sichern, Spannungsfreiheit feststellen, erden und kurzschließen, benachbarte unter Spannung stehende Teile abdecken oder abschranken. Das ganze Merkgedicht steht in der Quelle.', quelle: 'kreativekiste.de', url: 'https://www.kreativekiste.de/5-sicherheitsregeln-der-elektrotechnik-mit-mange-comic-bildern' },
  { id: 'stop', titel: 'Schutzmaßnahmen', lf: ['lf11', 'lf4'], motiv: 'antje_150_absperrgitter_warnweste_fisch', selten: true,
    spruch: 'STOP', heisst: 'Reihenfolge der Schutzmaßnahmen: Substitution, Technisch, Organisatorisch, Persönlich. Die PSA kommt zuletzt.', quelle: 'DGUV', url: 'https://dguv.de/ifa/praxishilfen/taetigkeiten-mit-krebserzeugenden-gefahrstoffen/lexikon/stop-prinzip/index.jsp' },
  { id: 'palstek', titel: 'Palstek', lf: ['lf4', 'lf7'], motiv: 'antje_001_moin_begruessung',
    spruch: 'Die Schlange kommt aus dem Loch, um den Baum und verschwindet wieder im Loch.', heisst: 'So läuft das freie Ende beim Palstek. Das Ergebnis ist eine feste Schlinge, die sich nicht zuzieht.', quelle: 'bootsschule1.de', url: 'https://bootsschule1.de/lexikon/palstek/' },
  { id: 'seilklemme', titel: 'Drahtseilklemme', lf: ['lf7', 'lf4'], motiv: 'antje_100_vt_stahlseil_kettenzug', selten: true,
    spruch: 'Never saddle a dead horse', heisst: 'Sattle nie ein totes Pferd: Die Klemmbacke (Sattel) gehört auf das belastete Seil, der Bügel auf das tote Ende.', quelle: 'Hackaday', url: 'https://hackaday.com/2024/12/29/wire-rope-never-saddle-a-dead-horse' },

  // Mediengestalter/in Bild und Ton
  { id: 'but-aida', titel: 'Präsentieren', lf: ['but1'], motiv: 'antje_202_bt_showreel_praesentieren',
    spruch: 'AIDA', heisst: 'Attention, Interest, Desire, Action: erst Aufmerksamkeit, dann Interesse, dann der Wunsch danach und zum Schluss die Handlung.', quelle: 'karrierebibel.de', url: 'https://karrierebibel.de/aida-modell-in-der-bewerbung/' },
  { id: 'but-kelvin', titel: 'Weißabgleich', lf: ['but2'], motiv: 'antje_203_bt_farbtafel_kamera_einrichten',
    spruch: 'Die Kelvin-Skala verläuft im Vergleich zur Skala auf einem Thermometer in entgegengesetzter Richtung.', heisst: 'Warmes Licht hat niedrige Werte (Kunstlicht etwa 3200 K), kühles hohe (Tageslicht etwa 5600 K).', quelle: 'Canon', url: 'https://www.canon.de/pro/infobank/white-balance/' },
  { id: 'but-blende', titel: 'Blende', lf: ['but3'], motiv: 'antje_149_kamera_stativ_fisch',
    spruch: 'Große Öffnung, kleine Zahl, kleine Öffnung, große Zahl', heisst: 'f/2 lässt mehr Licht durch als f/8, dafür ist weniger Tiefe im Bild scharf.', quelle: 'Canon Academy', url: 'https://www.academy.canon.de/uploads/downloads/e82b7067-a249-4054-89f5-24e9db89932b.pdf' },
  { id: 'but-schnitt', titel: 'Schnitt', lf: ['but4'], motiv: 'antje_204_bt_schnittplatz_timeline',
    spruch: 'Im Schneideraum schreibt man die letzte Fassung des Films', heisst: 'Erst Auswahl und Reihenfolge der Bilder legen fest, welche Geschichte man sieht. Das sagt die Cutterin Mathilde Bonnefoy.', quelle: 'Mathilde Bonnefoy, bpb', url: 'https://www.bpb.de/lernen/filmbildung/56103/schnitt-schneiden-und-montieren/' },
  { id: 'but-angel', titel: 'Tonangel', lf: ['but5'], motiv: 'antje_205_bt_tonangel_aussenaufnahme', selten: true,
    spruch: 'So nah wie möglich ran!', heisst: 'Das Mikrofon knapp außerhalb des Bildes halten. Je näher es an der Stimme ist, desto weniger Umgebung hört man.', quelle: 'delamar.de', url: 'https://www.delamar.de/recording/ton-angeln-31257/' },
  { id: 'but-tally', titel: 'Bildregie', lf: ['but6', 'but10'], motiv: 'antje_206_bt_bildregie_monitore', selten: true,
    spruch: 'Grün steht für die Vorschauausgabe und Rot für die Programmausgabe', heisst: 'Rot ist gerade auf Sendung, Grün ist für den nächsten Schnitt vorbereitet.', quelle: 'Handbuch ATEM Mini', url: 'https://medienzentrum.wiesbaden.de/medien/migriert/bindata/ATEM_Mini_Manual_german.pdf' },
  { id: 'but-easing', titel: 'Keyframes', lf: ['but7'], motiv: 'antje_207_bt_animation_keyframes',
    spruch: 'The closer the drawings are, the slower the animation will be.', heisst: 'Kleine Abstände von Bild zu Bild wirken langsam, große schnell. So fährt eine Bewegung sanft an und bremst sanft ab (Easing).', quelle: 'Toon Boom', url: 'https://learn.toonboom.com/modules/animation-principles/topic/slow-in-and-slow-out-principle?c=20' },
  { id: 'but-interview', titel: 'Interview', lf: ['but8'], motiv: 'antje_208_bt_interview_reportage',
    spruch: 'Ein Interview ist kein Duell.', heisst: 'In der Sache nachhaken, zum Menschen freundlich bleiben.', quelle: 'Friedrich-Ebert-Stiftung', url: 'https://www.fes.de/news/interviews-erfolgreich-fuehren-1' },
  { id: 'but-achse', titel: 'Achsensprung', lf: ['but9', 'but3'], motiv: 'antje_209_bt_filmklappe_szene', selten: true,
    spruch: '… von nur einer Seite der Handlungsachse', heisst: 'So wird gefilmt. Die Achse ist eine gedachte Linie zwischen den handelnden Personen. Springt die Kamera hinüber, verliert man leicht die Orientierung.', quelle: 'planet-schule.de', url: 'https://www.planet-schule.de/tatort-film/fileadmin/user_upload/modul_aufloesung/ab11_180_grad.pdf' },
  { id: 'but-greenscreen', titel: 'Greenscreen', lf: ['but10', 'but7'], motiv: 'antje_210_bt_greenscreen_studio',
    spruch: 'Vermeide grüne Kleidung', heisst: 'Beim Keying wird Grün durchsichtig, auch auf dem Pullover. Mindestens ein Meter Abstand hält Schatten von der Fläche fern.', quelle: 'Lexware', url: 'https://www.lexware.de/wissen/marketing-vertrieb/greenscreen-tipps/' },
  { id: 'but-vorbereitung', titel: 'Storyboard', lf: ['but11', 'but9'], motiv: 'antje_211_bt_storyboard_konzept',
    spruch: 'Gute Vorbereitung ist der halbe Dreh', heisst: 'Was im Storyboard und im Drehplan geklärt ist, kostet am Set keine Zeit mehr.', quelle: 'BTU Cottbus-Senftenberg', url: 'https://www-docs.b-tu.de/elearning/public/Tutorial/Einfuehrung_ins_Filmen.pdf' },
  { id: 'but-lautheit', titel: 'Lautheit', lf: ['but5', 'but10'], motiv: 'antje_212_bt_on_air_kopfhoerer',
    spruch: '−23.0 LUFS', heisst: 'Auf diese Lautheit wird eine Sendung nach der europäischen Empfehlung R 128 gebracht. Wo das nicht genau geht, etwa live, ist ±1 LU erlaubt.', quelle: 'EBU R 128', url: 'https://tech.ebu.ch/docs/r/r128v4_0.pdf' },
];

export const karten = () => KARTEN.filter((k) => k.lf.some((lf) => berufVonLf(lf) === BERUF.id));
export const karteVon = (id) => KARTEN.find((k) => k.id === id);

// Outfits: vorhandene Antje-Motive, die man im Pfad und im Kopf „anziehen“ kann. Jedes schaltet Teile für die
// Profil-Antje frei (truhe in antje/designer.js). beruf: liegt nur dort in den Truhen, ohne Angabe bei allen.
// outfits() sind die des gewählten Berufs, OUTFITS alle.
export const OUTFITS = [
  { id: 'helm', titel: 'Schutzhelm', beruf: 'vt', motiv: 'antje_081_vt_schutzhelm_klemmbrett' },
  { id: 'friesennerz', titel: 'Friesennerz', motiv: 'antje_033_gelber_friesennerz' },
  { id: 'warnweste', titel: 'Warnweste', beruf: 'vt', motiv: 'antje_150_absperrgitter_warnweste_fisch' },
  { id: 'handschuhe', titel: 'VDE-Handschuhe', beruf: 'vt', motiv: 'antje_102_vt_isolierhandschuhe_vde' },
  { id: 'klettergurt', titel: 'Klettergurt', beruf: 'vt', motiv: 'antje_097_vt_klettergurt_psa' },
  { id: 'kamera', titel: 'Kamera', beruf: 'but', motiv: 'antje_101_vt_videokamera_medienserver' },
  { id: 'kopfhoerer', titel: 'Kopfhörer', beruf: 'but', motiv: 'antje_212_bt_on_air_kopfhoerer' },
  { id: 'tonangel', titel: 'Tonangel', beruf: 'but', motiv: 'antje_205_bt_tonangel_aussenaufnahme' },
  { id: 'filmklappe', titel: 'Filmklappe', beruf: 'but', motiv: 'antje_209_bt_filmklappe_szene' },
  { id: 'regiekappe', titel: 'Regie-Kappe', beruf: 'but', motiv: 'antje_213_bt_regiekappe' },
  { id: 'sonnenbrille', titel: 'Sonnenbrille', motiv: 'antje_003_sonnenbrille_daumen_hoch' },
  { id: 'doktorhut', titel: 'Doktorhut', motiv: 'antje_020_doktorhut_abschluss' },
  { id: 'krone', titel: 'Krone und Umhang', motiv: 'antje_129_erfolg_krone_umhang' },
];
const passt = (o) => !o.beruf || o.beruf === BERUF.id;
export const outfits = () => OUTFITS.filter(passt);
// Zum Anziehen: die des gewählten Berufs und alles, was schon gesammelt ist, auch aus einem anderen Beruf
export const outfitsZeigen = (sammlung) => OUTFITS.filter((o) => passt(o) || !!(sammlung || {})[`outfit:${o.id}`]);
export const outfitVon = (id) => OUTFITS.find((o) => o.id === id);
