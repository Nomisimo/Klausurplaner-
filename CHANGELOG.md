# Changelog

## [Unveröffentlicht]

- Meine Daten: Unter Profil → Konto siehst du, was der Server zu deinem Konto gespeichert hat. Die vollständige Auskunft lässt sich herunterladen oder kopieren. Braucht Planer-Server 0.24.0.
- Konto löschen: Unter Profil → Konto kannst du dein Konto mit allen Daten selbst löschen, bestätigt mit deinem Passwort. Braucht Planer-Server 0.24.0.

## [0.27.1]

- Videos laden erst, wenn du sie antippst. Vorher erfährt YouTube oder Vimeo nichts von dir. Wer sie lieber gleich geladen haben will, schaltet das im Lernplan ein.
- Datenschutzerklärung: Der Link steht auf der Anmeldeseite und unter Profil → Einstellungen → Hilfe.
- Android-App: Lernstand und Anmeldung landen nicht mehr in der Google-Sicherung des Handys. Mit Server-Konto liegt der Lernstand weiter auf dem Server.
- Android-App aus Google Play: Sie verbindet sich nur noch verschlüsselt (https). Für einen Server im Heimnetz ohne https gibt es die APK von GitHub.

## [0.27.0]

- Neues Spiel „Wortwabe“: Aus 5 bis 8 Buchstaben bildest du möglichst viele Wörter, der Buchstabe in der Mitte muss immer dabei sein. In jeder Wabe steckt ein Fachbegriff aus dem Lexikon, der alle Buchstaben benutzt. Fachbegriffe geben Extrapunkte. Du tippst die Buchstaben an oder wischst darüber: abbiegen oder kurz bleiben wählt ein Feld, länger bleiben verdoppelt den Buchstaben, loslassen prüft das Wort. Allein spielst du ohne Zeit und steigst von der Aushilfe zum Meister auf, gegen Freunde habt ihr 3 Minuten für dieselben Buchstaben (braucht Planer-Server 0.23.0).
- Spiele: Fragen wiederholen sich viel seltener. Der Server merkt sich, welche Fragen du im Spiel schon hattest, und nimmt zuerst neue. Gegen andere Berufe stehen doppelt so viele zur Auswahl. Neu dabei sind vorhandene Verbinden-Aufgaben, je Paar als eine Frage, und kurze Aufgaben mit Ausgangslage. Braucht den nächsten Planer-Server.
- „Der Weg zur Show“ an einem Handy: Fragen aus den letzten Spielen kommen erst wieder, wenn andere dran waren.
- Fachwort raten und Wort des Tages: Jedes Wort hat jetzt eigene, verständliche Hinweise. Bisher stand dort ein Satz aus dem Lexikon, der oft gar nichts mit dem Wort zu tun hatte. Er steht von Anfang an da und bleibt bis zum letzten Versuch gleich. Am Ende steht, was das Wort bedeutet.
- Neue Spielrunden, Einladungen und Freundschaftsanfragen tauchen von selbst auf, ohne Neuladen: auf der Seite „Freunde“ nach höchstens etwa 5 Sekunden und sofort, wenn du in die App zurückkommst. Nur dieser Abschnitt aktualisiert sich, der Rest der Seite bleibt stehen. Der Punkt am Tab „Freunde“ erscheint auf allen anderen Seiten nach höchstens etwa 10 Sekunden.
- Android-App: Ein eigener Workflow „Google Play“ lädt eine Version in die Play Console, aber nur, wenn man ihn startet (README, Google Play). Die Fassung aus dem Play Store bekommt ihre Updates nur von dort.

## [0.26.0]

- Karten beantwortest du jetzt schriftlich, und die App bewertet sie mit derselben Bewertung wie offene Fragen. „Antwort zeigen“ und danach selbst entscheiden gibt es dort nicht mehr. Ist die Antwort nur ein Wert wie „6 dB“, vergleicht die App ihn direkt. Auch der Freitext auf Arbeitsblättern wird so bewertet.
- Am PC ist die App jetzt für den PC gebaut statt eine große Handy-App: links eine Leiste aus Glas, daneben Liste, Inhalt und Einzelheiten nebeneinander, mit kleineren Knöpfen und Zeilen. Am Handy ändert sich nichts.
- PC: Der Start zeigt links den Lernpfad und rechts die Tagesrunde, deine Woche, offene Spiele und die schwächsten Lernfelder.
- PC: Bei Themen und Lernfeldern klickst du dich durch, ohne die Seite zu wechseln. Rechts stehen Bild, Stand, Lexikon und Arbeitsblatt zum Thema.
- PC: In der Lernrunde steht die Frage mit Bild links, Antworten und Erklärung stehen rechts. Nichts verdeckt mehr die Aufgabe.
- PC: Im Lexikon bleibt die Liste stehen, der Eintrag öffnet sich groß daneben. Beim Üben lassen sich mehrere Lernfelder zusammen wählen. Spiele, Freunde und Bestenliste stehen auf einer Seite, die Statistik passt auf einen Blick.
- PC: Strg K (Mac: ⌘ K) sucht in Themen, Lexikon, Lernfeldern und Seiten. Dazu kommen Tasten: Enter startet, 1 bis 4 antwortet, T zeigt einen Tipp, W heißt „Weiß ich nicht“, G „Nur geraten“, M markiert, Pfeiltasten wechseln das Thema und / springt in die Lexikon-Suche.
- Neue Aufgabenart „Verbinden“: Links steht zum Beispiel H07RN-F, rechts die Bedeutung, und du ziehst einen Strich dazwischen oder tippst beides nacheinander an. Ob alles stimmt, prüft die App selbst. Die Inhalte stammen aus deinen Arbeitsblättern und dem bisherigen Aufgabenbestand. Die Art lässt sich beim freien Üben auswählen und kommt auch auf Arbeitsblättern und im PDF vor. Braucht Planer-Server 0.22.0.
- Ohne Antje-Modus sieht die Startseite jetzt aus wie mit: eine Karte mit Aufgaben, Serie und Tagen bis zur Prüfung, daneben ein Ring für das Tagesziel. Die Fächer haben eigene Symbole statt Buchstaben, und am Ende einer Runde zeigt ein Ring, wie viel richtig war.
- Keine Emojis mehr: Flamme, Stern, Pokal, Eiswürfel, Joker und alle anderen sind jetzt eigene, bunt gezeichnete Icons und sehen auf jedem Gerät gleich aus.
- Android-App: Sie sieht jetzt aus wie eine Android-App. Die Leiste unten sitzt fest am Rand, Titel stehen links neben dem Android-Pfeil, Schalter, Listen, Reiter und Rückfragen folgen Googles Material Design, und die Schrift ist die deines Handys. Farben je Bereich und Antje bleiben. Auf iPhone, PC und im Browser ändert sich nichts.
- Android-App: Die Zurück-Geste schließt jetzt das, was gerade offen ist: Fenster, Lernrunde, Spiel oder Unterseite. Von jedem Tab geht es zum Start, von dort aus der App. Bisher blieb eine Runde offen, und nur die Seite dahinter wechselte.
- Android-App: Beim Antippen läuft eine Welle vom Finger aus, und Fenster von unten lassen sich nach unten wegziehen.
- Lernpfad: Der Weg läuft in jedem Lernfeld anders, mit Bögen und Kehren in ungleichen Abständen. Die Stationen sitzen mal innen, mal außen, bei jedem Öffnen aber an derselben Stelle.
- Lernpfad: Neben dem Weg stehen je Lernfeld ein bis zwei kleine Szenen mit Antje, zum Beispiel beim Mikrofontest oder am Kettenzug.
- Lernpfad: Jedes Lernfeld beginnt wieder mit einer eigenen Karte mit Titel und Fortschritt, im selben Glas-Stil wie der Rest der App.
- Antje steht an der aktuellen Station ruhig da und hüpft nicht mehr.
- „Nur geraten“ ist jetzt ein richtiger Knopf neben „Weiter“ und zeigt, wann die Aufgabe dann wiederkommt.

## [0.25.0]

- Neue Oberfläche: ruhige Flächen ohne Rahmen, ein Farbverlauf je Bereich, runde Knöpfe und eine Leiste aus Glas. Flammen, Sterne, Antje und die bunten Symbole bleiben.
- Startseite: Aufgaben, Serie und Tage bis zur Prüfung stehen auf einer Karte mit Antje. Auf dem Lernpfad stehen die Namen neben den Punkten.
- Dein Profil öffnest du am Handy jetzt über das Bild oben rechts. Der Ring darum zeigt dein Level.
- Lernen: Fächer als Kacheln mit Antje. In einem Fach oder Lernfeld startet ein Tipp auf ein Thema gleich die Runde.
- Lernrunde: Die Erklärung steht nach der Antwort direkt im grünen oder roten Feld. Die Seite springt dabei nicht mehr nach unten.
- Freunde: Oben stehen alle mit ihrer Serie, darunter forderst du sie mit einem Tipp zum Blitzduell. Die Bestenliste hat ein Treppchen.
- Statistik: ein großer Ring, vier Prüfungsbereiche und die Linie bis zur Prüfung.
- Einstellungen: „Ohne Rechnen“, Antje und Töne schaltest du direkt in der Liste um.
- Die meisten Erklärtexte in der Bedienung sind weg oder kürzer. An den Aufgaben hat sich nichts geändert.
- Videos von YouTube und Vimeo stehen im Lexikon und auf der Einführungskarte gleich als Player da. Abgespielt wird erst, wenn du auf Abspielen tippst. Der Player lädt dafür schon beim Anzeigen etwas von YouTube oder Vimeo.
- Mit mobilen Daten oder im Datensparmodus lädt nichts vor, dann steht dort ein großer Abspielknopf. Android erkennt das selbst. iPhone und iPad verraten die Verbindung nicht und zeigen immer den Knopf. Unter Einstellungen → Lernplan lässt sich das Vorladen für ein Gerät immer einschalten.
- Die App öffnet schneller, vor allem auf dem iPhone. Aufgaben und Lernstand liegen jetzt auf dem Gerät und sind sofort da. Im Hintergrund fragt die App den Server und lädt nur, was sich geändert hat. Bisher kam bei jedem Öffnen alles neu. Mit dem nächsten Planer-Server gilt das auch für die Web-App selbst.
- Ohne Netz startet die App wieder mit allen Aufgaben. Für den bisherigen Speicher im Browser waren sie zu groß geworden.
- Was du kurz vor dem Schließen oder ohne Netz gelernt hast, kommt beim nächsten Öffnen an. Hat inzwischen ein anderes Gerät Serie, XP oder Einstellungen geändert, bleibt das erhalten.
- Gibt es eine neue Version der Web-App, steht oben ein Hinweis mit „Neu laden“. Beim nächsten Öffnen gilt sie von selbst.
- Das Startbild mit Antje bleibt mindestens 0,6 statt 1,2 Sekunden stehen.
- Neues Spiel „Der Weg zur Show“: ein Brettspiel in 3D für 2 bis 6 Personen, zusammen an einem Handy oder gegen Freunde, jeder am eigenen Gerät und wann er Zeit hat (braucht Planer-Server 0.21.0). Ihr würfelt und zieht vom Lager über Aufbau und Soundcheck bis auf die Bühne. Eine richtige Antwort bringt zwei Felder, Leitern kürzen ab, am Kabel rutscht ihr zurück, dazu kommen Pannen und Kaffeepausen. Die Fragen stammen aus dem Aufgabenbestand und passen möglichst zum Bereich auf dem Brett. Lernt ihr verschiedene Berufe, wählt ihr den Beruf je Person. Ein angefangenes Spiel bleibt auf dem Gerät gespeichert.
- Minispiele: Jedes Spiel hat jetzt eine eigene Farbe und eine Bühne im Hintergrund, mit Scheinwerfern, die langsam schwenken.
- Minispiele: Vor einem Spiel steht ihr euch mit euren Profilbildern gegenüber, dann zählt es 3, 2, 1 herunter. Tippen überspringt. Wie deine Freunde ihre Antje gestaltet haben, zeigt es ab Planer-Server 0.21.0.
- Minispiele: Punkte fliegen hoch, ab drei richtigen Antworten am Stück wird die Serie gefeiert, und in den letzten fünf Sekunden zählt die Uhr groß mit. Im Antje-Modus jubelt oder tröstet Antje.
- Karriereleiter: Antje klettert eine richtige Leiter hoch und rutscht bei einem Fehler auf die letzte sichere Sprosse.
- Fachwort raten: Die Buchstaben drehen sich nacheinander um. Außerdem ist der Tipp keine Zwischenüberschrift mehr.
- Wer auf dem Gerät weniger Bewegung eingestellt hat, spielt ohne Countdown und Animationen.
- Tabu: Es kommen nur noch Begriffe, die sich gut erklären lassen. Sperrige Titel wie „Reihen- und Parallelschaltung“, Normen und Abkürzungen sind raus, dafür gibt es 165 ausgesuchte Begriffe aus dem Lexikon.
- Tabu: Auf jeder Karte steht groß, ob du den Begriff als Pantomime zeigst oder mit Synonymen erklärst. Bei Pantomime gibt es keine verbotenen Wörter, weil du gar nicht sprichst.
- Minispiele: Die Endbildschirme stehen auf dem Handy jetzt mittig statt am oberen Rand, auch der Zwischenstand im Blitzduell.
- Minispiele: Der Endbildschirm aktualisiert sich von selbst, sobald andere fertig sind. Du siehst also ohne Schließen, ob du gewonnen hast, und im Blitzduell, wann du wieder dran bist. Gilt auch für Tages-Challenge und Wort des Tages.
- Live-Quiz: Beim Erstellen stellst du 5 bis 50 Fragen ein, bisher waren es immer 10. Zur Wahl steht nur, was es zum Thema wirklich gibt, und jetzt auch kleinere Lernfelder ab 5 Fragen. Im Warteraum sehen alle, wie viele Fragen kommen. Braucht Planer-Server 0.21.0.
- Live-Quiz: Am Ende kommt ein Siegertreppchen. Platz 3, 2 und 1 erscheinen nacheinander mit ihrer Antje, danach die ganze Rangliste. Tippen überspringt. Wie deine Freunde ihre Antje gestaltet haben, zeigt es ab Planer-Server 0.21.0. Gleich viele Punkte ergeben denselben Platz.
- Live-Quiz: „Nochmal spielen“ am Ende öffnet gleich die nächste Runde mit denselben Einstellungen und neuen Fragen. Die anderen sehen, dass jemand wartet, und kommen mit demselben Knopf dazu. Braucht Planer-Server 0.21.0.
- Live-Quiz: Auch Lernfelder aus anderen Berufen gehen jetzt. Wer das Lernfeld nicht hat, bekommt vorher eine Warnung und kann trotzdem mitspielen. Braucht Planer-Server 0.21.0.

## [0.24.0]

- Schatztruhe: Tippst du am Ende auf eine Sammelkarte, öffnet sie sich wieder über dem ganzen Bildschirm. Bisher rutschte sie unter den Knopf „Einsammeln“ und hatte beim Kippen einen schwarzen Kasten um sich.
- „Formel zeigen“ steht jetzt auch beim Umwandeln von Dezimal-, Binär- und Hexadezimalzahlen. Dafür gibt es den neuen Eintrag „Binär- und Hexadezimalzahlen“ in der Formelsammlung (Buchseite 14) mit Stellenwerten und Rechenbeispiel.
- Seitenzahl und Knopf gibt es auch bei offenen Fragen, in denen du rechnen musst, zum Beispiel zum Projektionsabstand, und bei 51 weiteren Rechnungen aus Bild und Ton (Pegel, Brennweite, Datenmenge). Der Eintrag „Linsengleichung“ hat dafür die Näherung für Kameras.
- Statistik: Die Linie bis zur Prüfung ist wieder da, jetzt mit Datum, Prozent und beschriftetem Ziel. Antippen zeigt, wie viel an einem Tag saß.
- App-Symbol je Beruf: Bild und Ton hat ein eigenes, Antje mit Kopfhörern auf Violett. Veranstaltungstechnik behält das bisherige. Es wechselt im Browser-Tab, in der PC-App (Fenster und Taskleiste, am Mac im Dock, solange die App läuft) und in der Android-App, sobald du sie verlässt. Für die installierte Web-App unter Android und am PC braucht es Planer-Server 0.20.0.
- Die Einrichtung hat im Browser einen letzten Schritt: Am iPhone zeigt sie, wie der Planer mit dem Symbol deines Berufs auf den Home-Bildschirm kommt, unter Android bietet sie die App (APK) zum Laden an. Der gleiche Hinweis in der Rundführung entfällt dafür beim ersten Mal.
- iPhone und iPad: iOS übernimmt das Symbol nur beim Hinzufügen zum Home-Bildschirm. Wie du das neue bekommst, steht unter Meine Einstellungen → Beruf.
- Videos von YouTube und Vimeo laufen jetzt direkt in der App, im Lexikon und im Moodle-Tab. Der Player lädt erst beim Antippen, vorher geht keine Anfrage an YouTube. Daneben steht immer der Link zum Video im Browser. Die ARD-Mediathek, die lokal geöffnete HTML-Datei und die Claude-Seite öffnen Videos weiter im Browser.
- Videodateien aus der Schul-Moodle (MP4, MOV) laufen mit dem verbundenen Moodle-Konto ebenfalls in der App, im Moodle-Tab, im Lexikon und auf der Einführungskarte. Sie werden vor dem Abspielen ganz geladen.
- Lexikon: 133 weitere Videos aus dem Netz, auch englische. Fast jeder Eintrag hat jetzt eins, auch für Bild und Ton.
- Einführungskarte: Gibt es zum Thema Videos, stehen sie direkt unter dem Titel.
- Mehr Videos aus den Moodle-Kursen im Lexikon, erstmals auch für Bild und Ton (16 Einträge).

## [0.23.0]

- Spiele zwischen Berufen: Freunde aus Veranstaltungstechnik und Bild und Ton können jetzt gegeneinander spielen. Im Blitzduell, in der K.-o.-Runde und im Live-Quiz bekommen alle dieselben Fragen, nur aus Technik, die beide lernen (Ton, Licht, Kamera und Video, Netzwerk, Elektrotechnik). Bei Letzter im Rennen, Stimmt das? und Karriereleiter kommen die Fragen aus dem eigenen Beruf und sind für alle gleich schwer. Beim Fachwort raten kommt das Wort aus einem gemeinsamen Fach. Braucht Planer-Server 0.19.0.
- Live-Quiz: Neben den Lernfeldern kannst du ein gemeinsames Thema wie Ton oder Licht wählen. Mit „Alle Themen“ stellt sich das Quiz beim Start darauf ein, wer mitspielt.
- Tabu: Mit dem Schalter „Nur Technik, die beide Berufe lernen“ kommen nur Begriffe aus gemeinsamen Fächern.
- Falsch beantwortete Fragen aus einem anderen Beruf landen nicht in deiner Tagesrunde.

## [0.22.1]

- Lexikon-Datei hochladen (Admins): „Einträge ergänzen“ nimmt neue Einträge dazu und lässt alle anderen stehen, auch die anderer Berufe. Bisher ersetzte eine Datei immer alle Server-Fassungen. Das geht weiter über „Alle ersetzen“.

## [0.22.0]

- Bild und Ton hat eigene Sammelkarten: 12 neue mit Merkhilfe und Quelle, mindestens eine je Lernfeld, dazu XLR-Belegung, Stereo-Stecker und Delay-Line aus der Veranstaltungstechnik. Sammelheft und Truhen zeigen nur noch Karten des gewählten Berufs. Wer den Beruf wechselt, behält gesammelte Karten.
- 11 neue Antje-Bilder für Bild und Ton, unter anderem mit Tonangel, Filmklappe, in der Bildregie und vor dem Greenscreen.
- Kleidung je Beruf für die eigene Antje: Bild und Ton sammelt Kamera, Kopfhörer, Tonangel, Filmklappe und Regie-Kappe, Veranstaltungstechnik wie bisher Schutzhelm, Warnweste, VDE-Handschuhe und Klettergurt. Friesennerz, Sonnenbrille, Doktorhut und Krone gibt es für beide. Wer den Beruf wechselt, behält alles Gesammelte und kann es weiter anziehen.
- Aufgaben-Datei importieren: Vor dem Einreichen steht jetzt da, wie viele Aufgaben zu welchem Beruf gehen. Fehlt bei einer Aufgabe für Bild und Ton das „but“ vor dem Lernfeld, fällt das sofort auf.
- Moodle-Links hochladen (Admins): Per Haken wählst du, für welche Berufe die `moodle-links.json` gilt, auch für mehrere zugleich. Voreingestellt ist dein eigener Beruf.

## [0.21.0]

- Die App kann jetzt mehr als einen Beruf: Neben der Fachkraft für Veranstaltungstechnik gibt es Mediengestalter/in Bild und Ton mit eigenen Lernfeldern, Themen, Fächern und Prüfungsansicht. Gewählt wird beim ersten Start oder unter Meine Einstellungen → Beruf. Beim Wechseln bleibt der Lernstand erhalten, XP und Serie laufen weiter, Prüfungstag und Einstufung merkt sich die App je Beruf. Braucht Planer-Server 0.18.0. Für alle, die Veranstaltungstechnik lernen, ändert sich nichts.
- Bild und Ton ist noch leer und deshalb verborgen. Admins sehen es als Vorschau und öffnen es später für alle: Server-Einstellungen → Berufe. Die Verwaltung (Aufgaben, Moodle-Katalog) zeigt immer den Beruf, den du gerade gewählt hast. Rechenwege und Formelsammlung gibt es dort noch nicht, das Lexikon zeigt nur passende Fächer.
- Freunde können verschiedene Berufe lernen. Spiele, Live-Quiz und Tages-Challenge gehen nur im selben Beruf.
- Rechenaufgaben zeigen immer die Seite in der Formelsammlung, daneben steht der Knopf „Formel zeigen“. Er öffnet den Eintrag mit Schaubild, Formel und Zeichen, ohne die Aufgabe zu verlassen. Das gilt beim Lernen und in den Rechenwegen. Wie bisher zählt eine Aufgabe nicht für „sicher“, wenn du die Formel vor der Antwort öffnest.
- Arbeitsblätter: Seitenzahl und Knopf stehen jetzt auch dort, beim Ausfüllen in der App und in der Auswertung. Gedruckt und im PDF steht die Seite unter der Aufgabe, bei der Lösung dazu der Name der Formel. Formeln, die nicht im Buch stehen, haben keine Seitenzahl.
- „Tagesziel geschafft“ steht nur noch da, wenn der Tag auch zur Serie zählt: ab 50 XP oder mit fertiger Tagesrunde. Bisher stand es schon da, sobald keine Tagesaufgaben übrig waren, auch bei 10 von 50 XP und ohne verlängerte Serie. Startseite, XP-Ring, Serie und Truhen richten sich jetzt nach derselben Regel.
- Mit der letzten Tagesaufgabe zählt der Tag sofort zur Serie, egal in welcher Runde du sie machst und auch, wenn du die App danach gleich schließt. Brichst du die Tagesrunde vorher ab, zählt er erst ab 50 XP. Bisher reichte dafür eine einzige Aufgabe.

## [0.20.0]

- Neue Rolle Super-Admin, braucht Planer-Server 0.17.0. Beim Update des Servers werden alle bisherigen Admins Super-Admin, danach vergibt ein Super-Admin die Rolle unter Benutzer verwalten. Sicherungen und eigene App-Fassungen hochladen dürfen nur noch Super-Admins.
- Alle Nutzer (Super-Admins): je Konto Aufgaben, Erfolgsquote, Lernzeit, Serie, Level, vergebene Sterne, Lerntage und angemeldete Geräte mit App-Version. Einzelne Antworten stehen dort nicht. Ein Hinweis darauf steht bei allen unter Profil → Konto.
- Nutzung der App (Super-Admins): Lernzeit, Aufgaben, Erfolgsquote, aktive Personen, neu gewichtete Aufgaben und die schwächsten Lernfelder für heute, 7 und 30 Tage, ohne Namen. Zahlen gibt es erst, wenn mindestens drei Personen gelernt haben.
- Die App misst jetzt die Lernzeit beim Beantworten von Aufgaben, höchstens zehn Minuten je Aufgabe. Für die Zeit davor gibt es keine Werte.
- Ein eingetragenes Arbeitsblatt löscht nicht mehr, wie oft man an dem Tag „Weiß ich nicht“ getippt hat.
- Formelsammlung ausgebaut: 135 Einträge in elf Gruppen, von Pythagoras bis Neutralleiterstrom, mit Suche. Tippst du einen Eintrag an, siehst du Schaubild, Formel, Bedeutung der Zeichen und einen kurzen Hinweis. Von dort geht es zum Lexikon, zum Rechenweg und, wo es das schon gab, zu fünf Übungsaufgaben. Alle Rechenwege stehen jetzt beim passenden Thema.
- 69 neue Schaubilder, für die App gezeichnet: unter anderem Auflagerkräfte, Kippen, Anschlagarten, Biegeträger, Rollen, Stern und Dreieck, Spannungsfall, Netzsysteme, LS-Kennlinie, Linse, Farbmischung und Abstandsgesetz.
- Die Buchseiten sind schon eingetragen (Grossigk/Krienelke, 7. Auflage) und stehen auch bei Aufgaben und Rechenwegen. Deine eigenen Seitenzahlen gehen weiter vor.
- Lexikon: 19 Einträge zeigen jetzt dieselben Schaubilder wie die Formelsammlung, zum Beispiel Netzsysteme mit allen vier Arten statt nur TN-S. Formelzeichen sind überall gleich (κ für die Leitfähigkeit, l für Hebelarme, lg für den Logarithmus). Neu ist der Hinweis, dass textile Rundschlingen über Personen eine Sekundärsicherung brauchen.

## [0.19.0]

- Eigene PC-Ansicht: Links stehen sieben Punkte, darunter neu Statistik und Einstellungen. Unterseiten wie Themen, Lexikon, Scoreboard, Konto und Server wählst du oben auf der Seite. Die Seiten nutzen die Breite mit zwei Spalten, der Lerntage-Kalender ist klein und zeigt in der Statistik ein halbes Jahr. Der Lernpfad ist ein breites Band, das in großen Bögen über die ganze Breite schwingt, mit mehreren Stationen je Bogen und ohne Lücke von Lernfeld zu Lernfeld. Einstellungen und Lexikon öffnen sich neben der Liste. Knöpfe und Schalter sind für die Maus kompakter. Am Handy bleibt alles, wie es war.
- Deine eigene Antje als Profilbild: Im Profil auf das Bild tippen und Fell, Gesicht, Kopfbedeckung, Kleidung, Farben und Hintergrund aussuchen. Alles stammt aus den bekannten Antje-Bildern. Helm, Friesennerz, Warnweste, Krone und die anderen Outfits aus den Truhen lassen sich frei kombinieren, sobald du sie gefunden hast. Das Bild steht auch oben in der App.
- Das Profil zeigt deine Lerntage jetzt auch am Handy. Tippst du in der Freundesliste oder im Scoreboard auf jemanden, siehst du das Profil: Bild, Level, Serie, gewonnene Spiele und Lerntage, aber keine Antworten oder Fehler. Braucht Planer-Server 0.16.0.
- Statistik aufgeräumt: Die Lerntage stehen oben, jetzt mit Wochentag und Datum. Antippen zeigt, wie viele Aufgaben es an dem Tag waren. Darunter steht je Prüfungsbereich, wie viel sitzt, und welche Lernfelder am meisten Übung brauchen, mit Knopf zum Üben. Die Ringe, die Kurve bis zur Prüfung und die Chance-Balken sind weg.
- Freunde: Such andere über ihren Namen und schick eine Anfrage. Nimmt die Person an, seht ihr voneinander Serie, Punkte der Woche und ob das Tagesziel geschafft ist. Prüfungsreife, Fehler und Antworten bleiben privat. Zu finden unten im neuen Tab „Freunde“, zusammen mit Spielen und Scoreboard.
- Das Profil liegt jetzt oben links: Tipp auf dein Bild. Ein roter Punkt zeigt, wenn dort etwas wartet, zum Beispiel offene Meldungen für Admins. Statistik, Material, Einstellungen und Konto stehen dort wie bisher.
- Scoreboard mit den Punkten seit Montag, der Serie und den Siegen. Deine Freunde stehen immer darin. In der Liste für alle auf dem Server stehst du nur, wenn du zustimmst.
- Tages-Challenge: jeden Tag dieselben fünf Aufgaben für alle, ein Versuch. Danach siehst du, wie deine Freunde waren. Dazu gibt es ein Wort des Tages.
- Sieben Spiele gegen Freunde: Blitzduell, Letzter im Rennen, Stimmt das?, Karriereleiter, Fachwort raten, Live-Quiz mit Code für die ganze Klasse und Tabu an einem Handy. Alle Fragen kommen aus den vorhandenen Aufgaben, die Begriffe aus dem Lexikon.
- K.-o.-Runde für 2 bis 8 Personen im Blitzduell. Wer gewinnt, bekommt eine Truhe und ein Abzeichen im Profil.
- Punkte aus Spielen zählen für Tagesziel und Serie. Was du dort falsch hattest, kommt in die nächste Tagesrunde. Dein Lernstand ändert sich durch Spiele nicht.
- Neue Mitteilungen, einzeln abschaltbar: „Du bist dran“, „Neue Herausforderung“, „K.-o.-Runde endet bald“ und Freundschaftsanfragen. „Freunde haben gelernt“ kommt sofort, wenn sie ihr Tagesziel schaffen. Du schaltest sie selbst ein, und deine Freunde müssen es erlauben.
- Freunde und Spiele brauchen ein Konto auf einem Planer-Server ab Version 0.15.0.
- Moodle-Links springen im Kurs an die Stelle, an der das Blatt, Video oder der Link liegt („Im Kurs zeigen“), im Moodle-Tab und bei Quellen. Aktuelle Browser heben den Namen dort farbig hervor. Dafür muss man im Browser bei Moodle angemeldet sein. Kennt die App die Stelle nicht, steht dort „Kurs öffnen“. Mit Planer-Server 0.15.0 und verbundenem Moodle-Konto klappt es für mehr Dokumente. Dazu gehört eine neue `moodle-links.json`, die ein Admin hochlädt und freigibt.
- Am Handy lassen sich Kurse in der Moodle-App öffnen: Schalter unter Lernen → Moodle, gilt nur für dieses Gerät. Die Moodle-App springt zum Abschnitt, nicht genau zum Blatt.
- Quellen sind kürzer und als Liste aufgebaut: Titel, darunter Kurs und Bereich, daneben Knöpfe zum Öffnen.
- Der Moodle-Tab zeigt keine Stundenpläne, Gruppeneinteilungen und reinen Abgabeordner mehr.
- Lexikon: höchstens drei Links je Eintrag statt bis zu elf, dazu nicht mehr alle Moodle-Kurse des Fachs. Die Kurse stehen weiter bei den Themen, alles andere im Moodle-Tab. Eine gekürzte `moodle-links.json` gehört dazu, die ein Admin hochlädt und freigibt.
- Lexikon-Einträge sind gegliedert: Zwischenüberschriften, kürzere Listen und fette Begriffe. Die Einträge „Thema: …“ zeigen sechs kurze Fragen mit Antwort statt Rechnungen ohne Zusammenhang. Im Editor macht „## “ eine Zwischenüberschrift.
- Ist ein Lexikon-Eintrag offen, scrollt die Liste dahinter nicht mehr mit.
- Android-App: Die Suche nach Updates klappt auch, wenn GitHub die erste Anfrage ablehnt, etwa im Mobilfunk. Angeboten werden nur Versionen, die es für Android gibt.
- Mac-App: Der rote Schließen-Knopf beendet jetzt die ganze App. Was gerade zum Server unterwegs ist, wird vorher noch gespeichert. Das gilt auch unter Windows und Linux.

## [0.18.0]

- Moodle-Tab findet jetzt alle Dokumente aus den Kursen, auch die ohne Aufgaben: Arbeitsblätter, Lösungen, Infos, Videos und Links. Dazu Filter nach Art, Fach, Kurs und Bereich. Die Suche kennt auch Wörter aus dem Text der Dokumente, Abkürzungen (FI und RCD), andere Schreibweisen (LS 4, Uebung) und verzeiht kleine Tippfehler. Das Beste steht oben. Dafür muss ein Admin die neue `moodle-links.json` hochladen und freigeben.
- Quellen aus Moodle öffnen sich bei Aufgaben, im Lexikon und auf Arbeitsblättern direkt in der App, wie im Moodle-Tab. „Kurs öffnen“ führt zum Kurs, in dem das Blatt liegt. Konten ohne Moodle-Haken kommen wie bisher zu Moodle.
- Lexikon: Zu vielen Einträgen gibt es jetzt Videos und Erklärseiten, erkennbar am ▶ in der Liste. Freigeschaltete Konten sehen dazu die passenden Infoblätter aus Moodle und öffnen sie wie im Moodle-Tab. Die Infoblätter erscheinen, sobald ein Admin die neue `moodle-links.json` hochgeladen und freigegeben hat.
- Eine Aufgaben-Datei kann jetzt auch viele Aufgaben auf einmal verbergen oder wieder zeigen (Admins). Unter Meldungen siehst du vor der Freigabe jede einzelne und kannst sie abwählen. Lernstände bleiben erhalten. Braucht Planer-Server 0.14.0.

## [0.17.0]

- Android: Die App bleibt hochkant und dreht sich nicht mehr mit. Für die Web-App unter Android braucht es dazu Planer-Server 0.13.1. iPhones lassen das bei Web-Apps nicht zu.
- Lexikon-Einträge passen zur Aufgabe: Unter der Erklärung stehen nur noch Einträge, die beim Beantworten helfen. Oft ist das einer statt drei. Bisher füllte die App mit irgendeinem Eintrag aus dem Thema auf und suchte auch in den falschen Antworten.
- Rund 60 neue Lexikon-Einträge, wo bisher etwas Passendes fehlte, zum Beispiel zum Leiterwiderstand.
- Neue Holo-Karte „Verbogene Löffel“ mit einer Merkhilfe zum ohmschen Gesetz. Sie liegt in den großen Truhen.
- Tagesaufgaben gehen jetzt wirklich zu Ende: Was heute dran ist, steht fest, sobald du die Tagesrunde startest. Hörst du nach 12 von 20 auf, bleiben die übrigen 8. Hast du alle, verschwindet der Knopf, und es bleibt „Tagesziel geschafft“. Bisher stand danach wieder eine volle Runde da. Eine neue Lernzeit gilt ab der nächsten Tagesrunde.

## [0.16.0]

- Web-App per Knopf aktualisieren (Admins): Gibt es ein neues Release, zeigt die Web-App oben einen Hinweis. Ein Tipp, und der Server holt die neue Version selbst von GitHub. Suchen und von Hand hochladen geht unter Profil → Server-Einstellungen → Web-App auf dem Server. Dort steht auch, ob es eine neue Version des Planer-Servers gibt. Braucht Planer-Server 0.13.0 oder neuer.

## [0.15.0]

- Neues Startbild: Beim Öffnen denkt Antje nach oder schenkt sich Tee ein, in der Denkblase laufen die Ladepunkte. Am Handy steht Antje mitten auf dem Bildschirm. In der PC-App ist nur Antje zu sehen, freigestellt ohne Fenster dahinter, bis die App geladen ist.
- Level-Truhen (Antje-Modus): Für jedes neue Level gibt es nach der Runde eine lila Truhe mit 20 XP und immer einer Sache dazu, alle 10 Level eine große mit Holo-Karte. Schon erreichte Level zählen nicht nachträglich.

## [0.14.0]

- „Weiß ich nicht“ bei jeder Aufgabe: zeigt die Erklärung und zählt nicht als Fehler. Dazu Tipps in zwei Schritten: erst ein Satz aus dem Lexikon, dann der Anfang der Lösung (bei Auswahlfragen fällt eine falsche Antwort weg). Mit Tipp gelöst zählt als teilweise. Im Boss-Level gibt es keine Tipps.
- Nach einem Fehler geht es leichter weiter: Die Aufgabe kommt nach drei bis fünf anderen wieder, als Lückentext oder mit weniger Antworten, höchstens zweimal. Nach zwei Fehlern in Folge kommt etwas, das du schon kannst.
- Offene Fragen lernst du in Schritten: Lücken mit Auswahl, dann Lücken selbst ausfüllen, dann frei antworten. Wer ein Thema schon gut kann, antwortet gleich frei. Szenarien und Boss-Level bleiben frei.
- Offene Fragen gelten jetzt als schwerer als Ankreuzen, auch die 330 früheren Karten. Bei neuen Aufgaben zielt die Auswahl darauf, dass du etwa 8 von 10 lösen kannst.
- Die Tagesrunde passt zur eingestellten Lernzeit und ist in Etappen von etwa zehn Aufgaben geteilt, nach jeder kannst du aufhören. Fehler machen den Balken nicht mehr länger.
- Am Ende der Runde steht, was du neu gelernt hast und was jetzt sitzt.
- Offene Antworten mit 4 von 10 Punkten zeigen nicht mehr „Fast!“, sie galten schon immer als nicht gekonnt.
- Erst leicht, dann schwer: Eine neue schwere Aufgabe wartet, bis du die leichtere zum selben Inhalt einmal gelöst hast. So kommt die Grafik zum Zuordnen immer vor der offenen Frage. Gilt in Tagesrunde, Lernpfad und „Einfach lernen“. Schon bekannte Aufgaben wiederholst du wie bisher.
- Einführungen: Bevor ein neues Thema zum ersten Mal drankommt, zeigt die App auf Wunsch eine kurze Karte mit Bild und dem Wichtigsten aus dem Lexikon. Jedes Thema wird einmal eingeführt, im Boss-Level nie. Einschalten unter Profil → Meine Einstellungen → Lernplan.
- Rundführung für neue Nutzer: Nach der Einrichtung zeigt die App kurz, wo was ist, mit eigenen Schritten fürs Handy und für den PC. Sie fragt auch, ob du vor neuen Themen eine kurze Einführung möchtest, und am Handy, ob sie dich ans Lernen erinnern darf. Jederzeit noch mal unter Profil → Meine Einstellungen → Rundführung.
- „Lokal prüfen“ mit Sprachmodell ist strenger: Punkte gibt es nur noch für die Aussagen der Musterlösung, die in der Antwort stecken. Bisher reichte es, das Thema zu treffen, so kamen vage Antworten auf 8 von 10 Punkten.
- Begriffe, die schon in der Frage stehen, zählen nicht mehr als Treffer.
- „Nennen Sie fünf …“: Fünf richtige Punkte reichen für die volle Punktzahl, auch wenn die Musterlösung mehr aufzählt.

## [0.13.0]

Braucht für Mitteilungen Planer-Server 0.12.0 oder neuer. Alles andere geht auch mit älteren Servern.

- Mitteilungen: Der Prüfungsplaner erinnert dich ans Lernen, warnt abends, wenn deine Serie wackelt, und zählt die Tage bis zur Prüfung herunter. Einschalten unter Profil → Meine Einstellungen → Mitteilungen. Dort wählst du auch, welche Mitteilungen du willst und um wie viel Uhr. Höchstens zwei am Tag, nie zwischen 22 und 7 Uhr.
- Am iPhone und iPad gehen Mitteilungen nur mit der App vom Home-Bildschirm (ab iOS 16.4). Die Einstellungen zeigen, wie das geht.
- Tippst du auf eine Mitteilung, öffnet sich die passende Seite. Eine laufende Runde bleibt dabei offen.
- Abmelden meldet auch das Gerät bei den Mitteilungen ab.
- PC-App und Android-App bekommen Mitteilungen später.

## [0.12.2]

- Tagesrunde: Verwandte Aufgaben kommen zusammen. War der Ellipsenspiegel dran, folgen die anderen Spiegel in den nächsten Tagen, statt irgendwann. Dafür sind 562 Aufgaben in 131 Gruppen sortiert. Die Zahl neuer Aufgaben pro Tag bleibt gleich.
- Behoben (iPhone, iOS 26): Beim Scrollen im Pfad blieb die untere Tab-Leiste mitten auf dem Bildschirm hängen. Bei Karten und offenen Fragen rutschte die Leiste mit „Antwort zeigen“ bzw. „Musterlösung“ aus dem Bild, sodass man nicht weiterkam. Beide Leisten kleben jetzt unten am Bildschirmrand, statt fixiert zu sein (umgeht WebKit-Fehler 297779).
- Lernpfad: Neue Aufgaben kommen von leicht nach schwer. Das Boss-Level bleibt gemischt.
- Spannungsfall: Für mobile Anlagen gilt durchgehend der Grenzwert 5 %, in Aufgaben, Lexikon, Grafik und Rechenweg.
- Truhe: Auf dem Truhen-Bildschirm scrollt nichts mehr, alle Belohnungen passen auf den Bildschirm.
- Android-App (Capacitor, Ordner `android/`): wie die PC-App mit Server-Adresse und Name/Passwort, dazu Anmeldung über Zitadel, wenn der Server sie anbietet. Startet ohne Netz und meldet neue Versionen. Die APK hängt nur am Release, wenn der Signatur-Schlüssel in den Repo-Secrets liegt (README, Android-App).

## [0.12.1]

- PC-App: Anmeldung über Zitadel, wenn der Server sie anbietet. Der Knopf erscheint, sobald die Server-Adresse eingetragen ist. Die Anmeldung läuft im normalen Browser, danach geht es von selbst zurück in die App. Braucht Planer-Server 0.11.0 oder neuer, Name und Passwort gehen weiter.

## [0.12.0]

Erst App und Server aktualisieren, dann die neuen Aufgaben hochladen: Ältere Fassungen zeigen die Bilder in den Fragen nicht. Bilder als Antworten direkt in einer Aufgabe brauchen Planer-Server 0.11.0 oder neuer.

- Lexikon: Neuer Bereich „Symbole und Piktogramme“ mit 181 Zeichen in 12 Tafeln, die auch in den Moodle-Blättern abgebildet sind: Verbots-, Warn-, Gebots-, Rettungs- und Brandschutzzeichen, Symbole auf Geräten (Schutzklassen, RCD-Typen), Schaltzeichen, Installationsplan, Handzeichen, Fahrgerüst, Brandklassen und Richtcharakteristiken. Mit „Namen verdecken“ fragt man sich selbst ab, die Suche findet auch Nummern wie W012.
- Kern und Zusatz: 64 wichtige Zeichen kommen in den Lernplan, die übrigen übt man freiwillig unter „Symbole“.
- Auswahlfragen können Bilder als Antworten haben („Welches Symbol steht für Schutzklasse II?“), auch im Arbeitsblatt, im Druck und im ausfüllbaren PDF. Der Name steht erst nach dem Lösen unter dem Bild.
- Üben: Neue Auswahl „Symbole“ für Fragen und Tafeln rund um Zeichen.
- Aufgaben-Editor: Feld für Bilder statt Antworttext.
- Beschriften: Lange Begriffe brechen um, und bei Fehlern steht die richtige Antwort lesbar unter der falschen.
- Üben am PC: Die Auswahl war halb verdeckt und einige Knöpfe ließen sich nicht anklicken.
- Truhen (Antje-Modus): Hast du das Tagesziel geschafft, kommt nach der Runde eine kleine. Alle 7 Tage Serie ist es stattdessen eine mittlere. Die große liegt am Ende jedes Lernfelds im Pfad, zum Öffnen tippst du sie an. Passend zu Antje sind das eine rote Werkzeugkiste, ein blaues Flightcase und ein Case mit Goldkanten und Stern. Sie fallen räumlich herein, und mit jedem Tippen fliegt eine Belohnung heraus.
- XP gibt es immer. In der kleinen Truhe liegt etwa jedes zweite Mal noch etwas dazu, spätestens nach drei leeren. In der mittleren sind es zwei Sachen, in der großen drei, darunter eine Holo-Karte.
- Drin sein können Sammelkarten, Outfits für Antje, Joker, doppelte Punkte für eine Runde und Serienschutz.
- Sammelkarten mit Merkhilfen aus Foren und Fachseiten, jede mit Quelle. Vorne das Bild, hinten der Spruch. Seltene sind Holo-Karten: ganz aus schimmernder Folie, Antje nur als schwarze Linien darauf. Karten lassen sich mit dem Finger oder durch Neigen des Handys kippen, die Spiegelung wandert mit. Das Sammelheft zeigt sie genau so.
- Joker streichen bei Auswahlfragen zwei falsche Antworten. Richtig mit Joker zählt nicht als gekonnt, die Aufgabe kommt ohne Hilfe wieder. Im Boss-Level gibt es keinen Joker.
- Serienschutz springt von selbst ein, wenn du einen Tag verpasst.
- Profil: Power-ups als Icons mit Anzahl. Doppelte Punkte dort antippen, dann zählt die nächste Runde. Neue Seite „Sammelheft“ mit Karten und Outfits zum Anziehen.
- Behoben: Beim Öffnen einer Truhe stand „+25 XP“, gutgeschrieben wurden aber 50. Der Lernstand und die Einschätzung deines Könnens ändern sich durch Truhen nicht.
- Weniger Text in der ganzen App: Erklärungen fallen weg oder sind kurz, wo Bild, Zahl oder Knopf für sich sprechen. Lernhinweise, Lösungen, Warnungen und Hinweise zum Datenschutz bleiben.

## [0.11.0]

Braucht keinen neuen Server, Planer-Server 0.10.0 oder neuer reicht.

- Lernen: Neue Karteikarten erscheinen nicht mehr als Auswahlfrage mit zufälligen Antworten aus anderen Karten, sondern gleich als Karte. Falsche Antworten sind damit überall in der App eigens zur Frage geschrieben.
- Lernen: Auswahlfragen, die du schon gut kannst, kommen nur noch dann ohne Vorschläge, wenn die Frage auch allein verständlich ist. „Welche Aussage ist richtig?“ und Ähnliches kommt immer mit Auswahl.
- Einstufungstest: Es kommen nur noch rund 300 ausgewählte Auswahlfragen mit passenden falschen Antworten. Vorher bestand der Test fast nur aus Karteikarten, deren falsche Antworten zufällig aus anderen Karten stammten.
- Das Ergebnis klebt nicht mehr bei etwa 36 % (das war der Startwert). Auch wer alles richtig hatte, kam vorher höchstens auf etwa 45 %. Jede Frage hat jetzt eine Schwierigkeitsstufe, Raten wird eingerechnet, und jede Antwort verbessert auch die Schätzung der anderen Lernfelder.
- 24 bis 30 Fragen. Das Ergebnis zeigt je Lernfeld, wie sicher die Schätzung ist, und mit „Genauer messen“ kommen 12 Fragen dazu. Kürzlich beantwortete Aufgaben kommen im Test nicht noch einmal, solange es andere gibt.
- Formeln sind jetzt überall richtig gesetzt: echte Brüche, tiefgestellte Indizes (R₁, I_Z, R_ges), Wurzeln und Potenzen. Das gilt für Fragen, Antworten, Erklärungen, Auswahlfragen, Rechenwege, Formelsammlung, Lexikon und Arbeitsblätter, auch offline.
- Auch das ausfüllbare PDF der Arbeitsblätter zeigt echte Brüche, Indizes, Wurzeln und Zeichen wie Ω. Ausfüllen und Einlesen funktionieren wie bisher, auch mit älteren PDFs.
- Arbeitsblatt-Lösungen (PDF und Druck): „Aufgabe 1“ als Überschrift auf einer Linie, darunter der Rechenweg.
- Animierte Grafiken stehen auf Arbeitsblättern still, die wandernden Punkte werden nicht mehr mitgedruckt.
- Formelkarte: jede Formel in eigener Zeile mit Bezeichnung („Zwei Widerstände“), darunter die Bedeutung aller Formelzeichen.
- Lösungen mit mehreren Schritten stehen Zeile für Zeile untereinander.
- „ / “ zwischen Wörtern („Spot / Flood“) wird nicht mehr als Geteilt-Zeichen angezeigt.

## [0.10.0]

- Arbeitsblätter aus Moodle direkt in der App: Unter Lernen, Moodle einmal das eigene Moodle-Konto verbinden, dann öffnen sich PDFs und Bilder mit Vorschau, Speichern und Drucken. Andere Dateien (Word, Excel …) lassen sich speichern. Jede Person sieht nur, was sie in Moodle auch sehen darf. Das Moodle-Passwort wird nicht gespeichert. Braucht Planer-Server 0.10.0.

## [0.9.0]

Braucht Planer-Server 0.9.0. Bitte zuerst den Server aktualisieren, dann diese Web-App hochladen.

- Aufgaben, Lexikon und Moodle-Links verwaltet nur noch der Server-Bereich: Profil, Server-Einstellungen, Inhaltsverwaltung. „Material und Import“ gibt es im eigenen Konto nur noch ohne Server. „Welche Aufgaben nutzen?“ und Formelsammlung stehen unter Meine Einstellungen.
- Nur Admins laden Aufgaben hoch und bearbeiten sie. Alle anderen melden Fehler, gern mit Korrekturvorschlag, und sehen unter Konto, Meine Meldungen, was daraus wurde.
- Meldungen und Freigaben: Jede Änderung, auch von Admins, liegt erst im Pool, mit Vergleich alt gegen neu. Freigeben, vorher bearbeiten oder mit Grund ablehnen. Bei Aufgaben-Dateien lassen sich einzelne Aufgaben auswählen. Wurde der Inhalt inzwischen geändert, warnt der Pool.
- Verlauf: Zu jeder Aufgabe und jedem Lexikon-Eintrag steht, wer was wann geändert und freigegeben hat. Im Editor lässt sich ein alter Stand zurückholen.
- Neuer Editor für Aufgaben: Reiter für Inhalt, Grafik, wechselnde Werte, Quellen und Verlauf, Vorschau daneben, neue Aufgaben direkt anlegen, Stellen zum Beschriften ins Bild tippen, Quellen als Titel und Link.
- Neuer Editor für das Lexikon, auch für die eingebauten Einträge.
- Neu unter Lernen: „Moodle“ für freigeschaltete Konten. Arbeitsblätter nach Fach, Kurs, Thema oder Aufgabe suchen, öffnen und die Aufgaben dazu üben. Admins setzen den Haken unter Benutzer verwalten.
- Behoben: Der Import schnitt Quellen nach 300 Zeichen ab, der letzte Link war dann kaputt. Aufgaben-Dateien mit langen Quellen bitte noch einmal hochladen, der Lernstand bleibt dabei.

## [0.8.7]

- Profil neu geordnet, ohne langes Scrollen: Unter Statistik und Markierten Aufgaben stehen vier kurze Bereiche, jeder Punkt darin ist eine eigene Seite mit Zurück-Knopf.
- Meine Einstellungen (gelten für das eigene Konto auf allen Geräten): Lernplan (Prüfungstag, Lernzeit, neue Aufgaben), Antje und Töne, Lernmodell (Selbst einstufen, Einstufungstest), Antworten lokal prüfen, App-Version. Die Liste zeigt die wichtigsten Werte schon an.
- Material und Import: Aufgaben-Datei importieren, Welche Aufgaben nutzen, Lernzettel mit Claude, Moodle und Arbeitsblätter, Formelsammlung.
- Konto: Name und Abmelden oben, darunter Passwort ändern, Lernstand mitnehmen, Meldungen, Aufgabenkatalog, Grafik-Katalog. Ohne Server steht hier „Mit Server verbinden“.
- Neu für Admins: Server-Einstellungen, getrennt von den eigenen Einstellungen, weil alles darin für alle Konten gilt. Gruppen: Benutzer (Benutzer verwalten), Inhalte für alle (Grundbestand, Moodle-Links, Lexikon ergänzen), Server (Web-App, Daten übertragen).
- Handy: Dialoge (z. B. „Aufgaben wurden korrigiert“) liegen jetzt über der Menüleiste statt dahinter, und der Knopf darin bleibt auch bei langen Listen sichtbar. Oben unter der iOS-Statusleiste ist mehr Abstand.

## [0.8.6]

- Lokal prüfen mit Sprachmodell: Die Bedeutung entscheidet jetzt über die Punkte. Die Musterlösung wird in Aussagen zerlegt, und jede zählt so viel, wie die Antwort sie inhaltlich trifft. Fehlende Stichwörter ziehen nicht mehr runter, der Deckel bei 6 Punkten und die Liste „Begriff fehlt“ fallen weg. Stattdessen steht unter „Fehlt noch“ die Aussage, die nicht getroffen wurde, und fehlende Fachbegriffe kommen als Tipp. Ohne Sprachmodell bleibt der Stichwort-Abgleich wie bisher.

## [0.8.5]

- „Lernstand mitnehmen“: XP und Flamme (Lerntage am Stück) gingen verloren, wenn das Konto auf dem neuen Server schon benutzt war, weil dessen Einstellungen die alten komplett verdrängt haben. Jetzt werden XP zusammengerechnet, eine Serie, die auf dem neuen Server direkt an die alte anschließt, läuft weiter, Combo-Rekord und Meilensteine bleiben. Andere Einstellungen: was auf dem neuen Server gesetzt ist, bleibt, Fehlendes kommt vom alten. Einfach noch einmal „Lernstand mitnehmen“ ausführen, doppelt zählt nichts.

## [0.8.4]

- Umzug von einem älteren Server ohne Update: Läuft dort ein Planer-Server vor 0.8.0, holt „Sicherung herunterladen“ eine Teil-Sicherung über die alten Schnittstellen: Konten ohne Passwörter, alle Aufgaben mit Version und Autor, Korrektur-Log, Meldungen, Moodle-Links, Lexikon und der eigene Lernstand. Es reicht, diese Web-App auf den alten Server hochzuladen.
- Beim Einspielen einer Teil-Sicherung bekommt jedes Konto, das neu angelegt wird, ein Start-Passwort. Zusammenführen mit vorhandenen Konten geht wie bisher. Braucht auf dem Ziel Planer-Server 0.8.2.
- Neu für alle unter Profil, Konto: „Lernstand mitnehmen“. Jede Person bringt ihren Lernstand und ihre Sterne zu ihrem Konto auf dem neuen Server. Was dort schon geübt ist, bleibt; je Aufgabe gilt der zuletzt geübte Stand.

## [0.8.3]

- Admins: neuer Bereich „Daten übertragen“ unter Profil, Verwaltung. Sicherung herunterladen (Konten mit Passwörtern, Aufgaben, Lernstände, Sterne, Meldungen, Moodle-Links, Lexikon) und auf einem anderen Server zusammenführen, als Datei oder direkt mit der Admin-Anmeldung des Zielservers. Vor dem Einspielen zeigt ein Check jedes Konto der Sicherung: gleiche Namen sind schon zugeordnet, jedes Konto lässt sich von Hand einem Konto auf dem Ziel zuordnen, neu anlegen oder auslassen. Braucht Planer-Server 0.8.0.

## [0.8.2]

- Die Version steht jetzt in der Web-App: unter Profil („App-Version“) und in der HTML-Datei selbst. Am Release hängt sie zusätzlich als pruefungsplaner-0.8.2.html.
- Rechenwege für alle Themen: 72 statt 16. Neu sind 56 Rechenwege aus LF 1 bis LF 11 und WiSo, z. B. Ohmsches Gesetz, Leistung, Reihe und Parallel, Drehstrom, Lastverteilung, Spannungsfall, Strombelastbarkeit, Schleifenimpedanz, Körperstrom, Beleuchtungsstärke, Lichtkegel, DMX, Datenrate, Speicher, Hosts, Projektion, Wellenlänge, Delay, Pegel, Kompressor, Lärmdosis, IM3, Rettungswege, Besucherzahl, Personenstunden, Ruhezeit, Fahrzeit, Umsatzsteuer, Prozent, Kalkulation, Sozialversicherung, Inflation. Jeder mit Lektion, geführten Schritten und freien Aufgaben.
- 425 vorhandene Rechenaufgaben sind einem Rechenweg zugeordnet (vorher 83). Ohne Rechenweg bleiben nur Tabellen- und Regelfragen.
- Fällige Rechenwege kommen in die Tagesrunde (bis zu drei), unterwegs (bis zu zwei) und in „Einfach lernen“: frei geübte, die heute noch nicht ohne Hilfe richtig waren, und sichere, die wieder dran sind.
- Geführt und Gemischt: Die Eingabe für das Ergebnis steht fest unten über der Tab-Leiste und geht mit der Tastatur hoch.
- Neu unter Lernen: „Rechnen“ mit 16 Rechenwegen der Montagetechnik (Gewichtskraft, Hebel, Auflager, Kippen, zwei Stränge, Bridle, Umlenkrolle, Resultierende, Flaschenzug, Hubleistung, Konterzug, Weg und Zeit, Drehbühne und Seiltrommel, Flächenlast, Anschlagart, Ladungssicherung).
- Jeder Rechenweg in vier Stufen: Mini-Lektion (Idee, Formel, Vorgehen, Beispiel, typische Fehler), geführt in Schritten mit Prüfung jedes Zwischenergebnisses, frei mit neuen Zahlen und Aufgaben aus den Arbeitsblättern, gemischt (erst erkennen, welcher Rechenweg passt, dann rechnen). Sicher ist ein Rechenweg nach drei Tagen mit richtiger Lösung ohne Formel-Hilfe, danach kommt er in wachsenden Abständen wieder.
- Formel bei Rechnungen schon vor dem Antworten: Bei Rechenwegen steht sie zuerst da, nach zwei richtigen Lösungen nur noch die Seite in der Formelsammlung, wenn der Rechenweg sitzt nur noch „Formel zeigen“. Bei anderen Rechnungen mit Formel gibt es „Formel zeigen“.
- Formelsammlung: Seitenzahlen auch für die Rechenwege, auch per Foto des Inhaltsverzeichnisses.
- Aufgaben-Format: neues Feld `rechenweg`. Die vorhandenen Montagetechnik-Rechnungen sind zugeordnet, auch ohne neuen Upload.
- Tagesrunde wächst nicht mehr so schnell: Eine neue Aufgabe, die du richtig gelöst hast, kommt erst in zwei Tagen wieder statt nach zehn Minuten. Bisher stand sie am nächsten Tag noch einmal in der Runde, sodass die Runde schon am dritten Tag auf 40 Aufgaben kam. Falsche Antworten wiederholt die Runde weiter selbst.
- Pfad: Unter „Tagesrunde“ steht, wie viele davon neu und wie viele Wiederholungen sind.
- Lokales Sprachmodell am Handy: Nach einem Neustart der App (iOS beendet Homescreen-Apps oft im Hintergrund) war das Modell nicht mehr im Speicher, und „Lokal prüfen“ nahm dann sofort nur die Schlüsselwörter. Jetzt lädt die App das Modell beim Start aus dem Cache, und die Bewertung wartet darauf („Sprachmodell wird gestartet …“). Klappt es nicht, steht der Grund in der Begründung.

## [0.8.1]

- Pfad: Der Ring um einen Knoten zeigt jetzt, wie weit er bis „geschafft“ ist. Geschaffte Knoten haben immer einen vollen, goldenen Ring, vorher wird er nie ganz voll. Bisher zeigte er die Prüfungsreife, die nach dem Abschluss wieder sinken kann. Ist ein geschaffter Knoten verblasst, zeigt ein kleines ↻ „Auffrischen“ an. Das Blatt zum Knoten erklärt den Ring.
- Pfad: Der Ring um den Boss folgt seiner eckigen Form mit runden Ecken.
- Pfad am Handy: kein seitliches Scrollen mehr. Die Schlangenlinie ist auf schmalen Bildschirmen enger, und Antje steht auf der Innenseite des Knotens.
- Arbeitsblatt am Handy Schritt für Schritt: Der Weiter-Button lag in Safari hinter der Tab-Leiste und der Kopf über der Aufgabe. Die Ansicht liegt jetzt ganz oben über allem, und der Seitenwechsel hält keine Verschiebung mehr fest, die feste Elemente in Safari einsperrt.
- Formeln: Ein einzeln stehendes kleines l (Länge, l1, l2) wird als ℓ angezeigt, damit es nicht wie das große I (Strom) aussieht. „5 l“ als Liter bleibt.

## [0.8.0]

- Lexikon ausgebaut: 77 feste Einträge statt 12, jedes Thema der Lernfelder hat mindestens einen. 46 davon mit Schaubild, z. B. Ohm- und Leistungsdreieck, Leistungsdreieck S/P/Q, Drehstrom, TN-S, RCD, Körperstrom, DMX-Kette, Entfernungsgesetz, Phasenanschnitt, OSI-Modell, Subnetz, Richtcharakteristik, Kompressor, Hebel, Bridle, Flaschenzug, STOP-Prinzip, Gantt, Kalkulation, Konjunktur, Sozialversicherung, Kommunikationsquadrat.
- Aufgaben verlinken ins Lexikon: neues Feld `lexikon` im Aufgaben-Format, unter der Erklärung kommen verlinkte Einträge zuerst, dann passende Stichworte, sonst Einträge zum Thema. Skript `scripts/lexikon-verlinken.mjs` trägt die Verweise in eine Aufgaben-Datei ein.
- Im Eintrag: „Siehe auch“ blättert im Seitenfenster weiter, Themen stehen unter dem Titel, „Kommt in … Aufgaben vor“ zählt die verlinkten Aufgaben mit.
- Lexikon vom Server kann jetzt auch Schaubilder, Themen und Siehe-auch.
- Keine Selbsteinstufung mehr nach jeder Aufgabe: Ist die Antwort prüfbar (Auswahl, Ergebnis, Beschriften, Punkte), bewertet die App selbst aus richtig/falsch und Antwortzeit, du tippst nur „Weiter“ (oder „Nur geraten“). Bei Karten fragt sie nur noch „Gewusst“ oder „Nicht gewusst“. Die vier Stufen gibt es weiter als Einstellung.
- Einstufungstest ohne Selbsteinschätzung, dafür adaptiv: Er fragt dort, wo dein Stand noch am unsichersten ist, jeweils auf Höhe deiner Schätzung, und hört auf, sobald jedes Lernfeld genau genug ist (12 bis 24 Fragen, „Reicht für jetzt“ ab Frage 8). Karten mit kurzer Antwort werden dafür zu Auswahlfragen.

## [0.7.0]

- Aufgabenkatalog (Konto): Filter nach Sterne-Bewertung (schlecht bewertet, gemeldet, unbewertet usw., schlechteste zuerst) und „Feedback exportieren“ als JSON mit Sternen, Meldungen und einem Hinweis zum Überarbeiten. Überarbeitete Aufgaben mit gleicher id lassen sich wieder importieren und werden aktualisiert.
- Handy zuerst: Unten eine schwebende Tab-Leiste aus Glas wie in iOS mit fünf Zielen (Heute oder Pfad, Lernen, Üben, Klausur, Profil). Themen, Lernfelder und Lexikon liegen unter „Lernen“ mit Segmentschalter.
- Kopf aus Glas mit Platz für die Statusleiste, die iOS oben unscharf überblendet. Als Web-App vom Startbildschirm läuft die App bis unter die Statusleiste.
- Profil: Serie, XP, Level und Wochenstreifen. Dort liegen jetzt Statistik, Einstellungen, Material und Import (Lernzettel, Aufgaben-Dateien, Moodle-Links, ausgefüllte PDFs, Formelsammlung) und das Konto. Material ist keine eigene Seite mehr unten.
- Startseite und Üben passen am Handy auf einen Bildschirm: kompakte Tagesrunde, zwei Tipps, Üben mit Chips statt Klapplisten, Start-Knopf immer sichtbar.
- Lernrunde wie bei Duolingo: dicke Fortschrittsleiste, Knöpfe unten, nach jeder Antwort fährt eine grüne oder rote Leiste hoch, in der Antje reagiert und du bewertest. Neue Aufgaben gleiten herein, falsche Antworten wackeln, kurze Töne und Vibration (in den Einstellungen abschaltbar). Rundenende mit hochzählenden XP-, Quote- und Combo-Kacheln.
- Serie: Flamme im Kopf flackert, beim neuen Lerntag zählt die Zahl hoch und der Wochenstreifen füllt sich.
- Arbeitsblätter am Handy: „Schritt für Schritt“ zeigt eine Aufgabe pro Bildschirm mit großen Knöpfen, am Ende kommt die Auswertung. Die Optionen sind eingeklappt.
- Echte Formelzeichen in der Anzeige: · statt *, ÷ statt /, ², √, ≤, ≥, ±. Einheiten wie m/s bleiben.
- Haftungshinweis beim ersten Start, den jede Person einmal bestätigt.
- Offline: Die Web-App vom Planer-Server merkt sich die App (Service Worker, braucht Planer-Server 0.6) und startet ohne Netz mit dem gespeicherten Lernstand. Ohne Netz bricht die App Anfragen sofort ab statt zu hängen.
- Antje als App-Symbol und Favicon, auch für den Startbildschirm und die PC-App.
- Einrichtung ohne Selbsteinschätzung: Prüfungstag, Lernzeit, Antje, Töne, anonymes Daten teilen und lokales Sprachmodell auf einer Seite, danach direkt der Einstufungstest.
- Serie, XP heute, Level und der Wochenstreifen stehen jetzt auch auf der Startseite (Pfad und Heute).
- Alle Aufgaben aus Moodle sind im Quellen-Filter eine Quelle „Moodle“, statt je Kurs und Arbeitsblatt einzeln.
- Behoben: Kopf und Seitenleiste am Mac überlappten, wenn der Kopf höher wurde. Auswahlknöpfe beim Online-Ausfüllen der Arbeitsblätter verrutschten.

## [0.6.1]

- Antje nachgezeichnet nach den Vorlagen: Paket antje-svg 3.1 mit 176 Motiven (Antje, Antje mit Fisch, Fisch allein). Die 106 Motive, die die App für ihre Anlässe nutzt, sind eingebaut, gepackt und werden erst beim Zeigen entpackt.
- Antje blinzelt, schnuppert und bewegt beim Sprechen den Mund; je nach Anlass freut sie sich, ist traurig oder staunt. Dampf, Regen, Licht und Uhrzeiger bewegen sich. Mit „Bewegung reduzieren“ steht alles still.
- Hell und dunkel: im Dunkelmodus bekommt die Figur einen hellen Rand.
- Mehr Abwechslung: je Anlass mehrere passende Motive.
- Neues Skript `scripts/antje-import.mjs` übernimmt künftige Pakete (`--alle` nimmt alle Motive auf).

## [0.6.0]

- Antje-Modus 2.0: Lernpfad als Startseite (je Lernfeld Grundlagen je Thema, Praxis-Check, Meilenstein-Truhe und Boss-Level), Antje statt Logo oben, am PC eine Antje-Spalte rechts und beim Lernen links.
- XP, Combos mit Multiplikator (×1,5 ab 3, ×2 ab 5, ×3 ab 10), Lerntage am Stück (ab 50 XP oder fertiger Tagesrunde) und Meilensteine (Prüfungsreife 50/80 % je Lernfeld, Serien, Combos). Zählt auch ohne Antje-Modus still mit.
- Im Antje-Modus kommen falsche Aufgaben in derselben Runde wieder, bis sie sitzen (höchstens dreimal).
- Große Antje-Dialoge mit Konfetti bei Serie und Meilensteinen.
- Fortschritt als Ringe, Verlauf bis zur Prüfung und Lern-Kalender statt nur Zahlen und Balken.
- Antje-Modus als großer Schalter in den Einstellungen, in der Einrichtung vorausgewählt. Einstufungstest: „Später“ mit Erinnerung, jederzeit wiederholbar.
- Moodle-Links: Hochladen klappt auch mit älterem Server (dann erst einmal nur für dein Konto) und im Themen-Tab. Moodle ist eine eigene Quelle im Quellen-Filter.
- Lexikon aus allen Aufgaben: Begriffe und Merkzettel je Thema, Filter nach Herkunft, „Üben“ direkt aus dem Eintrag.
- Arbeitsblätter: Suche nach Stichwort (z. B. nur Hebel, nur Flaschenzug) mit Vorschlägen, aufbauend in Teil A bis D, online ausfüllen, ausfüllbares PDF, ausgefülltes PDF wieder einlesen oder Papier-Ergebnis nachtragen. Ergebnisse zählen ins Lernen.
- Lokal prüfen: Freitext-Antworten auf dem Gerät mit der Musterlösung vergleichen (Schlüsselwörter sofort, optional Satz-Modell ca. 120 MB, am PC optional Mini-LLM für Feedback).

## [0.5.1]

- Rechenaufgaben mit Zufallswerten haben jetzt mehrere Szenarien je Formel und werden auch umgekehrt gefragt (z. B. Leistung aus Strom, zulässige Leitungslänge, nötige Lichtstärke, Seilweg am Flaschenzug). Das Ergebnis wird direkt geprüft.
- Umformulieren ohne Claude: Beim Wiedersehen kommt eine Frage oft mit anderen Worten („Nennen Sie vier …“ → „Welche vier … kennen Sie?“). Begriffskarten werden auch umgekehrt gefragt: Definition gegeben, Begriff gesucht.
- „Einfach lernen“ geht nie aus: Ist alles gesehen, kommen die unsichersten Aufgaben in neuer Fassung und mehr Rechenaufgaben mit neuen Werten.
- Lernweg: empfohlene Reihenfolge der Themen (Grundlagen-Lernfelder zuerst, Themen nach Rahmenlehrplan) mit Stand je Thema, zum Anzeigen als Pfad.

## [0.5.0]

- Adaptiver Lernalgorithmus: Die App schätzt deine Kompetenz je Lernfeld und Thema (Elo) und die Schwierigkeit jeder Aufgabe. Neue Aufgaben kommen so, dass du sie mit etwa 70 % schaffst; wirst du besser, kommen schwerere.
- Wiederholungen werden gewichtet gezogen statt fest sortiert. Ein Rückstau rotiert, statt jeden Tag dieselben Aufgaben oben zu lassen.
- „Einfach lernen“ bringt jetzt auch fällige Wiederholungen, nur noch eine Zufalls-Rechenaufgabe je Block.
- Abdeckungsplan: Neue Aufgaben pro Tag automatisch, sodass du alles drei Wochen vor der Prüfung einmal gesehen hast. Länge der Tagesrunde nach deiner Lernzeit.
- Inhaltlich sortiert: neue Aufgaben in kleinen Themenblöcken von leicht nach schwer, Grundlagen vor Aufbauthemen.
- Varianten: Aufgaben dürfen andere Formulierungen mitbringen (`varianten`), und Karten kommen beim ersten Mal als Auswahl, danach frei. Neues Feld `niveau` (1 bis 4).
- Erster Start: Prüfungstag, Lernzeit, Selbsteinschätzung je Lernfeld und Kurztest mit 10 Fragen. Wiederholbar unter Heute → Einstellungen.
- Startseite: Empfehlungen (Grundlagen festigen, Vergessenes wiederholen, Tempo üben) und dein Stand je Lernfeld.
- Optional und anonym: Antworten helfen, die Schwierigkeit jeder Aufgabe für alle zu messen (braucht Planer-Server 0.5.0, ältere Server ignorieren es).

## [0.4.0]

- Dynamische Aufgaben: Werte wechseln bei jedem Üben (`variablen`, `berechnet`, `bedingung`). Frage, Lösung, Ergebnisprüfung und Grafik nutzen dieselben Platzhalter `{{name}}`, Längen im SVG `{{name:zahl}}`. Damit wachsen z. B. Kraftpfeile mit der Last. Der Import prüft Formeln und Platzhalter.
- Editor: wechselnde Werte bearbeiten, Vorschau mit „Neue Werte“.
- Grafik-Änderungen gelten nicht mehr als Korrektur: alle sehen die neue Grafik, der Lernstand bleibt (Editor und Import).
- Braucht Planer-Server 0.4.0.

## [0.3.0]

- Aufgaben-Editor mit Live-Vorschau: rechts steht die Aufgabe so, wie sie beim Lernen aussieht, mit Grafik, Antworten, Ergebnis und Lösung.
- Grafiken im Editor: eingebautes Schaubild mit seinen Werten bearbeiten, eigenes SVG einfügen oder als Datei laden, oder die Grafik entfernen.
- Animierte Grafiken: eigene SVGs dürfen SVG- oder CSS-Animationen enthalten, mit „Nochmal abspielen“. Das Aufgaben-Format beschreibt, wie es geht.
- SVG-Prüfung strenger: keine eingebetteten Bilder, externen Stylesheets oder externen Verweise.

## [0.2.1]

- macOS: Die App startet jetzt wirklich, auf Intel und Apple Silicon. Ursache der Abstürze war das „ü“ im Namen des App-Pakets. Das Paket heißt jetzt „Pruefungsplaner.app“, im Dock und Menü steht weiter „Prüfungsplaner“. Bitte die alte „Prüfungsplaner.app“ aus „Programme“ löschen. Lernstand und Anmeldung bleiben erhalten.
- Jeder Build startet die Mac-App jetzt zur Probe auf einem Intel- und einem Apple-Silicon-Mac.

## [0.2.0]

- Rechenaufgaben: Eingabefeld für das Ergebnis. Die App prüft Zahl und Einheit (mit Vorsätzen wie k, m, µ) mit 2 % Toleranz und schlägt danach die passende Bewertung vor. Das Ergebnis steht im neuen Feld `ergebnis` im Aufgaben-Format oder wird aus der Lösung gelesen.
- Jede Aufgabe zeigt ihre feste ID unter der Lösung.
- Aufgabenkatalog im Konto für alle: Suche nach ID, Frage, Thema und Autor, Filter nach Lernfeld und Typ, seitenweise. Admins und Uploader bearbeiten, alle anderen melden Fehler.
- „Stimmt nicht“ von Nicht-Admins kommt als Korrekturvorschlag mit Vorher/Nachher bei den Admins an (und bei der Person, die die Aufgabe hochgeladen hat). „Vorschlag übernehmen“ korrigiert die Aufgabe für alle.
- Admin-Editor: Ergebnis und Einheit für Rechenaufgaben.
- Neu laden auf der Konto-Seite stürzt nicht mehr ab. Der Konto-Knopf in der Seitenleiste überdeckt „Heute“ nicht mehr.
- Braucht Planer-Server 0.3.0.

## [0.1.2]

- macOS: Die App wird jetzt beim Bauen wirklich ad hoc signiert (0.1.1 hat das noch übersprungen). Damit startet sie auch auf Apple-Silicon-Macs.

## [0.1.1]

- macOS: Die App startet wieder. Sie wird jetzt ad hoc signiert wie Netzwerkplaner und Stromplaner; vorher beendete macOS sie auf Apple-Silicon-Macs sofort nach dem Öffnen.

## [0.1.0]

Erste Version des Prüfungsplaners für die Abschlussprüfung Fachkraft für Veranstaltungstechnik.

- Tagesrunde mit FSRS-Wiederholungen bis zum Prüfungstag, Lernfelder mit Namen und Themen, Üben, Klausur-Infos
- Grundbestand mit Erklärungen, Quellen, Multiple Choice, Rechenaufgaben mit Formel und Seitenzahl aus der Formelsammlung, Schaubilder
- Unterwegs-Modus nur mit Wissensfragen, „Einfach lernen“ ohne Ende
- Konto am Planer-Server: Aufgaben und Lernstand zentral, Web-App und PC-App mit demselben Stand
- Korrigierte Aufgaben fangen beim Lernstand wieder bei 0 an, mit Hinweis auf der Startseite
- Aufgaben-Dateien im Standardformat importieren, Auswahl nach Autor und Agent, Sterne-Bewertung
- PC-App mit automatischem Update unter Windows und Update-Hinweis am Mac
