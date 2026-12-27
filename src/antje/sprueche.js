// Antjes Sprüche: norddeutsch, ruhig, direkt. Je Anlass mehrere, die App wählt zufällig.
// {name} wird durch den Kontonamen ersetzt, {n} durch eine Zahl, {thema} durch das Thema.
export const SPRUECHE = {
  start: ['Moin. Kurz und knackig heute.', 'Moin {name}. Leinen los, {thema} wartet.', 'Kaffee steht. Dann man los.', 'Moin. Ein paar Aufgaben, dann ist Feierabend.'],
  richtig: ['Sauber.', 'Passt.', 'Sitzt.', 'Jo, genau so.', 'Ordentlich gemacht.'],
  richtigSchnell: ['Unter Zielzeit und sicher. Prüfungsniveau.', 'Zack, sitzt. Steife Brise, aber du hältst Kurs.', 'Das war schnell. Weiter so.'],
  geraten: ['Richtig getippt, aber das war knapp. Ich leg dir die Karte bald nochmal hin.', 'Glück gehabt. Die kommt wieder.'],
  falsch: ['Kein Drama. Lies dir die Erklärung kurz durch.', 'Da hat sich was eingeschlichen. Schauen wir uns das an.', 'Nicht schlimm, dafür üben wir ja.', 'Knapp daneben ist auch vorbei. Die kommt bald wieder.'],
  aufgedeckt: ['Gut, dass du nachguckst.', 'Kurz durchlesen und ehrlich bewerten.'],
  endeGut: ['Feierabend. Das lief richtig gut, {n} von {m} gewusst.', 'Gut gemacht. {n} von {m}, da kann man zufrieden sein.'],
  endeMittel: ['{n} von {m}. Ist noch Luft nach oben, aber der Kurs stimmt.', 'Ordentliche Runde. Was fehlte, kommt bald wieder.'],
  endeSchwer: ['Heute war Seegang. Macht nix, morgen ist ruhigere See.', 'Schwere Runde. Genau so lernt man, die Fehler kommen bald wieder.'],
  streak: ['{n} Tage am Stück. Nicht nachlassen.', '{n} Tage in Folge. Läuft bei dir.'],
  einstieg: ['Moin. Ich bin Antje und pass ein bisschen auf, dass du dranbleibst.', 'Moin. Zusammen kriegen wir die Prüfung klar.'],
  einfuehrung: ['Neues Fahrwasser. Ich erklär’s dir kurz.', 'Das hatten wir noch nicht. Erst kurz lesen, dann die Aufgabe.'],
  combo: ['{n} am Stück richtig. Volle Fahrt!', 'Combo {n}. Jetzt nicht abreißen lassen.', '{n} in Folge. Da staunt der Prüfungsausschuss.'],
  comboWeg: ['Combo weg, egal. Die Aufgabe kommt gleich nochmal.', 'Kurz aus dem Tritt. Gleich nochmal versuchen.'],
  meilenstein: ['Geschafft: {titel}!', 'Meilenstein geschafft: {titel}. Das hast du dir verdient.'],
  etappe: ['Etappe im Kasten. Kurz durchatmen, dann weiter.', 'Schon ein gutes Stück geschafft. Pause oder weiter?'],
  gepasst: ['Gut, dass du nicht rätst. Lies kurz mit, dann versuchen wir es leichter.', 'Kennst du noch nicht? Dafür sind wir hier.'],
  wieder: ['Die hier hatten wir eben schon. Jetzt sitzt sie.', 'Zweiter Anlauf. Du schaffst das.'],
  ueben: ['Freies Training. Such dir was aus, ich zähl mit.', 'Was darf’s heute sein? Ich halt die Stoppuhr.', 'Schwächen zuerst? Mutig, find ich gut.'],
  arbeitsblatt: ['Eine Aufgabe nach der anderen. Am Ende rechne ich zusammen.', 'Blatt am Handy? Kein Problem, wir gehen das Stück für Stück durch.'],
  pause: ['Heute noch nichts gemacht. Drei Minuten zum Festzurren?', 'Deine Formeln wehen langsam aufs Meer hinaus. Kurz festzurren?'],
};

export function spruch(anlass, werte = {}, zufall = Math.random) {
  const l = SPRUECHE[anlass] || SPRUECHE.richtig;
  const s = l[Math.floor(zufall() * l.length)];
  return s.replace(/\{(\w+)\}/g, (_, k) => (werte[k] !== undefined && werte[k] !== '' ? String(werte[k]) : k === 'name' ? '' : '')).replace(/\s+\./g, '.').replace(/ {2,}/g, ' ').replace(/Moin ,/, 'Moin,');
}

// Pose zum Anlass
export const POSE = { start: 'neutral', richtig: 'jubel', richtigSchnell: 'rakete', geraten: 'skeptisch', falsch: 'trost', aufgedeckt: 'nachdenklich', gepasst: 'nachdenklich', etappe: 'kaffee', endeGut: 'pokal', endeMittel: 'statistik', endeSchwer: 'trost', streak: 'rakete', pause: 'kaffee', einstieg: 'doktorhut', einfuehrung: 'doktorhut', combo: 'rakete', comboWeg: 'trost', meilenstein: 'pokal', wieder: 'nachdenklich', ueben: 'neutral', arbeitsblatt: 'nachdenklich' };

// Lernserie in Tagen: aufeinanderfolgende Tage mit mindestens einer Antwort, bis heute oder gestern.
export function serie(days, heute = new Date()) {
  const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const d = new Date(heute);
  if (!((days[key(d)] || {}).n > 0)) d.setDate(d.getDate() - 1);
  let n = 0;
  while ((days[key(d)] || {}).n > 0) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

// Punkte eines Tages: gewusste Aufgaben zählen voll, versuchte ein bisschen.
export const punkte = (tag) => (tag ? (tag.ok || 0) * 10 + Math.max(0, (tag.n || 0) - (tag.ok || 0)) * 3 : 0);
