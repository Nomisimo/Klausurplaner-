// Truhen im Stil von Antjes Requisiten: Werkzeugkiste und Flightcases, flache Farben, dicke dunkle Konturen, heller Stickerrand.
// Direkt mit WebGL gezeichnet, ohne Bibliothek, damit die App klein bleibt und sich die Truhe räumlich bewegt.
// truheBuehne(canvas, groesse) liefert { zeichne(pose), weg() }, truheFoto(groesse, offen) ein fertiges Standbild.
// Koordinaten: x nach rechts, y nach oben, z zum Betrachter. Der Deckel dreht sich um die hintere Oberkante des Kastens.

const B = 1.1; // halbe Breite
const H = 0.86; // Höhe des Kastens
const T = 0.72; // halbe Tiefe
const DECKEL_H = 0.42;
const ZAHLEN = 14; // je Ecke: Ort, Normale, Farbe, Stoff, Teil, Richtung der Kontur
const STOFF = { flach: 0, innen: 1 };

// Farben aus den Antje-Motiven (Mütze, Fell, Linie, Fisch)
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const SILBER = hex('#cdd9e5');
const GRAU = hex('#8a9fb5');
const GOLD = hex('#f8ca57');
const DUNKEL = hex('#1b3355');

// Aussehen je Seltenheit
export const SKINS = {
  klein: { art: 'werkzeugkiste', farbe: hex('#f46e49'), rand: GRAU },
  mittel: { art: 'case', farbe: hex('#61ace3'), rand: SILBER },
  level: { art: 'case', farbe: hex('#a77de8'), rand: SILBER, zeichen: 'pfeil' },
  gross: { art: 'case', farbe: hex('#2f5288'), rand: GOLD, zeichen: 'stern' },
};

const norm = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((x) => x / l);
};

// Sammelt Dreiecke. u zeigt für die Kontur weich nach außen (0 = keine Kontur).
class Netz {
  constructor() {
    this.d = [];
  }
  ecke(p, n, f, stoff, teil, u = [0, 0, 0]) {
    this.d.push(p[0], p[1], p[2], n[0], n[1], n[2], f[0], f[1], f[2], stoff, teil, u[0], u[1], u[2]);
  }
  viereck(p, n, f, stoff, teil, u) {
    for (const i of [0, 1, 2, 0, 2, 3]) this.ecke(p[i], Array.isArray(n[0]) ? n[i] : n, f, stoff, teil, u && u[i]);
  }
  // Quader mit abgeschrägten Kanten.
  quader(m, g, r, f, stoff, teil, N = 3) {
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
            const mitte = norm(q.reduce((k, x) => k.map((y, l) => y + x[1][l]), [0, 0, 0]));
            this.viereck(q.map((x) => x[0]), mitte, f, stoff, teil, q.map((x) => x[1]));
          }
  }
  kugel(m, r, f, stoff, teil, N = 12) {
    const p = (i, j) => {
      const a = (i / N) * Math.PI;
      const b = (j / N) * Math.PI * 2;
      return [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)];
    };
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)];
        this.viereck(q.map((x) => x.map((y, k) => m[k] + y * r)), q, f, stoff, teil, q);
      }
  }
  // Flache Form (Umriss als [x, y]-Liste um die Mitte), halbe Dicke d, gedreht um z (kz) und x (kx). loch: Innenradius für Ringe
  form(m, umriss, d, f, teil, kx = 0, kz = 0, loch = 0) {
    const dreh = ([x, y, z]) => {
      const [a, b] = [x * Math.cos(kz) - y * Math.sin(kz), x * Math.sin(kz) + y * Math.cos(kz)];
      return [a, b * Math.cos(kx) - z * Math.sin(kx), b * Math.sin(kx) + z * Math.cos(kx)];
    };
    const an = (p) => dreh(p).map((x, i) => x + m[i]);
    const null3 = [0, 0, 0];
    umriss.forEach((p, i) => {
      const q = umriss[(i + 1) % umriss.length];
      const [up, uq] = [p, q].map((x) => dreh(norm([x[0], x[1], 0])));
      const n = dreh(norm([q[1] - p[1], p[0] - q[0], 0]));
      const [ip, iq] = [p, q].map((x) => x.map((y) => (y / Math.hypot(...x)) * loch));
      for (const z of [-d, d]) this.viereck([an([...ip, z]), an([...p, z]), an([...q, z]), an([...iq, z])], dreh([0, 0, Math.sign(z)]), f, STOFF.flach, teil, [null3, up, uq, null3]);
      this.viereck([an([...p, -d]), an([...p, d]), an([...q, d]), an([...q, -d])], n, f, STOFF.flach, teil, [up, up, uq, uq]);
      if (loch) this.viereck([an([...ip, -d]), an([...ip, d]), an([...iq, d]), an([...iq, -d])], n.map((x) => -x), DUNKEL, STOFF.flach, teil);
    });
  }
}

const kreis = (r, N = 24) => Array.from({ length: N }, (_, i) => [Math.cos((i / N) * 2 * Math.PI) * r, Math.sin((i / N) * 2 * Math.PI) * r]);
const stern = (r) => Array.from({ length: 10 }, (_, i) => [Math.sin((i / 5) * Math.PI) * r * (i % 2 ? 0.52 : 1), Math.cos((i / 5) * Math.PI) * r * (i % 2 ? 0.52 : 1)]);
const PFEIL = [[0, 0.28], [0.27, 0], [0.12, 0], [0.12, -0.24], [-0.12, -0.24], [-0.12, 0], [-0.27, 0]];

// Was herausschaut: Gaffa-Rollen, Schraubenschlüssel und Wasserwaage. Teil 2 liegt tief im Kasten und hebt sich mit dem Deckel.
function werkzeug(n) {
  n.form([-0.52, 0.98, 0.14], kreis(0.33), 0.11, hex('#5b7089'), 2, -0.35, 0, 0.17);
  n.form([0.08, 0.86, 0.3], kreis(0.27), 0.11, hex('#f46e49'), 2, -0.35, 0, 0.14);
  const maul = [[-0.1, -0.2], [0.1, -0.2], [0.21, -0.04], [0.21, 0.17], [0.09, 0.22], [0.08, 0.05], [-0.08, 0.05], [-0.09, 0.22], [-0.21, 0.17], [-0.21, -0.04]];
  n.form([0.6, 1.24, 0.05], maul, 0.05, SILBER, 2, -0.1, 0);
  n.quader([0.6, 0.8, 0.07], [0.075, 0.36, 0.045], 0.03, SILBER, STOFF.flach, 2);
  n.quader([0, 0.98, -0.34], [0.86, 0.12, 0.07], 0.03, GOLD, STOFF.flach, 2);
  n.quader([0.08, 0.99, -0.27], [0.15, 0.065, 0.02], 0.02, hex('#8fc46a'), STOFF.flach, 2);
}

function baue(s) {
  const n = new Netz();
  const { flach, innen } = STOFF;
  const kiste = s.art === 'werkzeugkiste';
  const [b, t] = kiste ? [B * 0.96, T * 0.88] : [B, T];
  // Wände und Innenseite. Der Deckel (Teil 1) hat seine Unterkante bei y = 0.
  const w = 0.07;
  for (const [teil, h] of [[0, H], [1, DECKEL_H]]) {
    for (const z of [-1, 1]) n.quader([0, h / 2, z * (t - w)], [b, h / 2, w], 0.03, s.farbe, flach, teil);
    for (const x of [-1, 1]) n.quader([x * (b - w), h / 2, 0], [w, h / 2, t], 0.03, s.farbe, flach, teil);
    const [x, z] = [b - 2 * w - 0.005, t - 2 * w - 0.005];
    const [u, o] = teil ? [0.01, h - 0.13] : [0.35, h - 0.01];
    const boden = teil ? o : u;
    n.viereck([[-x, boden, -z], [x, boden, -z], [x, boden, z], [-x, boden, z]], [0, teil ? -1 : 1, 0], DUNKEL, innen, teil);
    for (const k of [-1, 1]) {
      n.viereck([[-x, u, k * z], [x, u, k * z], [x, o, k * z], [-x, o, k * z]], [0, 0, -k], DUNKEL, innen, teil);
      n.viereck([[k * x, u, -z], [k * x, u, z], [k * x, o, z], [k * x, o, -z]], [-k, 0, 0], DUNKEL, innen, teil);
    }
  }
  n.quader([0, DECKEL_H - 0.06, 0], [b, 0.06, t], 0.03, s.farbe, flach, 1);
  werkzeug(n);
  const schnapper = (x) => {
    n.quader([x, 0.05, t + 0.07], [0.13, 0.13, 0.06], 0.03, s.rand, flach, 1);
    n.quader([x, H - 0.16, t + 0.07], [0.13, 0.1, 0.06], 0.03, s.rand, flach, 0);
  };
  if (kiste) {
    // Tragegriff oben, breiter Fuß, zwei Schnapper
    for (const x of [-1, 1]) n.quader([x * 0.42, DECKEL_H + 0.1, 0], [0.07, 0.14, 0.08], 0.03, s.rand, flach, 1);
    n.quader([0, DECKEL_H + 0.25, 0], [0.52, 0.075, 0.1], 0.05, DUNKEL, flach, 1);
    n.quader([0, 0.07, 0], [b + 0.04, 0.09, t + 0.04], 0.04, s.rand, flach, 0);
    schnapper(-0.55);
    schnapper(0.55);
    return new Float32Array(n.d);
  }
  // Flightcase: Kantenprofile rundum und Kugelecken
  const k = 0.075;
  for (const [teil, h] of [[0, H], [1, DECKEL_H]]) {
    const kante = teil ? h - k + 0.02 : k - 0.02;
    const naht = teil ? k - 0.02 : h - k + 0.02;
    for (const v of [-1, 1]) {
      for (const [y, d] of [[kante, k], [naht, k * 0.8]]) {
        n.quader([0, y, v * (t - k + 0.06)], [b, d, k], 0.025, s.rand, flach, teil);
        n.quader([v * (b - k + 0.06), y, 0], [k, d, t], 0.025, s.rand, flach, teil);
      }
      for (const x of [-1, 1]) {
        n.quader([x * (b - k + 0.06), h / 2, v * (t - k + 0.06)], [k, h / 2, k], 0.025, s.rand, flach, teil);
        n.kugel([x * (b - 0.05), kante, v * (t - 0.05)], 0.17, s.rand, flach, teil);
      }
    }
  }
  schnapper(-0.62);
  schnapper(0.62);
  if (s.zeichen) n.form([0, 0.43, t + 0.02], s.zeichen === 'pfeil' ? PFEIL : stern(0.27), 0.06, GOLD, 0);
  return new Float32Array(n.d);
}

// rand > 0 zeichnet alles im Bild etwas breiter und etwas weiter hinten in einer Farbe: erst der helle Stickerrand, dann die dunkle Kontur
const VS = `attribute vec3 p,n,f,u;attribute vec2 s;uniform mat4 pv;uniform float dreh,kipp,auf,rand,tief;uniform vec3 skal,ort;
varying vec3 N,P,F;varying float S;
vec3 rx(vec3 v,float a){float c=cos(a),d=sin(a);return vec3(v.x,v.y*c-v.z*d,v.y*d+v.z*c);}
vec3 ry(vec3 v,float a){float c=cos(a),d=sin(a);return vec3(v.x*c+v.z*d,v.y,-v.x*d+v.z*c);}
vec3 rz(vec3 v,float a){float c=cos(a),d=sin(a);return vec3(v.x*c-v.y*d,v.x*d+v.y*c,v.z);}
void main(){vec3 q=p,m=n,r=u;if(s.y>1.5)q.y-=.46*(1.-min(1.,auf));else if(s.y>.5){q.z+=${T.toFixed(3)};q=rx(q,-auf);m=rx(m,-auf);r=rx(r,-auf);q.z-=${T.toFixed(3)};q.y+=${(H + 0.02).toFixed(3)};}
q*=skal;m/=skal;q=ry(rz(q,kipp),dreh)+ort;P=q;N=ry(rz(m,kipp),dreh);F=f;S=s.x;gl_Position=pv*vec4(q,1.);vec2 e=(pv*vec4(ry(rz(r,kipp),dreh),0.)).xy;gl_Position.xy+=e*rand/max(length(e),1.4);gl_Position.z+=tief*gl_Position.w;}`;
// Flache Farben wie bei Antje: Grundton, Schatten und Tiefe mit harter Kante, oben etwas heller
const FS = `precision highp float;varying vec3 N,P,F;varying float S;uniform vec3 auge,kontur;uniform float glut,rand;
void main(){if(rand>0.){gl_FragColor=vec4(kontur,1.);return;}
vec3 n=normalize(N);if(dot(n,auge-P)<0.)n=-n;float t=dot(n,normalize(vec3(-.35,.8,.55)));
vec3 c=F*mix(vec3(.62,.66,.76),vec3(.8,.83,.88),smoothstep(-.1,-.07,t));c=mix(c,F,smoothstep(.24,.27,t));c=mix(c,mix(F,vec3(1.),.22),smoothstep(.74,.77,t));
if(S>.5)c=mix(F,vec3(1.,.72,.3),glut*.75*smoothstep(1.35,.25,distance(P,vec3(0.,1.,0.))));
gl_FragColor=vec4(c,1.);}`;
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
  gl.enable(gl.POLYGON_OFFSET_FILL);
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
    // pose: auf (Bogenmaß), dreh, kipp, y, staucht, glut, dt (s)
    zeichne({ auf = 0, dreh = -0.55, kipp = 0, y = 0, staucht = 1, glut = 0, dt = 0 } = {}) {
      const w = canvas.width;
      const h = canvas.height;
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const auge = [0, 2.7, 5.6];
      const pv = kamera(auge, zielY, w / h, fov);
      gl.useProgram(haupt.pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, puffer);
      an(haupt.pr, 'p', 3, ZAHLEN, 0);
      an(haupt.pr, 'n', 3, ZAHLEN, 3);
      an(haupt.pr, 'f', 3, ZAHLEN, 6);
      an(haupt.pr, 's', 2, ZAHLEN, 9);
      an(haupt.pr, 'u', 3, ZAHLEN, 11);
      gl.uniformMatrix4fv(haupt.u.pv, false, pv);
      gl.uniform3fv(haupt.u.auge, auge);
      const breit = 1 / Math.sqrt(staucht);
      gl.uniform3f(haupt.u.skal, breit, staucht, breit);
      gl.uniform3f(haupt.u.ort, 0, y, 0);
      for (const [k, v] of Object.entries({ auf, dreh, kipp, glut })) gl.uniform1f(haupt.u[k], v);
      for (const [rand, tief, kontur] of [[0.23, 0, [0.93, 0.95, 0.98]], [0.11, 0.0022, [0.063, 0.169, 0.302]], [0, 0, [0, 0, 0]]]) {
        gl.depthMask(rand < 0.2); // der Stickerrand liegt hinter allem
        // schräge Flächen der Kontur weiter nach hinten, sonst decken sie sich selbst zu
        gl.polygonOffset((rand * w) / 4, 0);
        gl.uniform1f(haupt.u.rand, rand);
        gl.uniform1f(haupt.u.tief, tief);
        gl.uniform3fv(haupt.u.kontur, kontur);
        gl.drawArrays(gl.TRIANGLES, 0, daten.length / ZAHLEN);
      }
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
const fotoKey = (groesse, offen) => groesse + (offen ? ':offen' : '');
export const truheFotoDa = (groesse, offen) => typeof document === 'undefined' || fotos.has(fotoKey(groesse, offen));
export function truheFoto(groesse, offen) {
  const k = fotoKey(groesse, offen);
  if (!fotos.has(k)) {
    let bild = '';
    if (typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      c.width = c.height = 288;
      const b = truheBuehne(c, groesse, { foto: true, fov: offen ? 0.62 : 0.54, zielY: offen ? 1.02 : 0.68 });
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
