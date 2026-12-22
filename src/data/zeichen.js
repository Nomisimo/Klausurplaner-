// Zeichenkatalog: alle Symbole und Piktogramme fürs Lexikon und für Bilder in Aufgaben.
// Eine Zeile je Zeichen: id | Name (Bedeutung) | Aussehen (neutral, ohne die Bedeutung zu verraten) | Merksatz | Verwechslung (ids, optional)
// Aufgaben verweisen mit der id auf ein Zeichen, siehe docs/AUFGABEN-FORMAT.md („Zeichen“).
import { NORM } from './zeichen-norm.js';
import { EIGENE } from './zeichen-eigene.js';

// themen: [lf, Thema] der Gruppe; themenJe: Ausnahmen je Zeichen
export const GRUPPEN = [
  {
    id: 'verbotszeichen', titel: 'Verbotszeichen', einzahl: 'Verbotszeichen', fach: 'planorg', thema: ['lf11', 'Gefährdungsbeurteilung'],
    text: 'Verbotszeichen sind rund: roter Rand, roter Querbalken von links oben nach rechts unten, schwarzes Symbol auf weißem Grund. Sie untersagen ein Verhalten, das gefährlich werden kann.',
    quelle: 'ASR A1.3 Anhang 1; DIN EN ISO 7010',
    themenJe: { p002: ['lf3', 'Brandschutz'], p003: ['lf3', 'Brandschutz'], p011: ['lf3', 'Brandschutz'], p006: ['lf4', 'Lagern und Verladen'], p009: ['lf4', 'Leitern und Arbeiten in der Höhe'], p025: ['lf4', 'Leitern und Arbeiten in der Höhe'], p012: ['lf4', 'Lagern und Verladen'], p028: ['lf4', 'Persönliche Schutzausrüstung'], p031: ['lf2', 'Gefahren des Stroms'], p016: ['lf2', 'Gefahren des Stroms'], p020: ['lf3', 'Rettungswege'], p023: ['lf3', 'Rettungswege'], p048: ['lf3', 'Rettungswege'], p004: ['lf4', 'Lagern und Verladen'], p024: ['lf7', 'Untermaschinerie und Podeste'], p027: ['lf7', 'Untermaschinerie und Podeste'] },
    zeichen: `
p001 | Allgemeines Verbotszeichen | Leerer roter Kreis mit Querbalken | Gilt nur mit einem Zusatzzeichen, das sagt, was verboten ist. | p004 p010 p024
p002 | Rauchen verboten | Roter Kreis mit Balken, brennende Zigarette | Zum Beispiel im Lager, auf der Bühne und in der Nähe von Dekorationen. | p003 p011 p022
p003 | Keine offene Flamme; Feuer, offene Zündquelle und Rauchen verboten | Roter Kreis mit Balken, brennendes Streichholz | Geht weiter als das Rauchverbot: auch Kerzen, Feuerzeuge und Pyrotechnik sind verboten. | p002 p011 p010
p004 | Für Fußgänger verboten | Roter Kreis mit Balken, gehende Person | Zum Beispiel auf Fahrwegen von Gabelstaplern in der Ladezone. | p048 p024 d-p006
p005 | Kein Trinkwasser | Roter Kreis mit Balken, Wasserhahn über einem Glas | Zum Beispiel an Hydranten oder Brauchwasser auf dem Festivalgelände. | p022 p016 p011
p006 | Für Flurförderzeuge verboten | Roter Kreis mit Balken, Gabelstapler | Hier dürfen Gabelstapler und andere Flurförderzeuge nicht fahren, etwa weil der Boden nicht trägt. | p004 p012 p023
p007 | Kein Zutritt für Personen mit Herzschrittmachern oder implantierten Defibrillatoren | Roter Kreis mit Balken, Herz mit angeschlossenem Gerät | Starke Magnetfelder und Funkanlagen können Implantate stören. | p014 p013 d-p006
p009 | Aufsteigen verboten | Roter Kreis mit Balken, Person klettert an einem Gestell | Hängt an Traversen, Gerüsten und Gestellen, die Unbefugte nicht besteigen dürfen. | p024 p025 p004
p010 | Berühren verboten | Roter Kreis mit Balken, Hand über einer Fläche | Zum Beispiel an heißen oder empfindlichen Oberflächen. | p015 p028 p031
p011 | Mit Wasser löschen verboten | Roter Kreis mit Balken, Eimer über einer Flamme | An elektrischen Anlagen und bei Fettbränden ist Wasser lebensgefährlich. | p016 p003 p005
p012 | Keine schwere Last | Roter Kreis mit Balken, Gewicht drückt eine Fläche durch | Hier nichts Schweres abstellen. Ein Zusatzzeichen nennt oft die Höchstlast. | p023 p024 p006
p013 | Eingeschaltete Mobiltelefone verboten | Roter Kreis mit Balken, Mobiltelefon mit Funkwellen | Funk kann empfindliche Geräte oder Zünder stören. | p007 p029 p031
p014 | Kein Zutritt für Personen mit Implantaten aus Metall | Roter Kreis mit Balken, Gelenk mit Implantat | Starke Magnetfelder können Metall im Körper bewegen oder erwärmen. | p007 d-p006 p010
p015 | Hineinfassen verboten | Roter Kreis mit Balken, Hand greift in einen Spalt | Warnt vor dem Griff in laufende Teile, etwa an Winden. | p010 p028 p031
p016 | Mit Wasser spritzen verboten | Roter Kreis mit Balken, Schlauch mit Wasserstrahl | Zum Beispiel an Verteilern und Schaltschränken beim Reinigen. | p011 p005 p003
p020 | Aufzug im Brandfall nicht benutzen | Roter Kreis mit Balken, Personen im Aufzug neben Flammen | Im Brandfall kann der Aufzug stecken bleiben und verrauchen. Immer die Treppe nehmen. | p027 p003 d-p006
p021 | Mitführen von Hunden verboten | Roter Kreis mit Balken, Hund | Das Verbot gilt auch für andere Tiere. | d-p006 p022 p004
p022 | Essen und Trinken verboten | Roter Kreis mit Balken, Burger und Becher | Zum Beispiel am FOH-Pult oder dort, wo mit Gefahrstoffen gearbeitet wird. | p005 p002 p021
p023 | Abstellen oder Lagern verboten | Roter Kreis mit Balken, gestapelte Kisten | Steht oft an Rettungswegen, Verteilern und Feuerlöschern. Dort keine Cases parken. | p012 p024 p006
p024 | Betreten der Fläche verboten | Roter Kreis mit Balken, zwei Schuhsohlen | Zum Beispiel für nicht tragfähige Dächer, Zwischendecken oder Podeste. | p004 p012 p009
p025 | Benutzen des unvollständigen Gerüsts verboten | Roter Kreis mit Balken, Person auf einem Gerüst | Hängt am Gerüst, bis es fertig aufgebaut, geprüft und freigegeben ist. | p009 p024 p004
p027 | Personenbeförderung verboten | Roter Kreis mit Balken, Person in einer Kabine mit Pfeilen nach oben und unten | Reine Lastenaufzüge und Hubtische dürfen keine Personen befördern. | p020 p009 p004
p028 | Benutzen von Handschuhen verboten | Roter Kreis mit Balken, Handschuhe | An drehenden Teilen, etwa Bohrmaschinen, können Handschuhe eingezogen werden. | p010 p015 p024
p029 | Fotografieren verboten | Roter Kreis mit Balken, Fotoapparat | Gilt oft bei Proben, im Backstage-Bereich oder in Ausstellungen. | p013 d-p006 p022
p031 | Schalten verboten | Roter Kreis mit Balken, Schalthebel mit Pfeilen | Hängt am freigeschalteten Verteiler: gegen Wiedereinschalten sichern. | p010 p015 p013
p048 | Laufen verboten | Roter Kreis mit Balken, rennende Person | Zum Beispiel auf glatten oder engen Wegen. | p004 p024 p009
d-p006 | Zutritt für Unbefugte verboten | Roter Kreis mit Balken, Kopf vor einer abwehrenden Hand | Steht an Betriebsräumen, Dimmerräumen und gesperrten Bühnenbereichen. | p004 p009 p010`,
  },
  {
    id: 'warnzeichen', titel: 'Warnzeichen', einzahl: 'Warnzeichen', fach: 'planorg', thema: ['lf11', 'Gefährdungsbeurteilung'],
    text: 'Warnzeichen sind gelbe Dreiecke mit schwarzem Rand und schwarzem Symbol, die Spitze zeigt nach oben. Sie warnen vor einer Gefahr, die sich nicht ganz beseitigen lässt.',
    quelle: 'ASR A1.3 Anhang 1; DIN EN ISO 7010',
    themenJe: { w004: ['lf6', 'Projektion'], w012: ['lf2', 'Gefahren des Stroms'], w008: ['lf4', 'Leitern und Arbeiten in der Höhe'], w014: ['lf4', 'Lagern und Verladen'], w015: ['lf7', 'Kettenzüge'], w035: ['lf4', 'Ablauf von Auf- und Abbau'], w038: ['lf8', 'Lautsprechersysteme und Lärmschutz'], w017: ['lf5', 'Leuchtmittel und Farbe'], w027: ['lf5', 'Leuchtmittel und Farbe'], w021: ['lf3', 'Brandschutz'], w028: ['lf3', 'Brandschutz'], w002: ['lf3', 'Brandschutz'], w029: ['lf3', 'Brandschutz'], 'd-w021': ['lf3', 'Brandschutz'], w018: ['lf7', 'Obermaschinerie'], w019: ['lf7', 'Untermaschinerie und Podeste'] },
    zeichen: `
w001 | Allgemeines Warnzeichen | Gelbes Dreieck mit Ausrufezeichen | Ein Zusatzzeichen nennt die Gefahr. | w012 w018 w007
w002 | Warnung vor explosionsgefährlichen Stoffen | Gelbes Dreieck, Explosion mit Splittern | Zum Beispiel am Lager für Pyrotechnik. | w021 w028 d-w021
w003 | Warnung vor radioaktiven Stoffen oder ionisierender Strahlung | Gelbes Dreieck, drei Flügel um einen Punkt | Ionisierende Strahlung kommt zum Beispiel aus Röntgengeräten. | w005 w009 w027
w004 | Warnung vor Laserstrahl | Gelbes Dreieck, Strahlenstern mit langer Linie | An Showlasern und Laserprojektoren. Nie in den Strahl schauen. | w027 w005 w012
w005 | Warnung vor nicht ionisierender Strahlung | Gelbes Dreieck, Sendemast mit Wellen | Zum Beispiel vor Antennen von Sendeanlagen und Richtfunk. | w003 w006 w027
w006 | Warnung vor magnetischem Feld | Gelbes Dreieck, Hufeisenmagnet | Starke Magnete können Herzschrittmacher und Datenträger stören. | w005 w012 w003
w007 | Warnung vor Hindernissen am Boden | Gelbes Dreieck, Person stolpert über eine Kante | Zum Beispiel an Kabelbrücken, Kanten und Schwellen. | w011 w008 w001
w008 | Warnung vor Absturzgefahr | Gelbes Dreieck, Person fällt von einer Kante | Zum Beispiel an Bühnenkante, Orchestergraben und offenen Versenkungen. | w011 w007 w035
w009 | Warnung vor Biogefährdung | Gelbes Dreieck, drei offene Ringe um einen Kreis | Kommt in Laboren und Kliniken vor. | w003 w016 w023
w010 | Warnung vor niedriger Temperatur/Frost | Gelbes Dreieck, Schneeflocke | Zum Beispiel beim Umgang mit Trockeneis oder flüssigem CO₂. | w017 w011 w016
w011 | Warnung vor Rutschgefahr | Gelbes Dreieck, Person rutscht auf ebener Fläche aus | Zum Beispiel bei Nebelfluid oder Nässe auf dem Boden. | w007 w008 w010
w012 | Warnung vor elektrischer Spannung | Gelbes Dreieck mit Blitz | An Verteilern, Dimmern und Gehäusen mit gefährlicher Spannung. | w005 w001 w006
w014 | Warnung vor Flurförderzeugen | Gelbes Dreieck, Gabelstapler | Im Lager und an der Laderampe auf fahrende Stapler achten. | w015 w018 w019
w015 | Warnung vor schwebender Last | Gelbes Dreieck, Last am Kranhaken | Beim Motorfahren nie unter der Last aufhalten. | w035 w014 w019
w016 | Warnung vor giftigen Stoffen | Gelbes Dreieck, Totenkopf mit Knochen | Stoffe, die schon in kleinen Mengen krank machen oder töten können. | w023 w009 w002
w017 | Warnung vor heißer Oberfläche | Gelbes Dreieck, drei Wellenlinien über einer Fläche | Zum Beispiel an Scheinwerfern, die gerade in Betrieb waren. | w021 w010 w027
w018 | Warnung vor automatischem Anlauf | Gelbes Dreieck, Kreispfeil um eine Welle | Maschinen oder Antriebe können ohne Vorwarnung starten, etwa ferngesteuerte Züge. | w025 w019 w001
w019 | Warnung vor Quetschgefahr | Gelbes Dreieck, Person zwischen zwei bewegten Flächen | Zum Beispiel an Hubpodien, Drehbühnen und Hubtischen. | w018 w015 w014
w021 | Warnung vor feuergefährlichen Stoffen | Gelbes Dreieck, Flamme | Zum Beispiel am Lager für Lacke, Benzin und Gas. | w028 w017 w002
w022 | Warnung vor spitzem Gegenstand | Gelbes Dreieck, Hand an einer Spitze | Zum Beispiel an Nägeln, Schrauben und scharfen Werkzeugen. | w024 w012 w035
w023 | Warnung vor ätzenden Stoffen | Gelbes Dreieck, Flüssigkeit tropft auf Hand und Fläche | Säuren und Laugen, etwa in Batterien oder Reinigern. | w016 w009 w026
w024 | Warnung vor Handverletzungen | Gelbes Dreieck, Hand unter einem drückenden Teil | Finger weg von Klemmstellen, etwa beim Schließen von Podesten und Cases. | w022 w025 w018
w025 | Warnung vor gegenläufigen Rollen | Gelbes Dreieck, zwei Rollen mit Drehpfeilen | Rollen ziehen Finger, Haare und Kleidung ein. | w018 w024 w001
w026 | Warnung vor Gefahren durch das Aufladen von Batterien | Gelbes Dreieck, Batterie mit Dampf | Beim Laden von Bleiakkus, etwa für Stapler und USV, entsteht Knallgas. Gut lüften. | w023 w012 w028
w027 | Warnung vor optischer Strahlung | Gelbes Dreieck, Sonne mit Zacken | UV-, IR- und sehr helles Licht, etwa bei UV-Scheinwerfern und Entladungslampen. | w004 w003 w017
w028 | Warnung vor brandfördernden Stoffen | Gelbes Dreieck, Flamme über einem Kreis | Diese Stoffe geben Sauerstoff ab und machen ein Feuer stärker. | w021 w002 w017
w029 | Warnung vor Gasflaschen | Gelbes Dreieck, zerberstende Gasflasche neben einer Flamme | Gasflaschen stehen unter Druck: vor Umfallen und Hitze schützen, etwa CO₂ für Effekte. | w002 w021 w026
w035 | Warnung vor herabfallenden Gegenständen | Gelbes Dreieck, Teile fallen auf eine Person | Beim Arbeiten über Kopf und im Rigg: Helm tragen und Bereich absperren. | w015 w008 w019
w038 | Warnung vor plötzlichem lauten Geräusch | Gelbes Dreieck, Ohr mit Schallwellen | Zum Beispiel bei Böllern, Pyroeffekten oder Signalhörnern. | w005 w012 w001
d-w021 | Warnung vor explosionsfähiger Atmosphäre | Gelbes Dreieck mit zwei Buchstaben | Gas, Dampf oder Staub kann sich hier entzünden. Nur Geräte mit Explosionsschutz benutzen. | w002 w021 w029`,
  },
  {
    id: 'gebotszeichen', titel: 'Gebotszeichen', einzahl: 'Gebotszeichen', fach: 'planorg', thema: ['lf4', 'Persönliche Schutzausrüstung'],
    text: 'Gebotszeichen sind blaue Kreise mit weißem Symbol. Sie schreiben vor, was man tun oder tragen muss, meist persönliche Schutzausrüstung.',
    quelle: 'ASR A1.3 Anhang 1; DIN EN ISO 7010',
    themenJe: { m002: ['lf2', 'Wartung und Dokumentation'], m005: ['lf2', 'Schutzmaßnahmen'], m006: ['lf2', 'Wartung und Dokumentation'], m021: ['lf2', 'Gefahren des Stroms'], m012: ['lf4', 'Leitern und Arbeiten in der Höhe'], m023: ['lf4', 'Lagern und Verladen'], m024: ['lf4', 'Lagern und Verladen'], m020: ['lf4', 'Lagern und Verladen'] },
    zeichen: `
m001 | Allgemeines Gebotszeichen | Blauer Kreis mit weißem Ausrufezeichen | Ein Zusatzzeichen sagt, was zu tun ist. | m002 m024 m021
m002 | Gebrauchsanweisung beachten | Blauer Kreis, Person liest in einem Heft | Vor dem ersten Einschalten die Anleitung lesen. | m001 m021 m006
m003 | Gehörschutz benutzen | Blauer Kreis, Kopf mit Kapseln über den Ohren | Pflicht ab 85 dB(A) Tages-Lärmexpositionspegel. | m014 m013 m017
m004 | Augenschutz benutzen | Blauer Kreis, Kopf mit Brille | Zum Beispiel beim Flexen, Bohren über Kopf und bei Druckgas. | m013 m017 m014
m005 | Vor Benutzung erden | Blauer Kreis mit weißem Erdungssymbol | Zum Beispiel Stromerzeuger oder Metallbühnen vor dem Betrieb erden. | m006 m021 m001
m006 | Netzstecker ziehen | Blauer Kreis, Stecker wird aus der Dose gezogen | Vor dem Lampenwechsel und vor dem Öffnen von Geräten. | m021 m005 m002
m008 | Fußschutz benutzen | Blauer Kreis mit Stiefeln | Sicherheitsschuhe beim Auf- und Abbau, meist Klasse S3. | m009 m010 m024
m009 | Handschutz benutzen | Blauer Kreis mit Handschuhen | Zum Beispiel beim Umgang mit Stahlseilen, Traversen und heißen Scheinwerfern. | m011 m022 m010
m010 | Schutzkleidung benutzen | Blauer Kreis mit Overall | Zum Beispiel beim Umgang mit Chemikalien oder Pyrotechnik. | m026 m015 m018
m011 | Hände waschen | Blauer Kreis, Hände unter dem Wasserhahn | Nach dem Umgang mit Gefahrstoffen und vor dem Essen. | m022 m009 m010
m012 | Handlauf benutzen | Blauer Kreis, Person hält sich an einer schrägen Stange | Auf Treppen immer eine Hand am Geländer. | m023 m024 m018
m013 | Gesichtsschutz benutzen | Blauer Kreis, Kopf mit Visier | Zum Beispiel beim Schweißen, Trennen und bei Arbeiten unter Spannung. | m004 m016 m014
m014 | Kopfschutz benutzen | Blauer Kreis, Kopf mit Helm | Pflicht, sobald über Kopf gearbeitet wird, zum Beispiel beim Rigging. | m003 m013 m004
m015 | Warnweste benutzen | Blauer Kreis mit Weste und Streifen | Damit Fahrer von Staplern und Lkw dich sehen, vor allem beim Load-in in der Nacht. | m010 m053 m026
m016 | Maske benutzen | Blauer Kreis, Kopf mit Maske vor Mund und Nase | Schützt vor Staub. Gegen Gase und Dämpfe reicht sie nicht. | m017 m013 m004
m017 | Atemschutz benutzen | Blauer Kreis, Gesicht mit Filtermaske | Wenn gefährliche Stäube, Gase oder Dämpfe in der Luft sind. | m016 m013 m004
m018 | Auffanggurt benutzen | Blauer Kreis, Person mit Gurten am ganzen Körper | PSA gegen Absturz, wenn Geländer oder Netze nicht möglich sind. | m020 m010 m015
m020 | Rückhaltesystem benutzen | Blauer Kreis, Gurtschloss mit zwei Pfeilen | Anschnallen, zum Beispiel im Gabelstapler. | m018 m006 m012
m021 | Vor Wartung oder Reparatur freischalten | Blauer Kreis, geöffneter Schalthebel mit Pfeil | Erste der fünf Sicherheitsregeln. | m006 m005 m002
m022 | Hautschutzmittel benutzen | Blauer Kreis, Tube über einer Hand | Schützt die Haut vor häufigem Kontakt mit Öl, Reinigern und Nässe. | m011 m009 m016
m023 | Übergang benutzen | Blauer Kreis, Person auf einer Brücke | Nicht über Gleise, Bänder oder Fahrwege steigen, sondern den Übergang nehmen. | m024 m012 m018
m024 | Fußgängerweg benutzen | Blauer Kreis, gehende Person | Trennt Fußgänger von Staplern und Lkw. | m023 m012 m001
m026 | Schutzschürze benutzen | Blauer Kreis, Person mit Schürze | Zum Beispiel in der Küche oder beim Umgang mit Säuren. | m010 m015 m053
m053 | Rettungsweste benutzen | Blauer Kreis, Person mit dicker Weste | Bei Arbeiten am und auf dem Wasser, etwa auf einer Seebühne. | m015 m018 m026`,
  },
  {
    id: 'rettungszeichen', titel: 'Rettungszeichen', einzahl: 'Rettungszeichen', fach: 'planorg', thema: ['lf3', 'Rettungswege'],
    text: 'Rettungszeichen sind grüne Rechtecke oder Quadrate mit weißem Symbol. Sie zeigen Rettungswege, Notausgänge und Erste-Hilfe-Einrichtungen. Sie dürfen nie durch Dekoration oder Technik verdeckt sein.',
    quelle: 'ASR A1.3 Anhang 1; DIN EN ISO 7010',
    zeichen: `
e001 | Rettungsweg/Notausgang (links) | Grünes Feld, Person läuft nach links durch eine Tür | Wird immer mit einem Richtungspfeil als Zusatzzeichen verwendet. | e016 e007 e034
e002 | Rettungsweg/Notausgang (rechts) | Grünes Feld, Person läuft nach rechts durch eine Tür | Wird immer mit einem Richtungspfeil als Zusatzzeichen verwendet. | e016 e007 e033
e003 | Erste Hilfe | Grünes Feld mit weißem Kreuz | Hier findest du den Verbandkasten oder die Erste-Hilfe-Station. | e009 e010 e013
e004 | Notruftelefon | Grünes Feld, Telefonhörer mit kleinem Kreuz | Für medizinische Notfälle. Das rote Telefon mit Flammen ist für Brandmeldungen. | e009 e003 e010
e007 | Sammelstelle | Grünes Feld, vier Pfeile zeigen auf eine Personengruppe | Hier treffen sich nach einer Räumung alle, damit niemand fehlt. | e001 e009 e013
e009 | Arzt | Grünes Feld, Person mit Stethoskop und Kreuz | Weist zum Arzt oder zur ärztlichen Versorgung. | e003 e013 e004
e010 | Automatisierter Externer Defibrillator (AED) | Grünes Feld, Herz mit Blitz und Kreuz | Das Gerät sagt an, was zu tun ist. Jede Person darf es im Notfall benutzen. | e003 e009 e004
e011 | Augenspüleinrichtung | Grünes Feld, Wasserstrahl auf ein Auge | Zum Ausspülen, wenn etwas ins Auge gekommen ist. | e012 e009 e003
e012 | Notdusche | Grünes Feld, Person unter einer Brause | Zum Abspülen von Chemikalien oder zum Löschen brennender Kleidung. | e011 e013 e003
e013 | Krankentrage | Grünes Feld, liegende Person auf einer Trage | Zeigt, wo die Trage hängt. | e009 e003 e012
e016 | Notausstieg mit Fluchtleiter | Grünes Feld, Person steigt durch ein Fenster auf eine Leiter | Zweiter Rettungsweg, wenn es keine zweite Treppe gibt. | e017 e001 e034
e017 | Rettungsausstieg | Grünes Feld, Person am Fenster, davor ein Leiterfahrzeug | An diesem Fenster kann die Feuerwehr mit der Drehleiter retten. | e016 e001 e007
e020 | Not-Halt | Grünes Feld, Hand über einem Pilztaster | Stoppt gefährliche Bewegungen, etwa Züge und Podien, sofort. | e004 e033 e010
e033 | Schiebetür öffnet nach rechts | Grünes Feld, Türblatt mit Pfeil nach rechts | Zeigt, wie sich die Tür im Rettungsweg öffnen lässt. | e034 e002 e016
e034 | Schiebetür öffnet nach links | Grünes Feld, Türblatt mit Pfeil nach links | Zeigt, wie sich die Tür im Rettungsweg öffnen lässt. | e033 e001 e016
e061 | Wasser-Rettungsausrüstung | Grünes Feld mit Rettungsring | Zum Beispiel an Seebühnen und Hafenflächen. | e012 e003 e007`,
  },
  {
    id: 'brandschutzzeichen', titel: 'Brandschutzzeichen', einzahl: 'Brandschutzzeichen', fach: 'planorg', thema: ['lf3', 'Brandschutz'],
    text: 'Brandschutzzeichen sind rote Quadrate mit weißem Symbol und meist einer Flamme. Sie zeigen, wo Löschgeräte und Melder sind.',
    quelle: 'ASR A1.3 Anhang 1; DIN EN ISO 7010',
    zeichen: `
f001 | Feuerlöscher | Rotes Feld, Flasche mit Schlauch und Flammen | Der Löscher muss frei zugänglich bleiben, also keine Cases davor. | f002 f004 f005
f002 | Löschschlauch | Rotes Feld, aufgerollter Schlauch und Flammen | Zeigt den Wandhydranten mit Schlauch. | f001 f004 f003
f003 | Feuerleiter | Rotes Feld, Leiter und Flammen | Leiter für die Brandbekämpfung. | f002 f004 f007
f004 | Mittel und Geräte zur Brandbekämpfung | Rotes Feld, Helm und Flammen | Sammelzeichen, wenn mehrere Löschmittel an einem Ort sind. | f001 f002 f005
f005 | Brandmelder | Rotes Feld, Finger drückt einen Knopf, daneben Flammen | Handmelder: Scheibe einschlagen und Knopf drücken alarmiert die Feuerwehr. | f006 f001 f004
f006 | Brandmeldetelefon | Rotes Feld, Telefonhörer und Flammen | Telefon, um einen Brand zu melden. | f005 f004 f001
f007 | Brandschutztür | Rotes Feld, geöffnete Tür mit Pfeil und Flammen | Schließt im Brandfall. Nie mit einem Keil offen halten. | f003 f005 f002`,
  },
  {
    id: 'ghs-piktogramme', titel: 'Gefahrstoff-Piktogramme (GHS)', einzahl: 'Gefahrenpiktogramm', fach: 'planorg', thema: ['lf11', 'Gefährdungsbeurteilung'],
    text: 'Gefahrenpiktogramme stehen auf Behältern mit gefährlichen Stoffen: Raute mit rotem Rand, schwarzes Symbol auf weiß. Dazu gehören ein Signalwort (Gefahr oder Achtung) sowie Gefahren- und Sicherheitshinweise. Mehr steht im Sicherheitsdatenblatt und in der Betriebsanweisung.',
    quelle: 'CLP-Verordnung (EG) Nr. 1272/2008; GefStoffV',
    zeichen: `
ghs01 | GHS01: Explosive Stoffe | Rote Raute, zerspringende Kugel | Zum Beispiel Pyrotechnik. | ghs02 ghs03 ghs04
ghs02 | GHS02: Entzündbare Stoffe | Rote Raute, Flamme | Zum Beispiel Lacke, Spraydosen, Spiritus und Propan. | ghs03 ghs01 ghs04
ghs03 | GHS03: Entzündend (oxidierend) wirkende Stoffe | Rote Raute, Flamme über einem Kreis | Diese Stoffe verstärken einen Brand, weil sie Sauerstoff abgeben. | ghs02 ghs01 ghs09
ghs04 | GHS04: Gase unter Druck | Rote Raute, Gasflasche | Zum Beispiel CO₂-Flaschen für Effekte und Helium für Ballons. | ghs01 ghs02 ghs03
ghs05 | GHS05: Ätzende Stoffe | Rote Raute, Flüssigkeit tropft auf Hand und Fläche | Schädigt Haut, Augen und Metalle, zum Beispiel Batteriesäure. | ghs06 ghs07 ghs08
ghs06 | GHS06: Akut giftige Stoffe | Rote Raute, Totenkopf mit Knochen | Schon kleine Mengen sind gefährlich. | ghs08 ghs07 ghs05
ghs07 | GHS07: Gesundheitsschädlich oder reizend | Rote Raute, Ausrufezeichen | Reizt zum Beispiel Haut, Augen oder Atemwege. | ghs08 ghs06 ghs05
ghs08 | GHS08: Ernste Gesundheitsgefahr | Rote Raute, Oberkörper mit Stern | Langzeitschäden, zum Beispiel krebserzeugend oder schädlich beim Verschlucken und Eindringen in die Atemwege. | ghs06 ghs07 ghs09
ghs09 | GHS09: Umweltgefährlich | Rote Raute, toter Baum und Fisch | Nicht in den Abfluss kippen. | ghs08 ghs05 ghs06`,
  },
  {
    id: 'gefahrzettel', titel: 'Gefahrzettel beim Transport (ADR)', einzahl: 'Gefahrzettel', fach: 'planorg', thema: ['lf9', 'Transport und Logistik'],
    text: 'Gefahrzettel kleben auf Versandstücken mit Gefahrgut und an Fahrzeugen. Farbe, Symbol und Nummer der Klasse zeigen die Gefahr. In der Veranstaltungstechnik betrifft das vor allem Pyrotechnik, Gasflaschen, Brennstoffe und Lithiumbatterien.',
    quelle: 'ADR Kapitel 5.2 (Kennzeichnung und Bezettelung)',
    zeichen: `
adr-1-4 | Klasse 1.4: explosive Stoffe mit geringer Explosionsgefahr | Orange Raute mit 1.4 | So wird viel Bühnen-Pyrotechnik transportiert. | adr-2-1 adr-3 adr-9
adr-2-1 | Klasse 2.1: entzündbare Gase | Rote Raute, Flamme, Ziffer 2 | Zum Beispiel Propan für Flammeneffekte. | adr-3 adr-2-2 adr-1-4
adr-2-2 | Klasse 2.2: nicht entzündbare, nicht giftige Gase | Grüne Raute, Gasflasche, Ziffer 2 | Zum Beispiel CO₂, Stickstoff und Helium. | adr-2-1 adr-8 adr-9
adr-3 | Klasse 3: entzündbare flüssige Stoffe | Rote Raute, Flamme, Ziffer 3 | Zum Beispiel Benzin für den Stromerzeuger. | adr-2-1 adr-1-4 adr-8
adr-8 | Klasse 8: ätzende Stoffe | Raute oben weiß, unten schwarz, Flüssigkeit tropft auf Hand und Fläche | Zum Beispiel Batteriesäure. | adr-9 adr-3 adr-2-2
adr-9 | Klasse 9: verschiedene gefährliche Stoffe | Weiße Raute mit schwarzen Streifen oben, Ziffer 9 | Zum Beispiel Trockeneis. Für Lithiumbatterien gibt es eine Variante mit Batteriesymbol. | adr-8 adr-1-4 adr-2-2`,
  },
  {
    id: 'geraetesymbole', titel: 'Symbole auf elektrischen Geräten', einzahl: 'Symbol', fach: 'elektro', thema: ['lf2', 'Schutzmaßnahmen'],
    text: 'Diese Symbole stehen auf Typenschildern, Netzteilen, Leuchten und Fehlerstrom-Schutzschaltern. Sie sagen, wie ein Gerät geschützt ist, welche Spannung es braucht und wo man es einsetzen darf.',
    quelle: 'DGUV Information 203-005 Anhang 1; DIN EN 61140; IEC 60417',
    themenJe: { 'rcd-ac': ['lf2', 'Fehlerstromschutz (RCD)'], 'rcd-a': ['lf2', 'Fehlerstromschutz (RCD)'], 'rcd-f': ['lf2', 'Fehlerstromschutz (RCD)'], 'rcd-b': ['lf2', 'Fehlerstromschutz (RCD)'], 'rcd-s': ['lf2', 'Fehlerstromschutz (RCD)'], 'leuchte-f': ['lf1', 'Optik und Scheinwerfertypen'], 'leuchte-d': ['lf1', 'Optik und Scheinwerfertypen'], 'leuchte-abstand': ['lf1', 'Optik und Scheinwerfertypen'], schutzscheibe: ['lf1', 'Optik und Scheinwerfertypen'], gleichspannung: ['lf1', 'Elektrische Grundgrößen'], wechselspannung: ['lf1', 'Elektrische Grundgrößen'], allstrom: ['lf1', 'Elektrische Grundgrößen'], drehstrom: ['lf10', 'Drehstrom und Lastverteilung'], ein: ['lf2', 'Wartung und Dokumentation'], aus: ['lf2', 'Wartung und Dokumentation'], standby: ['lf2', 'Wartung und Dokumentation'], einaus: ['lf2', 'Wartung und Dokumentation'], weee: ['lf2', 'Wartung und Dokumentation'], ce: ['lf2', 'Prüfung ortsveränderlicher Geräte'], ex: ['lf3', 'Brandschutz'] },
    zeichen: `
sk1 | Schutzklasse I (Schutzleiteranschluss) | Erdungszeichen im Kreis | Das Metallgehäuse ist mit dem Schutzleiter verbunden. Das Symbol steht am Anschluss des Schutzleiters. | sk2 sk3 hochspannung
sk2 | Schutzklasse II (doppelte oder verstärkte Isolierung) | Quadrat in einem Quadrat | Das Gerät hat keinen Schutzleiter, zum Beispiel viele Netzteile und Handbohrmaschinen. | sk1 sk3 innenraum
sk3 | Schutzklasse III (Schutzkleinspannung) | Raute mit drei Strichen | Betrieb nur mit SELV oder PELV, höchstens 50 V AC oder 120 V DC. | sk1 sk2 ex
hochspannung | Gefährliche elektrische Spannung | Einzelner Blitzpfeil | Vor dem Öffnen freischalten. Auch Kondensatoren können noch geladen sein. | sk1 ex drehstrom
gleichspannung | Gleichspannung (DC) | Durchgehender Strich über einer gestrichelten Linie | Zum Beispiel an Netzteilausgängen und LED-Stripes. | wechselspannung allstrom drehstrom
wechselspannung | Wechselspannung (AC) | Eine Wellenlinie | Zum Beispiel 230 V aus der Steckdose. | gleichspannung allstrom drehstrom
allstrom | Wechsel- und Gleichspannung (AC/DC) | Wellenlinie über einem Strich und einer gestrichelten Linie | Das Gerät läuft mit beiden Stromarten. | gleichspannung wechselspannung drehstrom
drehstrom | Drehstrom (dreiphasige Wechselspannung) | Ziffer 3 und Wellenlinie | Zum Beispiel an CEE-Anschlüssen mit 400 V. | wechselspannung allstrom gleichspannung
ein | Ein | Senkrechter Strich | Merkhilfe: 1 steht für ein, 0 für aus. | aus standby einaus
aus | Aus | Leerer Kreis | Das Gerät ist ausgeschaltet. | ein standby einaus
standby | Bereitschaft (Stand-by) | Strich, der oben aus einem offenen Kreis ragt | Das Gerät ist nicht vom Netz getrennt. Vor Arbeiten am Gerät Stecker ziehen. | ein aus einaus
einaus | Ein/Aus mit einem Druckknopf | Strich in einem geschlossenen Kreis | Ein Knopf schaltet ein und aus. | ein aus standby
ce | CE-Kennzeichnung (Konformität mit EU-Vorschriften) | Zwei Buchstaben aus Kreisbögen | Der Hersteller erklärt, dass das Gerät die EU-Vorschriften einhält. Es ist kein Prüfsiegel einer unabhängigen Stelle. | weee ex sk2
weee | Getrennt entsorgen, nicht in den Hausmüll | Durchgestrichene Mülltonne | Elektrogeräte, Lampen und Akkus gehören zur Sammelstelle. | ce ex innenraum
ex | Explosionsgeschütztes Gerät | Sechseck mit zwei Buchstaben | Nur solche Geräte dürfen in explosionsgefährdete Bereiche. | hochspannung ce sk3
hammer | Für rauen Betrieb geeignet | Hammer | Zum Beispiel Handleuchten und Steckvorrichtungen für Baustelle und Bühne. | schutzscheibe innenraum leuchte-f
innenraum | Nur in Innenräumen verwenden | Umriss eines Hauses | Nicht im Freien betreiben, auch nicht unter einem Vordach. | hammer schutzscheibe sk2
leuchte-f | Leuchte für Montage auf normal entflammbaren Flächen geeignet | Dreieck auf der Spitze mit F | Ältere Kennzeichnung. Neuere Leuchten zeigen nur noch, wenn sie dafür nicht geeignet sind. | leuchte-d leuchte-abstand schutzscheibe
leuchte-d | Leuchte mit begrenzter Oberflächentemperatur | Dreieck auf der Spitze mit D | Für Bereiche, in denen sich brennbarer Staub ablagern kann. | leuchte-f leuchte-abstand hammer
leuchte-abstand | Mindestabstand zur angestrahlten Fläche | Scheinwerfer vor einer Wand mit Maßpfeil in Metern | Zu nah an Molton oder Dekoration droht ein Brand. Der Wert steht auf dem Scheinwerfer. | leuchte-f leuchte-d schutzscheibe
schutzscheibe | Gesprungene Schutzscheibe ersetzen | Quadrat mit Rissen | Ohne heile Scheibe können heiße Lampensplitter herausfallen. | hammer leuchte-abstand innenraum
rcd-ac | RCD Typ AC (nur Wechselfehlerströme) | Kasten mit einer Wellenlinie | In Deutschland als Schutz für Steckdosen nicht zulässig, weil er pulsierende Gleichfehlerströme nicht erkennt. | rcd-a rcd-f rcd-b
rcd-a | RCD Typ A (Wechsel- und Pulsfehlerströme) | Kasten mit Welle und einzelnen Halbwellen | Der übliche Typ für Steckdosen. | rcd-ac rcd-f rcd-b
rcd-f | RCD Typ F (zusätzlich Fehlerströme mit Mischfrequenzen) | Zwei Kästen: Welle mit Halbwellen, daneben eine schnelle Welle | Für Geräte mit einphasigem Frequenzumrichter. | rcd-a rcd-b rcd-ac
rcd-b | RCD Typ B (allstromsensitiv, auch glatte Gleichfehlerströme) | Drei Kästen, der letzte mit Strich und gestrichelter Linie | Für Geräte mit dreiphasigem Frequenzumrichter, etwa manche Winden und Kettenzüge. | rcd-a rcd-f rcd-ac
rcd-s | Selektiver RCD (Typ S, zeitverzögert) | Kasten mit dem Buchstaben S | Löst verzögert aus. So schaltet bei einem Fehler zuerst der RCD dahinter ab und nicht die ganze Anlage. | rcd-a rcd-ac rcd-b`,
  },
  {
    id: 'ip-symbole', titel: 'Bildzeichen für IP-Schutzarten', einzahl: 'Bildzeichen', fach: 'elektro', thema: ['lf2', 'Schutzmaßnahmen'],
    text: 'Auf Leuchten, Steckern und Leitungsrollern steht der Schutz gegen Wasser und Staub oft als Bildzeichen statt als IP-Code. Merkhilfe: Tropfen stehen für Wasser, Gitter für Staub.',
    quelle: 'DGUV Information 203-005 Anhang 2; DIN EN 60529',
    zeichen: `
ip-x1 | IPX1: geschützt gegen senkrechtes Tropfwasser | Ein Tropfen | Nur für Tropfen von oben, nicht für Regen von der Seite. | ip-x3 ip-x4 ip-x7
ip-x3 | IPX3: geschützt gegen Sprühwasser | Ein Tropfen im Quadrat | Schützt vor Regen bis 60° schräg. | ip-x1 ip-x4 ip-x5
ip-x4 | IPX4: geschützt gegen Spritzwasser | Ein Tropfen im Dreieck | Wasser aus allen Richtungen. Bei Produktionen im Freien ist IP44 üblich. | ip-x3 ip-x5 ip-x1
ip-x5 | IPX5: geschützt gegen Strahlwasser | Zwei Dreiecke mit je einem Tropfen | Darf mit einem Wasserstrahl aus der Düse getroffen werden. | ip-x4 ip-x7 ip-x3
ip-x7 | IPX7: geschützt gegen zeitweiliges Untertauchen (wasserdicht) | Zwei Tropfen | Kurzes Untertauchen ist erlaubt, Dauerbetrieb unter Wasser nicht. | ip-x8 ip-x5 ip-x4
ip-x8 | IPX8: geschützt gegen dauerndes Untertauchen (druckwasserdicht) | Zwei Tropfen mit Angabe in Metern | Die Tiefe steht daneben, zum Beispiel bei Unterwasserscheinwerfern. | ip-x7 ip-x5 ip-x3
ip-5x | IP5X: staubgeschützt | Gitter ohne Rand | Etwas Staub darf hinein, solange er nicht schadet. | ip-6x ip-x3 ip-x1
ip-6x | IP6X: staubdicht | Gitter mit Rand | Es kommt gar kein Staub hinein. | ip-5x ip-x3 ip-x7`,
  },
  {
    id: 'schaltzeichen', titel: 'Schaltzeichen in Schaltplänen', einzahl: 'Schaltzeichen', fach: 'elektro', thema: ['lf1', 'Elektrische Grundgrößen'],
    text: 'Schaltzeichen zeigen Bauteile in Stromlaufplänen. Kontakte sind immer im unbetätigten, stromlosen Zustand gezeichnet.',
    quelle: 'DIN EN 60617 (Graphische Symbole für Schaltpläne)',
    themenJe: { widerstand: ['lf1', 'Reihen- und Parallelschaltung'], potentiometer: ['lf1', 'Reihen- und Parallelschaltung'], thyristor: ['lf5', 'Dimmer'], triac: ['lf5', 'Dimmer'], 'ls-schalter': ['lf10', 'Leitungsdimensionierung'], sicherung: ['lf10', 'Leitungsdimensionierung'], rcd: ['lf2', 'Fehlerstromschutz (RCD)'], stern: ['lf10', 'Drehstrom und Lastverteilung'], dreieck: ['lf10', 'Drehstrom und Lastverteilung'], 'leiter-l': ['lf1', 'Leitungen und Steckverbinder'], 'leiter-n': ['lf1', 'Leitungen und Steckverbinder'], 'leiter-pe': ['lf1', 'Leitungen und Steckverbinder'], erdung: ['lf2', 'Schutzmaßnahmen'], masse: ['lf1', 'Audiosignale und Kabel'], verstaerker: ['lf1', 'Audiosignale und Kabel'], lautsprecher: ['lf8', 'Lautsprechersysteme und Lärmschutz'], mikrofon: ['lf8', 'Mikrofone und Funk'] },
    zeichen: `
widerstand | Widerstand | Leeres Rechteck in der Leitung | Begrenzt den Strom. R = U / I. | sicherung potentiometer spule
potentiometer | Einstellbarer Widerstand | Rechteck mit schrägem Pfeil | Zum Beispiel als Regler. | widerstand kondensator sicherung
kondensator | Kondensator | Zwei gleiche parallele Striche quer zur Leitung | Speichert elektrische Ladung. | batterie elko spule
elko | Elektrolytkondensator (gepolt) | Ein leeres und ein volles schmales Rechteck mit Plus | Polung beachten, sonst kann er platzen. | kondensator batterie diode
spule | Spule (Induktivität) | Reihe von Bögen in der Leitung | Baut ein Magnetfeld auf, zum Beispiel als Drossel im Dimmer. | trafo widerstand kondensator
trafo | Transformator | Zwei Reihen von Bögen mit Strich dazwischen | Ändert Wechselspannungen und trennt Stromkreise galvanisch. | spule kondensator generator
diode | Diode | Dreieck gegen einen Strich | Lässt den Strom nur in Pfeilrichtung durch. | led thyristor transistor
led | Leuchtdiode (LED) | Dreieck gegen einen Strich, zwei Pfeile nach außen | Die Pfeile stehen für das abgegebene Licht. | diode lampe thyristor
thyristor | Thyristor | Dreieck gegen einen Strich mit schrägem Zusatzanschluss | Schaltet erst durch, wenn das Gate einen Impuls bekommt. Zwei davon stecken in vielen Dimmern. | diode triac transistor
triac | Triac | Zwei gegenläufige Dreiecke mit schrägem Zusatzanschluss | Wie zwei gegenparallele Thyristoren, für kleine Dimmer mit Phasenanschnitt. | thyristor transistor led
transistor | Transistor (NPN) | Kreis mit drei Anschlüssen, Pfeil zeigt nach außen | Schaltet oder verstärkt mit einem kleinen Basisstrom. | thyristor triac verstaerker
batterie | Batterie (galvanische Zelle) | Ein langer dünner und ein kurzer dicker Strich quer zur Leitung | Der lange Strich ist der Pluspol. | kondensator elko spannungsquelle
spannungsquelle | Ideale Spannungsquelle | Kreis, die Leitung läuft durch | Liefert unabhängig vom Strom dieselbe Spannung. | wechselquelle batterie lampe
wechselquelle | Wechselspannungsquelle | Kreis mit Wellenlinie | Zum Beispiel das Netz oder ein Signalgenerator. | spannungsquelle generator motor
lampe | Lampe | Kreis mit Kreuz | Verbraucher, der Licht macht. | led motor voltmeter
motor | Motor | Kreis mit M | Zum Beispiel der Antrieb im Kettenzug. | generator amperemeter voltmeter
generator | Generator | Kreis mit G | Macht aus Bewegung Strom, etwa im Stromerzeuger. | motor voltmeter wechselquelle
voltmeter | Spannungsmesser (Voltmeter) | Kreis mit V | Wird parallel zum Verbraucher angeschlossen. | amperemeter generator motor
amperemeter | Strommesser (Amperemeter) | Kreis mit A | Wird in Reihe in den Stromkreis geschaltet. | voltmeter motor generator
schliesser | Schließer | Schräger Hebel, der den oberen Anschluss nicht berührt | Kontakt ist in Ruhe offen und schließt beim Betätigen (NO). | oeffner wechsler taster
oeffner | Öffner | Schräger Hebel, der an einem Winkel anliegt | Kontakt ist in Ruhe geschlossen und öffnet beim Betätigen (NC), etwa im Not-Halt. | schliesser wechsler taster
wechsler | Wechsler (Umschaltkontakt) | Ein Hebel zwischen zwei oberen Anschlüssen | Schaltet zwischen zwei Stromwegen um. | schliesser oeffner taster
taster | Handbetätigter Schließer (Taster) | Schräger Hebel mit gezeichneter Betätigung links | Schließt nur, solange jemand drückt. | schliesser oeffner wechsler
sicherung | Schmelzsicherung | Rechteck, durch das die Leitung läuft | Der Draht schmilzt bei zu hohem Strom. | widerstand ls-schalter potentiometer
ls-schalter | Leitungsschutzschalter | Kontakt mit Kreuz, daneben zwei Auslöser | Löst thermisch bei Überlast und magnetisch bei Kurzschluss aus. | rcd sicherung schliesser
rcd | Fehlerstrom-Schutzschalter (RCD) | Kontakt mit Kreuz, Ring um die Leitung und Kasten mit IΔ | Der Ring ist der Summenstromwandler. Er vergleicht hin- und rückfließenden Strom. | ls-schalter sicherung wechsler
erdung | Erdung | Senkrechter Strich auf drei kürzer werdenden Strichen | Verbindung mit dem Erdreich. | masse stern verbindung
masse | Masse (Gehäuse) | Waagerechter Strich mit drei schrägen Strichen darunter | Gemeinsamer Bezugspunkt, zum Beispiel das Gerätechassis. | erdung stern kreuzung
verbindung | Leitungen verbunden | Zwei sich kreuzende Linien mit Punkt | Der Punkt zeigt die leitende Verbindung. | kreuzung erdung stern
kreuzung | Leitungen kreuzen sich ohne Verbindung | Zwei sich kreuzende Linien ohne Punkt | Kein Punkt heißt: kein Kontakt. | verbindung masse dreieck
verstaerker | Verstärker | Großes Dreieck, das nach rechts zeigt | Der Eingang liegt links, der Ausgang an der Spitze. | lautsprecher diode mikrofon
lautsprecher | Lautsprecher | Rechteck mit Trichter | Macht aus dem Signal Schall. | mikrofon verstaerker motor
mikrofon | Mikrofon | Kreis mit langem Strich an der Seite | Macht aus Schall ein Signal. Der Strich steht für die Membran. | lautsprecher verstaerker lampe
stern | Sternschaltung | Drei Linien, die sich in einem Punkt treffen | Jeder Strang liegt an 230 V zwischen Außenleiter und Sternpunkt. | dreieck erdung verbindung
dreieck | Dreieckschaltung | Leeres Dreieck | Jeder Strang liegt an 400 V zwischen zwei Außenleitern. | stern verstaerker kreuzung
leiter-l | Außenleiter (L) im einpoligen Plan | Leitung mit einfachem Schrägstrich | Drei einfache Schrägstriche stehen für L1, L2 und L3. | leiter-n leiter-pe kreuzung
leiter-n | Neutralleiter (N) im einpoligen Plan | Leitung mit Schrägstrich und Punkt am Ende | Merkhilfe: Punkt für Neutralleiter. | leiter-pe leiter-l verbindung
leiter-pe | Schutzleiter (PE) im einpoligen Plan | Leitung mit Schrägstrich und Querstrich am Ende | Merkhilfe: Der Querstrich erinnert an ein T. | leiter-n leiter-l erdung`,
  },
  {
    id: 'installationsplan', titel: 'Symbole im Installationsplan', einzahl: 'Symbol im Installationsplan', fach: 'elektro', thema: ['lf10', 'Leitungsdimensionierung'],
    text: 'Im Installationsplan stehen vereinfachte Symbole im Grundriss. Er zeigt, wo Steckdosen, Schalter und Leuchten sitzen, aber nicht, wie die Adern verdrahtet sind.',
    quelle: 'DIN EN 60617-11 (Installationspläne)',
    zeichen: `
steckdose | Steckdose ohne Schutzkontakt | Halbkreis mit Strich | Allgemeines Zeichen für eine Steckdose. | schuko leuchte abzweigdose
schuko | Schutzkontaktsteckdose | Halbkreis mit Strich und Querbalken | Der Querbalken steht für den Schutzkontakt. | steckdose schuko-3fach verteiler
schuko-3fach | Schutzkontaktsteckdose, dreifach | Halbkreis mit Querbalken und Ziffer 3 | Die Zahl nennt, wie viele Steckdosen nebeneinander sitzen. | schuko steckdose verteiler
leuchte | Leuchte | Kreuz aus zwei Linien | Anschluss für eine Leuchte. | abzweigdose tasterplan kreuzschalter
ausschalter | Ausschalter | Kreis mit einem Hebel | Schaltet eine Leuchte von einer Stelle aus. | serienschalter wechselschalter tasterplan
serienschalter | Serienschalter | Kreis mit zwei Hebeln auf derselben Seite | Schaltet zwei Leuchten getrennt von einer Stelle aus. | wechselschalter ausschalter kreuzschalter
wechselschalter | Wechselschalter | Kreis mit zwei Hebeln auf entgegengesetzten Seiten | Zwei davon schalten eine Leuchte von zwei Stellen aus. | serienschalter kreuzschalter ausschalter
kreuzschalter | Kreuzschalter | Kreis mit vier Hebeln | Sitzt zwischen zwei Wechselschaltern, für drei und mehr Schaltstellen. | wechselschalter serienschalter leuchte
tasterplan | Taster | Kleiner Kreis in einem größeren Kreis | Steuert zum Beispiel ein Stromstoßrelais. | ausschalter abzweigdose leuchte
abzweigdose | Abzweigdose | Punkt, von dem drei Leitungen abgehen | Hier verzweigt sich die Leitung. | verteiler leuchte tasterplan
verteiler | Verteiler | Rechteck, schräg zur Hälfte gefüllt | Hier sitzen Sicherungen und RCD. | abzweigdose schuko steckdose`,
  },
  {
    id: 'versandsymbole', titel: 'Symbole auf Kisten und Cases', einzahl: 'Versandsymbol', fach: 'montage', thema: ['lf4', 'Lagern und Verladen'],
    text: 'Handhabungssymbole auf Verpackungen zeigen, wie man das Packstück heben, stapeln und lagern darf. Sie sind weltweit gleich und kommen ohne Text aus.',
    quelle: 'DIN EN ISO 780 (Symbole für Handhabung und Lagerung)',
    zeichen: `
oben | Oben | Zwei Pfeile nach oben über einem Strich | Die Kiste muss so stehen, dass die Pfeile nach oben zeigen. | stapeln schwerpunkt anschlagen
zerbrechlich | Zerbrechlich | Glas mit Sprung | Vorsichtig bewegen, nicht werfen. | naesse stapeln handhaken
naesse | Vor Nässe schützen | Regenschirm mit Tropfen | Trocken lagern und bei Regen abdecken. | sonne temperatur zerbrechlich
sonne | Vor Hitze und Sonne schützen | Sonne über einem Dach, darunter eine Kiste | Nicht in der Sonne stehen lassen. | naesse temperatur oben
schwerpunkt | Schwerpunkt | Kreis mit gefüllten Vierteln und Fadenkreuz | Wichtig fürs Anschlagen und für die Verladung mit dem Stapler. | anschlagen oben stapelgrenze
anschlagen | Hier anschlagen | Kettenglieder | An diesen Stellen Seile oder Ketten zum Heben ansetzen. | schwerpunkt handhaken stechkarre
handhaken | Keine Handhaken verwenden | Durchgestrichener Haken | Haken würden die Verpackung und den Inhalt beschädigen. | anschlagen stechkarre stapeln
stapeln | Nicht stapeln | Zwei Kisten übereinander, die obere durchgestrichen | Nichts darauf abstellen. | stapelgrenze oben zerbrechlich
stapelgrenze | Stapelbegrenzung | Kisten übereinander mit Pfeil und Buchstabe n | Höchstens n gleiche Packstücke übereinander. | stapeln schwerpunkt oben
stechkarre | Stechkarre hier nicht ansetzen | Durchgestrichene Karre mit Kiste | Auf dieser Seite keine Sackkarre ansetzen. | handhaken anschlagen stapeln
temperatur | Zulässiger Temperaturbereich | Thermometer mit zwei Grenzen | Nur zwischen den angegebenen Temperaturen lagern und transportieren. | sonne naesse stapelgrenze`,
  },
  {
    id: 'handzeichen', titel: 'Handzeichen zum Einweisen', einzahl: 'Handzeichen', fach: 'montage', thema: ['lf7', 'Kettenzüge'],
    text: 'Mit Handzeichen weist eine Person Kran, Kettenzug, Stapler oder Lkw ein. Es gibt genau eine einweisende Person, und wer steuert, muss sie immer sehen. Die Bilder zeigen die einweisende Person von vorn: Ihr rechter Arm ist links im Bild. Blaue Pfeile stehen für die Bewegung.',
    quelle: 'ASR A1.3 Anhang 2 (Handzeichen)',
    themenJe: { abfahren: ['lf4', 'Lagern und Verladen'], herkommen: ['lf4', 'Lagern und Verladen'], entfernen: ['lf4', 'Lagern und Verladen'], rechts: ['lf4', 'Lagern und Verladen'], links: ['lf4', 'Lagern und Verladen'], abstand: ['lf4', 'Lagern und Verladen'] },
    zeichen: `
achtung | Achtung, Anfang, Vorsicht | Rechter Arm ruhig nach oben gestreckt | Handfläche nach vorn. Kündigt an, dass gleich ein Zeichen kommt. | heben abfahren halt
halt | Halt, Unterbrechung | Beide Arme ruhig waagerecht zur Seite | Handflächen nach vorn. Die Bewegung nicht weiter ausführen. | halt-gefahr achtung langsam
halt-gefahr | Halt, Gefahr | Beide Arme waagerecht, abwechselnd angewinkelt und gestreckt | Sofort anhalten. | halt abstand entfernen
heben | Heben, Auf | Rechter Arm nach oben mit kreisender Bewegung | Handfläche nach vorn, langsam kreisen. | senken abfahren achtung
senken | Senken, Ab | Rechter Arm nach unten mit kreisender Bewegung | Handfläche nach innen, langsam kreisen. | heben langsam rechts
langsam | Langsam | Rechter Arm waagerecht, auf und ab bewegt | Handfläche nach unten. | senken halt rechts
abfahren | Abfahren | Rechter Arm nach oben, seitlich hin und her bewegt | Handfläche nach vorn. | achtung heben entfernen
herkommen | Herkommen | Beide Arme gebeugt, Unterarme winken zum Körper | Handflächen nach innen. | entfernen abstand halt-gefahr
entfernen | Entfernen | Beide Arme gebeugt, Unterarme winken vom Körper weg | Handflächen nach außen. | herkommen abstand abfahren
rechts | Rechts fahren (vom Einweiser aus gesehen) | Rechter Arm waagerecht angewinkelt, seitlich hin und her bewegt | Im Bild ist das links, weil du die Person von vorn siehst. | links langsam abfahren
links | Links fahren (vom Einweiser aus gesehen) | Linker Arm waagerecht angewinkelt, seitlich hin und her bewegt | Im Bild ist das rechts, weil du die Person von vorn siehst. | rechts langsam entfernen
abstand | Abstand verringert sich | Beide Handflächen parallel, nähern sich an | Die Hände zeigen, wie viel Platz noch bleibt. | herkommen halt-gefahr entfernen`,
  },
  {
    id: 'geruest-piktogramme', titel: 'Piktogramme am Fahrgerüst', einzahl: 'Piktogramm am Fahrgerüst', fach: 'montage', thema: ['lf4', 'Leitern und Arbeiten in der Höhe'],
    text: 'Am Fahrgerüst kleben Piktogramme mit den wichtigsten Regeln. Die Zeichnungen hier sind vereinfacht, beim Hersteller sehen sie etwas anders aus. Vor jeder Nutzung gilt die Aufbau- und Verwendungsanleitung des Herstellers.\n\nRot durchgekreuzt heißt: verboten.',
    quelle: 'Arbeitsblatt Piktogramme Fahrgerüst F 707; DIN EN 1004',
    zeichen: `
geruest-anleitung | Vor Aufbau und Benutzung die Anleitung lesen | Aufgeschlagenes Buch | Die Aufbau- und Verwendungsanleitung muss am Gerüst verfügbar sein. | geruest-zwei geruest-wind geruest-leiter
geruest-zwei | Aufbau nur mit mindestens zwei Personen | Gerüst mit einer Person auf jeder Seite | Allein aufbauen ist verboten. | geruest-anleitung geruest-verfahren geruest-aussen
geruest-wind | Nur bis 12 m/s Windgeschwindigkeit benutzen | Gerüst mit Windlinien und 12 m/s | Das ist etwa Windstärke 6. Danach Arbeit einstellen und Gerüst gegen Umkippen sichern. | geruest-gefaelle-fahren geruest-seitenlast geruest-anleitung
geruest-gefaelle-fahren | Beim Verfahren höchstens 3 % Gefälle | Leeres Gerüst auf schräger Linie mit Pfeil und 3 % | Danach die Rollen mit den Bremshebeln feststellen. | geruest-gefaelle-arbeiten geruest-verfahren geruest-wind
geruest-gefaelle-arbeiten | Beim Arbeiten höchstens 1 % Gefälle | Person auf dem Gerüst auf schräger Linie mit 1 % | Die Rollen müssen festgestellt sein. | geruest-gefaelle-fahren geruest-verfahren geruest-seitenlast
geruest-aussen | Nicht von außen aufsteigen | Person klettert außen am Gerüst, durchgekreuzt | Nur innen aufsteigen, sonst kann das Gerüst kippen. | geruest-springen geruest-leiter geruest-verfahren
geruest-springen | Nicht auf den Belag springen | Person im Sprung über dem Gerüst, durchgekreuzt | Der Belag kann brechen, und das Gerüst kann kippen. | geruest-aussen geruest-leiter geruest-ueberbruecken
geruest-ueberbruecken | Gerüste nicht untereinander oder mit Gebäuden überbauen | Zwei Gerüste mit Brett dazwischen, durchgekreuzt | Der Übergang ist nicht gesichert und die Gerüste können wegrollen. | geruest-kran geruest-seitenlast geruest-springen
geruest-verfahren | Nicht verfahren, solange Personen oder lose Teile oben sind | Person auf dem fahrenden Gerüst, durchgekreuzt | Vorher absteigen und lose Teile sichern. | geruest-gefaelle-fahren geruest-aussen geruest-kran
geruest-leiter | Standhöhe nicht mit Leitern oder Kisten vergrößern | Leiter auf der Plattform, durchgekreuzt | Reicht die Höhe nicht, das Gerüst nach Anleitung höher bauen. | geruest-aussen geruest-springen geruest-ueberbruecken
geruest-seitenlast | Keine Lasten anbringen, die das Gerüst kippen können | Last an einem Ausleger neben dem Gerüst, durchgekreuzt | Auch starkes seitliches Drücken, etwa beim Bohren, kann das Gerüst kippen. | geruest-kran geruest-ueberbruecken geruest-verfahren
geruest-kran | Gerüst nicht anhängen und anheben | Gerüst am Haken, durchgekreuzt | Zum Umsetzen fahren oder abbauen. | geruest-seitenlast geruest-verfahren geruest-ueberbruecken`,
  },
  {
    id: 'brandklassen-piktogramme', titel: 'Piktogramme der Brandklassen', einzahl: 'Piktogramm', fach: 'planorg', thema: ['lf3', 'Brandschutz'],
    text: 'Auf jedem Feuerlöscher steht, für welche Brandklassen er geeignet ist: ein Buchstabe und ein Piktogramm. Hier fehlt der Buchstabe, damit du dir das Bild merkst.',
    quelle: 'DIN EN 2 (Brandklassen); DIN EN 3-7',
    zeichen: `
brand-a | Brandklasse A: feste, meist glutbildende Stoffe | Brennende Holzscheite | Holz, Papier, Molton. | brand-b brand-d brand-f
brand-b | Brandklasse B: flüssige oder flüssig werdende Stoffe | Kanister mit brennender Pfütze | Benzin, Lacke, schmelzende Kunststoffe. | brand-c brand-f brand-a
brand-c | Brandklasse C: Gase | Gasflasche mit Brenner | Propan und Erdgas. Zuerst die Gaszufuhr schließen. | brand-b brand-d brand-a
brand-d | Brandklasse D: Metalle | Brennende Späne neben einem Zahnrad | Aluminium- und Magnesiumspäne. Nie mit Wasser löschen. | brand-a brand-c brand-f
brand-f | Brandklasse F: Speiseöle und Speisefette | Brennende Pfanne | Fritteuse im Catering. Nie mit Wasser löschen, sonst gibt es eine Fettexplosion. | brand-b brand-a brand-d`,
  },
  {
    id: 'richtcharakteristiken', titel: 'Symbole der Richtcharakteristik', einzahl: 'Polardiagramm', fach: 'ton', thema: ['lf8', 'Mikrofone und Funk'],
    text: 'Das Polardiagramm zeigt, aus welcher Richtung ein Mikrofon wie empfindlich ist. Oben ist vorn. Kleine Fassungen davon stehen als Symbol auf dem Mikrofon und seinem Umschalter.',
    quelle: 'Tontechnik-Grundlagen (Richtcharakteristik von Mikrofonen)',
    zeichen: `
kugel | Kugel | Kreis um die Mitte | Nimmt aus allen Richtungen gleich laut auf und hat keinen Nahbesprechungseffekt. | niere acht superniere
niere | Niere | Herzform, hinten eine Einkerbung | Unempfindlich genau von hinten. Der Monitor steht deshalb direkt hinter dem Mikrofon. | superniere hyperniere kugel
superniere | Superniere | Schmalere Herzform mit kleiner Keule hinten | Am unempfindlichsten bei etwa 126°. Monitore stehen schräg hinten. | niere acht kugel
hyperniere | Hyperniere | Schmale Form mit deutlicher Keule hinten | Noch enger als die Superniere, aber hinten empfindlicher. Am leisesten bei etwa 110°. | niere acht kugel
acht | Acht | Zwei gleich große Kreise vorn und hinten | Nimmt vorn und hinten gleich auf, die Seiten sind stumm. | kugel niere hyperniere`,
  },
];

const SVG = { ...NORM, ...EIGENE };
export const ZEICHEN = GRUPPEN.flatMap((g) =>
  g.zeichen
    .trim()
    .split('\n')
    .map((z) => {
      const [id, name, aussehen, info, aehnlich = ''] = z.split('|').map((x) => x.trim());
      const [lf, thema] = (g.themenJe && g.themenJe[id]) || g.thema;
      return { id, name, aussehen, info, aehnlich: aehnlich.split(' ').filter(Boolean), gruppe: g.id, lf, thema, svg: SVG[id] };
    }),
);
export const zeichenById = Object.fromEntries(ZEICHEN.map((z) => [z.id, z]));
export const zeichenInGruppe = (g) => ZEICHEN.filter((z) => z.gruppe === g);

// Kurznummer der Norm, z. B. „W012“ oder „GHS02“. Eigene Zeichen haben keine.
export const nummer = (z) => (/^[pwmef]\d{3}$/.test(z.id) ? z.id.toUpperCase() : /^d-[pw]\d{3}$/.test(z.id) ? z.id.toUpperCase() : '');

// Lexikon-Einträge: je Gruppe eine Tafel mit allen Zeichen
export const ZEICHEN_EINTRAEGE = GRUPPEN.map((g) => {
  const l = zeichenInGruppe(g.id);
  return {
    id: g.id,
    titel: g.titel,
    fach: g.fach,
    themen: [...new Set(l.map((z) => z.thema))],
    stichworte: [g.titel],
    text: g.text,
    zeichen: l.map((z) => z.id),
    siehe: SIEHE(g.id),
    quelle: g.quelle,
  };
});

function SIEHE(id) {
  const sicher = ['verbotszeichen', 'warnzeichen', 'gebotszeichen', 'rettungszeichen', 'brandschutzzeichen'];
  if (sicher.includes(id)) return ['sicherheitszeichen', ...sicher.filter((x) => x !== id)];
  return (
    {
      'ghs-piktogramme': ['gefahrzettel', 'warnzeichen'],
      gefahrzettel: ['ghs-piktogramme', 'ladungssicherung'],
      geraetesymbole: ['schutzklassen', 'ip-symbole', 'rcd'],
      'ip-symbole': ['ip-schutzarten', 'geraetesymbole'],
      schaltzeichen: ['installationsplan', 'reihe-parallel'],
      installationsplan: ['schaltzeichen', 'leitungsbezeichnung'],
      versandsymbole: ['ladungssicherung', 'gefahrzettel'],
      handzeichen: ['aufbau-begriffe', 'obermaschinerie'],
      'geruest-piktogramme': ['leitern', 'psa'],
      'brandklassen-piktogramme': ['brandklassen', 'feuerloescher', 'brandschutzzeichen'],
      richtcharakteristiken: ['richtcharakteristik'],
    }[id] || []
  );
}
