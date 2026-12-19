import React from 'react';
import { ExternalLink } from 'lucide-react';
import { useInhalt } from '../inhalte.js';

// Links zu den Moodle-Kursen eines Fachs oder Themas. Die Links pflegt ein Admin unter Konto.
export function MoodleLinks({ ctx, fach, thema, kompakt }) {
  const m = useInhalt(ctx.store, 'moodle');
  if (!m) return null;
  const links = (fach ? (m.faecher || {})[fach] : (m.themen || {})[thema]) || [];
  if (!links.length) return null;
  return (
    <div className={'moodle' + (kompakt ? ' kompakt' : '')}>
      {!kompakt && <h3>In Moodle</h3>}
      {links.map((l) => (
        <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">
          <ExternalLink size={14} /> {l.titel}
        </a>
      ))}
    </div>
  );
}
