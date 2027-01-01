// Öffentliche Videos und Erklärseiten zu Lexikon-Einträgen: { <eintrag-id>: [{ art, titel, url }] }.
// Nur das Beste je Eintrag, höchstens drei: Weitere Links gehören in den Moodle-Tab, nicht hierher.
// Zählt mit, was für den Eintrag schon auf dem Server liegt, sonst fallen dort Infoblätter weg.
// Einträge für Bild und Ton (bt-…) liegen auf dem Server, ihre Videos stehen trotzdem hier.
// Dateien aus der Schul-Moodle stehen nicht hier, sondern auf dem Server (Inhalt „moodle“, Abschnitt „lexikon“).
const yt = (id, titel, zusatz = '') => ({ art: 'video', titel, url: `https://www.youtube.com/watch?v=${id}${zusatz}` });
const liste = (id, titel) => ({ art: 'video', titel, url: `https://www.youtube.com/playlist?list=${id}` });
const video = (url, titel) => ({ art: 'video', titel, url });
const seite = (url, titel) => ({ art: 'seite', titel, url });

export const MAX_MATERIAL = 3; // zusammen mit den Infoblättern aus Moodle

export const MATERIAL = {
  // Elektrotechnik
  stromkreis: [
    yt('I_7HBx4ZdBs', 'Einfacher Stromkreis'),
    yt('pumMJ_8VwRo', 'Elektrische Spannung', '&t=220s'),
  ],
  'ohm-leistung': [yt('T5o-STnGTqk', 'Ohmsches Gesetz'), yt('PjCbMOb6eok', 'Ohmsches Gesetz umstellen')],
  'elektrische-leistung': [yt('n-gQIsqQWTk', 'Elektrische Leistung')],
  leiterwiderstand: [yt('QRL3RcpBZ98', 'Leiterwiderstand')],
  'reihe-parallel': [
    yt('dYGdw_BJKbQ', 'Reihenschaltung'),
    yt('DxTjt45j6PQ', 'Parallelschaltung'),
    yt('BzIVYcpQ84Q', 'Gemischte Schaltungen'),
  ],
  wechselspannung: [
    seite('https://studyflix.de/elektrotechnik/effektivwert-1592', 'Effektivwert (Studyflix)'),
  ],
  leistungsarten: [seite('https://studyflix.de/elektrotechnik/scheinleistung-blindleistung-wirkleistung-1541', 'Schein-, Blind- und Wirkleistung (Studyflix)')],
  drehstrom: [yt('c9gm_NL7KyE', 'Warum gibt es drei Phasen?')],
  netzsysteme: [yt('W11lDZQ5EgY', 'Netzsysteme'), yt('xZ09Q-w-AM8', 'TN- und TT-System'), yt('ob9qqiSnCe4', 'IT-System')],
  schutzklassen: [yt('dphc8kAF6rU', 'Schutzklassen')],
  'ip-schutzarten': [yt('JKn6Cg0GABo', 'Schutzarten')],
  koerperstrom: [
    yt('RsChFagxP_E', 'Wirkung des Stroms auf den Menschen'),
    yt('miu6SH9mBWY', 'Gefahren des Stroms, Teil 1'),
    yt('b2wW8urhInk', 'Gefahren des Stroms, Teil 3'),
  ],
  schutzmassnahmen: [
    yt('QL4glntqbT8', 'Automatische Abschaltung im Fehlerfall'),
    yt('sFEvjw2Xoww', 'SELV und PELV'),
  ],
  rcd: [yt('qX2_oHZ9Dss', 'RCD')],
  leitungsschutz: [
    yt('TYnrVROdGqw', 'Leitungsschutzschalter'),
    yt('e-ymTOxhzZc', 'Selektivität'),
  ],
  ueberlastschutz: [yt('porzu7HfQpc', 'Schmelzsicherung: Aufbau'), yt('GKYjFZtx_HY', 'Schmelzsicherung: Betriebsklassen')],

  // Beleuchtungstechnik
  lichtpositionen: [yt('fV4ummbhI1U', 'Dreipunktbeleuchtung')],
  lichtpult: [liste('PLHZD33csOYTQWcUjLii6r9PFFS1unWdV-', 'grandMA3 onPC: Tutorial-Reihe (stage223)')],
  'licht-theater': [seite('https://www.production-partner.de/basics/die-scheinwerferpositionen-im-theater/', 'Scheinwerferpositionen im Theater (Production Partner)')],
  'scheinwerfer-sicherheit': [seite('https://wiki.production-partner.de/licht/aufhaengung-von-scheinwerfern/', 'Aufhängung von Scheinwerfern (Production Partner)')],
  dimmer: [
    seite('https://wiki.production-partner.de/licht/warum-summt-der-dimmer/', 'Warum summt der Dimmer? (Production Partner)'),
  ],
  leuchtmittel: [
    seite('https://blog.adamhall.com/de/2022/02/01/expertise-for-lumen-beings-weisslicht/', 'Weißlicht-LEDs im Vergleich (Adam Hall)'),
  ],
  farbtemperatur: [seite('https://www.production-partner.de/basics/farbwiedergabe-tm-30-15-cri-und-co/', 'Farbwiedergabe: TM-30-15, CRI und Co. (Production Partner)')],
  'rdm-netzwerk-dmx': [
    seite('https://wiki.production-partner.de/licht/rdm-dmx-mit-rueckmeldungen/', 'RDM: DMX mit Rückmeldungen (Production Partner)'),
    seite('https://felusch.de/art-net-oder-sacn/', 'Art-Net oder sACN? (Bodo Felusch)'),
  ],

  // Medientechnik
  videoformate: [yt('5eu_KjKsnpM', 'Interlacing')],
  bildtechnik: [
    yt('B-hqCPQN728', 'Bildmischer-Tutorial: Überblick Software'),
    yt('uRal6A0O_WU', 'Bildmischer-Tutorial: Blenden und Übergänge'),
  ],

  videoschnittstellen: [yt('uIDQLMgJZrw', 'Dante (Shure-Webinar)')],

  // Netzwerktechnik
  zahlensysteme: [yt('2d86hVEKano', 'Zahlensysteme: Dezimal, Binär, Hexadezimal'), yt('nxmGK6m-5C4', 'Binärsystem')],
  'osi-modell': [yt('bWVrqReifJ8', 'OSI-Modell')],
  subnetz: [seite('https://www.elektronik-kompendium.de/sites/net/0907201.htm', 'Subnetzmasken (Elektronik-Kompendium)')],
  'vlan-dienste': [
    seite('https://www.thomas-krenn.com/de/wiki/VLAN_Grundlagen', 'VLAN-Grundlagen (Thomas-Krenn-Wiki)'),
  ],

  // Beschallungstechnik
  wellenlaenge: [yt('MRpeRDoOFCw', 'Grundbegriffe einer Welle'), yt('UFpWwqIKpjA', 'Frequenz und Periodendauer')],
  symmetrisch: [yt('3-OOUv702nk', 'Mikrofonleitungen')],
  funkstrecken: [
    yt('eerFHh1MJ5w', 'Funkstrecken (Shure-Webinar)'),
  ],
  richtcharakteristik: [
    yt('OW_HDnLzrSQ', 'Richtcharakteristik'),
    seite('https://www.shure.com/de-DE/insights/n/nahbesprechungseffekt-was-ist-das-und-warum-tritt-er-auf', 'Nahbesprechungseffekt (Shure)'),
  ],

  // Montagetechnik
  safety: [seite('https://wiki.production-partner.de/buehne/safety-das-richtige-sicherungsseil-verwenden/', 'Das richtige Sicherungsseil (Production Partner)')],
  'kraefte-zerlegen': [seite('https://toolbox.edu.tum.de/pages/modules/3/57.html', 'Sinus und Cosinus zum Ausprobieren (TU München)')],
  obermaschinerie: [yt('JTc-93rptII', 'Aufbau eines Theaters: Oper Leipzig')],

  // Planung und Organisation
  gantt: [yt('op1Y-9vcoWM', 'Kurzanleitung Projektstrukturplan')],
  'projekt-grundlagen': [yt('1Z3FD97Xsbc', 'Was ist agiles Projektmanagement?'), yt('8ygtITwLuLc', 'Kanban')],
  produktion: [yt('QKLcL7DduvE', 'Bauprobe im Theater')],
  arbeitsschutzrecht: [seite('https://publikationen.dguv.de/widgets/pdf/download/article/596', 'Sicherheit bei Veranstaltungen und Produktionen (DGUV Information 215-310)')],

  // Wirtschaft und Kommunikation
  kommunikation: [
    video('https://www.ardmediathek.de/video/respekt/was-ist-gewaltfreie-kommunikation/ard-alpha/Y3JpZDovL2JyLmRlL3ZpZGVvL2U0NmJlODFiLTY4M2YtNDg4ZC1iN2U1LWE3YTUzNTRhZDdiOA', 'Was ist Gewaltfreie Kommunikation? (ARD alpha)'),
  ],
  tarifrecht: [
    yt('eCcZSmojG-c', 'Betriebliche Mitbestimmung (Hans-Böckler-Stiftung)'),
    video('https://vimeo.com/328401888', 'Erklärfilm Betriebsrat'),
  ],
  'magisches-viereck': [
    yt('NYLcaTHimUA', 'Das magische Viereck einfach erklärt'),
    seite('https://www.destatis.de/DE/Themen/Wirtschaft/Volkswirtschaftliche-Gesamtrechnungen-Inlandsprodukt/magisches-viereck.html', 'Magisches Viereck mit aktuellen Zahlen (Destatis)'),
  ],
  vertragsschluss: [seite('https://www.zum.de/Faecher/kurse/boeing/udb/recht.htm', 'Vertragsrecht mit Übersichten (ZUM)')],

  // Bild und Ton
  'bt-einstellungsgroessen': [yt('n0s_oWS1GII', 'Einstieg in die Einstellungsgrößen'), yt('AyML8xuKfoc', 'Alle Einstellungsgrößen (StudioBinder, englisch)')],
  'bt-kameraperspektive': [yt('wLfZL9PZI9k', 'Kameraperspektiven (StudioBinder, englisch)')],
  'bt-kamerabewegung': [yt('6WvsZTlyYs8', 'Filmische Kamerabewegungen selbst gemacht'), yt('IiyBo-qLDeM', 'Alle Kamerabewegungen (StudioBinder, englisch)')],
  'bt-brennweite-abstand': [yt('fFMAV7MxHu4', 'Brennweite erklärt (englisch)')],
  'bt-kontinuitaet': [yt('tRxBndC0JVQ', 'Five-Shot-Regel'), yt('ptXlYulVAsM', 'Match Cut'), yt('XLJDvXaGifM', 'Jump Cut')],
  'bt-dreipunktlicht': [yt('fV4ummbhI1U', 'Dreipunktbeleuchtung')],
  'bt-lichtrichtungen': [yt('jxK2ALfTdok', 'Low Key'), yt('ZrgMO07MkaI', 'Available Light')],
  'bt-mikrofonprinzip': [
    yt('RBEs-3yq0_E', 'Shure Basiswissen: Mikrofone'),
    yt('cytNNrcQgxI', 'Druckempfänger und Druckgradientenempfänger', '&t=313s'),
    yt('XesiAwgnO8U', 'Kondensatormikrofone'),
  ],
  'bt-montageformen': [yt('i8akNCJQz-0', 'Der Kuleschow-Effekt (Stummfilm-Experiment)'), yt('GHBAeITsGNM', 'Clipmontage')],
  'bt-interview': [yt('c0Efhz8jxNI', 'Interviews führen: Fragen stellen', '&t=195s')],
  'bt-bildmischer': [
    yt('B-hqCPQN728', 'Bildmischer-Tutorial: Überblick Software'),
    yt('uRal6A0O_WU', 'Bildmischer-Tutorial: Blenden und Übergänge'),
    yt('mXvbf6M1MV8', 'Bildmischer-Tutorial: Downstream-Keying'),
  ],
  'bt-netzwerkgeraete': [yt('yy4VdtPyzo0', 'Netzwerke simulieren mit Filius')],
  'bt-strom': [yt('n-gQIsqQWTk', 'Elektrische Leistung'), yt('T5o-STnGTqk', 'Ohmsches Gesetz')],
  'bt-elektrosicherheit': [yt('dphc8kAF6rU', 'Schutzklassen'), yt('qX2_oHZ9Dss', 'RCD')],
  'bt-preisbildung': [yt('nJV75nUuO1w', 'Angebot und Nachfrage einfach erklärt')],
  'bt-konjunkturpolitik': [yt('NYLcaTHimUA', 'Das magische Viereck einfach erklärt')],
};

export const materialZu = (id) => (Object.hasOwn(MATERIAL, id) ? MATERIAL[id] : []);
export const hatVideo = (id) => materialZu(id).some((m) => m.art === 'video');
