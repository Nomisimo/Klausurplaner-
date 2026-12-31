import React from 'react';
import { AREAS, BERUF } from '../data/curriculum.js';
import { Card } from './ui.jsx';

export function Exam() {
  const { praktisch, stand, bestanden, hilfsmittel } = BERUF.pruefung;
  return (
    <div className="stack-v klausur">
      <h1 className="page">Klausur</h1>
      <Card className="warn">Testklausuren kommen noch.</Card>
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
            {[...AREAS, ...praktisch].map((a) => (
              <tr key={a.name}>
                <td>{a.name}</td>
                <td>{a.weight} %</td>
                <td>{a.time}</td>
                <td>{a.tasks}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="src">{stand}</p>
      </Card>
      <Card>
        <h2>Bestanden ist nur, wenn alles zutrifft</h2>
        <ul className="points">
          {bestanden.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <p className="muted">{hilfsmittel}</p>
      </Card>
    </div>
  );
}
