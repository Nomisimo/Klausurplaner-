import React, { useEffect, useState } from 'react';
import { Share, Trash2 } from 'lucide-react';
import { status, vorbereiten, einschalten, ausschalten, testSenden, geraetEntfernen, geraetId, einstellungen, istAn, schalten, zeitSetzen, zeitOk, verweigertText } from '../mitteilungen.js';

// Profil → Meine Einstellungen → Mitteilungen. Nur mit Server-Konto.
export function EinstellungenMitteilungen({ ctx }) {
  const [st, setSt] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [text, setText] = useState('');
  const laden = () => status().then(setSt);
  useEffect(() => {
    laden();
    vorbereiten();
  }, []);

  if (!st) return <div className="card einstellungen muted">Lädt …</div>;

  const hinweis = {
    desktop: 'Mitteilungen kommen in dieser App später. Am Handy gehen sie schon in der Web-App.',
    'ios-home': null,
    'kein-push': 'Dieser Browser kann keine Mitteilungen empfangen. Öffne den Prüfungsplaner über die Adresse deines Servers, am iPhone vom Home-Bildschirm.',
  }[st.zustand];

  const umschalten = async (an) => {
    setLaeuft(true);
    setText('');
    const r = an ? await einschalten() : (await ausschalten(), { ok: true });
    if (!r.ok) setText(r.text);
    await laden();
    setLaeuft(false);
  };
  const test = async () => {
    setText('');
    try {
      const r = await testSenden();
      setText(r.ok ? 'Testmitteilung ist unterwegs.' : 'Der Push-Dienst hat sie nicht angenommen. Schalte die Mitteilungen aus und wieder an.');
    } catch (e) {
      setText(e.message);
    }
  };

  const eig = einstellungen(ctx.data.settings);
  const inhalte = st.info ? st.info.inhalte : [];
  const andere = st.info ? st.info.geraete.filter((g) => g.id !== geraetId()) : [];

  return (
    <>
      <div className="card einstellungen" id="mitteilungen">
        {st.text && <p className="warn">{st.text}</p>}
        {hinweis && <p className="muted">{hinweis}</p>}
        {st.zustand === 'ios-home' && (
          <div className="mitteilungen-ios">
            <p>Am iPhone gehen Mitteilungen nur, wenn der Prüfungsplaner auf dem Home-Bildschirm liegt:</p>
            <ol>
              <li>
                Unten auf Teilen tippen <Share size={15} aria-label="Teilen" />
              </li>
              <li>„Zum Home-Bildschirm“ wählen</li>
              <li>Die App von dort öffnen und hier einschalten</li>
            </ol>
          </div>
        )}
        {st.zustand === 'ok' && (
          <>
            <label className="schalter-zeile">
              <span>Mitteilungen auf diesem Gerät</span>
              <input type="checkbox" className="ios-schalter" role="switch" id="mitt-an" checked={!!st.an} disabled={laeuft} onChange={(e) => umschalten(e.target.checked)} />
            </label>
            {st.erlaubnis === 'denied' && !st.an && <p className="muted">{verweigertText()}</p>}
            {st.an && (
              <button id="mitt-test" onClick={test}>
                Testmitteilung senden
              </button>
            )}
          </>
        )}
        {text && <p className="muted" role="status">{text}</p>}
      </div>

      {inhalte.length > 0 && (
        <div className="card einstellungen">
          <h3>Welche Mitteilungen?</h3>
          <p className="muted">Gilt für alle deine Geräte. Höchstens zwei Erinnerungen am Tag, dazu Spiele und Anfragen. Nie zwischen 22 und 7 Uhr.</p>
          {inhalte.map((e) => {
            const an = istAn(ctx.data.settings, e);
            const zeit = eig.zeiten[e.id] || e.zeit;
            return (
              <div key={e.id} className="mitteilung-zeile">
                <label className="schalter-zeile">
                  <span>
                    <b>{e.titel}</b>
                    {e.info && <small className="muted">{e.info}</small>}
                  </span>
                  <input type="checkbox" className="ios-schalter" role="switch" id={`mitt-${e.id}`} checked={an} onChange={(x) => ctx.store.putSettings(schalten(ctx.data.settings, e.id, x.target.checked, e.vorgabeAus))} />
                </label>
                {an && e.zeitWaehlbar && (
                  <label className="mitteilung-zeit">
                    Uhrzeit
                    <input
                      type="time"
                      id={`mitt-zeit-${e.id}`}
                      min="07:00"
                      max="21:59"
                      value={zeit}
                      onChange={(x) => zeitOk(x.target.value) && ctx.store.putSettings(zeitSetzen(ctx.data.settings, e.id, x.target.value === e.zeit ? '' : x.target.value))}
                    />
                  </label>
                )}
              </div>
            );
          })}
        </div>
      )}

      {andere.length > 0 && (
        <div className="card einstellungen">
          <h3>Weitere Geräte</h3>
          <ul className="mitteilung-geraete">
            {andere.map((g) => (
              <li key={g.id}>
                <span className="grow">{g.name}</span>
                <button
                  className="icon"
                  aria-label={`${g.name} entfernen`}
                  onClick={async () => {
                    await geraetEntfernen(g.id).catch(() => {});
                    laden();
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

