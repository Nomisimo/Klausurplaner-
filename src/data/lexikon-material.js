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
    liste('PLoz1niJr10V_yuNg_8gjcoWiKjmsusDaL', 'Wechselstromtechnik einfach erklärt (Reihe)'),
    seite('https://studyflix.de/elektrotechnik/effektivwert-1592', 'Effektivwert (Studyflix)'),
  ],
  leistungsarten: [yt('ux6AJtwlxb8', 'Wirk-, Blind- und Scheinleistung: Grundlagen'), seite('https://studyflix.de/elektrotechnik/scheinleistung-blindleistung-wirkleistung-1541', 'Schein-, Blind- und Wirkleistung (Studyflix)')],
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
  'licht-theater': [yt('oSyePmKixs4', 'Wohin mit den Scheinwerfern auf der Bühne? (englisch)'), seite('https://www.production-partner.de/basics/die-scheinwerferpositionen-im-theater/', 'Scheinwerferpositionen im Theater (Production Partner)')],
  'scheinwerfer-sicherheit': [seite('https://wiki.production-partner.de/licht/aufhaengung-von-scheinwerfern/', 'Aufhängung von Scheinwerfern (Production Partner)')],
  dimmer: [
    yt('ffzFu4X9lb0', 'Phasenanschnittsteuerung einfach erklärt'),
    seite('https://wiki.production-partner.de/licht/warum-summt-der-dimmer/', 'Warum summt der Dimmer? (Production Partner)'),
  ],
  leuchtmittel: [
    yt('lJRlWYkSBIk', 'Leuchtdioden kurz erklärt'),
    seite('https://blog.adamhall.com/de/2022/02/01/expertise-for-lumen-beings-weisslicht/', 'Weißlicht-LEDs im Vergleich (Adam Hall)'),
  ],
  farbtemperatur: [yt('SdgezygcM1k', 'Was bedeutet Kelvin?'), seite('https://www.production-partner.de/basics/farbwiedergabe-tm-30-15-cri-und-co/', 'Farbwiedergabe: TM-30-15, CRI und Co. (Production Partner)')],
  'rdm-netzwerk-dmx': [
    yt('5Nwy1PPq7pY', 'DMX, Art-Net und sACN im Vergleich (englisch)'),
    seite('https://wiki.production-partner.de/licht/rdm-dmx-mit-rueckmeldungen/', 'RDM: DMX mit Rückmeldungen (Production Partner)'),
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
  subnetz: [yt('95xu8f_1hYo', 'So funktioniert Subnetting (IPv4)'), seite('https://www.elektronik-kompendium.de/sites/net/0907201.htm', 'Subnetzmasken (Elektronik-Kompendium)')],
  'vlan-dienste': [
    yt('AIOtRTGk2ao', 'VLAN einfach erklärt'),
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
    yt('JamBs7JOsOs', 'Mikrofonarten und Nahbesprechungseffekt (Shure-Webinar)'),
  ],

  // Montagetechnik
  safety: [yt('CaeAaZdbpCU', 'Kleine Scheinwerfer aufhängen (englisch)'), seite('https://wiki.production-partner.de/buehne/safety-das-richtige-sicherungsseil-verwenden/', 'Das richtige Sicherungsseil (Production Partner)')],
  'kraefte-zerlegen': [yt('An1qPOBIQZQ', 'Kräftezerlegung einfach erklärt'), seite('https://toolbox.edu.tum.de/pages/modules/3/57.html', 'Sinus und Cosinus zum Ausprobieren (TU München)')],
  obermaschinerie: [yt('JTc-93rptII', 'Aufbau eines Theaters: Oper Leipzig')],

  // Planung und Organisation
  gantt: [yt('op1Y-9vcoWM', 'Kurzanleitung Projektstrukturplan')],
  'projekt-grundlagen': [yt('1Z3FD97Xsbc', 'Was ist agiles Projektmanagement?'), yt('8ygtITwLuLc', 'Kanban')],
  produktion: [yt('QKLcL7DduvE', 'Bauprobe im Theater')],
  arbeitsschutzrecht: [yt('M93LJ_kxxWs', 'Was ist das Arbeitsschutzgesetz?'), seite('https://publikationen.dguv.de/widgets/pdf/download/article/596', 'Sicherheit bei Veranstaltungen und Produktionen (DGUV Information 215-310)')],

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
  vertragsschluss: [yt('uN5HfwhNNl8', 'Kaufvertrag einfach erklärt'), seite('https://www.zum.de/Faecher/kurse/boeing/udb/recht.htm', 'Vertragsrecht mit Übersichten (ZUM)')],

  // Online gefunden und freigegeben
  hebelgesetz: [yt('WAlfHHxJHGU', 'Das Hebelgesetz einfach erklärt')],
  wartung: [yt('M1E76tbrO1M', 'Instandhaltung: Wartung, Inspektion und Co.')],
  vertragsarten: [yt('6Xs4OogLJ-w', 'Vertragsarten')],
  verantwortung: [yt('KrLI-l-YE-Q', 'Verantwortung einer Führungskraft im Arbeitsschutz')],
  gespraeche: [yt('G9Yrr-P0CxQ', 'Feedback geben und nehmen: 5 Regeln')],
  transportplanung: [yt('MC7TGtX_A64', 'Nutzlast, Leergewicht und zulässiges Gesamtgewicht berechnen')],
  'angebot-inhalt': [yt('0pDUCDznQJ0', 'Das Angebot einfach erklärt')],
  bridle: [yt('NBtxV4JZ9BM', 'Bridle berechnen: Grundlagen (englisch)')],
  'leitungen-umgang': [yt('uKlaXb-fLrg', 'Kabel richtig aufwickeln: Over Under (englisch)')],
  grenzflaeche: [yt('PLM70P1xrEA', 'Wie funktioniert ein Grenzflächenmikrofon? (Sweetwater, englisch)')],
  'buehne-begriffe': [yt('65S5Z2pjcsg', 'Die Bereiche der Bühne (englisch)')],
  showablauf: [yt('Vq0si84oaz4', 'Was ein Showcaller während der Show denkt (englisch)')],
  spannungsfall: [yt('gK7bpG06WYg', 'Leitungsberechnung: Verlustleistung und Spannungsfall')],
  sicherheitsregeln: [yt('Ywg0EufJvvM', 'Die fünf Sicherheitsregeln einfach erklärt')],
  leiterfarben: [yt('qLy1GRlJuYU', 'Aderfarben und ihre Bedeutung')],
  leitungsbezeichnung: [yt('Tr7_CmUx12I', 'H07RN-F 3G2,5 erklärt')],
  'pruefung-geraete': [yt('auS850AZcSE', 'Prüfablauf Geräteprüfung')],
  errichtungspruefung: [yt('jLvg-i9fUn0', 'Erstprüfung einer Anlage nach 0100-600')],
  wirkungsgrad: [yt('21XYfVdQITI', 'Der Wirkungsgrad')],
  stromstecker: [yt('2h4bHGYyg5s', 'Steckertypen für 230 V: Schuko, Euro, Kontur, CEE')],
  elektrofachkraft: [yt('y_hViDLHg7U', 'Elektrotechnisch unterwiesene Person und Elektrofachkraft')],
  lichtgroessen: [yt('CrNfd7NP9h8', 'Lumen, Candela und Lux')],
  entfernungsgesetz: [yt('ZKLLZSLVS04', 'Das reziproke Quadratgesetz')],
  farbmischung: [yt('gS011EazFQY', 'Additive und subtraktive Farbmischung')],
  dmx512: [yt('GMMHAhFN6LQ', 'Was ist DMX? Grundlagen für Anfänger')],
  'linsen-spiegel': [yt('zxKUSQR4Uoo', 'Wie funktioniert eine Sammellinse?')],
  'augen-licht': [yt('z2iC-_ZjzPc', 'Das Auge: Pupille und Adaptation')],
  profilscheinwerfer: [yt('XhzsNxQEySk', 'Profilscheinwerfer (englisch)')],
  'kamera-grundlagen': [yt('BOvoVsgwp_E', 'Belichtungsdreieck: ISO, Belichtungszeit und Blende')],
  projektortypen: [yt('vljDAL7p8aA', 'DLP, 3LCD und LCOS im Vergleich')],
  projektionsverhaeltnis: [yt('E4BUDYfJDMA', 'Warum ist das Projektionsverhältnis wichtig?')],
  datenmenge: [yt('8CZWZTnD_EE', 'Bildtechnik: Datenmenge')],
  timecode: [yt('7b2F6QQ1lyI', 'Timecode')],
  netzwerkkabel: [yt('xhx8JAtUPlM', 'Cat 5 bis Cat 8 erklärt')],
  pegel: [yt('jvYa5dVItrk', 'Alles über Pegel und Dezibel')],
  spannungspegel: [yt('wSGKwBvozkc', 'Pegelrechnung in dB')],
  abtastung: [yt('wZH-qa_JP_g', 'Samplerate und Bittiefe')],
  kompressor: [yt('WlNGOfjcv9Q', 'Kompressor einfach erklärt, Teil 1: Parameter')],
  equalizer: [yt('TNAsY62gzOE', 'Equalizer verstehen und einstellen')],
  mischpult: [yt('Hxk7Ll1BXno', 'Analoge Mischpulte, Teil 1')],
  lautsprecher: [yt('bfwX20qVFNA', 'Magnet, Spule und Membran einfach erklärt')],
  raumakustik: [yt('2xliwZAK5Cg', 'Nachhallzeit berechnen und bemessen')],
  laermschutz: [yt('Awsqw2vLCJQ', 'Lärm: So kannst du dich schützen')],
  'ta-laerm': [yt('MftQseu9zqs', 'Geräusche bewerten nach TA Lärm')],
  anschlagwinkel: [yt('CMTo66nZo4I', 'Anschlagen von Lasten')],
  flaschenzug: [yt('fJBWZf8QC1A', 'Wie funktioniert ein Flaschenzug?')],
  traversen: [yt('3QMeSv1mKQ4', 'Technische Mechanik für Traversen, Teil 1')],
  ablegereife: [yt('Vi3pYCkA8S8', 'Prüfung von Anschlagmitteln')],
  leitern: [yt('JPDdxbf0Iy4', 'Leiter: Gefährdungsbeurteilung und Unterweisung')],
  fahrgeruest: [yt('6C1uOM1uMJo', 'Aufbau eines Rollgerüsts nach DIN EN 1004-1')],
  psa: [yt('wn8y70TrqUo', 'Schutzausrüstung gegen Absturz')],
  ladungssicherung: [yt('pnDulHLxmUc', 'Ladungssicherung mit Niederzurren')],
  'lagern-heben': [yt('iyBffgR1fKE', 'Richtig bücken, heben und tragen')],
  untermaschinerie: [yt('XbPDsu1bmKg', 'Die Bühnentechnik am Theater Oberhausen')],
  schutzvorhang: [yt('CpNi8Lcukfs', 'Die Sendung mit dem Flo: Der Eiserne Vorhang')],
  'stop-prinzip': [yt('VWjZ84LYDbk', 'Die Maßnahmenhierarchie STOP erklärt')],
  gefaehrdungsbeurteilung: [yt('SC3LUiiTmwY', 'Gefährdungsbeurteilung kompakt erklärt (VBG)')],
  unterweisung: [yt('Xu14cXMYzRo', 'Unterweisung der Beschäftigten (GDA)')],
  berufsgenossenschaft: [yt('4PmUMgCKV-I', 'Die gesetzliche Unfallversicherung')],
  vstaettvo: [yt('y0C_Tf-e2jE', 'Grundlagen der MVStättVO')],
  sicherheitskonzept: [yt('FnNvt_iKIyE', 'Interview zu Sicherheitskonzepten für Veranstaltungen')],
  sicherheitszeichen: [yt('HY7N8w1Odj4', 'Formen, Farben und Regeln nach ASR A1.3')],
  rettungswege: [yt('o844gUhTF78', 'Flucht- und Rettungswege')],
  fluchtplan: [yt('JCI0tv36QIk', 'Flucht- und Rettungsplan')],
  sicherheitsbeleuchtung: [yt('XK6TdWSsb2s', 'Sicherheitsbeleuchtung für Rettungswege')],
  brandklassen: [yt('y5XF9ORwRA8', 'Brandklassen und wie man sie löscht')],
  feuerloescher: [yt('am0ZdLXdoDA', 'Feuerlöscher richtig handhaben (R+V)')],
  loeschmitteleinheiten: [yt('REVhnbETeQY', 'Wie viele Feuerlöscher braucht ein Betrieb?')],
  verbrennung: [yt('24g5cgvQzos', 'Das Verbrennungsdreieck')],
  arbeitszeit: [yt('-K-5vhzCX24', 'Arbeitszeitgesetz einfach erklärt')],
  'ausbildung-bbig': [yt('98ClY1Qp7Bc', 'Rechte und Pflichten im Ausbildungsvertrag')],
  'duale-ausbildung': [yt('qL-6DZmS7a8', 'Duale Ausbildung einfach erklärt')],
  jugendschutz: [yt('j56oB4Z8a2c', 'Jugendarbeitsschutzgesetz einfach erklärt')],
  geschaeftsfaehigkeit: [yt('HYZL-eY-pck', 'Geschäftsfähigkeit einfach erklärt')],
  agb: [yt('RvzHmKcv7nk', 'Allgemeine Geschäftsbedingungen')],
  sozialversicherung: [yt('7aOL56qZUuA', 'Die fünf Säulen der Sozialversicherung')],
  kuendigung: [yt('KKJ2Z7ZW79k', 'Kündigung des Arbeitsvertrags einfach erklärt')],
  arbeitszeugnis: [yt('gsuuU8_jcTw', 'Arbeitszeugnis: Arten, Aufbau und Formulierungen')],
  urlaub: [yt('YyLX5ERjkYE', 'Gesetzlicher Mindesturlaub')],
  mutterschutz: [yt('AO3fMUypd9M', 'Mutterschutz und Elternzeit')],
  kalkulation: [yt('jlBrIp5kbuw', 'Die Zuschlagskalkulation')],
  'unternehmen-aufbau': [yt('p4zLce2e5ls', 'Einlinien-, Mehrlinien- und Stabliniensystem')],
  lastenheft: [yt('PqXsK9rrNQM', 'Lastenheft und Pflichtenheft')],
  konjunktur: [yt('5XTZRBqagkM', 'Die vier Konjunkturphasen')],
  'bip-inflation': [yt('u_OapFVZ9c4', 'Bruttoinlandsprodukt einfach erklärt')],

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
  // Online gefunden und freigegeben
  'bt-beleuchtungsschere': [yt('1-sWq6GiT78', 'Kontrastverhältnis beim Filmlicht (englisch)')],
  'bt-schnittrechner': [yt('XdZ9ZzOdkZ0', 'Wichtige Daten für einen Schnittrechner (englisch)')],
  'bt-streaming': [yt('jYYhwbF3tvM', 'Streaming-Protokolle im Vergleich (englisch)')],
  'bt-distribution': [yt('BPtliDtwQpQ', 'Wie Filmvertrieb funktioniert (englisch)')],
  'bt-produktionsunterlagen': [yt('fuzi8Db6KRw', 'Call Sheets in der Filmproduktion (englisch)')],
  'bt-schaerfentiefe': [yt('m_TWdthyhoQ', 'Schärfentiefe erklärt (englisch)')],
  'bt-synchronitaet': [yt('7b2F6QQ1lyI', 'Timecode')],
  'bt-arbeitsschutz': [yt('M93LJ_kxxWs', 'Was ist das Arbeitsschutzgesetz?')],
  'bt-arbeitszeit': [yt('-K-5vhzCX24', 'Arbeitszeitgesetz einfach erklärt')],
  'bt-rechtsformen': [yt('8so4aRl7kiw', 'OHG, KG, GbR, GmbH und AG')],
  'bt-stativ': [yt('K10j8FWjQoE', 'Video-Stativ richtig aufbauen')],
  'bt-kamerasysteme': [yt('-BvtYvHhmyw', 'Sensorgrößen: Vollformat, APS-C oder MFT?')],
  'bt-farbbalken': [yt('VMZ2ZOGj10A', 'Das Vektorskop: Erklärung und Anwendung')],
  'bt-chroma-subsampling': [yt('S7-VPQB203I', 'Farbunterabtastung verstehen')],
  'bt-datenrate-video': [yt('DyxrDW3WLKw', 'Farbtiefe, Farbraum, Farbmodell, Bitrate')],
  'bt-gamma': [yt('pvi8sWRL05k', 'Was sind Log-Kurven? (englisch)')],
  'bt-greenscreen': [yt('Dm54CD4gqeE', 'Greenscreen richtig ausleuchten')],
  'bt-keyframes': [yt('_7EuXL6gWNU', 'Keyframes, After-Effects-Grundlagen')],
  'bt-masken': [yt('3KUxTwSI72s', 'Masken, After-Effects-Grundlagen')],
  'bt-vektor-pixel': [yt('wTQwW95TKK4', 'Pixelgrafiken, Vektorgrafiken und Auflösung')],
  'bt-stereomikrofonie': [yt('Yjopbqq7Gvk', 'Stereofonie-Systeme')],
  'bt-lautheit': [yt('jDYckZpKRfA', 'Metering im Mastering, EBU R 128 und mehr')],
  'bt-filmmusik': [yt('6LJGx0DZYb0', 'Techniken der Filmmusik')],
  'bt-drehbuch': [yt('DIoUK_ZVHec', 'Das Drehbuch-Format')],
  'bt-floorplan-shotlist': [yt('BdyhNmVFXdw', 'Was ist eine Shotlist? (englisch)')],
  'bt-regie-intercom': [yt('7_inlXc0OI4', 'Praxisregeln Bildregie für Einsteiger')],
  'bt-text-bild': [yt('NHZFOq618Vs', 'So vermeidest du die Text-Bild-Schere')],
  'bt-datensicherung': [yt('LK-qLDLJgb4', 'Die 3-2-1-Backup-Regel')],
  'bt-bildschirmarbeitsplatz': [yt('lZHAXBKssA0', 'Bildschirmarbeitsplatz einrichten')],
  'bt-urheberrecht': [yt('MvtP8NYR4IM', 'Urheberrechte kurz erklärt')],
  'bt-bild-am-menschen': [yt('VtiQxRolE_Y', 'Das Recht am eigenen Bild')],
  'bt-drehgenehmigung': [yt('sWJ9Tg4O_ww', 'Was du über Drehgenehmigungen wissen solltest')],
  'bt-duales-rundfunksystem': [yt('xDvwWl_gWZo', 'Das duale Rundfunksystem in Deutschland')],
  'bt-pressekodex': [yt('7Fu48yBm35s', 'Der Pressekodex einfach erklärt')],
  'bt-quoten': [yt('3A1JlHfHX0Q', 'So werden Zuschauerquoten gemessen (logo!)')],
  'bt-werbeformen': [yt('-9FK3qXT0c8', 'Product Placement und Schleichwerbung')],
  'bt-feste-freie': [yt('McxQqB4EdFQ', 'Scheinselbstständigkeit')],
};

export const materialZu = (id) => (Object.hasOwn(MATERIAL, id) ? MATERIAL[id] : []);
export const hatVideo = (id) => materialZu(id).some((m) => m.art === 'video');
