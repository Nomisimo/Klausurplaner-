import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { AntjeFigur } from '../components/AntjeFigur.jsx';

// Haftungshinweis beim ersten Start. Jede Person bestätigt ihn einmal für ihr Konto
// (gespeichert in den Einstellungen, mit Server also je Konto). Neue Fassung: HAFTUNG_VERSION erhöhen.
export const HAFTUNG_VERSION = 1;
export const haftungOffen = (settings = {}) => !(settings.haftung && settings.haftung.version >= HAFTUNG_VERSION);

export function Haftung({ ctx }) {
  const [gelesen, setGelesen] = useState(false);
  return (
    <div className="haftung">
      <div className="haftung-karte" role="dialog" aria-modal="true" aria-labelledby="haftung-h">
        <AntjeFigur className="haftung-figur" pose="einstieg" />
        <h1 id="haftung-h">
          <ShieldCheck size={22} /> Bevor es losgeht
        </h1>
        <div className="haftung-text">
          <p>Der Prüfungsplaner ist eine private Lernhilfe, kein offizielles Angebot der IHK, der Berufsschule oder eines Ausbildungsbetriebs.</p>
          <ul>
            <li>Aufgaben, Lösungen, Formeln und Erklärungen können Fehler enthalten. Prüfe wichtige Werte mit deinem Tabellenbuch und deinen Unterlagen.</li>
            <li>Die App übernimmt keine Verantwortung und keine Haftung für den Erfolg in Klausuren oder in der Abschlussprüfung.</li>
            <li>Für deine Vorbereitung und dein Ergebnis bist du selbst verantwortlich.</li>
          </ul>
        </div>
        <label className="check haftung-check">
          <input type="checkbox" id="haftung-ok" checked={gelesen} onChange={(e) => setGelesen(e.target.checked)} />
          <span>Ich habe das gelesen und bin einverstanden.</span>
        </label>
        <button className="primary big" id="haftung-weiter" disabled={!gelesen} onClick={() => ctx.store.putSettings({ haftung: { version: HAFTUNG_VERSION, zeit: new Date().toISOString() } })}>
          Akzeptieren und weiter
        </button>
      </div>
    </div>
  );
}
