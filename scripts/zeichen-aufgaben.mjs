// Baut Übungsaufgaben zu allen Zeichen aus src/data/zeichen.js im Aufgaben-Format (docs/AUFGABEN-FORMAT.md):
//   1. je Zeichen eine Auswahl: Bild gezeigt, Bedeutung gesucht. Als Variante umgekehrt: Bedeutung genannt, Bild gesucht.
//   2. je Gruppe Tafeln zum Zuordnen (beschriften).
//   3. Praxisfragen mit Bildern als Antworten.
// Aufruf: node scripts/zeichen-aufgaben.mjs ausgabe.json --autor Name [--quellen quellen.json]
//   quellen.json: { "<gruppe>": "Zusatz für die Quellenzeile, z. B. Arbeitsblatt mit Link" }
import { readFileSync, writeFileSync } from 'node:fs';
import { GRUPPEN, zeichenById as Z, zeichenInGruppe } from '../src/data/zeichen.js';

const [ziel, ...rest] = process.argv.slice(2);
const wert = (n) => (rest.includes(n) ? rest[rest.indexOf(n) + 1] : undefined);
if (!ziel || !wert('--autor')) {
  console.error('Aufruf: node scripts/zeichen-aufgaben.mjs ausgabe.json --autor Name [--quellen quellen.json]');
  process.exit(1);
}
const zusatz = wert('--quellen') ? JSON.parse(readFileSync(wert('--quellen'), 'utf8')) : {};
const gruppe = Object.fromEntries(GRUPPEN.map((g) => [g.id, g]));
const quelle = (g) => [gruppe[g].quelle, zusatz[g]].filter(Boolean).join('; ');

// Frage zum Bild und Frage nach dem Bild, je Gruppe
const FRAGEN = {
  geraetesymbole: ['Was bedeutet dieses Symbol auf einem Gerät?', (n) => `Welches Symbol steht für „${n}“?`],
  'ip-symbole': ['Was bedeutet dieses Bildzeichen auf einer Leuchte oder einem Stecker?', (n) => `Welches Bildzeichen steht für „${n}“?`],
  schaltzeichen: ['Was bedeutet dieses Schaltzeichen?', (n) => `Welches Schaltzeichen steht für „${n}“?`],
  installationsplan: ['Was bedeutet dieses Symbol im Installationsplan?', (n) => `Welches Symbol steht im Installationsplan für „${n}“?`],
  versandsymbole: ['Was bedeutet dieses Symbol auf einer Kiste?', (n) => `Welches Symbol auf einer Kiste steht für „${n}“?`],
  handzeichen: ['Was bedeutet dieses Handzeichen beim Einweisen?', (n) => `Welches Handzeichen steht beim Einweisen für „${n}“?`],
  'geruest-piktogramme': ['Was bedeutet dieses Piktogramm am Fahrgerüst?', (n) => `Welches Piktogramm am Fahrgerüst bedeutet „${n}“?`],
  'brandklassen-piktogramme': ['Für welche Brandklasse steht dieses Piktogramm?', (n) => `Welches Piktogramm steht für „${n}“?`],
  richtcharakteristiken: ['Welche Richtcharakteristik zeigt dieses Polardiagramm?', (n) => `Welches Polardiagramm zeigt die Richtcharakteristik „${n}“?`],
  'ghs-piktogramme': ['Was bedeutet dieses Piktogramm auf einem Behälter?', (n) => `Welches Gefahrenpiktogramm steht für „${n.replace(/^GHS\d+: /, '')}“?`],
  gefahrzettel: ['Was bedeutet dieser Gefahrzettel auf einem Versandstück?', (n) => `Welcher Gefahrzettel steht für „${n}“?`],
};
const STANDARD = ['Was bedeutet dieses Zeichen?', (n) => `Welches Zeichen bedeutet „${n}“?`];
const NACH_BILD = {
  sk1: 'Welches Symbol steht für Geräte der Schutzklasse I?',
  sk2: 'Welches Symbol steht für Geräte der Schutzklasse II?',
  sk3: 'Welches Symbol steht für Geräte der Schutzklasse III?',
};

const bilderwahl = (id, falsch) => ({
  antwort: Z[id].aussehen,
  falsch: falsch.map((x) => Z[x].aussehen),
  bilder: Object.fromEntries([id, ...falsch].map((x) => [Z[x].aussehen, x])),
});

const einzeln = GRUPPEN.flatMap((g) =>
  zeichenInGruppe(g.id).map((z) => {
    const [zumBild, nachBild] = FRAGEN[g.id] || STANDARD;
    return {
      id: 'zs-' + z.id,
      typ: 'auswahl',
      lf: z.lf,
      thema: z.thema,
      frage: zumBild,
      antwort: z.name,
      falsch: z.aehnlich.map((x) => Z[x].name),
      erklaerung: `${z.info} Du erkennst es so: ${z.aussehen}.`,
      quelle: quelle(g.id),
      niveau: 1,
      lexikon: [g.id],
      grafik: { typ: 'zeichen', werte: { id: z.id } },
      varianten: [{ frage: NACH_BILD[z.id] || nachBild(z.name), ...bilderwahl(z.id, z.aehnlich), erklaerung: `${z.name}: ${z.info}` }],
    };
  }),
);

// Tafeln zum Zuordnen: sechs Zeichen (2 × 3, damit die Namen am Handy passen), unter jedem eine Stelle für den Namen
const kurz = (z) => z.name.replace(/^GHS\d+: /, '').replace(/ \([^)]*\)$/, '');
const B = 360;
const hoehe = (liste) => Math.ceil(liste.length / 2) * 145;
function tafel(liste) {
  const H = hoehe(liste);
  const innen = liste
    .map((z, i) => {
      const x = (i % 2) * 180 + 45;
      const y = Math.floor(i / 2) * 145 + 8;
      const vb = /viewBox="([^"]+)"/.exec(z.svg)[1];
      return `<svg x="${x}" y="${y}" width="90" height="90" viewBox="${vb}">${z.svg.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')}</svg>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${B} ${H}"><path fill="#fff" d="M0 0h${B}v${H}H0z"/>${innen}</svg>`;
}
const tafeln = GRUPPEN.flatMap((g) => {
  // Zeichen mit eigenen ids oder Stilen im SVG vertragen sich nicht in einem gemeinsamen Bild
  const l = zeichenInGruppe(g.id).filter((z) => kurz(z).length <= 45 && !/<style|\sid=/.test(z.svg));
  const stuecke = [];
  for (let i = 0; i < l.length; i += 6) stuecke.push(l.slice(i, i + 6));
  // Reste unter vier Zeichen lohnen keine eigene Tafel
  return stuecke
    .filter((s) => s.length >= 4)
    .map((s, n) => {
      const haeufig = [...s.reduce((m, z) => m.set(z.lf + '|' + z.thema, (m.get(z.lf + '|' + z.thema) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1])[0][0].split('|');
      return {
        id: `zs-tafel-${g.id}-${n + 1}`,
        typ: 'beschriften',
        lf: haeufig[0],
        thema: haeufig[1],
        frage: `Ordne zu: Was bedeuten diese Zeichen? (${g.titel})`,
        felder: s.map((z, i) => ({ x: i % 2 ? 75 : 25, y: Math.round(((Math.floor(i / 2) * 145 + 119) / hoehe(s)) * 1000) / 10, antwort: kurz(z) })),
        erklaerung: s.map((z) => `${kurz(z)}: ${z.info}`).join('\n'),
        quelle: quelle(g.id),
        lexikon: [g.id],
        grafik: { svg: tafel(s) },
      };
    });
});

// Praxisfragen: [id, Frage, richtig, falsche, Erklärung, weitere Lexikon-Einträge]
const PRAXIS = [
  ['feuer-buehne', 'Auf der Bühne ist offenes Feuer verboten. Welches Zeichen hängst du auf?', 'p003', ['p002', 'p011', 'w021'], 'Verbotszeichen sind rund, mit rotem Rand und Querbalken. Das Rauchverbot allein reicht nicht, weil Kerzen und Pyrotechnik damit noch erlaubt wären.'],
  ['laserprojektor', 'Ein Projektor arbeitet mit Laserlicht. Welches Zeichen gehört an das Gerät?', 'w004', ['w027', 'w012', 'w005'], 'Das Zeichen für Laserstrahl hat einen Strahlenstern mit einer langen Linie. Das Zeichen für optische Strahlung zeigt eine Sonne.'],
  ['plan-loescher', 'Im Flucht- und Rettungsplan soll ein Feuerlöscher eingetragen werden. Welches Zeichen nimmst du?', 'f001', ['f002', 'f005', 'f004'], 'Brandschutzzeichen sind rote Quadrate mit weißem Symbol.'],
  ['traverse-fahren', 'Eine Traverse wird mit Kettenzügen hochgefahren. Welches Zeichen warnt am Absperrband?', 'w015', ['w035', 'w019', 'w014'], 'Unter schwebenden Lasten darf sich niemand aufhalten.'],
  ['dimmer', 'Welches Zeichen gehört an die Tür eines Dimmerraums, damit alle die Gefahr im Raum erkennen?', 'w012', ['w006', 'w004', 'w018'], 'Der Blitz warnt vor elektrischer Spannung. Dazu passt „Zutritt für Unbefugte verboten“.'],
  ['freigeschaltet', 'Ein Verteiler ist für Arbeiten freigeschaltet. Welches Zeichen hilft, ihn gegen Wiedereinschalten zu sichern?', 'p031', ['m021', 'm006', 'p010'], '„Schalten verboten“ gehört zur zweiten Sicherheitsregel. „Vor Wartung freischalten“ fordert die erste.'],
  ['rigging', 'Im Rigg wird über Kopf gearbeitet. Welches Zeichen steht am Zugang für alle, die darunter arbeiten?', 'm014', ['m018', 'm003', 'm013'], 'Helmpflicht gilt für alle im Gefahrenbereich. Den Auffanggurt brauchen nur die Personen in der Höhe.'],
  ['klettern', 'Du steigst ohne Geländer in die Traverse. Welche Schutzausrüstung musst du laut Zeichen tragen?', 'm018', ['m020', 'm015', 'm010'], 'Der Auffanggurt schützt vor Absturz. Das Rückhaltesystem mit Gurtschloss gibt es zum Beispiel im Stapler.'],
  ['laut', 'Beim Soundcheck liegen am Arbeitsplatz über 85 dB(A) an. Welches Zeichen gilt?', 'm003', ['w038', 'm014', 'm017'], 'Ab 85 dB(A) Tages-Lärmexpositionspegel ist Gehörschutz Pflicht. Das gelbe Zeichen warnt nur.'],
  ['treffpunkt', 'Die Halle wird geräumt. Bei welchem Zeichen treffen sich alle?', 'e007', ['e003', 'e001', 'e009'], 'An der Sammelstelle wird geprüft, ob jemand fehlt.'],
  ['herz', 'Eine Person hat einen Herzstillstand. Bei welchem Zeichen findest du das Gerät, das jetzt hilft?', 'e010', ['e003', 'e009', 'e013'], 'Das Herz mit Blitz steht für den AED. Zuerst den Notruf 112 absetzen lassen und mit der Wiederbelebung beginnen.'],
  ['brand-melden', 'Es brennt im Backstage-Bereich. An welchem Zeichen findest du den Handmelder?', 'f005', ['f006', 'e004', 'f001'], 'Rot steht für Brandschutz. Das grüne Telefon ist für medizinische Notfälle.'],
  ['fettbrand', 'In der Catering-Küche brennt Frittierfett. Welches Piktogramm muss auf dem Löscher stehen?', 'brand-f', ['brand-b', 'brand-a', 'brand-c'], 'Speisefett ist Brandklasse F. Löscher für Klasse B sind dafür nicht geeignet.'],
  ['molton', 'Der Molton brennt mit Glut. Welches Piktogramm passt zu dieser Brandklasse?', 'brand-a', ['brand-b', 'brand-d', 'brand-f'], 'Feste Stoffe, die mit Glut verbrennen, sind Brandklasse A.'],
  ['netzteil', 'Ein Netzteil hat keinen Schutzleiter und ist doppelt isoliert. Welches Symbol steht auf dem Typenschild?', 'sk2', ['sk1', 'sk3', 'innenraum'], 'Doppelte oder verstärkte Isolierung heißt Schutzklasse II.'],
  ['scheinwerfer-metall', 'Ein Scheinwerfer mit Metallgehäuse hat einen Schutzleiteranschluss. Welches Symbol steht daneben?', 'sk1', ['sk2', 'sk3', 'ex'], 'Das Erdungszeichen im Kreis steht am Schutzleiteranschluss, das Gerät hat Schutzklasse I.'],
  ['openair', 'Beim Open Air brauchst du einen Verteiler, der Spritzwasser von allen Seiten verträgt. Welches Bildzeichen reicht dafür gerade aus?', 'ip-x4', ['ip-x1', 'ip-x3', 'ip-5x'], 'Tropfen im Dreieck steht für IPX4. Ein Gitter steht für Staub, nicht für Wasser.'],
  ['scheinwerfer-vorhang', 'Du hängst einen Scheinwerfer neben einen Vorhang. Auf welches Symbol am Gerät achtest du zuerst?', 'leuchte-abstand', ['schutzscheibe', 'leuchte-d', 'hammer'], 'Der Mindestabstand zur angestrahlten Fläche muss eingehalten sein, sonst kann der Stoff in Brand geraten.'],
  ['umrichter', 'Ein Kettenzug mit dreiphasigem Frequenzumrichter braucht einen passenden RCD. Welches Symbol muss er tragen?', 'rcd-b', ['rcd-a', 'rcd-ac', 'rcd-f'], 'Nur Typ B erkennt auch glatte Gleichfehlerströme.'],
  ['notstopp-hand', 'Der Zug fährt, und jemand läuft unter die Last. Welches Handzeichen gibst du?', 'halt-gefahr', ['halt', 'achtung', 'langsam'], 'Bei Gefahr werden beide Arme waagerecht gestreckt und abwechselnd angewinkelt.'],
  ['traverse-hoch', 'Du weist den Kettenzug ein, die Traverse soll nach oben. Welches Handzeichen gibst du?', 'heben', ['senken', 'achtung', 'abfahren'], 'Arm nach oben und kreisen heißt Heben. Ein ruhig gehaltener Arm heißt nur Achtung.'],
  ['case-stapel', 'Auf ein Case darf nichts gestellt werden. Welches Symbol gehört darauf?', 'stapeln', ['stapelgrenze', 'oben', 'zerbrechlich'], 'Die durchgestrichene obere Kiste verbietet das Stapeln ganz. Mit n ist eine begrenzte Zahl erlaubt.'],
  ['nebelfluid', 'Auf einem Kanister steht „Gefahr, entzündbar“. Welches Piktogramm gehört dazu?', 'ghs02', ['ghs03', 'ghs01', 'ghs07'], 'Nur die Flamme steht für entzündbar. Die Flamme über dem Kreis steht für brandfördernde Stoffe.'],
  ['co2', 'Welches Piktogramm steht auf einer CO₂-Flasche für Effekte?', 'ghs04', ['ghs02', 'ghs01', 'ghs06'], 'CO₂ ist ein Gas unter Druck. Es brennt nicht, kann aber in kleinen Räumen zum Ersticken führen.'],
  ['geruest-umsetzen', 'Das Fahrgerüst soll ein paar Meter weiter. Oben steht noch jemand. Welches Piktogramm verbietet das?', 'geruest-verfahren', ['geruest-aussen', 'geruest-kran', 'geruest-springen'], 'Vor dem Verfahren steigen alle ab und lose Teile werden gesichert.'],
  ['monitor', 'Der Bühnenmonitor steht genau hinter dem Gesangsmikrofon. Welche Richtcharakteristik passt am besten?', 'niere', ['superniere', 'acht', 'kugel'], 'Die Niere ist genau hinten am unempfindlichsten. Superniere und Acht nehmen hinten Schall auf.'],
  ['gebot', 'Welches dieser Zeichen schreibt dir etwas vor?', 'm004', ['w001', 'p010', 'e011'], 'Blau und rund heißt Gebot. Gelb warnt, Rot verbietet, Grün hilft bei Rettung und Erster Hilfe.', ['sicherheitszeichen']],
  ['warnung', 'Welches dieser Zeichen ist ein Warnzeichen?', 'w011', ['p048', 'm012', 'f003'], 'Warnzeichen sind gelbe Dreiecke mit schwarzem Rand.', ['sicherheitszeichen']],
  ['rettung', 'Welches dieser Zeichen gehört zu den Rettungszeichen?', 'e004', ['f006', 'p013', 'm001'], 'Rettungszeichen sind grün. Das rote Telefon ist ein Brandschutzzeichen.', ['sicherheitszeichen']],
  ['brandschutz', 'Welches dieser Zeichen gehört zu den Brandschutzzeichen?', 'f004', ['m014', 'w021', 'p003'], 'Brandschutzzeichen sind rote Quadrate mit weißem Symbol.', ['sicherheitszeichen']],
].map(([id, frage, richtig, falsch, erklaerung, lex = []]) => ({
  id: 'zs-praxis-' + id,
  typ: 'auswahl',
  lf: Z[richtig].lf,
  thema: Z[richtig].thema,
  frage,
  ...bilderwahl(richtig, falsch),
  erklaerung,
  quelle: quelle(Z[richtig].gruppe),
  niveau: 3,
  lexikon: [Z[richtig].gruppe, ...lex],
}));

const aufgaben = [...einzeln, ...tafeln, ...PRAXIS];
writeFileSync(ziel, JSON.stringify({ format: 'pruefungsplaner-aufgaben', version: 1, autor: wert('--autor'), agent: 'Claude', titel: 'Symbole und Piktogramme', aufgaben }, null, 1));
console.log(`${ziel}: ${einzeln.length} Zeichen, ${tafeln.length} Tafeln zum Zuordnen, ${PRAXIS.length} Praxisfragen`);
