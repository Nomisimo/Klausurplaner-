import test from 'node:test';
import assert from 'node:assert/strict';
import { standbild } from '../src/standbild.js';

test('Standbild: wandernde Punkte entfallen, der Schaltplan bleibt', () => {
  const s = standbild('<svg><path d="M0 0 H9"/><circle r="3"><animateMotion path="M0 0 H9" dur="5s"/></circle><circle cx="4" r="2"/></svg>');
  assert.equal(s, '<svg><path d="M0 0 H9"/><circle cx="4" r="2"/></svg>');
});

test('Standbild: beschriftete Teile bleiben am Anfang des Wegs', () => {
  const s = standbild('<svg><g><text>Last</text><animateMotion path="M10 20 H90"/></g></svg>');
  assert.equal(s, '<svg><g transform="translate(10 20)"><text>Last</text></g></svg>');
});

test('Standbild: Balken fertig, Linien gezeichnet, Wellen verteilt, CSS steht', () => {
  assert.match(standbild('<svg><rect width="0"><animate attributeName="width" values="0;290"/></rect></svg>'), /<rect width="290"><\/rect>/);
  assert.match(standbild('<svg><path stroke-dashoffset="80"><animate attributeName="stroke-dashoffset" from="80" to="0"/></path></svg>'), /stroke-dashoffset="0"/);
  assert.match(standbild('<svg><circle r="10"><animate attributeName="r" values="10;130" dur="4s" begin="1s"/></circle></svg>'), /r="100"/);
  assert.match(standbild('<svg><style>@keyframes a{0%{opacity:0}}.x{animation:a 1s}</style></svg>'), /\*\{animation:none!important\}<\/style>/);
});

test('Standbild: ohne Animation bleibt das SVG unverändert', () => {
  const s = '<svg viewBox="0 0 1 1"><!-- x --><text>a &lt; b</text></svg>';
  assert.equal(standbild(s), s);
  assert.equal(standbild(null), '');
});
