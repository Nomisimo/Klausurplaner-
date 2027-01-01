import React from 'react';

// Eigene Icons statt Emojis, alle auf 24 × 24 gezeichnet. Ohne Verläufe, damit keine IDs doppelt in der Seite stehen.
// Bunte Motive haben feste Farben, die einfachen Zeichen darunter nehmen die Textfarbe an.
const strich = { fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' };
const STERN = 'M12 3l2.8 5.9 6.4.8-4.7 4.4 1.2 6.400L12 17.400l-5.7 3.1 1.2-6.400L2.8 9.700l6.4-.8z';

const BUNT = {
  flamme: (
    <>
      <path fill="#f4481e" d="M12.7 1.200c.5 3.3 2.9 4.9 4.9 7.3 1.6 1.9 2.7 4 2.7 6.500a8.3 8.3 0 0 1-16.6 0c0-2.7 1.2-4.9 3-6.6.2 1.5.8 2.6 1.9 3.1-.4-4.1 1-7.8 4.1-10.300z" />
      <path fill="#ff9d1c" d="M12.7 7.800c.3 2.6 4.3 4 4.3 8a5 5 0 0 1-10 0c0-1.8.8-3.2 1.9-4.2.3 1.2.8 1.8 1.7 2-.3-2.3.5-4.4 2.1-5.800z" />
      <path fill="#ffe16b" d="M12.1 14c.3 1.4 2.4 2 2.4 4.100a2.5 2.5 0 0 1-5 0c0-1.9 1.9-2.4 2.6-4.100z" />
    </>
  ),
  stern: (
    <>
      <path fill="#ffc42b" stroke="#ffc42b" strokeWidth="2.2" strokeLinejoin="round" d={STERN} />
      <path fill="#f29a0c" d="M12 17.400l5.7 3.1-1.2-6.4 4.7-4.4-4.3-.6c.9 4.4-1.3 7.4-4.9 8.300z" />
      <path fill="none" stroke="#fff3c4" strokeWidth="1.7" strokeLinecap="round" d="M6.4 10.700l3.1-.5 1.2-2.6" />
    </>
  ),
  ziel: (
    <>
      <circle cx="11" cy="13" r="10" fill="#e23d36" />
      <circle cx="11" cy="13" r="6.7" fill="#fff" />
      <circle cx="11" cy="13" r="3.5" fill="#e23d36" />
      <path fill="none" stroke="#173b5e" strokeWidth="1.9" strokeLinecap="round" d="M11 13l7.5-7.5" />
      <path fill="#35a8e8" stroke="#35a8e8" strokeWidth="1.2" strokeLinejoin="round" d="M17 7V4.200L20 1.300l.6 2.1 2.1.6L19.8 7z" />
    </>
  ),
  eis: (
    <>
      <path fill="#dff6ff" stroke="#dff6ff" strokeWidth="1.6" strokeLinejoin="round" d="M12 2.600l8.6 4.700L12 12 3.4 7.300z" />
      <path fill="#86d3f8" stroke="#86d3f8" strokeWidth="1.6" strokeLinejoin="round" d="M3.4 7.300L12 12v9.400l-8.6-4.700z" />
      <path fill="#3f9fdd" stroke="#3f9fdd" strokeWidth="1.6" strokeLinejoin="round" d="M20.6 7.300L12 12v9.400l8.6-4.700z" />
      <path fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" d="M5.6 11.200v3.600M8.6 15.200v2.2" />
    </>
  ),
  pokal: (
    <>
      <path fill="none" stroke="#e8950f" strokeWidth="2.2" d="M6.5 5H2.800c0 4 1.6 6.5 5 7M17.5 5h3.700c0 4-1.6 6.5-5 7" />
      <path fill="#e8950f" d="M10.3 13h3.400v5h-3.400z" />
      <path fill="#ffc42b" d="M5.8 2h12.400v6.500c0 4-2.6 6.6-6.2 6.600s-6.2-2.6-6.2-6.600z" />
      <path fill="#f0a21a" d="M14.6 2h3.600v6.500c0 4-2.6 6.6-6.2 6.6 2-1.6 2.6-4.5 2.6-7.600z" />
      <path fill="none" stroke="#fff3c4" strokeWidth="1.7" strokeLinecap="round" d="M8.5 4.800v3.6" />
      <rect x="6.3" y="17.5" width="11.4" height="4.8" rx="1.4" fill="#8a4b25" />
    </>
  ),
  joker: (
    <>
      <rect x="8.2" y="2.2" width="12.2" height="17.4" rx="2.4" fill="#7d4fd0" transform="rotate(13 14.3 10.9)" />
      <rect x="3" y="3.8" width="13.2" height="18.4" rx="2.4" fill="#fff" stroke="#d6cbe9" strokeWidth=".8" />
      <path fill="#e23d36" d="M9.6 15.800H6L4.9 10.400c1.7-.4 2.9.2 3.5 1.500z" />
      <path fill="#35a8e8" d="M9.6 15.800h3.600l1.1-5.400c-1.7-.4-2.9.2-3.5 1.500z" />
      <path fill="#ffb420" d="M7.3 15.800L9.6 8l2.3 7.800z" />
      <rect x="5.7" y="15.6" width="7.8" height="2.5" rx="1.2" fill="#5d35a8" />
      <circle cx="5" cy="10" r="1.3" fill="#ffb420" />
      <circle cx="14.2" cy="10" r="1.3" fill="#ffb420" />
      <circle cx="9.6" cy="7.4" r="1.4" fill="#e23d36" />
    </>
  ),
  funkeln: (
    <>
      <path fill="#ffc42b" stroke="#ffc42b" strokeWidth="1.2" strokeLinejoin="round" d="M9.5 5.200c.9 5 2.3 6.4 7.3 7.3-5 .9-6.4 2.3-7.3 7.3-.9-5-2.3-6.4-7.3-7.3 5-.9 6.4-2.3 7.3-7.300z" />
      <path fill="#ff8f3a" stroke="#ff8f3a" strokeLinejoin="round" d="M18.3 1.800c.5 2.6 1.2 3.3 3.8 3.8-2.6.5-3.3 1.2-3.8 3.8-.5-2.6-1.2-3.3-3.8-3.8 2.6-.5 3.3-1.2 3.8-3.800z" />
      <path fill="#b88cf2" stroke="#b88cf2" strokeLinejoin="round" d="M18.6 15.800c.4 2 1 2.6 3 3-2 .4-2.6 1-3 3-.4-2-1-2.6-3-3 2-.4 2.6-1 3-3z" />
    </>
  ),
  geschenk: (
    <>
      <path fill="none" stroke="#ffc42b" strokeWidth="2.2" strokeLinejoin="round" d="M12 7.200C8 7.2 6 5.6 6.7 3.700c.8-2 4.3-1.3 5.3 3.5 1-4.8 4.5-5.5 5.3-3.5.7 1.9-1.3 3.5-5.3 3.500z" />
      <path fill="#c92f3c" d="M3.3 11h17.400v9a2 2 0 0 1-2 2H5.300a2 2 0 0 1-2-2z" />
      <rect x="2" y="7" width="20" height="5" rx="1.5" fill="#ee4f57" />
      <path fill="#ffc42b" d="M10.2 7h3.600v15h-3.600z" />
    </>
  ),
  schloss: (
    <>
      <path fill="none" stroke="#9fb0bb" strokeWidth="2.8" d="M7.2 11V7.300a4.8 4.8 0 0 1 9.6 0V11" />
      <rect x="3.8" y="10" width="16.4" height="12" rx="3" fill="#ffc42b" />
      <path fill="#f0a21a" d="M3.8 17.500h16.400V19a3 3 0 0 1-3 3H6.800a3 3 0 0 1-3-3z" />
      <path fill="#6b3d12" d="M12 13a1.9 1.9 0 0 1 1 3.500V19h-2v-2.500a1.9 1.9 0 0 1 1-3.500z" />
    </>
  ),
  richtig: (
    <>
      <circle cx="12" cy="12" r="10.5" fill="#2fa866" />
      <path fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" d="M7 12.600l3.5 3.500L17.2 8.6" />
    </>
  ),
  keimling: (
    <>
      <path fill="none" stroke="#2f8f4e" strokeWidth="2.4" strokeLinecap="round" d="M12 19v-8" />
      <path fill="#6fd07c" d="M12 11.800C12 6.3 15.5 3 22 3c0 6-3.8 9.3-10 8.800z" />
      <path fill="#3fb25f" d="M12 14.500C12 9.8 8.6 7 2 7c.2 5.3 3.8 8.2 10 7.500z" />
      <path fill="#9a5b32" d="M3.5 21.800c.6-3 3.8-4.8 8.5-4.800s7.9 1.8 8.5 4.800z" />
    </>
  ),
  hantel: (
    <g transform="rotate(-35 12 12)">
      <path fill="#b9c6cf" d="M5 10.500h14v3H5z" />
      <rect x="4.3" y="5" width="4.2" height="14" rx="1.6" fill="#ee5a4f" />
      <rect x="15.5" y="5" width="4.2" height="14" rx="1.6" fill="#ee5a4f" />
      <rect x="1" y="7.5" width="3.8" height="9" rx="1.5" fill="#b9332f" />
      <rect x="19.2" y="7.5" width="3.8" height="9" rx="1.5" fill="#b9332f" />
    </g>
  ),
  nochmal: (
    <>
      <circle cx="12" cy="12" r="10.5" fill="#2f8fd8" />
      <path fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" d="M6.6 11.500a5.5 5.5 0 0 1 9.3-3.300M17.4 12.500a5.5 5.5 0 0 1-9.3 3.3" />
      <path fill="#fff" stroke="#fff" strokeLinejoin="round" d="M17.8 5.700v4.500h-4.500zM6.2 18.300v-4.500h4.500z" />
    </>
  ),
  kalender: (
    <>
      <rect x="2.5" y="4" width="19" height="18" rx="3.2" fill="#d3dfe7" />
      <path fill="#e8473f" d="M2.5 10V7.200A3.2 3.2 0 0 1 5.7 4h12.600a3.2 3.2 0 0 1 3.2 3.200V10z" />
      <path fill="none" stroke="#8a2a2a" strokeWidth="2.2" strokeLinecap="round" d="M7.5 2.300v3.500M16.5 2.300v3.5" />
      <path fill="#a9bac5" d="M5.7 12.300h3v3h-3zM10.5 12.300h3v3h-3zM5.7 16.700h3v3h-3zM10.5 16.700h3v3h-3zM15.3 12.300h3v3h-3z" />
      <rect x="14.6" y="16" width="4.4" height="4.4" rx="1.2" fill="#2f8fd8" />
    </>
  ),
  bild: (
    <>
      <rect x="1.5" y="3.5" width="21" height="17" rx="3" fill="#d3dfe7" />
      <path fill="#8fd3f6" d="M4 6h16v12H4z" />
      <circle cx="15.8" cy="9.3" r="1.9" fill="#ffc42b" />
      <path fill="#3fb25f" d="M4 18v-3.200l4.5-4.6 4.3 4.4 2-1.800L20 16.500V18z" />
    </>
  ),
  abspielen: (
    <>
      <rect x="1.5" y="4" width="21" height="16" rx="4.5" fill="#2f8fd8" />
      <path fill="#fff" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" d="M9.8 8.500l6 3.5-6 3.500z" />
    </>
  ),
};

const EINFACH = {
  haken: <path {...strich} d="M4.5 12.800l5 5L19.5 6.8" />,
  kreuz: <path {...strich} d="M6 6l12 12M18 6L6 18" />,
  ungefaehr: <path {...strich} d="M4 13.500c2.7-4 5.3-4 8-1.500s5.3 2.5 8-1.5" />,
  frage: (
    <>
      <path {...strich} d="M8 8.300C8 5.8 9.7 4.2 12 4.200s4 1.5 4 3.800c0 3-4 3.2-4 6.3" />
      <circle cx="12" cy="19.5" r="1.9" fill="currentColor" />
    </>
  ),
  weiter: <path {...strich} d="M4 12h16M13.5 5.500L20 12l-6.5 6.5" />,
  zurueck: <path {...strich} d="M20 12H4M10.5 5.500L4 12l6.5 6.5" />,
  kaestchen: <rect x="4" y="4" width="16" height="16" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" />,
};

export const ICONS = { ...BUNT, ...EINFACH };

// Ein Icon im Text, so groß wie die Schrift. Mit label liest es auch ein Screenreader vor.
export function Icon({ name, label, className = '' }) {
  return (
    <svg className={`icon icon-${name} ${className}`.trim()} viewBox="0 0 24 24" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      {ICONS[name] || ICONS.geschenk}
    </svg>
  );
}
