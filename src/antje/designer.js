// Antje zum Selbstgestalten: gezeichnete Ebenen statt der fertigen Motive, damit Farben und Kleidung frei kombinierbar sind.
// Gespeichert in den Einstellungen als avatar = { fell, augen, … }, nur Kennungen aus TEILE, keine Farben und kein SVG.
// Der Planer-Server lässt dieselben Felder durch (src/profil.js), Freunde sehen das Bild also ohne weitere Daten.
const L = '#102b4d'; // Linie

const FELL = {
  blau: { titel: 'Blau', f: '#61ace3', s: '#4d8dc6', b: '#a5d5f1' },
  grau: { titel: 'Grau', f: '#9aa9b8', s: '#7c8b9b', b: '#d3dce4' },
  braun: { titel: 'Braun', f: '#b98a66', s: '#966c4c', b: '#e6cbb1' },
  mint: { titel: 'Mint', f: '#6fcbb0', s: '#4fa88f', b: '#bdeadb' },
  lila: { titel: 'Lila', f: '#a78bdc', s: '#866bbd', b: '#d8c9f3' },
  rosa: { titel: 'Rosa', f: '#ee9ab5', s: '#cf7894', b: '#fbd3df' },
  nacht: { titel: 'Nachtblau', f: '#4c6799', s: '#3a507a', b: '#93abd3' },
};
// f Fläche, s Schatten, h Licht. Für Mütze und Shirt
const STOFF = {
  rot: { titel: 'Rot', f: '#f46e49', s: '#cf5140', h: '#f2906e' },
  gelb: { titel: 'Gelb', f: '#f8ca57', s: '#e09e47', h: '#fbdf95' },
  gruen: { titel: 'Grün', f: '#59b87c', s: '#3f9462', h: '#8ad3a5' },
  petrol: { titel: 'Petrol', f: '#2f8f9d', s: '#22707c', h: '#62b4bf' },
  lila: { titel: 'Lila', f: '#8f6fd1', s: '#7053ae', h: '#b39be4' },
  pink: { titel: 'Pink', f: '#e86a9a', s: '#c44d7c', h: '#f29cbd' },
  schwarz: { titel: 'Schwarz', f: '#3a4256', s: '#272d3d', h: '#5d667d' },
  weiss: { titel: 'Weiß', f: '#f3f6fa', s: '#cdd6e2', h: '#ffffff' },
};
const GRUND = {
  himmel: { titel: 'Himmel', f: '#dcefff' },
  sand: { titel: 'Sand', f: '#fbe9c6' },
  minze: { titel: 'Minze', f: '#cdf0dd' },
  flieder: { titel: 'Flieder', f: '#e4daf8' },
  koralle: { titel: 'Koralle', f: '#ffd3c4' },
  nacht: { titel: 'Nacht', f: '#24344f' },
  buehne: { titel: 'Bühne', f: '#2b2140' },
  meer: { titel: 'Meer', f: '#bfe6f5' },
};

const p = (d, fill, w = 0, mehr = '') => `<path d="${d}" fill="${fill}"${w ? ` stroke="${L}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ''}${mehr}/>`;
const strich = (d, w = 3, farbe = L) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const spiegel = (s) => s + `<g transform="matrix(-1 0 0 1 240 0)">${s}</g>`;

const KOERPER = 'M72 146C50 160 34 194 28 250H186C185 226 181 206 175 192L168 146Z';
const ARM = 'M158 150C174 146 184 136 192 120L217 131C211 160 197 184 172 200Z';
const KOPF = 'M120 34C84 34 66 58 63 84C59 95 56 106 58 119C60 136 70 147 84 153C102 160 138 160 156 153C170 147 180 136 182 119C184 106 181 95 177 84C174 58 156 34 120 34Z';
const HAND = 'M-13 17C-14 8 -14 3 -13 -3C-21 -5 -25 -14 -20 -18C-15 -21 -10 -14 -7 -11C-9 -20 -10 -31 -3 -32C3 -33 4 -23 5 -16C6 -24 9 -32 14 -30C20 -28 17 -19 14 -12C18 -18 24 -20 26 -15C28 -9 20 1 16 7C14 11 13 15 12 20Z';
const hand = (f, s) => `<g transform="translate(207 112) rotate(24)">${p(HAND, f, 3.2)}${strich('M-6 -9C-5 -6 -4 -4 -2 -3', 2.2, s)}</g>`;

const AUGE = (blick = '') => `<ellipse cx="94" cy="93" rx="10.5" ry="13" fill="#fff" stroke="${L}" stroke-width="2.6"/><ellipse cx="96" cy="95" rx="7" ry="9.5" fill="${L}"/><circle cx="98.5" cy="90.5" r="2.8" fill="#fff"/>${blick}`;
const BRAUE = strich('M85 75C89 71 95 70 100 73', 2.8);
const AUGEN = {
  offen: { titel: 'Offen', z: () => spiegel(BRAUE) + AUGE() + `<g transform="translate(52 0)">${AUGE()}</g>` },
  froh: { titel: 'Froh', z: () => spiegel(BRAUE + strich('M84 96C88 85 100 85 104 96', 4)) },
  zwinkern: { titel: 'Zwinkern', z: () => spiegel(BRAUE) + AUGE() + strich('M136 95C141 88 151 88 156 95', 4) },
  wimpern: { titel: 'Wimpern', z: () => spiegel(BRAUE + strich('M85 86L78 82M83 92L76 91', 2.6)) + AUGE() + `<g transform="translate(52 0)">${AUGE()}</g>` },
  laessig: { titel: 'Lässig', z: (c) => spiegel(BRAUE) + [0, 52].map((x) => `<g transform="translate(${x} 0)">${AUGE()}${p('M82.5 93C82 74 106 74 105.5 93Z', c.f, 2.6)}</g>`).join('') },
  sterne: { titel: 'Sterne', z: () => spiegel(BRAUE + p('M94 80L98 89L108 90L100.500 96.500L103 106L94 101L85 106L87.500 96.500L80 90L90 89Z', '#f8ca57', 2.4)) },
};

const ZAHN = p('M97 131L111 133C111 142 108 151 104 152C99 151 97 142 97 131Z', '#f3f8f7', 2.8);
const MUND = {
  laecheln: { titel: 'Lächeln', z: () => strich('M112 145C116 149 124 149 128 145', 2.6) },
  lachen: { titel: 'Lachen', z: () => p('M106 131H134C135 146 129 154 120 154C111 154 105 146 106 131Z', '#7b454c', 2.8) + p('M111 147C115 141 125 141 129 147C125 153 115 153 111 147Z', '#e0837a') },
  zunge: { titel: 'Zunge raus', z: () => p('M108 131H132C133 142 127 147 120 147C113 147 107 142 108 131Z', '#7b454c', 2.8) + p('M114 141C114 137 126 137 126 141V152C126 160 114 160 114 152Z', '#e0837a', 2.4) + strich('M120 143V151', 1.8, '#b85f58') },
  staunen: { titel: 'Staunen', z: () => p('M120 135C126 135 128 140 128 145C128 151 125 155 120 155C115 155 112 151 112 145C112 140 114 135 120 135Z', '#7b454c', 2.8) },
};
const SCHNURR = spiegel(strich('M84 113C74 109 64 109 54 111M84 120C74 121 66 124 58 130', 2.4));
const schnauze = (c) => p('M120 107C107 104 85 108 84 121C83 134 104 138 120 127C136 138 157 134 156 121C155 108 133 104 120 107Z', c.b, 3) + strich('M120 114V127', 2.6) + p('M109 104C109 99 131 99 131 104C131 111 125 115 120 115C115 115 109 111 109 104Z', L) + strich('M114 103C117 101.500 120 101.500 122 102', 1.8, '#6b86a8') + `<g fill="${L}"><circle cx="99" cy="118" r="1.300"/><circle cx="95" cy="123" r="1.300"/><circle cx="141" cy="118" r="1.300"/><circle cx="145" cy="123" r="1.300"/></g>`;

const DETAIL = {
  ohne: { titel: 'Ohne', z: () => '' },
  wangen: { titel: 'Rote Wangen', z: () => spiegel('<ellipse cx="73" cy="109" rx="9" ry="6" fill="#f2637e" opacity=".45"/>') },
  sprossen: { titel: 'Sommersprossen', z: (c) => spiegel(`<g fill="${c.s}"><circle cx="69" cy="102" r="2"/><circle cx="76" cy="105" r="2"/><circle cx="69" cy="109" r="1.800"/></g>`) },
  bart: { titel: 'Schnauzer', vorn: () => spiegel(p('M120 117C110 111 96 116 92 126C88 132 82 131 79 128C81 139 97 142 107 136C113 133 118 129 120 125Z', '#6b4630', 2.8)) },
  locke: { titel: 'Haarlocke', z: () => '', oben: (c) => p('M116 37C108 26 116 12 130 14C124 18 124 23 129 25C136 22 140 27 138 33C133 30 129 35 126 38Z', c.s, 2.8) },
};

const ZOPF = [82, 101, 120, 139, 158];
const KOPFTEILE = {
  muetze: {
    titel: 'Wollmütze',
    farbe: 'kopfFarbe',
    z: (c) =>
      p('M70 60C76 28 96 13 120 13C144 13 164 28 170 60Z', c.f, 3.2) +
      p('M146 22C160 31 166 44 168 58L154 52C154 40 152 30 146 22Z', c.s) +
      strich('M88 38C93 29 101 23 110 21', 4, c.h) +
      p('M60 81C58 68 62 57 70 53C100 38 140 38 170 53C178 57 182 68 180 81C146 60 94 60 60 81Z', c.f, 3.2) +
      p('M168 54C177 58 180 68 178 77C173 74 168 71 163 69Z', c.s) +
      ZOPF.map((x) => strich(`M${x} ${x === 120 ? 47 : Math.abs(x - 120) < 30 ? 49 : 55}L${x + (x - 120) * 0.05} ${x === 120 ? 60 : Math.abs(x - 120) < 30 ? 61 : 66}`, 2.6, c.s)).join(''),
  },
  ohne: { titel: 'Ohne', z: () => '' },
  helm: {
    titel: 'Schutzhelm',
    truhe: 'helm',
    z: () =>
      p('M64 68C62 32 86 10 120 10C154 10 178 32 176 68Z', '#f8ca57', 3.2) +
      p('M150 19C168 30 174 48 173 66L158 64C160 46 158 30 150 19Z', '#e09e47') +
      p('M108 11C104 28 103 46 104 62H136C137 46 136 28 132 11C124 9 116 9 108 11Z', '#fbdf95', 2.4) +
      strich('M80 42C84 32 89 26 96 22', 4, '#fdeec2') +
      p('M52 76C52 67 62 62 74 61C104 56 136 56 166 61C178 62 188 67 188 76C188 80 184 81 179 79C142 67 98 67 61 79C56 81 52 80 52 76Z', '#f8ca57', 3.2) +
      strich('M66 71C100 61 140 61 174 71', 2, '#e09e47'),
  },
  kletterhelm: {
    titel: 'Kletterhelm',
    truhe: 'klettergurt',
    unten: () => strich('M66 80C64 108 74 138 98 153M174 80C176 108 166 138 142 153', 5, '#3a4256'),
    z: () =>
      p('M60 76C54 36 82 9 120 9C158 9 186 36 180 76C160 61 80 61 60 76Z', '#f46e49', 3.2) +
      p('M154 20C174 32 180 52 177 71L164 66C166 48 164 32 154 20Z', '#cf5140') +
      spiegel(p('M90 25C97 21 104 20 110 20L108 32C101 32 96 34 91 37Z', '#3a4256', 2) + p('M76 40C78 36 81 33 84 31L87 42C83 45 80 48 78 52Z', '#3a4256', 2)) +
      strich('M64 70C84 57 156 57 176 70', 3, '#3a4256'),
  },
  suedwester: {
    titel: 'Südwester',
    truhe: 'friesennerz',
    z: () =>
      p('M72 58C74 26 94 11 120 11C146 11 166 26 168 58Z', '#f8ca57', 3.2) +
      p('M146 20C160 30 165 44 166 56L152 52C153 38 151 28 146 20Z', '#e09e47') +
      strich('M120 12V46M97 18C93 28 91 38 91 50M143 18C147 28 149 38 149 50', 2, '#c98a35') +
      p('M38 92C44 66 76 46 120 46C164 46 196 66 202 92C204 98 198 101 193 97C170 72 146 64 120 64C94 64 70 72 47 97C42 101 36 98 38 92Z', '#f8ca57', 3.2) +
      strich('M51 86C70 64 94 55 120 55C146 55 170 64 189 86', 2, '#c98a35'),
  },
  doktorhut: {
    titel: 'Doktorhut',
    truhe: 'doktorhut',
    z: () =>
      p('M66 74C66 56 68 44 74 36H166C172 44 174 56 174 74C146 58 94 58 66 74Z', '#1b3a63', 3.2) +
      p('M120 4L212 32L120 58L28 32Z', '#24497a', 3.2) +
      strich('M44 32L120 10', 2.4, '#5d86b8') +
      strich('M120 31C150 32 176 34 191 40V62', 3, '#e09e47') +
      `<circle cx="120" cy="31" r="4" fill="#f8ca57" stroke="${L}" stroke-width="2"/>` +
      p('M187 62H195L199 84C195 88 187 88 183 84Z', '#f8ca57', 2.6) + strich('M189 70L188 84M193 70L194 84', 1.6, '#c98a35'),
  },
  krone: {
    titel: 'Krone',
    truhe: 'krone',
    z: () =>
      p('M70 66L58 22L88 42L98 8L120 36L142 8L152 42L182 22L170 66C140 54 100 54 70 66Z', '#f8ca57', 3.2) +
      p('M182 22L170 66L156 61L160 38Z', '#e09e47') +
      p('M68 72C67 66 69 62 72 60C102 48 138 48 168 60C171 62 173 66 172 72C140 58 100 58 68 72Z', '#fbdf95', 3) +
      `<g stroke="${L}" stroke-width="2.600"><circle cx="58" cy="21" r="5.500" fill="#fbdf95"/><circle cx="98" cy="8" r="5.500" fill="#fbdf95"/><circle cx="142" cy="8" r="5.500" fill="#fbdf95"/><circle cx="182" cy="21" r="5.500" fill="#fbdf95"/></g>` +
      p('M120 38L127 46L120 54L113 46Z', '#e5484d', 2.2),
  },
};

const BRILLEN = {
  ohne: { titel: 'Ohne', z: () => '' },
  rund: { titel: 'Runde Brille', z: () => strich('M110 93C115 88 125 88 130 93M78 91L63 87M162 91L177 87', 3.2) + `<g fill="#fff" fill-opacity=".22" stroke="${L}" stroke-width="3.600"><circle cx="94" cy="93" r="17"/><circle cx="146" cy="93" r="17"/></g>` },
  sonnenbrille: {
    titel: 'Sonnenbrille',
    truhe: 'sonnenbrille',
    z: () => strich('M74 86L62 82M166 86L178 82', 4) + p('M72 80C88 77 104 78 115 82H125C136 78 152 77 168 80C171 98 164 110 149 110C136 110 129 102 126 91H114C111 102 104 110 91 110C76 110 69 98 72 80Z', '#17253c', 3.2) + strich('M82 88L89 98M89 86L97 98M136 88L143 98M143 86L151 98', 3.4, '#6b86a8'),
  },
};

const armel = (f, s) => p('M157 151C172 147 182 139 189 126L215 138C209 163 197 185 171 203Z', f, 3.2) + strich('M186 134L209 145', 2.4, s);
const HEMD = 'M74 147C51 161 35 194 28 250H187C186 226 182 206 175 192L166 147C142 161 98 161 74 147Z';
const LINKER_ARM = strich('M61 188C56 208 54 228 53 250', 3);
const OBERTEILE = {
  ohne: { titel: 'Ohne', z: () => '' },
  shirt: {
    titel: 'Crew-Shirt',
    farbe: 'oberteilFarbe',
    arm: (c) => armel(c.f, c.s),
    z: (c) => p(HEMD, c.f, 3.2) + p('M171 196C179 212 184 230 185 248H168C172 230 173 212 171 196Z', c.s) + strich('M83 155C104 166 136 166 157 155', 2.4, c.s) + LINKER_ARM + `<text x="118" y="207" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="24" letter-spacing="1.500" fill="${c === STOFF.weiss ? L : '#fff'}">CREW</text>`,
  },
  warnweste: {
    titel: 'Warnweste',
    truhe: 'warnweste',
    z: () =>
      p('M80 149C68 158 60 172 58 190C56 212 55 232 55 250H112L108 176C104 164 94 154 80 149Z', '#f8ca57', 3.2) +
      p('M160 149C166 160 171 176 174 192C180 208 184 230 185 250H128L132 176C136 164 146 154 160 149Z', '#f8ca57', 3.2) +
      p('M57 200H109.500L110.500 216H56Z', '#eef3f8', 2.2) + p('M130.500 200H177L180.500 216H129.500Z', '#eef3f8', 2.2) +
      strich('M70 165C76 172 80 184 81 199M166 166C160 173 157 184 157 199', 7, '#eef3f8') +
      strich('M112 226H128', 4),
  },
  friesennerz: {
    titel: 'Friesennerz',
    truhe: 'friesennerz',
    arm: () => armel('#f8ca57', '#c98a35'),
    z: () =>
      p(HEMD, '#f8ca57', 3.2) +
      p('M171 196C179 212 184 230 185 248H166C171 230 172 212 171 196Z', '#e09e47') +
      LINKER_ARM +
      strich('M120 168V250M132 170V250', 2.4, '#c98a35') +
      `<g fill="#a5d5f1" stroke="${L}" stroke-width="2.200"><circle cx="126" cy="192" r="4.500"/><circle cx="126" cy="216" r="4.500"/></g>` +
      p('M66 146C62 158 72 170 90 174L120 180L150 174C168 170 178 158 174 146C150 164 90 164 66 146Z', '#fbdf95', 3.2) +
      strich('M100 177V200M144 176V200', 3.4, '#fff') + strich('M76 224H98', 3, '#c98a35'),
  },
  klettergurt: {
    titel: 'Klettergurt',
    truhe: 'klettergurt',
    z: () =>
      strich('M84 153C92 172 96 200 94 250M156 153C150 172 146 200 148 250', 12) +
      strich('M84 153C92 172 96 200 94 250M156 153C150 172 146 200 148 250', 7, '#5d667d') +
      strich('M57 218C90 226 150 226 180 218', 14) + strich('M59 218C90 226 150 226 178 218', 8.500, '#5d667d') +
      strich('M95 186H147', 12) + strich('M96 186H146', 7, '#5d667d') +
      `<rect x="111" y="177" width="20" height="18" rx="4" fill="#cdd6e2" stroke="${L}" stroke-width="2.600"/><rect x="117" y="182.500" width="8" height="7" rx="1.500" fill="#5d667d"/><circle cx="121" cy="224" r="9" fill="none" stroke="${L}" stroke-width="7"/><circle cx="121" cy="224" r="9" fill="none" stroke="#f8ca57" stroke-width="3"/>`,
  },
  umhang: {
    titel: 'Königsumhang',
    truhe: 'krone',
    hinten: () => p('M74 146C38 168 16 206 8 256H224C218 226 202 200 184 184L166 146Z', '#cf5140', 3.2) + p('M58 176C44 200 36 226 32 252H14C20 216 36 190 58 176Z', '#f46e49'),
    z: () => p('M66 145C62 156 74 168 96 172C112 175 128 175 144 172C166 168 178 156 174 145C150 163 90 163 66 145Z', '#fbf7ee', 3.2) + `<g fill="${L}"><ellipse cx="80" cy="160" rx="2" ry="3"/><ellipse cx="97" cy="166" rx="2" ry="3"/><ellipse cx="143" cy="166" rx="2" ry="3"/><ellipse cx="160" cy="160" rx="2" ry="3"/></g><circle cx="120" cy="173" r="8" fill="#f8ca57" stroke="${L}" stroke-width="2.800"/>`,
  },
};
const HAENDE = {
  ohne: { titel: 'Ohne', z: (c) => hand(c.f, c.s) },
  handschuhe: { titel: 'VDE-Handschuhe', truhe: 'handschuhe', z: () => hand('#f8ca57', '#c98a35') + p('M187 118C195 119 208 125 214 131L208 146C200 140 190 135 181 133Z', '#f8ca57', 3.2) + strich('M186 126C194 128 203 132 209 137', 2, '#c98a35') },
};

const GRUND_MUSTER = {
  buehne: '<path d="M30 -10L-30 250H90ZM210 -10L150 250H270Z" fill="#b79cff" opacity=".35"/>',
  nacht: '<g fill="#fff" opacity=".8"><circle cx="40" cy="70" r="2.500"/><circle cx="62" cy="34" r="1.800"/><circle cx="196" cy="60" r="2.500"/><circle cx="26" cy="120" r="1.800"/><circle cx="176" cy="22" r="1.800"/></g>',
  meer: '<path d="M0 150Q20 138 40 150T80 150T120 150T160 150T200 150T240 150V240H0Z" fill="#7cc4e4"/><path d="M0 180Q20 168 40 180T80 180T120 180T160 180T200 180T240 180V240H0Z" fill="#4ea6d0"/>',
};

const farbTeile = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { ...v, farbfeld: v.f }]));

// Was man einstellen kann. truhe: gibt es erst, wenn dieses Outfit in einer Truhe war.
export const TEILE = {
  fell: { titel: 'Fell', teile: farbTeile(FELL) },
  augen: { titel: 'Augen', teile: AUGEN },
  mund: { titel: 'Mund', teile: MUND },
  detail: { titel: 'Extras', teile: DETAIL },
  kopf: { titel: 'Kopf', teile: KOPFTEILE },
  kopfFarbe: { titel: 'Farbe der Mütze', teile: farbTeile(STOFF) },
  oberteil: { titel: 'Oberteil', teile: OBERTEILE },
  oberteilFarbe: { titel: 'Farbe des Shirts', teile: farbTeile(STOFF), start: 'schwarz' },
  brille: { titel: 'Brille', teile: BRILLEN },
  haende: { titel: 'Handschuhe', teile: HAENDE },
  grund: { titel: 'Hintergrund', teile: farbTeile(GRUND) },
};
const eigen = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

export const STANDARD = Object.fromEntries(Object.entries(TEILE).map(([k, t]) => [k, t.start || Object.keys(t.teile)[0]]));

// Unbekanntes (neuere App, fremde Daten) fällt auf den Standard zurück
export function avatarNormal(avatar) {
  const a = avatar && typeof avatar === 'object' ? avatar : {};
  return Object.fromEntries(Object.entries(TEILE).map(([k, t]) => [k, eigen(t.teile, a[k]) ? a[k] : STANDARD[k]]));
}

export const teilFrei = (feld, id, sammlung = {}) => {
  const t = TEILE[feld].teile[id];
  return !!t && (!t.truhe || !!(sammlung || {})[`outfit:${t.truhe}`]);
};

// Zufällige Antje, nur aus freigeschalteten Teilen
export function zufallsAvatar(sammlung, zufall = Math.random) {
  return Object.fromEntries(
    Object.entries(TEILE).map(([feld, t]) => {
      const l = Object.keys(t.teile).filter((id) => teilFrei(feld, id, sammlung));
      return [feld, l[Math.floor(zufall() * l.length)]];
    }),
  );
}

// Dieselbe Form ganz in Weiß und dicker, als Stickerrand dahinter
const rand = (svg) => svg.replace(/(fill|stroke)="#[^"]+"/g, '$1="#fff"').replace(/stroke-width="[^"]+"/g, 'stroke-width="13"');

export function avatarSvg(avatar) {
  const a = avatarNormal(avatar);
  const c = FELL[a.fell];
  const hut = KOPFTEILE[a.kopf];
  const hutFarbe = STOFF[a.kopfFarbe];
  const ober = OBERTEILE[a.oberteil];
  const oberFarbe = STOFF[a.oberteilFarbe];
  const detail = DETAIL[a.detail];
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" aria-hidden="true" focusable="false">' +
    `<path d="M0 0H240V240H0Z" fill="${GRUND[a.grund].f}"/>` +
    (GRUND_MUSTER[a.grund] || '') +
    // Etwas kleiner und unten verankert, damit auch Krone und Doktorhut in den Kreis passen
    '<g transform="translate(9 25) scale(.9)">' +
    // Weißer Rand wie bei den Antje-Stickern
    `<g fill="#fff" stroke="#fff" stroke-width="13" stroke-linejoin="round"><path d="${KOERPER}"/><path d="${ARM}"/><path d="${KOPF}"/><path d="${HAND}" transform="translate(207 112) rotate(24)"/></g>` +
    rand(hut.z(hutFarbe) + (ober.hinten ? ober.hinten(oberFarbe) : '')) +
    (ober.hinten ? ober.hinten(oberFarbe) : '') +
    (ober.arm ? ober.arm(oberFarbe) : p(ARM, c.f, 3.2) + strich('M206 140C200 160 190 176 178 188', 4, c.s)) +
    HAENDE[a.haende].z(c) +
    p(KOERPER, c.f, 3.2) +
    p('M172 196C179 212 183 230 184 248H168C172 230 173 212 172 196Z', c.s) +
    p('M78 250C78 202 92 174 120 174C148 174 162 202 162 250Z', c.b) +
    LINKER_ARM +
    ober.z(oberFarbe) +
    p(KOPF, c.f, 3.2) +
    p('M176 92C182 104 182 120 178 131C172 143 158 151 140 154C158 142 172 124 176 92Z', c.s) +
    (detail.z ? detail.z(c) : '') +
    (hut.unten ? hut.unten() : '') +
    AUGEN[a.augen].z(c) +
    SCHNURR +
    MUND[a.mund].z() +
    spiegel(ZAHN) +
    schnauze(c) +
    (detail.vorn ? detail.vorn() : '') +
    BRILLEN[a.brille].z() +
    (a.kopf === 'ohne' && detail.oben ? detail.oben(c) : '') +
    hut.z(hutFarbe) +
    '</g></svg>'
  );
}
