import { lernSekunden } from '../nutzung.js';
import { fx, FormelBlock, groesse } from './Formel.jsx';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { X, Flag, Sparkles, Loader2, Eye, Check, Lightbulb, Star, Bookmark, HelpCircle } from 'lucide-react';
import { Rating, review, preview, fmtInterval, grade10ToRating, localDay } from '../srs.js';
import { fieldById, fieldLabel } from '../data/curriculum.js';
import { getSample, gradeOpen, explainMore, aiError } from '../ai.js';
import { formulaByKey } from '../data/formulas.js';
import { seiteZu } from '../data/formelsammlung.js';
import { eintragZuFormel, eintragZuWeg, formelEintrag } from '../formelverweis.js';
import { Ring } from '../components/Fortschritt.jsx';
import { FormelVerweis } from './FormelEintrag.jsx';
import { Beschriften } from './Beschriften.jsx';
import { PaarListe, Verbinden } from './Verbinden.jsx';
import { MitLinks } from './ui.jsx';
import { leseQuellen } from '../quellen.js';
import { Quellen, QuellenKurz } from './Quellen.jsx';
import { NachschlagLinks, NachschlagPanel, useNachschlagewerk } from './Nachschlagen.jsx';
import { Antje, antjeAn } from './Antje.jsx';
import { Grafik } from './Grafik.jsx';
import { OptionInhalt, mcKlasse } from './OptionInhalt.jsx';
import { ergebnisAus, pruefe, zeigeErgebnis } from '../ergebnis.js';
import { useTastatur } from '../tastatur.js';
import { rechenwegVon, fortschritt as rwFortschritt, formelStufe, freiGerechnet } from '../rechenwege.js';
import { instanz } from '../dynamisch.js';
import { waehleVariante, stelle, FORM_TEXT } from '../varianten.js';
import { naechsteStufe } from '../luecken.js';
import { punkteUrteil } from '../punkte.js';
import { tipps as tippsZu } from '../hilfe.js';
import { wiederEinreihen, sicheresVorziehen, geschafft, geplant, etappen, bilanz, MAX_WIEDERHOLUNG, ETAPPE } from '../runde.js';
import { Luecken } from './Luecken.jsx';
import { spielstand, antwort, neueMeilensteine, serieAktualisieren, aktuelleSerie, combo0 } from '../gamification.js';
import { einloesen, vorratVon, jokerStreichen, rundenTruhen } from '../truhen.js';
import { TruheDialog } from '../components/Truhe.jsx';
import { fieldStats } from '../srs.js';
import { knotenGeschafft } from '../pfad.js';
import { abhaken, rundeGeschafft, tagesaufgaben } from '../tagesplan.js';
import { AntjeOverlay, Hochzaehlen } from '../components/AntjeOverlay.jsx';
import { AntjeFigur } from '../components/AntjeFigur.jsx';
import { spruch } from '../antje/sprueche.js';
import { klang } from '../klang.js';
import { vielleichtUmformulieren } from '../umformulieren.js';
import { Einfuehrung } from './Einfuehrung.jsx';
import { einfuehrungVor, alsEingefuehrt } from '../einfuehrung.js';
import { autoBewertung, modellAus, aktualisiere, qualitaet, zielzeit, zaehltFuerKompetenz, kompetenz, startSchwierigkeit } from '../lernmodell.js';
import { Icon } from '../components/Icon.jsx';
import { useZurueck } from '../zurueck.js';
import { wertNote } from '../wertvergleich.js';
import { seitenTaste } from '../kuerzel.js';

const RATINGS = [
  { r: Rating.Again, label: 'Nochmal', cls: 'r1' },
  { r: Rating.Hard, label: 'Schwer', cls: 'r2' },
  { r: Rating.Good, label: 'Gut', cls: 'r3' },
  { r: Rating.Easy, label: 'Leicht', cls: 'r4' },
];

const CAUSES = { wissen: 'Wissen fehlt', formel: 'Formel verwechselt', einheit: 'Einheit falsch', gelesen: 'Aufgabe falsch gelesen' };

export function Session({ ctx, title, items, onClose, more: moreItems, pfad }) {
  const { store, data, examDay } = ctx;
  const [queue, setQueue] = useState(items);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState('ask'); // ask | shown | grading
  const [answer, setAnswer] = useState('');
  const [grade, setGrade] = useState(null);
  const [err, setErr] = useState('');
  const [flagging, setFlagging] = useState(false);
  const [results, setResults] = useState([]);
  const [hasAi, setHasAi] = useState(false);
  const [picked, setPicked] = useState(null);
  const [eingabe, setEingabe] = useState('');
  const [check, setCheck] = useState(null); // Ergebnis der Prüfung bei Rechenaufgaben
  const [formelHilfe, setFormelHilfe] = useState(false); // „Formel zeigen“ vor dem Antworten gedrückt
  const [beschr, setBeschr] = useState(null); // Ergebnis beim Beschriften
  const [nach, setNach] = useState(null); // offener Lexikon-Eintrag im Seitenfenster
  const lexikon = useNachschlagewerk(ctx.store);
  const [more, setMore] = useState('');
  const requeued = useRef(new Map()); // Aufgabe → wie oft in dieser Runde wiederholt
  const [spiel, setSpiel] = useState({ xp: 0, bestCombo: 0, combo: 0, funke: null }); // XP und Combo dieser Runde
  const [loading, setLoading] = useState(false);
  const [wartetModell, setWartetModell] = useState(false); // Bewertung wartet aufs lokale Sprachmodell
  const [stopped, setStopped] = useState(false);
  const [gestrichen, setGestrichen] = useState(null); // vom Joker gestrichene Antworten
  const [tippStufe, setTippStufe] = useState(0); // so viele Tipps sind offen
  const [gepasst, setGepasst] = useState(false); // „Weiß ich nicht“
  const [etappe, setEtappe] = useState(null); // Pause nach einer Etappe: { nr, von }
  const nichtGewusst = useRef(0); // in Folge, für „etwas Sicheres dazwischen“
  const doppelt = useRef(null); // zählt diese Runde doppelt? Entscheidet sich bei der ersten Antwort

  useEffect(() => {
    getSample().then((s) => setHasAi(!!s));
  }, []);
  useTastatur();

  // Jedes Auftauchen kann anders aussehen: Autor-Variante, neue Werte bei dynamischen Aufgaben
  // (roh = Vorlage mit Platzhaltern) und Form passend zum Lernstand (Auswahl oder frei).
  const boss = !!(pfad && pfad.art === 'boss'); // Mini-Prüfung: ohne Tipps und immer in Prüfungsform
  const roh = queue[idx];
  const it = useMemo(() => {
    if (!roh) return roh;
    const s0 = data.state[roh.stateId || roh.id];
    return stelle(instanz(vielleichtUmformulieren(waehleVariante(roh, s0), s0)), s0, { settings: data.settings, items: ctx.items, pruefung: boss });
  }, [roh, idx]);
  const done = stopped || (!it && !moreItems);
  const sid = it ? it.stateId || it.id : null;
  const erg = it && it.type === 'card' ? ergebnisAus(it) : null;
  // Freitext: offene Fragen und Karten ohne festes Ergebnis, beides geht durch dieselbe Bewertung
  const frei = !!it && (it.type === 'open' || (it.type === 'card' && !erg));
  const st = it ? data.state[sid] : null;
  // Kurze Einführung vor einem neuen Inhalt, wenn eingeschaltet. Nicht im Boss-Level, das ist die Mini-Prüfung.
  const einfuehrung = useMemo(
    () => (done || (pfad && pfad.art === 'boss') ? null : einfuehrungVor(roh, lexikon, ctx.items, data)),
    [roh, idx, done, data.settings.einfuehrungen, data.settings.eingefuehrt],
  );

  // Antwortzeit: vom Zeigen der Frage (nach der Einführung) bis zur Antwort (oder zum Aufdecken).
  const gezeigt = useRef(Date.now());
  const beantwortet = useRef(null);
  useEffect(() => {
    gezeigt.current = Date.now();
    beantwortet.current = null;
  }, [it, einfuehrung, etappe]);
  const tippListe = useMemo(() => (it && !boss ? tippsZu(it, lexikon) : []), [it, lexikon]);
  const offeneTipps = tippListe.slice(0, tippStufe);
  const ohne = offeneTipps.filter((t) => t.art === 'streichen').map((t) => t.option);
  useEffect(() => {
    if (phase !== 'ask' && beantwortet.current === null) beantwortet.current = Date.now();
  }, [phase]);

  // Endlos-Modus: rechtzeitig Nachschub holen.
  useEffect(() => {
    if (!moreItems || loading || stopped || idx < queue.length - 2) return;
    setLoading(true);
    moreItems()
      .then((list) => list.length && setQueue((q) => [...q, ...list]))
      .catch((e) => setErr(aiError(e)))
      .finally(() => setLoading(false));
  }, [idx, queue.length, loading]);

  function next() {
    setIdx((i) => i + 1);
    window.scrollTo(0, 0);
    setPhase('ask');
    setAnswer('');
    setGrade(null);
    setErr('');
    setFlagging(false);
    setPicked(null);
    setEingabe('');
    setCheck(null);
    setMore('');
    setBeschr(null);
    setGestrichen(null);
    setTippStufe(0);
    setGepasst(false);
    // Bei einer Wiederholung steht der Ansatz gleich da
    setFormelHilfe(!!(queue[idx + 1] && queue[idx + 1].wdh));
  }

  // Antwortmöglichkeiten einmal je Aufgabe mischen.
  const options = useMemo(() => (it && it.type === 'mc' ? [...it.options].sort(() => Math.random() - 0.5) : []), [it]);

  // Joker: zwei falsche Antworten weg. Nicht im Boss-Level, das ist die Mini-Prüfung.
  const joker = antjeAn(ctx) && it && it.type === 'mc' && it.options.length > 2 && !(pfad && pfad.art === 'boss') ? vorratVon(data.settings, 'joker') : 0;
  function jokerSetzen() {
    const patch = einloesen(store.data.settings, 'joker');
    if (!patch) return;
    store.putSettings(patch);
    setGestrichen(jokerStreichen(options, it.a));
  }

  function pick(o) {
    if ((gestrichen && gestrichen.includes(o)) || ohne.includes(o)) return;
    setPicked(o);
    setPhase('shown');
  }

  function passen() {
    setGepasst(true);
    setPhase('shown');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function askMore() {
    setMore('…');
    try {
      const t = await explainMore(it);
      setMore(t);
      if (it.src !== 'gen') store.put('state', sid, { ...(st || {}), more: t });
    } catch (e) {
      setMore('');
      setErr(aiError(e));
    }
  }

  // Lernmodell (Elo je Thema) nachziehen und, wenn gewünscht, anonym zur Kalibrierung melden.
  function lernmodell(r) {
    const sek = Math.min(900, ((beantwortet.current || Date.now()) - gezeigt.current) / 1000);
    const richtig = gepasst ? false : picked ? picked === it.a : check ? !!check.ok : undefined;
    const ziel = zielzeit(it, st);
    const q = qualitaet({ rating: r, punkte: grade ? grade.punkte : undefined, richtig, sek, ziel });
    const m = modellAus(store.data.settings);
    if (zaehltFuerKompetenz(st)) {
      const vorher = kompetenz(m, it.lf, it.topic);
      const { modell } = aktualisiere(m, it, q, { tempo: sek / ziel });
      store.putSettings({ modell });
      if (m.teilen && it.server && !it.form && !tippStufe && store.kalibrieren) store.kalibrieren({ aufgabe: it.id, q, sek: Math.round(sek), elo: Math.round(vorher), start: startSchwierigkeit(roh) });
    }
    // Zeiten nur aus der eigentlichen Form, sonst wirkt freies Antworten später langsam
    const zeiten = q >= 0.6 && sek > 1 && it.type !== 'luecke' && !tippStufe ? [...((st && st.zeiten) || []), Math.round(sek)].slice(-5) : (st && st.zeiten) || undefined;
    return { zeiten, ...(it.variante !== undefined ? { variante: it.variante } : {}) };
  }

  function rate(r) {
    const isNew = !st || !st.fsrs;
    if (gepasst) r = Rating.Again;
    if (doppelt.current === null) {
      doppelt.current = !!store.data.settings.doppelAktiv;
      if (doppelt.current) store.putSettings({ doppelAktiv: false });
    }
    // Mit Joker richtig: zählt nicht als gekonnt. Lernstand und Lernmodell bleiben, die Aufgabe kommt wie geplant wieder.
    const mitHilfe = !!gestrichen && picked === it.a;
    if (mitHilfe) r = Rating.Hard;
    // Mit Tipp oder als leichtere Wiederholung gelöst: höchstens „teilweise“
    else r = hoechstens(r);
    const stufe = it.stufe === undefined ? {} : { stufe: naechsteStufe(it.stufe, r) };
    const wackelt = r === Rating.Again || !!(st && (st.wackelt ?? st.lastRating === Rating.Again) && r < Rating.Good);
    const extra = mitHilfe ? null : { ...stufe, wackelt: wackelt || undefined, ...(grade ? { lastPoints: grade.punkte, lastCause: grade.ursache || null } : {}), ...lernmodell(r) };
    if (!mitHilfe) store.put('state', sid, review(st, r, examDay, extra));
    const k = localDay();
    const d = data.days[k] || {};
    // sek: Lernzeit für die Statistik der Super-Admins
    // „Weiß ich nicht“ ist kein Fehler: zählt nicht in „x von y richtig“
    store.put('days', k, { sek: (d.sek || 0) + lernSekunden(gezeigt.current), ...(d.passe || gepasst ? { passe: (d.passe || 0) + (gepasst ? 1 : 0) } : {}), n: (d.n || 0) + (gepasst ? 0 : 1), ok: (d.ok || 0) + (r >= Rating.Good ? 1 : 0), fresh: (d.fresh || 0) + (isNew && !mitHilfe ? 1 : 0) });
    const ergebnis = { id: roh.id, r, neu: isNew, wackelte: !!(st && (st.wackelt ?? st.lastRating === Rating.Again)), gepasst, cause: grade && grade.ursache };
    setResults((x) => [...x, ergebnis]);
    // Spielstand zählt immer mit, angezeigt wird er nur im Antje-Modus
    const g0 = spielstand(store.data.settings, store.data.days);
    const sp = gepasst ? { g: g0, wertung: 'falsch', xp: 0, combo: g0.combo } : antwort(g0, { rating: r, punkte: grade && !geholfen ? grade.punkte : undefined });
    // Doppelte Punkte zählen fürs Level, nicht fürs Tagesziel
    const bonus = doppelt.current ? sp.xp : 0;
    // Letzte Tagesaufgabe beantwortet: Der Tag zählt sofort zur Serie, auch wenn man die Runde nicht mehr abschließt
    const haken = abhaken(store.data.settings, roh);
    const serie = serieAktualisieren(bonus ? { ...sp.g, xp: sp.g.xp + bonus } : sp.g, { rundeFertig: rundeGeschafft({ ...store.data.settings, ...haken }, ctx.lernItems || []) });
    const serieNeu = sp.serieNeu || serie.neu;
    store.putSettings({ gamification: serie.g, ...haken });
    if ([3, 5, 10, 15, 20, 25].includes(sp.combo)) klang('combo', store.data.settings);
    setSpiel((x) => ({ ...x, xp: x.xp + sp.xp + bonus, combo: sp.combo, bestCombo: Math.max(x.bestCombo, sp.combo), funke: { ...sp, xp: sp.xp + bonus, key: Date.now() }, ...(serieNeu ? { serieNeu: serie.g.streak } : {}) }));
    // Nicht gewusst: kommt nach ein paar anderen Aufgaben in leichterer Form wieder, höchstens zweimal.
    // Nach zwei Aufgaben in Folge kommt zuerst etwas, das sitzt.
    const schon = requeued.current.get(roh.id) || 0;
    let q = queue;
    nichtGewusst.current = r === Rating.Again ? nichtGewusst.current + 1 : 0;
    if (r === Rating.Again && schon < MAX_WIEDERHOLUNG) {
      requeued.current.set(roh.id, schon + 1);
      q = wiederEinreihen(q, idx, roh);
    }
    if (nichtGewusst.current >= 2 && !boss) {
      nichtGewusst.current = 0;
      q = sicheresVorziehen(q, idx, ctx.lernItems || [], store.data, { noCalc: !!store.data.settings.onTheGo });
    }
    if (q !== queue) setQueue((alt) => [...q, ...alt.slice(queue.length)]);
    // Etappe geschafft? Nur nach geplanten Aufgaben, nicht nach Wiederholungen
    if (!roh.wdh && !roh.extra && !pfad) {
      const n = geschafft(queue, idx + 1);
      const grenzen = moreItems ? null : etappen(geplant(queue));
      const nr = grenzen ? grenzen.indexOf(n) + 1 : n % ETAPPE === 0 ? n / ETAPPE : 0;
      if (nr) setEtappe({ nr, von: grenzen ? grenzen.length + 1 : 0, n });
    }
    next();
  }

  // Karten wie „6 dB“: Wert direkt vergleichen, da gibt es sonst nichts zu bewerten
  function wertGeprueft() {
    const g = wertNote(answer, it);
    if (!g) return false;
    setGrade(g);
    setPhase('shown');
    return true;
  }

  // Lokal prüfen: Schlüsselwörter, auf Wunsch Satz-Modell und Mini-LLM, alles im Gerät
  async function lokalPruefen() {
    if (wertGeprueft()) return;
    setPhase('grading');
    setErr('');
    try {
      const { bewerteLokal, feedbackLokal } = await import('../local-ai.js');
      const s = store.data.settings;
      setWartetModell(!!s.lokaleKi && (await import('../local-ai.js')).lokalStatus.modell !== 'bereit');
      const g = await bewerteLokal(answer, it, { modell: !!s.lokaleKi });
      if (s.lokalesLlm) {
        try {
          const f = await feedbackLokal(answer, it, g.punkte);
          if (f) g.begruendung = f + ' ' + g.begruendung;
        } catch (e) {
          /* ohne Feedback-Text */
        }
      }
      setGrade(g);
    } catch (e) {
      setErr('Lokaler Abgleich ging nicht: ' + (e.message || e));
    }
    setWartetModell(false);
    setPhase('shown');
  }

  async function askClaude() {
    if (wertGeprueft()) return;
    setPhase('grading');
    setErr('');
    try {
      const g = await gradeOpen({ q: it.q, a: it.a, answer });
      setGrade(g);
    } catch (e) {
      // Karten beurteilt man nicht selbst: dann prüft das Gerät
      if (it.type === 'card') return lokalPruefen();
      setErr(aiError(e));
    }
    setPhase('shown');
  }

  function hide() {
    if (it.src !== 'gen') store.put('state', it.id, { ...(st || {}), hidden: true });
    next();
  }

  async function correct(q, a, { notiz = '', zuruecksetzen = true, melden = '' } = {}) {
    const patch = { q, a };
    if (roh.type === 'mc') patch.options = [a, ...roh.options.filter((o) => o !== roh.a)];
    if (it.server && store.darfAendern(it)) {
      // Admin: Die Änderung kommt in den Pool, nach der Freigabe bekommen alle die neue Fassung
      const auto = [roh.q !== q ? 'Frage geändert' : '', roh.a !== a ? `Lösung: „${roh.a}“ → „${a}“` : ''].filter(Boolean).join('; ');
      try {
        await store.korrigiere(it.id, patch, { notiz: [notiz, auto].filter(Boolean).join(' · '), zuruecksetzen });
      } catch (e) {
        setErr(e.message);
        return;
      }
    } else if (it.server) {
      // Meldung an die Admins, bis dahin nur für mich korrigiert
      try {
        const vorschlag = roh.q !== q || roh.a !== a ? patch : undefined;
        const werte = it.werte ? `\n(Werte dabei: ${Object.entries(it.werte).map(([k, v]) => `${k} = ${Math.round(v * 1000) / 1000}`).join(', ')})` : '';
        await store.melden(it, (melden || 'Korrekturvorschlag') + werte, vorschlag);
      } catch (e) {
        setErr(e.message);
      }
      if (roh.q !== q || roh.a !== a) store.put('state', sid, { ...(st || {}), override: patch });
    } else if (it.src === 'gen') {
      /* Zufallsaufgabe: nur hier korrigieren */
    } else if (it.src === 'basis') store.put('state', it.id, { ...(st || {}), override: patch });
    else store.put('cards', it.id, { ...data.cards[it.id], ...patch, edited: true });
    setQueue((list) => list.map((x) => (x.id === it.id ? { ...x, ...patch } : x)));
    setFlagging(false);
  }

  useEffect(() => {
    const on = (e) => {
      if (document.querySelector('.moodle-pdf, .formel-panel')) return; // darüber liegt ein geöffnetes Arbeitsblatt oder die Formel
      if (done || !it || einfuehrung || etappe || flagging || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
      if (ctx.leiste && seitenTaste(e)) {
        // Am PC: T Tipp, W weiß ich nicht, M markieren, G nur geraten
        const knopf = { t: 'tipp', w: 'weiss-nicht', m: 'merken', g: 'geraten' }[e.key.toLowerCase()];
        const el = knopf && document.getElementById(knopf);
        if (el && !el.disabled) {
          e.preventDefault();
          el.click();
          return;
        }
      }
      if (phase === 'ask' && it.type === 'mc' && ['1', '2', '3', '4'].includes(e.key)) pick(options[Number(e.key) - 1]);
      else if (phase === 'ask' && erg && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        setPhase('shown');
      } else if (phase === 'shown' && store.data.settings.bewertung4 && ['1', '2', '3', '4'].includes(e.key)) rate(Number(e.key));
      else if (phase === 'shown' && !store.data.settings.bewertung4) {
        const u = urteilVon({ it, picked, check, beschr, grade, gepasst });
        if (u === 'offen' && (e.key === '1' || e.key === '2')) rate(autoBewertung({ urteil: e.key === '2' ? 'richtig' : 'falsch', sek: ((beantwortet.current || Date.now()) - gezeigt.current) / 1000, ziel: zielzeit(it, st) }));
        else if (u !== 'offen' && e.key === 'Enter' && e.target.tagName !== 'BUTTON') {
          e.preventDefault();
          rate(autoBewertung({ urteil: u, punkte: grade ? grade.punkte : undefined, sek: ((beantwortet.current || Date.now()) - gezeigt.current) / 1000, ziel: zielzeit(it, st) }));
        }
      }
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  });

  useZurueck(() => {
    if (done) return onClose();
    if (flagging) return setFlagging(false);
    setEtappe(null);
    return results.length ? setStopped(true) : onClose();
  });

  if (done) return <Summary ctx={ctx} pfad={pfad} title={title} results={results} onClose={onClose} antje={antjeAn(ctx)} spiel={spiel} offen={stopped ? 0 : queue.length - idx} />;
  if (!it)
    return (
      <div className="session">
        <div className="s-body center">
          <p className="muted">
            <Loader2 className="spin" size={18} /> Neue Aufgaben werden vorbereitet …
          </p>
          {err && <p className="error">{err}</p>}
          <button onClick={() => setStopped(true)}>Beenden</button>
        </div>
      </div>
    );

  const beenden = () => (results.length ? setStopped(true) : onClose());
  if (etappe)
    return (
      <EtappenPause
        antje={antjeAn(ctx)}
        etappe={etappe}
        results={results}
        rest={moreItems ? 0 : geplant(queue) - etappe.n}
        onWeiter={() => (setEtappe(null), scrollTo(0, 0))}
        onEnde={() => (setEtappe(null), setStopped(true))}
      />
    );
  if (einfuehrung)
    return (
      <Einfuehrung
        ctx={ctx}
        eintrag={einfuehrung}
        eintraege={lexikon}
        anteil={moreItems ? 1 : geschafft(queue, idx) / geplant(queue)}
        onWeiter={() => (store.putSettings(alsEingefuehrt(store.data.settings, einfuehrung.id)), scrollTo(0, 0))}
        onClose={beenden}
      />
    );

  const formula = it.formula ? formulaByKey[it.formula] : null;
  const diagram = it.diagram || (formula && formula.diagram);
  const page = formula && seiteZu(ctx.data.settings, formula.key);
  // Formel vor dem Rechnen: bei Rechenwegen verblasst sie mit der Übung (zeigen → nur auf Knopfdruck). Die Seite steht immer da.
  const rw = it && it.calc ? rechenwegVon(it) : null;
  const rwStufe = rw ? formelStufe(rwFortschritt(ctx.data.settings, rw.key)) : null;
  const eintrag = formelEintrag(it);
  // Der Rechenweg „Hosts“ enthält auch Binärzahlen: dann gilt die Formel des Eintrags, nicht die des Rechenwegs
  const rwFormel = rw && eintrag === eintragZuWeg(rw) ? rw : null;
  const ansatz = rwFormel ? { f: rw.formel, z: rw.zeichen } : formula ? { f: formula.f, z: formula.vars } : eintrag;
  const formelOffen = formelHilfe || rwStufe === 'zeigen';
  const iv = phase === 'shown' ? preview(st, examDay) : null;
  // Bewertung ohne Selbsteinschätzung: aus richtig/falsch bzw. Punkten und der Antwortzeit.
  const geholfen = tippStufe > 0 || !!roh.wdh;
  // Mit Hilfe höchstens „teilweise“. Ein schnell gefüllter Lückentext heißt noch nicht „leicht“.
  const hoechstens = (r) => Math.min(r, geholfen ? Rating.Hard : it.type === 'luecke' ? Rating.Good : Rating.Easy);
  const auto = (u) => {
    const r = autoBewertung({ urteil: u, punkte: grade ? grade.punkte : undefined, sek: ((beantwortet.current || Date.now()) - gezeigt.current) / 1000, ziel: zielzeit(it, st) });
    return hoechstens(r);
  };
  const vorschlag = gepasst ? Rating.Again : grade ? grade10ToRating(grade.punkte) : picked ? (picked === it.a ? Rating.Good : Rating.Again) : check ? (check.ok ? Rating.Good : Rating.Again) : beschr ? (beschr.richtig === beschr.gesamt ? Rating.Good : beschr.richtig ? Rating.Hard : Rating.Again) : null;
  const suggested = vorschlag && hoechstens(vorschlag);
  function pruefen(e) {
    e.preventDefault();
    const r = pruefe(eingabe, erg);
    if (r.leer) return;
    setCheck(r);
    // Tastatur zu, Aufgabe und Lösung von oben zeigen
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Rechenweg: zählt fürs Sicher-Werden nur ohne „Formel zeigen“
    if (rw) freiGerechnet(store, rw.key, r.ok, formelHilfe);
    setPhase('shown');
  }
  const moreText = more || (st && st.more) || '';
  const srcName = it.materialId && data.materials[it.materialId] ? data.materials[it.materialId].name : '';

  const antje = antjeAn(ctx);
  const urteil = phase === 'shown' ? urteilVon({ it, picked, check, beschr, grade, gepasst }) : null;
  const wiederholt = !!roh.wdh;
  const seitenAnlass =
    phase === 'shown' ? antjeAnlass({ it, picked, check, beschr, grade, gepasst }) : wiederholt ? 'wieder' : [3, 5, 10, 15, 20, 25].includes(spiel.combo) ? 'combo' : idx === 0 ? 'start' : null;
  const teilFrage = (
    <>
        <p className="ctx">
          {[
            it.topic,
            it.type === 'open' && 'offene Frage',
            it.form && FORM_TEXT[it.form],
            it.umformuliert === 'umgekehrt' ? 'umgekehrt gefragt' : it.variante > 0 || it.umformuliert === 'wortlaut' ? 'anders gefragt' : '',
          ]
            .filter(Boolean)
            .join(' · ')}
          {(!st || !st.fsrs) && <span className="tag new">neu</span>}
        </p>
        {it.kontext && (
          <div className="kontext">
            <b>Ausgangslage</b>
            <p className="pre">{fx(it.kontext)}</p>
          </div>
        )}
        <h1 className="q">{fx(it.q)}</h1>
        <Grafik it={it} diagram={diagram} loesung={phase === 'shown'} />
    </>
  );
  const teilAntwort = (
    <>
        {it.type === 'beschriften' && (
          <Beschriften
            key={idx}
            it={it}
            fertig={phase === 'shown'}
            onPruefen={(r) => {
              setBeschr(r);
              setPhase('shown');
            }}
          />
        )}

        {it.type === 'verbinden' && (
          <Verbinden
            key={'v' + idx}
            it={it}
            fertig={phase === 'shown'}
            onPruefen={(r) => {
              setBeschr(r);
              setPhase('shown');
            }}
          />
        )}

        {it.type === 'luecke' && (
          <Luecken
            key={'l' + idx}
            it={it}
            fertig={phase === 'shown'}
            onPruefen={(r) => {
              setBeschr(r);
              setPhase('shown');
            }}
          />
        )}

        {it.type === 'mc' && (
          <div className={mcKlasse(it)}>
            {options.map((o, i) => (
              <button
                key={o}
                disabled={phase !== 'ask' || !!(gestrichen && gestrichen.includes(o)) || ohne.includes(o)}
                className={phase === 'ask' ? ((gestrichen && gestrichen.includes(o)) || ohne.includes(o) ? 'gestrichen' : '') : o === it.a ? 'right' : o === picked ? 'wrong' : 'dim'}
                onClick={() => pick(o)}
              >
                <span className="key">{phase === 'ask' ? i + 1 : o === it.a ? <Check size={16} strokeWidth={3} /> : o === picked ? <X size={16} strokeWidth={3} /> : null}</span> <OptionInhalt it={it} o={o} geloest={phase !== 'ask'} />
              </button>
            ))}
          </div>
        )}

        {it.type === 'mc' && phase === 'ask' && (gestrichen || joker > 0) && (
          <button className="joker-knopf" aria-label={gestrichen ? 'Joker gesetzt' : `Joker einsetzen, noch ${joker}`} disabled={!!gestrichen} onClick={jokerSetzen}>
            <Icon name="joker" /> {gestrichen ? <Icon name="haken" /> : joker}
          </button>
        )}

        {frei && (
          <textarea
            id="answer"
            className="answer"
            rows={it.type === 'open' ? 6 : 3}
            placeholder={it.type === 'open' ? 'Deine Antwort, wie in der Prüfung' : 'Deine Antwort'}
            value={answer}
            disabled={phase !== 'ask'}
            onChange={(e) => setAnswer(e.target.value)}
          />
        )}

        {phase === 'ask' && eintrag && (
          <div className={'formula ' + (formelOffen ? 'rw-formel' : 'rw-formel-zu')}>
            {formelOffen && <FormelBlock formel={ansatz.f} zeichen={ansatz.z} />}
            {formelOffen && rwFormel && <small>{rw.name}</small>}
            <FormelVerweis eintrag={eintrag} settings={ctx.data.settings} onAuf={() => !formelOffen && setFormelHilfe(true)} />
            {rw && erg && !formelOffen && <small className="muted">Ohne Hilfe zählt es für „sicher“.</small>}
          </div>
        )}
        {erg && phase !== 'ask' && eingabe.trim() && (
          <p className="ergebnis-eingabe">
            Dein Ergebnis: <b>{eingabe}</b>
          </p>
        )}

        {offeneTipps
          .filter((t) => t.text)
          .map((t) => (
            <div className="tipp" key={t.art} role="status">
              <b>
                <Lightbulb size={15} /> {t.titel}
              </b>
              <p>{fx(t.text)}</p>
            </div>
          ))}
        {phase === 'ask' && (
          <div className="hilfe-zeile">
            {tippStufe < tippListe.length && (
              <button type="button" className="small" id="tipp" onClick={() => setTippStufe((n) => n + 1)}>
                <Lightbulb size={16} /> {tippStufe ? 'Noch ein Tipp' : 'Tipp'} {ctx.breit && <kbd>T</kbd>}
              </button>
            )}
            <button type="button" className="small" id="weiss-nicht" onClick={passen}>
              <HelpCircle size={16} /> Weiß ich nicht {ctx.breit && <kbd>W</kbd>}
            </button>
          </div>
        )}

        {phase === 'grading' && (
          <p className="muted">
            <Loader2 className="spin" size={18} /> {wartetModell ? 'Sprachmodell wird gestartet, gleich geht es los …' : 'Deine Antwort wird bewertet …'}
          </p>
        )}

    </>
  );
  const teilLoesung = (
    <>
        {phase === 'shown' && (
          <>
            {err && <p className="error">{err}</p>}
            {grade && (
              <div className="grade">
                <div className="pts">
                  <b>{grade.punkte}</b>/10 Punkte {grade.lokal && <small className="muted">(lokal geprüft{grade.lokal === 'modell' ? ', mit Sprachmodell' : ', Schlüsselwörter'})</small>}
                </div>
                <p>{grade.begruendung}</p>
                {grade.fehlt.length > 0 && (
                  <ul>
                    {grade.fehlt.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                )}
                {grade.tipp && (
                  <p className="muted">
                    <Lightbulb size={15} /> {grade.tipp}
                  </p>
                )}
                {grade.ursache && <p className="cause">Fehlerursache: {CAUSES[grade.ursache]}</p>}
              </div>
            )}
            {check && !check.ok && (
              <p className="error">
                Richtig ist {zeigeErgebnis(erg)}. {check.hinweis}
              </p>
            )}
            <div className="solution">
              {it.type !== 'mc' && (
                <>
                  <h3>{it.type === 'open' || it.type === 'luecke' ? 'Musterlösung' : 'Antwort'}</h3>
                  {it.type === 'verbinden' ? <PaarListe paare={it.paare} /> : <p>{fx(it.a, { schritte: true })}</p>}
                </>
              )}
              {rwFormel && !formula && (
                <div className="formula">
                  <FormelBlock formel={rw.formel} zeichen={rw.zeichen} />
                  <small>Rechenweg: {rw.name}</small>
                  <FormelVerweis eintrag={eintragZuWeg(rw)} settings={ctx.data.settings} />
                </div>
              )}
              {formula && (
                <div className="formula">
                  <FormelBlock formel={formula.f} zeichen={formula.vars} />
                  <FormelVerweis eintrag={eintragZuFormel(formula.key)} settings={ctx.data.settings} />
                </div>
              )}
              {!rwFormel && !formula && eintrag && (
                <div className="formula">
                  <FormelVerweis eintrag={eintrag} settings={ctx.data.settings} />
                </div>
              )}
              <NachschlagLinks ctx={ctx} it={it} onOpen={setNach} />
              {moreText && moreText !== '…' && (
                <div className="erkl">
                  <h3>
                    <Sparkles size={15} /> Ausführlicher, von Claude
                  </h3>
                  <p className="pre">{fx(moreText)}</p>
                </div>
              )}
              {hasAi && !moreText && (
                <button className="small" onClick={askMore}>
                  <Sparkles size={16} /> Genauer erklären, mit Beispiel
                </button>
              )}
              {moreText === '…' && (
                <p className="muted">
                  <Loader2 className="spin" size={16} /> Claude erklärt …
                </p>
              )}
              <Herkunft it={it} srcName={srcName} page={formula && page} />
            </div>
            {it.server && <Stars it={it} mine={store.meineSterne[it.id] || 0} onRate={(n) => store.bewerten(it.id, n).catch((e) => setErr(e.message))} />}
          </>
        )}

        <button className="link flag" onClick={() => setFlagging((v) => !v)}>
          <Flag size={16} /> Stimmt nicht
        </button>
        {flagging && (
          <FlagBox item={roh} mode={!it.server ? 'local' : store.darfAendern(it) ? 'central' : 'report'} onHide={hide} onSave={correct} onCancel={() => setFlagging(false)} />
        )}
    </>
  );
  const fuss = (
    <>
      {phase === 'shown' ? (
        <Feedback key={'f' + idx} urteil={urteil} it={it} picked={picked} check={check} beschr={beschr} grade={grade} gepasst={gepasst} geholfen={geholfen} kommtNoch={(requeued.current.get(roh.id) || 0) < MAX_WIEDERHOLUNG} antje={antje} settings={store.data.settings}>
          {store.data.settings.bewertung4 ? (
            <div className="rate">
              {RATINGS.map((x) => (
                <button key={x.r} className={x.cls + (suggested === x.r ? ' sug' : '')} disabled={x.r > hoechstens(x.r) || (gepasst && x.r > Rating.Again)} onClick={() => rate(x.r)}>
                  <b>{x.label}</b>
                  <small>{fmtInterval(iv[x.r])}</small>
                </button>
              ))}
            </div>
          ) : urteil === 'offen' ? (
            <div className="rate rate2">
              <button className="r1" id="nicht-gewusst" onClick={() => rate(auto('falsch'))}>
                <b>Nicht gewusst</b>
                <small>{fmtInterval(iv[auto('falsch')])}</small>
              </button>
              <button className="r3" id="gewusst" onClick={() => rate(auto('richtig'))}>
                <b>Gewusst</b>
                <small>{fmtInterval(iv[auto('richtig')])}</small>
              </button>
            </div>
          ) : (
            <div className={'rate rate1' + (urteil === 'richtig' && !gestrichen && !geholfen ? ' zwei' : '')}>
              <button className="primary big" id="weiter" onClick={() => rate(auto(urteil))}>
                <b>Weiter {ctx.breit && <kbd>↵</kbd>}</b>
                <small>{gestrichen && urteil === 'richtig' ? <><Icon name="joker" /> zählt nicht als gekonnt</> : `kommt wieder ${fmtInterval(iv[auto(urteil)])}`}</small>
              </button>
              {it.form === 'luecke1' && urteil !== 'richtig' && !gepasst && (
                <button id="sinngemaess" onClick={() => rate(Rating.Hard)} title="Anderes Wort, gleiche Bedeutung: zählt als teilweise">
                  <b>War sinngemäß richtig</b>
                </button>
              )}
              {urteil === 'richtig' && !gestrichen && !geholfen && (
                <button id="geraten" onClick={() => rate(Rating.Hard)} title="Richtig, aber geraten: kommt früher wieder">
                  <b>Nur geraten {ctx.breit && <kbd>G</kbd>}</b>
                  <small>{fmtInterval(iv[Rating.Hard])}</small>
                </button>
              )}
            </div>
          )}
        </Feedback>
      ) : (
        it.type !== 'mc' &&
        it.type !== 'beschriften' &&
        it.type !== 'verbinden' &&
        it.type !== 'luecke' &&
        phase === 'ask' && (
          <div className="s-fuss">
            {erg && (
              // Eingabe unten über „Prüfen“: hängt mit der Tastatur, die Aufgabe bleibt oben sichtbar
              <form className="ergebnis fuss-ergebnis" id="erg-form" onSubmit={pruefen}>
                <label htmlFor="erg-in">
                  Dein Ergebnis{erg.groesse && <> für {groesse(erg.groesse)}</>}
                  {erg.einheit ? ` in ${erg.einheit}` : ''}
                </label>
                <input
                  id="erg-in"
                  inputMode="decimal"
                  enterKeyHint="done"
                  autoComplete="off"
                  placeholder={erg.einheit ? `z. B. 12,5 ${erg.einheit}` : 'z. B. 12,5'}
                  value={eingabe}
                  onChange={(e) => setEingabe(e.target.value)}
                />
              </form>
            )}
            <div className="s-fuss-innen">
              {erg && (
                <button className="primary big" form="erg-form" disabled={!eingabe.trim()}>
                  <Check size={18} /> Prüfen
                </button>
              )}
              {frei && hasAi && (
                <button className="primary big" onClick={askClaude} disabled={!answer.trim()}>
                  <Sparkles size={18} /> Bewerten lassen
                </button>
              )}
              {frei && (
                <button className={'big' + (hasAi ? '' : ' primary')} id="lokal-pruefen" onClick={lokalPruefen} disabled={!answer.trim()} title="Wird auf deinem Gerät mit der Musterlösung verglichen">
                  <Check size={18} /> Lokal prüfen
                </button>
              )}
              {!(it.type === 'card' && frei) && (
                <button className="big" onClick={() => setPhase('shown')}>
                  <Eye size={18} /> {erg ? 'Lösung zeigen' : 'Musterlösung'}
                </button>
              )}
            </div>
          </div>
        )
      )}
    </>
  );
  return (
    <div className={'session' + (antje ? ' antje-session' : '')}>
      <NachschlagPanel eintrag={nach} ctx={ctx} eintraege={lexikon} onClose={() => setNach(null)} />
      <header className="s-top">
        <button className="icon-btn" aria-label="Runde beenden" onClick={beenden}>
          <X size={22} />
        </button>
        <div className="s-prog" role="progressbar" aria-label="Fortschritt der Runde" aria-valuemin={0} aria-valuemax={100} aria-valuenow={moreItems ? 100 : Math.round((geschafft(queue, idx) / geplant(queue)) * 100)}>
          <i style={{ width: moreItems ? '100%' : (geschafft(queue, idx) / geplant(queue)) * 100 + '%' }} />
        </div>
        <span className={'muted s-zahl' + (moreItems || roh.wdh || roh.extra ? '' : ' nur-pc')}>{moreItems ? `${geschafft(queue, idx)} geschafft` : roh.wdh ? 'Wiederholung' : roh.extra ? 'Zwischendurch' : `${geschafft(queue, idx) + 1}/${geplant(queue)}`}</span>
        {antjeAn(ctx) && <ComboAnzeige spiel={spiel} />}
        {it && it.src !== 'gen' && (
          <button
            id="merken"
            className={'icon-btn merken' + (st && st.markiert ? ' on' : '')}
            aria-label={st && st.markiert ? 'Markierung entfernen' : 'Aufgabe markieren'}
            title={st && st.markiert ? 'Markiert. Tippen zum Entfernen' : 'Markieren: auf der Startseite wiederfinden'}
            onClick={() => store.put('state', sid, { ...(st || {}), markiert: st && st.markiert ? undefined : new Date().toISOString() })}
          >
            <Bookmark size={20} fill={st && st.markiert ? 'currentColor' : 'none'} />
          </button>
        )}
      </header>

      {ctx.breit ? (
        // Am PC: links Frage und Bild, rechts Antworten, Urteil und Erklärung. Ohne Urteil der App kommt erst die Lösung.
        <div className={'s-body rein s-zwei t-' + it.type} key={idx}>
          <section className="s-links">{teilFrage}</section>
          <section className="s-rechts">
            {teilAntwort}
            {urteil === 'offen' && teilLoesung}
            {fuss}
            {urteil !== 'offen' && teilLoesung}
          </section>
        </div>
      ) : (
        <>
          <div className="s-body rein" key={idx}>
            {teilFrage}
            {teilAntwort}
            {teilLoesung}
          </div>
          {fuss}
        </>
      )}
    </div>
  );
}

const URTEIL_TEXT = { richtig: 'Richtig!', teilweise: 'Fast!', falsch: 'Leider falsch', offen: 'Wie gut wusstest du es?', gepasst: 'Kein Problem' };

// Leiste unten nach der Antwort, wie bei Duolingo: grün oder rot, Antje sagt was dazu, darunter die Bewertung.
function Feedback({ urteil, it, picked, check, beschr, grade, gepasst, geholfen, kommtNoch, antje, settings, children }) {
  const anlass = antjeAnlass({ it, picked, check, beschr, grade, gepasst });
  const text = useMemo(() => spruch(anlass), [anlass]);
  useEffect(() => {
    if (urteil === 'richtig' || urteil === 'falsch') klang(urteil, settings);
  }, []);
  // „Weiter“ geht mit Enter, ohne dass die Seite springt. Verdeckt das Blatt die richtige Antwort oder die Musterlösung, rückt sie hoch.
  const blatt = useRef(null);
  useEffect(() => {
    const weiter = document.getElementById('weiter');
    if (weiter) weiter.focus({ preventScroll: true });
    // Am PC steht das Urteil unter den Antworten und verdeckt nichts
    if (blatt.current && blatt.current.closest('.s-zwei')) {
      blatt.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return;
    }
    const ziel = document.querySelector('.mc .right') || document.querySelector('.solution');
    if (!ziel || !blatt.current) return;
    const platz = ziel.getBoundingClientRect();
    const weg = Math.min(platz.bottom + 12 - (innerHeight - blatt.current.offsetHeight - 24), platz.top - 130);
    if (weg > 0) scrollBy({ top: weg, behavior: 'smooth' });
  }, []);
  const zusatz = gepasst
    ? (kommtNoch ? 'Kommt gleich noch mal.' : '')
    : geholfen && urteil === 'richtig'
      ? 'Mit Hilfe, zählt als teilweise.'
      : beschr && urteil !== 'richtig'
      ? `${beschr.richtig} von ${beschr.gesamt} ${it.type === 'luecke' ? 'Lücken richtig' : it.type === 'verbinden' ? 'richtig verbunden' : 'richtig beschriftet'}.`
      : grade
        ? `${grade.punkte} von 10 Punkten.`
        : '';
  return (
    <div ref={blatt} className={'s-feedback u-' + urteil} role="status">
      <div className="s-fuss-innen">
        <div className="feedback-kopf">
          {antje ? (
            <AntjeFigur className="feedback-antje" pose={anlass} zustand={urteil === 'richtig' ? 'ist-froh' : urteil === 'falsch' ? 'ist-traurig' : 'ist-staunend'} sprechen={1400} />
          ) : (
            <span className="feedback-zeichen" aria-hidden="true">
              <Icon name={{ richtig: 'haken', falsch: 'kreuz', teilweise: 'ungefaehr', gepasst: 'weiter' }[urteil] || 'frage'} />
            </span>
          )}
          <div className="feedback-text">
            <b>{URTEIL_TEXT[urteil]}</b>
            {antje ? <span>{text}</span> : null}
            {zusatz && <small>{zusatz}</small>}
          </div>
        </div>
        {it.erkl && <p className="feedback-erkl">{fx(it.erkl)}</p>}
        {children}
      </div>
    </div>
  );
}

function urteilVon({ it, picked, check, beschr, grade, gepasst }) {
  if (gepasst) return 'gepasst';
  if (picked) return picked === it.a ? 'richtig' : 'falsch';
  if (check) return check.ok ? 'richtig' : 'falsch';
  if (beschr) return beschr.richtig === beschr.gesamt ? 'richtig' : beschr.richtig > 0 ? 'teilweise' : 'falsch';
  if (grade) return punkteUrteil(grade.punkte);
  return 'offen';
}

// Sterne für die Qualität der Frage, freiwillig. Gleicher Stern noch einmal nimmt die Bewertung zurück.
function Stars({ it, mine, onRate }) {
  return (
    <div className="stars" role="group" aria-label="Wie gut ist die Frage?">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} className={'star' + (n <= mine ? ' on' : '')} aria-label={`${n} Sterne`} onClick={() => onRate(n === mine ? 0 : n)}>
          <Star size={20} />
        </button>
      ))}
      {it.bewertungen ? (
        <small className="muted">
          Ø {String(it.sterne).replace('.', ',')} ({it.bewertungen})
        </small>
      ) : null}
    </div>
  );
}

function FlagBox({ item, mode, onHide, onSave, onCancel }) {
  const [q, setQ] = useState(item.q);
  const [a, setA] = useState(item.a);
  const [notiz, setNotiz] = useState('');
  const [reset, setReset] = useState(true);
  const changed = q.trim() !== item.q || a.trim() !== item.a;
  return (
    <div className="flagbox">
      <p>
        {mode === 'central'
          ? 'Gilt für alle, sobald es freigegeben ist.'
          : mode === 'report'
            ? 'Geht als Vorschlag an die Admins. Für dich gilt die Korrektur sofort.'
            : 'Korrigieren oder ausblenden'}
      </p>
      <label>
        Frage
        <textarea id="fix-q" rows={2} value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <label>
        Antwort
        <textarea id="fix-a" rows={3} value={a} onChange={(e) => setA(e.target.value)} />
      </label>
      {mode !== 'local' && (
        <label>
          {mode === 'central' ? 'Notiz für den Hinweis (optional)' : 'Was ist falsch?'}
          <textarea id="fix-note" rows={2} value={notiz} onChange={(e) => setNotiz(e.target.value)} />
        </label>
      )}
      {mode === 'central' && (
        <label className="check">
          <input type="checkbox" checked={reset} onChange={(e) => setReset(e.target.checked)} />
          <span>Lernstand bei allen zurücksetzen (aus bei Tippfehlern)</span>
        </label>
      )}
      <div className="actions">
        <button
          className="primary"
          onClick={() => onSave(q.trim(), a.trim(), { notiz: notiz.trim(), zuruecksetzen: reset, melden: notiz.trim() })}
          disabled={!q.trim() || !a.trim() || (mode === 'report' ? !changed && !notiz.trim() : mode === 'central' && !changed)}
        >
          <Check size={18} /> {mode === 'report' ? 'Melden' : mode === 'central' ? 'Zur Freigabe schicken' : 'Korrektur speichern'}
        </button>
        <button onClick={onHide}>Für mich ausblenden</button>
        <button className="link" onClick={onCancel}>
          Abbrechen
        </button>
      </div>
    </div>
  );
}

// Combo und XP im Kopf der Runde, mit kurzem Aufblitzen nach jeder Antwort
function ComboAnzeige({ spiel }) {
  const f = spiel.funke;
  return (
    <span className={'combo-anzeige' + (spiel.combo >= 3 ? ' heiss' : '') + (spiel.combo >= 10 ? ' sehr-heiss' : '')} aria-label={`Combo ${spiel.combo}, ${spiel.xp} XP in dieser Runde`}>
      <b className="combo-flamme" key={spiel.combo}>
        <Icon name="flamme" /> {spiel.combo}
      </b>
      {f && f.xp > 0 && (
        <span className="xp-funke" key={f.key}>
          +{f.xp} XP{f.mult > 1 ? ` ×${String(f.mult).replace('.', ',')}` : ''}
        </span>
      )}
    </span>
  );
}

function Summary({ ctx, pfad, title, results, onClose, antje, spiel = { xp: 0, bestCombo: 0 } }) {
  const b = bilanz(results);
  const ok = b.ersterVersuch;
  const [feier, setFeier] = useState(null);
  const [pfadErgebnis, setPfadErgebnis] = useState(null);
  const [truhen, setTruhen] = useState([]); // Tages- oder Serientruhe und Level-Truhen, kommen nacheinander nach der Feier
  // Rundenende: Serie fürs Tagesziel zählen und Meilensteine prüfen
  useEffect(() => {
    if (!ctx || !results.length) return;
    const { store } = ctx;
    let g = combo0(spielstand(store.data.settings, store.data.days));
    const xpVorher = g.xp - spiel.xp;
    const s = serieAktualisieren(g, { rundeFertig: rundeGeschafft(store.data.settings, ctx.lernItems || []) });
    g = s.g;
    const fs = fieldStats(ctx.lernItems || [], store.data);
    const reife = {};
    for (const [lf, o] of Object.entries(fs)) if (o.total >= 10) reife[lf] = o.ready;
    const labels = Object.fromEntries(Object.keys(reife).map((lf) => [lf, fieldById[lf] ? fieldLabel(fieldById[lf]) : lf]));
    // Lernpfad: Knoten geschafft? Dazu Tagesstand der Prüfungsreife für den Verlauf
    const erste = new Map();
    for (const r of results) if (!erste.has(r.id)) erste.set(r.id, r.r >= Rating.Good);
    const richtigErst = [...erste.values()].filter(Boolean).length;
    let pfadNeu = null;
    if (pfad && pfad.knoten && knotenGeschafft(pfad.art, richtigErst, erste.size)) {
      pfadNeu = pfad;
      g = { ...g, xp: g.xp + (pfad.art === 'boss' ? 100 : 20), pathProgress: { ...g.pathProgress, [pfad.knoten]: localDay() } };
    }
    let tot = 0;
    let rec = 0;
    for (const o of Object.values(fs)) {
      tot += o.total;
      rec += o.recall;
    }
    if (tot) g = { ...g, reifeTage: { ...(g.reifeTage || {}), [localDay()]: Math.round((rec / tot) * 1000) / 1000 } };
    const m = neueMeilensteine(g, { reife, labels });
    store.putSettings({ gamification: m.g });
    setPfadErgebnis(pfad && pfad.knoten ? { geschafft: !!pfadNeu, richtig: richtigErst, gesamt: erste.size, art: pfad.art } : null);
    // Tagesziel geschafft oder neues Level: Truhen. Der Inhalt ist gleich gespeichert, Schließen verliert nichts.
    if (antje) {
      const auf = rundenTruhen(store.data.settings, store.data.days, { xpVorher });
      store.putSettings(auf.patch);
      setTruhen(auf.truhen);
    }
    const gefeiert = [...(pfadNeu && pfadNeu.art === 'boss' ? [{ id: 'boss', titel: `${title} besiegt`, xp: 100 }] : []), ...m.neu];
    if (antje && (gefeiert.length || s.neu || spiel.serieNeu)) setFeier(gefeiert.length ? { art: 'milestone', meilensteine: gefeiert } : { art: 'streak', serie: m.g.streak, g: m.g });
    else klang('fertig', store.data.settings);
  }, []);
  // Tagesrunde vorher beendet: sagen, wie viele heute noch bleiben
  const tag = title === 'Tagesrunde' && results.length ? tagesaufgaben(ctx.lernItems || [], ctx.data, { examDay: ctx.examDay }) : null;
  const causes = {};
  for (const r of results) if (r.cause) causes[r.cause] = (causes[r.cause] || 0) + 1;
  return (
    <div className="session">
      <div className="s-body center ende">
        {antje && results.length > 0 ? (
          <Antje anlass={ok / b.gesamt >= 0.8 ? 'endeGut' : ok / b.gesamt >= 0.5 ? 'endeMittel' : 'endeSchwer'} werte={{ n: ok, m: b.gesamt }} />
        ) : results.length > 0 ? (
          <Ring className="ende-ring" wert={ok / b.gesamt} groesse={148} dicke={14} farbe="#35b866" spur="var(--fuell)" label={`${ok} von ${b.gesamt} richtig`}>
            <b>{Math.round((ok / b.gesamt) * 100)} %</b>
          </Ring>
        ) : null}
        <h1 className="ende-titel">{!tag || tag.fertig ? 'Geschafft' : `${tag.erledigt} von ${tag.gesamt} geschafft`}</h1>
        {results.length > 0 && (
          <div className="ende-zahlen">
            <div>
              <b>
                {ok}/{b.gesamt}
              </b>
              <small><Icon name="richtig" /> richtig</small>
            </div>
            <div>
              <b>
                +<Hochzaehlen bis={spiel.xp} />
              </b>
              <small><Icon name="stern" /> XP</small>
            </div>
            <div>
              <b>{aktuelleSerie(spielstand(ctx.data.settings, ctx.data.days))}</b>
              <small><Icon name="flamme" /> Tage</small>
            </div>
          </div>
        )}
        {results.length > 0 && <Fortschrittszeilen b={b} combo={spiel.bestCombo} />}
        {pfadErgebnis && (
          <p className={pfadErgebnis.geschafft ? 'okmsg pfad-ergebnis' : 'error pfad-ergebnis'}>
            {pfadErgebnis.geschafft
              ? `${pfadErgebnis.art === 'boss' ? 'Boss besiegt' : 'Knoten geschafft'}: ${pfadErgebnis.richtig}/${pfadErgebnis.gesamt} beim ersten Versuch`
              : `${pfadErgebnis.richtig}/${pfadErgebnis.gesamt} beim ersten Versuch, nötig sind ${pfadErgebnis.art === 'boss' ? '70' : '60'} %`}
          </p>
        )}
        {feier && <AntjeOverlay {...feier} onClose={() => setFeier(null)} />}
        {truhen[0] && !feier && <TruheDialog key={truhen[0].id} {...truhen[0]} neu settings={ctx.store.data.settings} onClose={() => setTruhen((x) => x.slice(1))} />}
        {Object.keys(causes).length > 0 && (
          <div className="card">
            <h3>Fehlerursachen</h3>
            <ul className="plain">
              {Object.entries(causes).map(([k, n]) => (
                <li key={k}>
                  {CAUSES[k]}: {n}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="s-fuss fest">
          <div className="s-fuss-innen">
            <button className="primary big" onClick={onClose}>
              Weiter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Was die Runde gebracht hat, je Zeile. Nur, was es wirklich gab.
function Fortschrittszeilen({ b, combo = 0 }) {
  const zeilen = [
    ['keimling', 'Neu gelernt', b.neuGelernt],
    ['hantel', 'Sitzt jetzt', b.sitztJetzt],
    ['nochmal', 'Im zweiten Anlauf', b.zweiterAnlauf],
    ['flamme', 'Richtige am Stück', combo >= 3 ? combo : 0],
    ['kalender', 'Kommt morgen wieder', b.kommtWieder],
  ].filter((z) => z[2]);
  if (!zeilen.length) return null;
  return (
    <ul className="ios-liste fortschritt-zeilen">
      {zeilen.map(([symbol, text, n]) => (
        <li key={text}>
          <Icon name={symbol} />
          <b className="grow">{text}</b>
          <span className="wert">{n}</span>
        </li>
      ))}
    </ul>
  );
}

// Kurze Pause nach etwa zehn Aufgaben. Alles ist schon gespeichert, Aufhören verliert nichts.
function EtappenPause({ antje, etappe, results, rest, onWeiter, onEnde }) {
  return (
    <div className="session">
      <div className="s-body center ende">
        {antje && <Antje anlass="etappe" />}
        <h1 className="ende-titel">
          Etappe {etappe.nr}
          {etappe.von ? ` von ${etappe.von}` : ''} geschafft!
        </h1>
        <Fortschrittszeilen b={bilanz(results)} />
        <div className="s-fuss fest">
          <div className="s-fuss-innen">
            <button className="big" id="etappe-ende" onClick={onEnde}>
              Für heute genug
            </button>
            <button className="primary big" id="etappe-weiter" autoFocus onClick={onWeiter}>
              {rest ? `Weiter, noch ${rest}` : 'Weiter'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Herkunft einer Aufgabe: zugeklappt nur eine kurze Zeile, aufgeklappt Quelle mit Links, Autor, Seite und ID.
function Herkunft({ it, srcName, page }) {
  const zeilen = [];
  if (it.src === 'basis' && !it.autor) zeilen.push(['Quelle', it.quelle || 'Grundbestand']);
  if (it.src === 'import' || (it.src === 'basis' && it.autor)) {
    if (it.quelle) zeilen.push(['Quelle', it.quelle]);
    if (it.autor) zeilen.push(['Autor', it.autor + (it.agent ? ' (' + it.agent + ')' : '')]);
  }
  if (it.src === 'material') zeilen.push(['Quelle', `dein Material${srcName ? ' „' + srcName + '“' : ''}${it.quelle ? ', ' + it.quelle : ''}`]);
  if (it.src === 'ki') zeilen.push(['Quelle', `Von Claude erzeugt, bitte gegenprüfen${it.quelle ? '. Quelle laut Claude: ' + it.quelle : ''}`]);
  if (it.src === 'gen') {
    zeilen.push(['Quelle', it.quelle || 'Formelkatalog der App']);
    zeilen.push(['Werte', 'Zufallswerte, Lösung vom Code gerechnet']);
  }
  if (it.variablen && it.src !== 'gen') zeilen.push(['Werte', 'Zufallswerte, Ergebnis vom Code aus der Formel gerechnet']);
  if (page) zeilen.push(['Formelsammlung', 'S. ' + page]);
  if (it.check) zeilen.push(['Hinweis', 'Wert mit deinem Tabellenbuch abgleichen']);
  if (it.checkNote) zeilen.push(['Korrigiert', it.checkNote]);
  const id = it.server || it.src === 'basis' || it.src === 'import' ? it.id : null;
  if (id) zeilen.push(['ID', id]);
  if (!zeilen.length) return null;
  const kurz = (zeilen.find((z) => z[0] === 'Quelle') || zeilen[0])[1];
  return (
    <details className="src herkunft">
      <summary>
        <span className="kurz">Quelle: <QuellenKurz text={kurz} /></span>
      </summary>
      <dl>
        {zeilen.map(([k, v]) => (
          <React.Fragment key={k}>
            <dt className={k === 'Quelle' ? 'breit' : ''}>{k === 'Quelle' && leseQuellen(v).length > 1 ? 'Quellen' : k}</dt>
            <dd className={k === 'ID' ? 'aufgaben-id' : k === 'Quelle' ? 'breit' : ''}>
              {k === 'Quelle' ? <Quellen text={v} /> : <MitLinks text={v} />}
            </dd>
          </React.Fragment>
        ))}
      </dl>
    </details>
  );
}

// Wie Antje auf die Antwort reagiert
function antjeAnlass({ it, picked, check, beschr, grade, gepasst }) {
  if (gepasst) return 'gepasst';
  if (picked) return picked === it.a ? 'richtig' : 'falsch';
  if (check) return check.ok ? 'richtig' : 'falsch';
  if (beschr) return beschr.richtig === beschr.gesamt ? 'richtig' : 'falsch';
  if (grade) return punkteUrteil(grade.punkte) === 'richtig' ? 'richtig' : 'falsch';
  return 'aufgedeckt';
}
