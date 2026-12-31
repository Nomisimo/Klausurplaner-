import React from 'react';
import { BERUF, BERUFE, berufVonLf } from '../data/curriculum.js';
import { waehlbareBerufe, berufWechsel } from '../beruf.js';
import { api } from '../server-api.js';
import { Card, useAsync, Status } from './ui.jsx';

// Auswahl des Berufs, beim ersten Start und unter Meine Einstellungen. Bei nur einem Beruf steht hier nichts.
export function BerufWahl({ ctx }) {
  const berufe = waehlbareBerufe(ctx.store);
  if (berufe.length < 2) return null;
  const offen = ctx.store.berufe;
  return (
    <div className="beruf-wahl">
      <div className="muted" id="beruf-h">
        Dein Beruf
      </div>
      <div className="wahl-chips" role="radiogroup" aria-labelledby="beruf-h">
        {berufe.map((b) => (
          <button key={b.id} id={'beruf-' + b.id} role="radio" aria-checked={BERUF.id === b.id} className={'chip' + (BERUF.id === b.id ? ' an' : '')} onClick={() => ctx.store.putSettings(berufWechsel(ctx.data.settings, b.id))}>
            {b.name}
            {!offen.includes(b.id) && ' (Vorschau)'}
          </button>
        ))}
      </div>
    </div>
  );
}

export function EinstellungBeruf({ ctx }) {
  return (
    <Card className="einstellungen">
      <BerufWahl ctx={ctx} />
      <p className="muted">Aufgaben, Lernfelder, Lexikon und Prüfung richten sich danach. Dein Lernstand bleibt beim Wechseln erhalten, XP und Serie laufen weiter. Prüfungstag und Einstufung merkt sich die App je Beruf.</p>
      {!ctx.allItems.length && <p>Für {BERUF.name} gibt es noch keine Aufgaben.</p>}
    </Card>
  );
}

// Server-Einstellungen: weitere Berufe für alle öffnen
export function VerwaltungBerufe({ ctx }) {
  const { store } = ctx;
  const a = useAsync();
  const setze = (id, an) =>
    a.run(async () => {
      const offen = store.berufe.filter((b) => b !== id);
      store.berufe = (await api('PUT', '/api/lernen/berufe', { offen: an ? [...offen, id] : offen })).berufe;
      store.emit();
    });
  return (
    <Card className="einstellungen">
      <h2>Berufe</h2>
      <p className="muted">Offene Berufe können alle wählen. Geschlossene siehst nur du als Admin, unter Meine Einstellungen → Beruf.</p>
      {BERUFE.map((b, i) => {
        const n = (store.tasks || []).filter((t) => !t.verborgen && berufVonLf(t.lf) === b.id).length;
        return (
          <label key={b.id} className="schalter-zeile">
            <span>
              {`${b.name} (${n} Aufgaben${i ? '' : ', immer offen'})`}
            </span>
            <input type="checkbox" className="ios-schalter" role="switch" id={'beruf-offen-' + b.id} checked={store.berufe.includes(b.id)} disabled={!i || a.busy} onChange={(e) => setze(b.id, e.target.checked)} />
          </label>
        );
      })}
      <Status a={a} />
    </Card>
  );
}
