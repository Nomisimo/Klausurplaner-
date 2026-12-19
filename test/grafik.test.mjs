import { test } from 'node:test';
import assert from 'node:assert/strict';
import { safeSvg } from '../src/importformat.js';

const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50">${inner}</svg>`;

test('animierte SVGs sind erlaubt', () => {
  const smil = svg('<circle id="p" r="4" cx="10" cy="25"><animate attributeName="cx" from="10" to="90" dur="2s" repeatCount="indefinite"/></circle><use href="#p"/>');
  assert.equal(safeSvg(smil), smil);
  const css = svg('<style>@keyframes f{to{opacity:0}} .a{animation:f 1s infinite} @media (prefers-reduced-motion: reduce){.a{animation:none}}</style><rect class="a" width="10" height="10"/>');
  assert.equal(safeSvg(css), css);
});

test('gefährliche SVGs werden abgelehnt', () => {
  for (const inner of ['<script>alert(1)</script>', '<rect onclick="x()"/>', '<image href="data:image/png;base64,AA"/>', '<a href="https://x.de"><text>x</text></a>', '<style>@import url(https://x.de/a.css);</style>', '<rect style="fill:url(https://x.de/p.svg)"/>'])
    assert.equal(safeSvg(svg(inner)), '', inner);
  assert.equal(safeSvg(svg('<rect fill="url(#g)"/>')) !== '', true);
});
