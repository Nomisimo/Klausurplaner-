import React from 'react';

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
