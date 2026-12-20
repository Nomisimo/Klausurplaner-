import React from 'react';
import { fz } from '../formelzeichen.js';

export function Bar({ value, tone }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className={'bar ' + (tone || '')} role="meter" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ width: pct + '%' }} />
    </div>
  );
}

export function pct(v) {
  return Math.round(v * 100) + ' %';
}

export function Card({ children, className = '' }) {
  return <section className={'card ' + className}>{children}</section>;
}

// URLs in einem Text als Links, alles andere als Text
export function MitLinks({ text }) {
  const teile = String(text || '').split(/(https?:\/\/[^\s<>"]+)/g);
  return teile.map((t, i) =>
    i % 2 ? (
      <a key={i} href={t.replace(/[.,;:)]+$/, '')} target="_blank" rel="noopener noreferrer">
        {t.replace(/^https?:\/\/(www\.)?/, '').replace(/[.,;:)]+$/, '')}
      </a>
    ) : (
      fz(t)
    ),
  );
}
