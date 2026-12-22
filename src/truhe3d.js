// Schatztruhe in 3D, direkt mit WebGL gezeichnet (ohne Bibliothek, damit die App klein bleibt).
// truheBuehne(canvas, groesse) liefert { zeichne(pose), weg() }, truheFoto(groesse, offen) ein fertiges Standbild.
// Koordinaten: x nach rechts, y nach oben, z zum Betrachter. Der Deckel dreht sich um die hintere Oberkante des Kastens.

const B = 1.0; // halbe Breite
const H = 0.92; // Höhe des Kastens
const T = 0.68; // halbe Tiefe
const DECKEL_H = 0.62;
const TEIL = { kasten: 0, deckel: 1 };
const STOFF = { holz: 0, metall: 1, leuchtet: 2, stein: 3, innen: 4 };

// Aussehen je Seltenheit
export const SKINS = {
  klein: { holz: [0.5, 0.27, 0.12], holz2: [0.6, 0.34, 0.15], band: [0.52, 0.56, 0.62], schloss: [0.95, 0.7, 0.25], stein: null, breite: 0.92 },
  mittel: { holz: [0.1, 0.27, 0.6], holz2: [0.13, 0.36, 0.74], band: [0.86, 0.9, 0.97], schloss: [1, 0.76, 0.26], stein: [0.2, 0.85, 1], breite: 1 },
  gross: { holz: [0.32, 0.1, 0.52], holz2: [0.43, 0.15, 0.66], band: [1, 0.72, 0.22], schloss: [1, 0.8, 0.34], stein: [1, 0.22, 0.5], breite: 1.1 },
};

const norm = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((x) => x / l);
};

// Sammelt Dreiecke: Ort, Normale, Farbe, Stoff, Teil (11 Zahlen je Ecke)
class Netz {
  constructor() {
    this.d = [];
  }
  ecke(p, n, f, stoff, teil) {
    this.d.push(p[0], p[1], p[2], n[0], n[1], n[2], f[0], f[1], f[2], stoff, teil);
  }
  viereck(p, n, f, stoff, teil) {
    for (const i of [0, 1, 2, 0, 2, 3]) this.ecke(p[i], Array.isArray(n[0]) ? n[i] : n, f, stoff, teil);
  }
  // Quader mit runden Kanten
  quader(m, g, r, f, stoff, teil, N = 5) {
    const innen = g.map((x) => Math.max(0, x - r));
    const punkt = (achse, vz, u, v) => {
      const c = [0, 0, 0];
      c[achse] = vz;
      c[(achse + 1) % 3] = u;
      c[(achse + 2) % 3] = v;
      const p = c.map((x, i) => x * g[i]);
      const k = p.map((x, i) => Math.max(-innen[i], Math.min(innen[i], x)));
      const n = norm(p.map((x, i) => x - k[i]));
      return [k.map((x, i) => m[i] + x + n[i] * r), n];
    };
    // Stützstellen dicht an den Kanten, damit die Rundung rund aussieht
    const st = (i, a) => {
      const e = r / g[a];
      const h = N >> 1;
      return i <= h ? -1 + (e * i) / h : 1 - (e * (N - i)) / h;
    };
    for (let a = 0; a < 3; a++)
      for (const vz of [-1, 1])
        for (let i = 0; i < N; i++)
          for (let j = 0; j < N; j++) {
            const [u0, u1, v0, v1] = [st(i, (a + 1) % 3), st(i + 1, (a + 1) % 3), st(j, (a + 2) % 3), st(j + 1, (a + 2) % 3)];
            const q = [punkt(a, vz, u0, v0), punkt(a, vz, u1, v0), punkt(a, vz, u1, v1), punkt(a, vz, u0, v1)];
            this.viereck(q.map((x) => x[0]), q.map((x) => x[1]), f, stoff, teil);
          }
  }
  kugel(m, r, f, stoff, teil, N = 8, flach = 1) {
    const p = (i, j) => {
      const a = (i / N) * Math.PI;
      const b = (j / N) * Math.PI * 2;
      return [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)];
    };
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)];
        this.viereck(q.map((x) => [m[0] + x[0] * r, m[1] + x[1] * r, m[2] + x[2] * r * flach]), stoff === STOFF.stein ? norm(q.reduce((s, x) => s.map((y, k) => y + x[k]), [0, 0, 0])) : q, f, stoff, teil);
      }
  }
  // Münze, gekippt um die Achsen x und z
  muenze(m, r, kx, kz, f) {
    const N = 14;
    const d = 0.022;
    const dreh = ([x, y, z]) => {
      const y1 = y * Math.cos(kx) - z * Math.sin(kx);
      const z1 = y * Math.sin(kx) + z * Math.cos(kx);
      return [x * Math.cos(kz) - y1 * Math.sin(kz), x * Math.sin(kz) + y1 * Math.cos(kz), z1];
    };
    const an = (p) => dreh(p).map((x, i) => x + m[i]);
    for (let i = 0; i < N; i++) {
      const [a, b] = [(i / N) * 2 * Math.PI, ((i + 1) / N) * 2 * Math.PI];
      const [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
      const o = dreh([0, 1, 0]);
      for (const [p, n] of [[[0, d, 0], o], [[r * ca, d, r * sa], o], [[r * cb, d, r * sb], o]]) this.ecke(an(p), n, f, STOFF.metall, 0);
      this.viereck([an([r * ca, d, r * sa]), an([r * cb, d, r * sb]), an([r * cb, -d, r * sb]), an([r * ca, -d, r * sa])], dreh([ca, 0, sa]), f.map((x) => x * 0.75), STOFF.metall, 0);
    }
  }
  // Bogen des Deckels zwischen x0 und x1, um „auf“ größer als der Deckel. Glatt oder als Bretter.
  bogen(x0, x1, auf, f, f2, stoff, N, glatt) {
    const p = (i, e) => {
      const a = Math.PI * (i / N);
      return [-Math.cos(a) * (T + e), Math.sin(a) ** 0.8 * (DECKEL_H + e)]; // z, y
    };
    const nor = (i) => {
      const a = Math.PI * (i / N);
      return norm([0, Math.sin(a) / DECKEL_H, -Math.cos(a) / T]);
    };
    for (let i = 0; i < N; i++) {
      const [[z0, y0], [z1, y1]] = [p(i, auf), p(i + 1, auf)];
      const n = glatt ? [nor(i), nor(i), nor(i + 1), nor(i + 1)] : norm([0, z1 - z0, y0 - y1]);
      this.viereck([[x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1]], n, i % 2 ? f2 : f, stoff, 1);
      for (const [x, s] of [[x0, -1], [x1, 1]]) {
        const [[zi0, yi0], [zi1, yi1]] = [p(i, auf - 0.12), p(i + 1, auf - 0.12)];
        this.viereck([[x, y0, z0], [x, y1, z1], [x, yi1, zi1], [x, yi0, zi0]], [s, 0, 0], f, stoff, 1);
      }
    }
  }
}

function baue(s) {
  const n = new Netz();
  const b = B * s.breite;
  const { holz, metall, leuchtet, stein, innen } = STOFF;
  const dunkel = [0.13, 0.07, 0.05];
  const gold = [1, 0.74, 0.2];
  // Kasten: vier Wände aus Brettern, Boden, Innenseite
  const bretter = 3;
  for (let i = 0; i < bretter; i++) {
    const h = H / bretter;
    const y = h * (i + 0.5);
    const f = i % 2 ? s.holz2 : s.holz;
    n.quader([0, y, T - 0.05], [b, h / 2 - 0.008, 0.06], 0.025, f, holz, 0);
    n.quader([0, y, -T + 0.05], [b, h / 2 - 0.008, 0.06], 0.025, f, holz, 0);
    for (const x of [-1, 1]) n.quader([x * (b - 0.05), y, 0], [0.06, h / 2 - 0.008, T], 0.025, f, holz, 0);
  }
  n.viereck([[-b + 0.1, 0.42, -T + 0.1], [b - 0.1, 0.42, -T + 0.1], [b - 0.1, 0.42, T - 0.1], [-b + 0.1, 0.42, T - 0.1]], [0, 1, 0], dunkel, innen, 0);
  // Rand, Bänder, Ecken
  for (const z of [-1, 1]) n.quader([0, H - 0.03, z * (T - 0.01)], [b + 0.04, 0.07, 0.07], 0.03, s.band, metall, 0);
  for (const x of [-1, 1]) n.quader([x * (b - 0.01), H - 0.03, 0], [0.07, 0.07, T + 0.02], 0.03, s.band, metall, 0);
  for (const x of [-1, 1]) {
    n.quader([x * b * 0.6, H / 2, T - 0.01], [0.1, H / 2, 0.055], 0.025, s.band, metall, 0);
    for (const z of [-1, 1]) n.quader([x * (b - 0.05), 0.1, z * (T - 0.05)], [0.15, 0.14, 0.15], 0.06, s.band, metall, 0);
    for (const y of [0.2, 0.62]) n.kugel([x * b * 0.6, y, T + 0.045], 0.042, s.schloss, metall, 0);
  }
  // Schatz
  let zf = 7;
  const zufall = () => ((zf = (zf * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 64; i++) {
    const x = (zufall() * 2 - 1) * (b - 0.26);
    const z = (zufall() * 2 - 1) * (T - 0.24);
    const huegel = 0.3 * (1 - (x / b) ** 2) * (1 - (z / T) ** 2);
    n.muenze([x, 0.62 + huegel + zufall() * 0.06, z], 0.15, (zufall() - 0.4) * 1.3, (zufall() - 0.5) * 1.2, gold);
  }
  if (s.stein) for (let i = 0; i < 5; i++) n.kugel([(i - 2) * 0.3 * s.breite, 0.93 - Math.abs(i - 2) * 0.04, 0.1 + (i % 2) * 0.16], 0.09, s.stein, stein, 0, 5);
  // Deckel (y = 0 ist die Oberkante des Kastens, die Hinterkante liegt bei z = -T)
  n.bogen(-b, b, 0, s.holz, s.holz2, holz, 7, false);
  n.bogen(-b + 0.08, b - 0.08, -0.1, dunkel, dunkel, innen, 10, true);
  for (const x of [-1, 1]) {
    // Stirnseiten als Fächer
    const N = 12;
    for (let i = 0; i < N; i++) {
      const q = [i, i + 1].map((j) => [-Math.cos((Math.PI * j) / N) * T, Math.sin((Math.PI * j) / N) ** 0.8 * DECKEL_H]);
      for (const p of [[x * (b - 0.02), 0, 0], [x * (b - 0.02), q[0][1], q[0][0]], [x * (b - 0.02), q[1][1], q[1][0]]]) n.ecke(p, [x, 0, 0], s.holz, holz, 1);
    }
    n.bogen(x * b * 0.6 - 0.1, x * b * 0.6 + 0.1, 0.05, s.band, s.band, metall, 18, true);
    n.bogen(x * (b - 0.03) - 0.06, x * (b - 0.03) + 0.06, 0.045, s.band, s.band, metall, 18, true);
    n.quader([x * (b - 0.01), 0.05, 0], [0.07, 0.06, T + 0.02], 0.03, s.band, metall, 1);
    for (const w of [0.3, 0.5, 0.7]) n.kugel([x * b * 0.6, Math.sin(Math.PI * w) ** 0.8 * (DECKEL_H + 0.06), -Math.cos(Math.PI * w) * (T + 0.06)], 0.042, s.schloss, metall, 1);
  }
  for (const z of [-1, 1]) n.quader([0, 0.05, z * (T - 0.01)], [b + 0.04, 0.06, 0.07], 0.03, s.band, metall, 1);
  // Schloss am Deckel
  n.quader([0, -0.06, T + 0.07], [0.2, 0.23, 0.07], 0.06, s.schloss, metall, 1, 7);
  if (s.stein) {
    n.kugel([0, -0.04, T + 0.13], 0.11, s.stein, stein, 1, 6, 0.7);
    if (s === SKINS.gross) {
      // Großer Edelstein in Goldfassung oben auf dem Deckel
      n.quader([0, DECKEL_H + 0.05, 0], [0.26, 0.07, 0.24], 0.05, s.schloss, metall, 1);
      n.kugel([0, DECKEL_H + 0.15, 0], 0.19, s.stein, stein, 1, 6);
      for (const x of [-1, 1]) n.kugel([x * 0.25, DECKEL_H + 0.1, 0.16], 0.06, [0.25, 0.8, 1], stein, 1, 5);
      for (const x of [-1, 1]) n.kugel([x * b * 0.6, 0.42, T + 0.05], 0.085, [0.25, 0.8, 1], stein, 0, 6, 0.6);
    }
  } else {
    n.kugel([0, -0.02, T + 0.13], 0.055, [0.08, 0.05, 0.03], leuchtet, 1, 8, 0.5);
    n.quader([0, -0.11, T + 0.135], [0.024, 0.075, 0.012], 0.01, [0.08, 0.05, 0.03], leuchtet, 1, 3);
  }
  return new Float32Array(n.d);
}

const VS = `attribute vec3 p,n,f;attribute vec2 s;uniform mat4 pv;uniform float dreh,kipp,auf;uniform vec3 skal,ort;
varying vec3 N,P,F,O;varying float S;
vec3 rx(vec3 v,float a){float c=cos(a),d=sin(a);return vec3(v.x,v.y*c-v.z*d,v.y*d+v.z*c);}
vec3 ry(vec3 v,float a){float c=cos(a),d=sin(a);return vec3(v.x*c+v.z*d,v.y,-v.x*d+v.z*c);}
vec3 rz(vec3 v,float a){float c=cos(a),d=sin(a);return vec3(v.x*c-v.y*d,v.x*d+v.y*c,v.z);}
void main(){vec3 q=p,m=n;if(s.y>.5){q.z+=${T.toFixed(3)};q=rx(q,-auf);m=rx(m,-auf);q.z-=${T.toFixed(3)};q.y+=${(H + 0.05).toFixed(3)};}
O=p;q*=skal;m/=skal;q=ry(rz(q,kipp),dreh)+ort;P=q;N=ry(rz(m,kipp),dreh);F=f;S=s.x;gl_Position=pv*vec4(q,1.);}`;
const FS = `precision highp float;varying vec3 N,P,F,O;varying float S;uniform vec3 auge;uniform float glut,zeit;
float h(vec2 v){return fract(sin(dot(v,vec2(12.98,78.23)))*43758.5);}
float r(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 raum(vec3 d){float o=d.y*.5+.5;vec3 c=mix(vec3(.12,.1,.14),vec3(.5,.62,.85),smoothstep(.25,1.,o));
c+=vec3(1.5,1.4,1.2)*smoothstep(.72,.95,dot(d,normalize(vec3(-.5,.75,.6))));c+=vec3(.5,.62,.9)*smoothstep(.8,.96,dot(d,normalize(vec3(.9,.25,.35))));
c+=vec3(.5)*smoothstep(.1,.0,abs(d.y-.12))*step(0.,d.z);return c;}
void main(){vec3 n=normalize(N),v=normalize(auge-P);if(dot(n,v)<0.)n=-n;vec3 l=normalize(vec3(-.45,.8,.65));vec3 f=F*F;vec3 c;
float df=max(0.,dot(n,l)),hem=n.y*.5+.5,fr=pow(1.-max(0.,dot(n,v)),3.);vec3 hv=normalize(l+v);
if(S<.5){float g=r(vec2(O.x*2.5+O.z*2.5,O.y*26.))*.6+r(vec2(O.x*9.,O.y*70.))*.4;f*=.72+.5*g;c=f*(df*1.7+mix(vec3(.16,.13,.2),vec3(.5,.55,.68),hem));c+=vec3(1.,.95,.85)*pow(max(0.,dot(n,hv)),34.)*.22;c+=vec3(.5,.6,.9)*fr*.22;}
else if(S<1.5){c=f*(df*.75+.18)+F*raum(reflect(-v,n))*.72;c+=vec3(1.,.95,.8)*pow(max(0.,dot(n,hv)),60.)*.9;}
else if(S<2.5){c=f;}
else if(S<3.5){vec3 e=raum(reflect(-v,n));c=f*(.55+df)+e*.45*mix(F,vec3(1),.45)+f*fr*1.6+F*.12*(1.+sin(zeit*3.+O.x*9.));}
else{c=f*(.25+hem*.3)+vec3(1.,.55,.13)*glut*(.05+.5*smoothstep(1.5,.2,distance(P,vec3(0.,1.05,-.2))));}
c+=vec3(1.,.6,.15)*glut*.5*smoothstep(1.5,.0,distance(P,vec3(0.,1.,0.)))*max(0.,dot(n,normalize(vec3(0.,1.05,0.)-P)));
c=c/(1.+c*.28);gl_FragColor=vec4(pow(c,vec3(.4545)),1.);}`;
// Funken: Punkte mit Alter 0 bis 1
const PVS = `attribute vec4 p;attribute vec3 f;uniform mat4 pv;uniform float gr;varying vec3 F;varying float A;void main(){A=1.-p.w;F=f;gl_Position=pv*vec4(p.xyz,1.);gl_PointSize=gr*(.35+A)*6./gl_Position.w;}`;
const PFS = `precision mediump float;varying vec3 F;varying float A;void main(){vec2 d=abs(gl_PointCoord-.5)*2.;float s=max(0.,1.-length(d))*.6+max(0.,1.-(d.x*8.+d.y))+max(0.,1.-(d.y*8.+d.x));s=min(1.,s)*A;gl_FragColor=vec4(F*s,s*.6);}`;

function programm(gl, v, f) {
  const pr = gl.createProgram();
  for (const [art, q] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
    const s = gl.createShader(art);
    gl.shaderSource(s, q);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(pr, s);
  }
  gl.linkProgram(pr);
  const u = {};
  for (let i = 0; i < gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i++) {
    const n = gl.getActiveUniform(pr, i).name;
    u[n] = gl.getUniformLocation(pr, n);
  }
  return { pr, u };
}

// Projektion mal Kamera, Blick auf (0, zielY, 0)
function kamera(auge, zielY, seiten, fov) {
  const z = norm([auge[0], auge[1] - zielY, auge[2]]);
  const x = norm([z[2], 0, -z[0]]);
  const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
  const d = (a) => -(a[0] * auge[0] + a[1] * auge[1] + a[2] * auge[2]);
  const V = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1];
  const f = 1 / Math.tan(fov / 2);
  const [n, w] = [0.5, 30];
  const P = [f / seiten, 0, 0, 0, 0, f, 0, 0, 0, 0, (w + n) / (n - w), -1, 0, 0, (2 * w * n) / (n - w), 0];
  const M = new Float32Array(16);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) M[i * 4 + j] += V[i * 4 + k] * P[k * 4 + j];
  return M;
}

export function truheBuehne(canvas, groesse, { foto = false, fov = 0.74, zielY = 1.45 } = {}) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: foto });
  if (!gl) return null;
  let haupt, punkte;
  try {
    haupt = programm(gl, VS, FS);
    punkte = programm(gl, PVS, PFS);
  } catch (e) {
    console.warn('3D-Truhe geht nicht', e);
    return null;
  }
  const daten = baue(SKINS[groesse] || SKINS.klein);
  const puffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, puffer);
  gl.bufferData(gl.ARRAY_BUFFER, daten, gl.STATIC_DRAW);
  const funkenPuffer = gl.createBuffer();
  let funken = [];
  const an = (pr, name, n, schritt, ab) => {
    const o = gl.getAttribLocation(pr, name);
    gl.enableVertexAttribArray(o);
    gl.vertexAttribPointer(o, n, gl.FLOAT, false, schritt * 4, ab * 4);
  };
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return {
    // Funken aus der Öffnung sprühen lassen
    spruehe(n, farbe = [1, 0.8, 0.3]) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 2 * Math.PI;
        const k = 0.3 + Math.random() * 1.1;
        funken.push({ p: [Math.cos(a) * 0.5, 1, Math.sin(a) * 0.3], v: [Math.cos(a) * k, 2.2 + Math.random() * 2.6, Math.sin(a) * k * 0.6], a: 0, d: 0.6 + Math.random() * 0.8, f: Math.random() < 0.35 ? [1, 1, 0.9] : farbe });
      }
      funken = funken.slice(-160);
    },
    // pose: auf (Bogenmaß), dreh, kipp, y, staucht, glut, zeit (s), dt (s)
    zeichne({ auf = 0, dreh = -0.42, kipp = 0, y = 0, staucht = 1, glut = 0, zeit = 0, dt = 0 } = {}) {
      const w = canvas.width;
      const h = canvas.height;
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const auge = [0, 2.7, 5.6];
      const pv = kamera(auge, zielY, w / h, fov);
      gl.useProgram(haupt.pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, puffer);
      an(haupt.pr, 'p', 3, 11, 0);
      an(haupt.pr, 'n', 3, 11, 3);
      an(haupt.pr, 'f', 3, 11, 6);
      an(haupt.pr, 's', 2, 11, 9);
      gl.uniformMatrix4fv(haupt.u.pv, false, pv);
      gl.uniform3fv(haupt.u.auge, auge);
      const breit = 1 / Math.sqrt(staucht);
      gl.uniform3f(haupt.u.skal, breit, staucht, breit);
      gl.uniform3f(haupt.u.ort, 0, y, 0);
      for (const [k, v] of Object.entries({ auf, dreh, kipp, glut, zeit })) gl.uniform1f(haupt.u[k], v);
      gl.drawArrays(gl.TRIANGLES, 0, daten.length / 11);
      if (!funken.length) return;
      for (const q of funken) {
        q.a += dt / q.d;
        q.v[1] -= 5 * dt;
        for (let i = 0; i < 3; i++) q.p[i] += q.v[i] * dt;
      }
      funken = funken.filter((q) => q.a < 1);
      gl.useProgram(punkte.pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, funkenPuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(funken.flatMap((q) => [...q.p, q.a, ...q.f])), gl.DYNAMIC_DRAW);
      an(punkte.pr, 'p', 4, 7, 0);
      an(punkte.pr, 'f', 3, 7, 4);
      gl.uniformMatrix4fv(punkte.u.pv, false, pv);
      gl.uniform1f(punkte.u.gr, h / 22);
      gl.depthMask(false);
      gl.drawArrays(gl.POINTS, 0, funken.length);
      gl.depthMask(true);
    },
    weg() {
      const x = gl.getExtension('WEBGL_lose_context');
      if (x) x.loseContext();
    },
  };
}

// Standbilder für Pfad, Leiste und Sammelheft: einmal gezeichnet, dann aus dem Speicher
const fotos = new Map();
export function truheFoto(groesse, offen) {
  const k = groesse + (offen ? ':offen' : '');
  if (!fotos.has(k)) {
    let bild = '';
    if (typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      c.width = c.height = 288;
      const b = truheBuehne(c, groesse, { foto: true, fov: offen ? 0.6 : 0.47, zielY: offen ? 1.12 : 0.8 });
      if (b) {
        b.zeichne({ auf: offen ? 1.75 : 0, glut: offen ? 1 : 0 });
        bild = c.toDataURL('image/png');
        b.weg();
      }
    }
    fotos.set(k, bild);
  }
  return fotos.get(k);
}
