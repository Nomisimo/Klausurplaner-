// Öffentliche Videos und Erklärseiten zu Lexikon-Einträgen: { <eintrag-id>: [{ art, titel, url }] }.
// Dateien aus der Schul-Moodle stehen nicht hier, sondern auf dem Server (Inhalt „moodle“, Abschnitt „lexikon“).
const yt = (id, titel, zusatz = '') => ({ art: 'video', titel, url: `https://www.youtube.com/watch?v=${id}${zusatz}` });
const video = (url, titel) => ({ art: 'video', titel, url });
const seite = (url, titel) => ({ art: 'seite', titel, url });

export const MATERIAL = {
  // Elektrotechnik
  stromkreis: [
    yt('I_7HBx4ZdBs', 'Einfacher Stromkreis'),
    yt('pumMJ_8VwRo', 'Elektrische Spannung', '&t=220s'),
    yt('3SE6xdSAMao', 'Elektrischer Strom'),
    yt('7VtViFL1KKI', 'Wassermodell'),
    seite('https://learningapps.org/view15305471', 'Einfacher Stromkreis: Video mit Quiz'),
  ],
  'ohm-leistung': [yt('T5o-STnGTqk', 'Ohmsches Gesetz'), yt('PjCbMOb6eok', 'Ohmsches Gesetz umstellen')],
  'elektrische-leistung': [yt('n-gQIsqQWTk', 'Elektrische Leistung')],
  leiterwiderstand: [yt('QRL3RcpBZ98', 'Leiterwiderstand')],
  'reihe-parallel': [
    yt('dYGdw_BJKbQ', 'Reihenschaltung'),
    yt('DxTjt45j6PQ', 'Parallelschaltung 1'),
    yt('LUc7tKpDpLs', 'Parallelschaltung 2'),
    yt('R_g3eazkVa0', 'Parallelschaltung 3'),
    yt('lWUrK55amJU', 'Parallelschaltung 4'),
    yt('BzIVYcpQ84Q', 'Gemischte Schaltungen 1'),
    yt('lWQ5oDlhvd8', 'Gemischte Schaltungen 2'),
    yt('30Ig9dQLxu4', 'Gemischte Schaltungen 3'),
  ],
  wechselspannung: [
    seite('https://studyflix.de/elektrotechnik/effektivwert-1592', 'Effektivwert (Studyflix)'),
    seite('https://www.leifiphysik.de/elektrizitaetslehre/wechselstromtechnik/grundwissen/zeigerdiagramme-der-wechselstromtechnik', 'Zeigerdiagramme der Wechselstromtechnik (LEIFIphysik)'),
  ],
  leistungsarten: [seite('https://studyflix.de/elektrotechnik/scheinleistung-blindleistung-wirkleistung-1541', 'Schein-, Blind- und Wirkleistung (Studyflix)')],
  drehstrom: [yt('c9gm_NL7KyE', 'Warum gibt es drei Phasen?')],
  netzsysteme: [yt('W11lDZQ5EgY', 'Netzsysteme'), yt('xZ09Q-w-AM8', 'TN- und TT-System'), yt('ob9qqiSnCe4', 'IT-System'), yt('JsQ0Jgav-EA', 'Fundamenterder')],
  schutzklassen: [yt('dphc8kAF6rU', 'Schutzklassen')],
  'ip-schutzarten': [yt('JKn6Cg0GABo', 'Schutzarten')],
  koerperstrom: [yt('RsChFagxP_E', 'Wirkung des Stroms auf den Menschen'), yt('miu6SH9mBWY', 'Gefahren des Stroms 1'), yt('b2wW8urhInk', 'Gefahren des Stroms 2')],
  schutzmassnahmen: [
    yt('k8Ob8eVa2kU', 'Schutzmaßnahmen'),
    yt('QL4glntqbT8', 'Automatische Abschaltung im Fehlerfall'),
    yt('_jV3hinz_6k', 'Automatische Abschaltung im TN-System'),
    yt('Jda16sANMDs', 'Schutztrennung'),
    yt('sFEvjw2Xoww', 'SELV und PELV'),
    yt('YA4SolpqY1w', 'Fehlerarten'),
  ],
  rcd: [yt('qX2_oHZ9Dss', 'RCD')],
  leitungsschutz: [
    yt('TYnrVROdGqw', 'Leitungsschutzschalter'),
    yt('porzu7HfQpc', 'Schmelzsicherung: Aufbau'),
    yt('Anm875xw51Y', 'Schmelzsicherung: Diazed und Neozed'),
    yt('GKYjFZtx_HY', 'Schmelzsicherung: Betriebsklassen'),
    yt('e-ymTOxhzZc', 'Selektivität 1'),
    yt('Cctwy6a6sKo', 'Selektivität 2'),
    yt('VyAdMa7FaAw', 'Selektivität 3'),
  ],
  'pruefung-geraete': [seite('https://de.wikipedia.org/wiki/Messkategorie', 'Messkategorien CAT I bis IV (Wikipedia)')],

  // Beleuchtungstechnik
  lichtpositionen: [yt('fV4ummbhI1U', 'Dreipunktbeleuchtung')],
  'licht-theater': [seite('https://www.production-partner.de/basics/die-scheinwerferpositionen-im-theater/', 'Scheinwerferpositionen im Theater (Production Partner)')],
  'scheinwerfer-sicherheit': [seite('https://wiki.production-partner.de/licht/aufhaengung-von-scheinwerfern/', 'Aufhängung von Scheinwerfern (Production Partner)')],
  dimmer: [
    seite('https://wiki.production-partner.de/licht/warum-summt-der-dimmer/', 'Warum summt der Dimmer? (Production Partner)'),
    seite('https://wiki.production-partner.de/licht/ausstattungsmerkmale/', 'Ausstattung von Dimmern (Production Partner)'),
    seite('https://www.mothergrid.de/fachwissen/leds-dimmen-grundlagen-schwierigkeiten-pwm-pulsweitenmodulation-dmx/', 'LEDs dimmen: PWM und DMX (mothergrid)'),
  ],
  leuchtmittel: [
    seite('https://wiki.production-partner.de/licht/lif-code-ansi-code/', 'LIF-Code und ANSI-Code (Production Partner)'),
    seite('https://blog.adamhall.com/de/2022/02/01/expertise-for-lumen-beings-weisslicht/', 'Weißlicht-LEDs im Vergleich (Adam Hall)'),
  ],
  farbtemperatur: [seite('https://www.production-partner.de/basics/farbwiedergabe-tm-30-15-cri-und-co/', 'Farbwiedergabe: TM-30-15, CRI und Co. (Production Partner)')],
  farbmischung: [seite('https://leefilters.com/lighting/diffusion-comparator/', 'Diffusionsfilter vergleichen (LEE Filters, englisch)')],
  'rdm-netzwerk-dmx': [
    seite('https://wiki.production-partner.de/licht/rdm-dmx-mit-rueckmeldungen/', 'RDM: DMX mit Rückmeldungen (Production Partner)'),
    seite('https://felusch.de/art-net-oder-sacn/', 'Art-Net oder sACN? (Bodo Felusch)'),
  ],

  // Medientechnik
  videoformate: [yt('5eu_KjKsnpM', 'Interlacing')],
  bildtechnik: [
    yt('B-hqCPQN728', 'Bildmischer-Tutorial: Überblick Software'),
    yt('uRal6A0O_WU', 'Bildmischer-Tutorial: Blenden und Übergänge'),
    yt('mXvbf6M1MV8', 'Bildmischer-Tutorial: Downstream-Keying'),
  ],
  videoschnittstellen: [
    video('https://youtu.be/uIDQLMgJZrw', 'Dante (Shure-Webinar)'),
    seite('https://www.bet.de/lexikon', 'Lexikon Videotechnik (BET)'),
    seite('https://community.ndi.video/course/index.php?categoryid=9', 'NDI-Training (englisch)'),
  ],

  // Netzwerktechnik
  zahlensysteme: [yt('2d86hVEKano', 'Zahlensysteme: Dezimal, Binär, Hexadezimal')],
  'osi-modell': [yt('bWVrqReifJ8', 'OSI-Modell')],
  subnetz: [seite('https://www.elektronik-kompendium.de/sites/net/0907201.htm', 'Subnetzmasken (Elektronik-Kompendium)')],
  'vlan-dienste': [
    seite('https://www.thomas-krenn.com/de/wiki/VLAN_Grundlagen', 'VLAN-Grundlagen (Thomas-Krenn-Wiki)'),
    seite('https://www.akamai.com/de/glossary/what-are-ports', 'Was sind Ports? (Akamai)'),
  ],

  // Beschallungstechnik
  funkstrecken: [
    yt('eerFHh1MJ5w', 'Funkstrecken (Shure-Webinar)'),
    seite('https://shure.widen.net/s/gmfh6cfj2q/frequenzguide_a4_5c_d', 'Frequenzguide (Shure)'),
    seite('https://www.ndr.de/der_ndr/empfang_und_technik/DVB-T2-HD-Informationen-fuer-Hamburg-und-Schleswig-Holstein,dvbtzweihhsh100.html', 'DVB-T2-Frequenzen Hamburg und Schleswig-Holstein (NDR)'),
  ],
  richtcharakteristik: [
    seite('https://www.shure.com/de-DE/insights/n/nahbesprechungseffekt-was-ist-das-und-warum-tritt-er-auf', 'Nahbesprechungseffekt (Shure)'),
    seite('https://www.dpamicrophones.com/mic-university/source-dependent-proximity-effect-in-microphones', 'Nahbesprechungseffekt (DPA, englisch)'),
    seite('https://www.keyboards.de/studiomikrofone/phantomspeisung-verstehen-48v-fuer-mikrofone-sicher-anwenden-fehler-vermeiden/', 'Phantomspeisung verstehen (Keyboards)'),
  ],

  // Montagetechnik
  safety: [seite('https://wiki.production-partner.de/buehne/safety-das-richtige-sicherungsseil-verwenden/', 'Das richtige Sicherungsseil (Production Partner)')],
  'kraefte-zerlegen': [seite('https://toolbox.edu.tum.de/pages/modules/3/57.html', 'Sinus und Cosinus zum Ausprobieren (TU München)')],
  obermaschinerie: [yt('JTc-93rptII', 'Aufbau eines Theaters: Oper Leipzig')],

  // Planung und Organisation
  gantt: [yt('op1Y-9vcoWM', 'Kurzanleitung Projektstrukturplan')],
  'projekt-grundlagen': [yt('1Z3FD97Xsbc', 'Was ist agiles Projektmanagement?')],
  produktion: [yt('QKLcL7DduvE', 'Bauprobe im Theater')],
  arbeitsschutzrecht: [seite('https://publikationen.dguv.de/widgets/pdf/download/article/596', 'Sicherheit bei Veranstaltungen und Produktionen (DGUV Information 215-310)')],

  // Wirtschaft und Kommunikation
  kommunikation: [
    video('https://www.ardmediathek.de/video/respekt/was-ist-gewaltfreie-kommunikation/ard-alpha/Y3JpZDovL2JyLmRlL3ZpZGVvL2U0NmJlODFiLTY4M2YtNDg4ZC1iN2U1LWE3YTUzNTRhZDdiOA', 'Was ist Gewaltfreie Kommunikation? (ARD alpha)'),
    yt('90-3Vv5OMsY', 'Loriot: Das Ei ist hart'),
  ],
  tarifrecht: [
    yt('eCcZSmojG-c', 'Betriebliche Mitbestimmung (Hans-Böckler-Stiftung)'),
    video('https://vimeo.com/328401888', 'Erklärfilm Betriebsrat'),
    yt('zG30Rh8nyBg', 'Betriebliche Mitbestimmung 2'),
  ],
  'magisches-viereck': [
    yt('NYLcaTHimUA', 'Das magische Viereck einfach erklärt'),
    seite('https://www.destatis.de/DE/Themen/Wirtschaft/Volkswirtschaftliche-Gesamtrechnungen-Inlandsprodukt/magisches-viereck.html', 'Magisches Viereck mit aktuellen Zahlen (Destatis)'),
    seite('https://studyflix.de/wirtschaft/magisches-sechseck-1970', 'Magisches Sechseck (Studyflix)'),
    seite('https://www.teacheconomy.de/media/unterrichtsmaterial/magische-vieleck-interaktiv/interaktiv/index.html#/Intro', 'Magisches Vieleck als Spiel (Teach Economy)'),
  ],
  vertragsschluss: [seite('https://www.zum.de/Faecher/kurse/boeing/udb/recht.htm', 'Vertragsrecht mit Übersichten (ZUM)')],
};

export const materialZu = (id) => (Object.hasOwn(MATERIAL, id) ? MATERIAL[id] : []);
export const hatVideo = (id) => materialZu(id).some((m) => m.art === 'video');
