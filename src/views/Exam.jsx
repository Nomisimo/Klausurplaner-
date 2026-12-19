import React from 'react';
import { AREAS } from '../data/curriculum.js';
import { Card } from './ui.jsx';

export function Exam() {
  return (
    <div className="stack-v">
      <h1 className="page">Klausur</h1>
      <Card className="warn">Testklausuren mit Uhr, Abwahl und Auswertung kommen in Phase 3. Hier schon der Aufbau, nach dem sie gebaut werden.</Card>
      <Card>
        <h2>Schriftliche Prüfung</h2>
        <table className="stack">
          <thead>
            <tr>
              <th>Bereich</th>
              <th>Gewicht</th>
              <th>Zeit</th>
              <th>Aufgaben</th>
            </tr>
          </thead>
          <tbody>
            {AREAS.map((a) => (
              <tr key={a.id}>
                <td>{a.name}</td>
                <td>{a.weight} %</td>
                <td>{a.time}</td>
                <td>{a.tasks}</td>
              </tr>
            ))}
            <tr>
              <td>Projekt realisieren + Fachgespräch</td>
              <td>50 %</td>
              <td>35 h + max. 30 min</td>
              <td>Betrieblicher Auftrag mit Dokumentation</td>
            </tr>
          </tbody>
        </table>
        <p className="src">Nach PAL-Übersicht Winter 2026/27, kann sich für Sommer 2027 noch ändern.</p>
      </Card>
      <Card>
        <h2>Bestanden ist nur, wenn alles zutrifft</h2>
        <ul className="points">
          <li>Gesamtergebnis mindestens „ausreichend“</li>
          <li>Projekt und Energieversorgung jeweils mindestens „ausreichend“</li>
          <li>mindestens zwei weitere Bereiche „ausreichend“</li>
          <li>kein Bereich „ungenügend“</li>
        </ul>
        <p className="muted">Hilfsmittel laut PAL: Formelsammlung, Tabellenbuch, gedruckte MVStättV, Wörterbuch, Zeichenwerkzeug, nicht programmierbarer Taschenrechner. In WiSo keine.</p>
      </Card>
    </div>
  );
}
