// Schatztruhe, die aussieht wie gemalt (wenige Farbtöne, Pinselstruktur, dunkle Umrisse), sich aber räumlich bewegt.
// Direkt mit WebGL gezeichnet, ohne Bibliothek, damit die App klein bleibt.
// truheBuehne(canvas, groesse) liefert { zeichne(pose), weg() }, truheFoto(groesse, offen) ein fertiges Standbild.
// Koordinaten: x nach rechts, y nach oben, z zum Betrachter. Der Deckel dreht sich um die hintere Oberkante des Kastens.

const B = 1.0; // halbe Breite
const H = 0.98; // Höhe des Kastens
const T = 0.72; // halbe Tiefe
const DECKEL_H = 0.66;
const ZAHLEN = 14; // je Ecke: Ort, Normale, Farbe, Stoff, Teil, Richtung des Umrisses
const STOFF = { holz: 0, metall: 1, dunkel: 2, stein: 3, innen: 4, gold: 5 };

// Aussehen je Seltenheit. unten: Farbe, in die das Holz nach unten ausläuft
export const SKINS = {
  klein: { holz: [0.93, 0.56, 0.16], holz2: [0.86, 0.47, 0.13], unten: [0.74, 0.27, 0.1], band: [0.56, 0.59, 0.69], schloss: [0.64, 0.67, 0.77], stein: null, breite: 0.98 },
  mittel: { holz: [0.16, 0.6, 0.86], holz2: [0.13, 0.52, 0.79], unten: [0.12, 0.27, 0.62], band: [0.74, 0.81, 0.92], schloss: [1, 0.77, 0.28], stein: [0.3, 0.92, 1], breite: 1.02 },
  gross: { holz: [0.66, 0.26, 0.83], holz2: [0.58, 0.2, 0.76], unten: [0.33, 0.1, 0.5], band: [1, 0.74, 0.24], schloss: [1, 0.82, 0.38], stein: [1, 0.27, 0.5], breite: 1.08 },
};

const norm = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((x) => x / l);
};

// Sammelt Dreiecke. Flächen sind eben schattiert, u zeigt für den Umriss weich nach außen (0 = kein Umriss).
class Netz {
  constructor() {
    this.d = [];
  }
  ecke(p, n, f, stoff, teil, u = [0, 0, 0]) {
    this.d.push(p[0], p[1], p[2], n[0], n[1], n[2], f[0], f[1], f[2], stoff, teil, u[0], u[1], u[2]);
  }
  viereck(p, n, f, stoff, teil, u) {
    for (const i of [0, 1, 2, 0, 2, 3]) this.ecke(p[i], n, f, stoff, teil, u && u[i]);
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
  kugel(m, r, f, stoff, teil, N = 8, flach = 1) {
    const p = (i, j) => {
      const a = (i / N) * Math.PI;
      const b = (j / N) * Math.PI * 2;
      return [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)];
    };
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)];
        this.viereck(q.map((x) => [m[0] + x[0] * r, m[1] + x[1] * r, m[2] + x[2] * r * flach]), norm(q.reduce((k, x) => k.map((y, l) => y + x[l]), [0, 0, 0])), f, stoff, teil, q);
      }
  }
  // Münze, gekippt um die Achsen x und z
  muenze(m, r, kx, kz, f) {
    const N = 12;
    const d = 0.03;
    const dreh = ([x, y, z]) => {
      const y1 = y * Math.cos(kx) - z * Math.sin(kx);
      const z1 = y * Math.sin(kx) + z * Math.cos(kx);
      return [x * Math.cos(kz) - y1 * Math.sin(kz), x * Math.sin(kz) + y1 * Math.cos(kz), z1];
    };
    const an = (p) => dreh(p).map((x, i) => x + m[i]);
    const o = dreh([0, 1, 0]);
    const hell = f.map((x) => Math.min(1, x * 1.12));
    for (let i = 0; i < N; i++) {
      const [a, b] = [(i / N) * 2 * Math.PI, ((i + 1) / N) * 2 * Math.PI];
      const [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
      const [ua, ub] = [dreh([ca, 0, sa]), dreh([cb, 0, sb])];
      const [k, h] = [r * 0.66, d + 0.004];
      for (const p of [[0, h, 0], [k * ca, h, k * sa], [k * cb, h, k * sb]]) this.ecke(an(p), o, hell, STOFF.gold, 0);
      this.viereck([an([k * ca, d, k * sa]), an([k * cb, d, k * sb]), an([r * cb, d, r * sb]), an([r * ca, d, r * sa])], o, f.map((x) => x * 0.86), STOFF.gold, 0, [ua, ub, ub, ua]);
      this.viereck([an([r * ca, d, r * sa]), an([r * cb, d, r * sb]), an([r * cb, -d, r * sb]), an([r * ca, -d, r * sa])], ua, f.map((x) => x * 0.7), STOFF.gold, 0, [ua, ub, ub, ua]);
    }
  }
  // Bogen des Deckels zwischen x0 und x1, um „auf“ größer als der Deckel und „dick“ stark, mit schräger Kante k
  // spalt lässt Fugen zwischen den Brettern.
  bogen(x0, x1, auf, dick, k, f, f2, stoff, N, spalt = 0) {
    const p = (i, e) => {
      const a = Math.PI * (i / N);
      return [-Math.cos(a) * (T + e), Math.sin(a) ** 0.8 * (DECKEL_H + e)]; // z, y
    };
    const profil = [[x0, auf - dick], [x0, auf - k], [x0 + k, auf], [x1 - k, auf], [x1, auf - k], [x1, auf - dick]];
    for (let i = 0; i < N; i++)
      for (let j = 0; j < profil.length - 1; j++) {
        const [[xa, ea], [xb, eb]] = [profil[j], profil[j + 1]];
        if (xa === xb && ea === eb) continue;
        const q = [[xa, ea, i + spalt], [xb, eb, i + spalt], [xb, eb, i + 1 - spalt], [xa, ea, i + 1 - spalt]].map(([x, e, l]) => ((c) => [x, c[1], c[0]])(p(l, e)));
        const [u, v] = [q[1].map((x, l) => x - q[0][l]), q[3].map((x, l) => x - q[0][l])];
        let n = norm([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]);
        const aussen = (x, y, z) => norm([((x - (x0 + x1) / 2) / (x1 - x0)) * 1.4, y / DECKEL_H, z / T]);
        const m = aussen(q[0][0] + q[1][0] - (x0 + x1) / 2, (q[0][1] + q[2][1]) / 2, (q[0][2] + q[2][2]) / 2);
        if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) n = n.map((x) => -x);
        this.viereck(q, n, i % 2 ? f2 : f, stoff, 1, q.map((x) => aussen(...x)));
      }
  }
}

function baue(s) {
  const n = new Netz();
  const b = B * s.breite;
  const { holz, metall, dunkel, stein, innen, gold } = STOFF;
  const schwarz = [0.2, 0.1, 0.09];
  const muenze = [1, 0.76, 0.18];
  // Kasten: senkrechte Bretter rundum, etwas unterschiedlich weit vorn
  const bretter = (von, bis, zahl, setze) => {
    const w = (bis - von) / zahl;
    for (let i = 0; i < zahl; i++) setze(von + w * (i + 0.5), w / 2 - 0.013, i % 2 ? s.holz2 : s.holz, i % 2 ? 0 : 0.012);
  };
  for (const z of [-1, 1]) bretter(-b + 0.12, b - 0.12, 6, (x, w, f, v) => n.quader([x, H / 2, z * (T - 0.09 + v)], [w, H / 2, 0.05], 0.02, f, holz, 0));
  for (const x of [-1, 1]) bretter(-T + 0.12, T - 0.12, 4, (z, w, f, v) => n.quader([x * (b - 0.09 + v), H / 2, z], [0.05, H / 2, w], 0.02, f, holz, 0));
  n.viereck([[-b + 0.1, 0.42, -T + 0.1], [b - 0.1, 0.42, -T + 0.1], [b - 0.1, 0.42, T - 0.1], [-b + 0.1, 0.42, T - 0.1]], [0, 1, 0], schwarz, innen, 0);
  // Schwerer Rahmen: Balken unten und oben, Eckpfosten aus drei Klötzen
  for (const z of [-1, 1]) {
    n.quader([0, 0.11, z * (T - 0.03)], [b - 0.1, 0.09, 0.09], 0.035, s.band, metall, 0);
    n.quader([0, H - 0.05, z * (T - 0.05)], [b - 0.1, 0.055, 0.07], 0.025, s.band, metall, 0);
  }
  for (const x of [-1, 1]) {
    n.quader([x * (b - 0.03), 0.11, 0], [0.09, 0.09, T - 0.1], 0.035, s.band, metall, 0);
    n.quader([x * (b - 0.04), H - 0.09, 0], [0.1, 0.1, T - 0.1], 0.035, s.band, metall, 0);
    for (const z of [-1, 1]) {
      n.quader([x * (b - 0.07), 0.13, z * (T - 0.07)], [0.2, 0.15, 0.2], 0.045, s.band, metall, 0);
      n.quader([x * (b - 0.08), 0.5, z * (T - 0.08)], [0.15, 0.24, 0.15], 0.04, s.band, metall, 0);
      n.quader([x * (b - 0.07), H - 0.12, z * (T - 0.07)], [0.21, 0.14, 0.21], 0.045, s.band, metall, 0);
    }
  }
  // Schatz
  let zf = 7;
  const zufall = () => ((zf = (zf * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 58; i++) {
    const x = (zufall() * 2 - 1) * (b - 0.3);
    const z = (zufall() * 2 - 1) * (T - 0.28);
    const huegel = 0.34 * (1 - (x / b) ** 2) * (1 - (z / T) ** 2);
    n.muenze([x, 0.72 + huegel + zufall() * 0.07, z], 0.17, (zufall() - 0.25) * 1.3, (zufall() - 0.5) * 1.2, muenze);
  }
  if (s.stein) for (let i = 0; i < 5; i++) n.kugel([(i - 2) * 0.3 * s.breite, 1.1 - Math.abs(i - 2) * 0.05, 0.12 + (i % 2) * 0.16], 0.11, s.stein, stein, 0, 5);
  // Deckel (y = 0 ist die Oberkante des Kastens, die Hinterkante liegt bei z = -T)
  n.bogen(-b + 0.1, b - 0.1, -0.03, 0.08, 0.01, s.holz, s.holz2, holz, 7, 0.045);
  n.bogen(-b + 0.12, b - 0.12, -0.12, 0.01, 0.002, schwarz, schwarz, innen, 10);
  for (const x of [-1, 1]) {
    // Stirnseiten als Fächer, die Bretter malt der Shader
    const N = 12;
    for (let i = 0; i < N; i++) {
      const q = [i, i + 1].map((j) => [-Math.cos((Math.PI * j) / N) * (T - 0.06), Math.sin((Math.PI * j) / N) ** 0.8 * (DECKEL_H - 0.06)]);
      for (const p of [[x * (b - 0.1), 0, 0], [x * (b - 0.1), q[0][1], q[0][0]], [x * (b - 0.1), q[1][1], q[1][0]]]) n.ecke(p, [x, 0, 0], s.holz2, holz, 1);
    }
    n.bogen(x * (b - 0.12) - 0.17, x * (b - 0.12) + 0.17, 0.08, 0.2, 0.045, s.band, s.band, metall, 5);
    n.quader([x * (b - 0.03), 0.05, 0], [0.09, 0.07, T - 0.1], 0.03, s.band, metall, 1);
    for (const z of [-1, 1]) n.quader([x * (b - 0.11), 0.08, z * (T - 0.02)], [0.2, 0.11, 0.13], 0.04, s.band, metall, 1);
  }
  for (const z of [-1, 1]) n.quader([0, 0.04, z * (T - 0.05)], [b - 0.2, 0.05, 0.06], 0.02, z < 0 ? s.band : s.holz2, z < 0 ? metall : holz, 1);
  // Schloss am Deckel
  n.quader([0, -0.03, T + 0.03], [0.21, 0.24, 0.09], 0.05, s.schloss, metall, 1);
  if (s.stein) {
    n.kugel([0, -0.02, T + 0.12], 0.12, s.stein, stein, 1, 6, 0.6);
    if (s === SKINS.gross) {
      // Großer Edelstein in Fassung oben auf dem Deckel, kleine an den Pfosten
      n.quader([0, DECKEL_H + 0.03, 0], [0.27, 0.08, 0.25], 0.04, s.schloss, metall, 1);
      n.kugel([0, DECKEL_H + 0.17, 0], 0.2, s.stein, stein, 1, 6);
      for (const x of [-1, 1]) n.kugel([x * (b - 0.08), 0.5, T + 0.07], 0.085, [0.3, 0.88, 1], stein, 0, 6, 0.6);
    }
  } else {
    n.quader([0, 0.02, T + 0.12], [0.05, 0.05, 0.012], 0.01, [0.12, 0.09, 0.1], dunkel, 1);
    n.quader([0, -0.08, T + 0.12], [0.026, 0.08, 0.012], 0.01, [0.12, 0.09, 0.1], dunkel, 1);
  }
  return new Float32Array(n.d);
}

// rand > 0 zeichnet alles etwas größer und weiter hinten in Dunkel: das ergibt die gemalten Umrisse
const VS = `attribute vec3 p,n,f,u;attribute vec2 s;uniform mat4 pv;uniform float dreh,kipp,auf,rand;uniform vec3 skal,ort;
varying vec3 N,P,F,O;varying float S;
vec3 rx(vec3 v,float a){float c=cos(a),d=sin(a);return vec3(v.x,v.y*c-v.z*d,v.y*d+v.z*c);}
vec3 ry(vec3 v,float a){float c=cos(a),d=sin(a);return vec3(v.x*c+v.z*d,v.y,-v.x*d+v.z*c);}
vec3 rz(vec3 v,float a){float c=cos(a),d=sin(a);return vec3(v.x*c-v.y*d,v.x*d+v.y*c,v.z);}
void main(){vec3 q=p+u*rand,m=n;if(s.y>.5){q.z+=${T.toFixed(3)};q=rx(q,-auf);m=rx(m,-auf);q.z-=${T.toFixed(3)};q.y+=${(H + 0.05).toFixed(3)};}
O=p;if(s.y>.5)O.y+=2.;q*=skal;m/=skal;q=ry(rz(q,kipp),dreh)+ort;P=q;N=ry(rz(m,kipp),dreh);F=f;S=s.x;gl_Position=pv*vec4(q,1.);
if(rand>0.)gl_Position.z+=.012*gl_Position.w;}`;
// Malen: Licht in vier Töne mit unruhiger Kante, Schatten kühl, Lichter warm, dazu Maserung, Kratzer und Risse
const FS = `precision highp float;varying vec3 N,P,F,O;varying float S;uniform vec3 auge,unten;uniform float glut,zeit,rand;
float h(vec2 v){return fract(sin(dot(v,vec2(12.98,78.23)))*43758.5);}
float r(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 toene(vec3 f,float t){vec3 c=f*vec3(.36,.31,.46);c=mix(c,f*vec3(.66,.61,.72),smoothstep(.24,.3,t));c=mix(c,f,smoothstep(.44,.5,t));
return mix(c,mix(f*1.12,vec3(1.,.96,.82),.24),smoothstep(.84,.9,t));}
void main(){if(rand>0.){gl_FragColor=vec4(F*.16+vec3(.03,.015,.04),1.);return;}
vec3 n=normalize(N),v=normalize(auge-P);if(dot(n,v)<0.)n=-n;vec3 l=normalize(vec3(-.42,.78,.5));vec3 f=F,c;
vec2 w=vec2(O.x+O.z*1.7,O.y);float t=dot(n,l)*.5+.5,pinsel=r(w*vec2(5.,4.)+3.)*.6+r(w*vec2(13.,9.))*.4;
if(S<.5){bool deckel=O.y>1.5;vec2 g=deckel?vec2(O.z*1.3+O.y,O.x):vec2(O.x+O.z*1.3,O.y);
if(!deckel)f=mix(unten,f,smoothstep(.05,1.05,O.y+(pinsel-.5)*.3));
float m=r(g*vec2(24.,1.6));t+=(r(g*vec2(9.,1.3))-.5)*.14+.06;c=toene(f,t);c*=1.-.2*smoothstep(.62,.7,m);c=mix(c,c*1.2+.03,smoothstep(.3,.22,m)*.6);
}
else if(S<1.5){t+=(pinsel-.5)*.13+.02;c=toene(f,t);float k=abs(r(w*vec2(4.6,3.4)+17.)-.5);float wo=smoothstep(.7,.78,r(w*2.3+5.));c=mix(c,c*.5,smoothstep(.02,.008,k)*wo);c=mix(c,c+.13,smoothstep(.045,.03,k)*smoothstep(.015,.025,k)*wo);}
else if(S<2.5){c=f;}
else if(S<3.5){float g=pow(max(0.,dot(n,normalize(l+v))),6.);c=toene(f,t);c=mix(c,vec3(1.),smoothstep(.72,.8,g));c+=f*.12*(1.+sin(zeit*3.+O.x*9.));}
else if(S<4.5){c=f*(.7+.5*t);c+=vec3(.95,.48,.1)*glut*(.06+.42*smoothstep(1.3,.2,distance(P,vec3(0.,1.1,-.2))));}
else{c=toene(f,t+.1+(pinsel-.5)*.12);}
c+=vec3(1.,.6,.15)*glut*.3*smoothstep(1.4,.0,distance(P,vec3(0.,1.1,0.)))*max(0.,dot(n,normalize(vec3(0.,1.15,0.)-P)));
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
  const skin = SKINS[groesse] || SKINS.klein;
  const daten = baue(skin);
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
    zeichne({ auf = 0, dreh = -0.55, kipp = 0, y = 0, staucht = 1, glut = 0, zeit = 0, dt = 0 } = {}) {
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
      for (const [k, v] of Object.entries({ auf, dreh, kipp, glut, zeit })) gl.uniform1f(haupt.u[k], v);
      gl.uniform3fv(haupt.u.unten, skin.unten);
      for (const rand of [0.026, 0]) {
        gl.uniform1f(haupt.u.rand, rand);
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
export function truheFoto(groesse, offen) {
  const k = groesse + (offen ? ':offen' : '');
  if (!fotos.has(k)) {
    let bild = '';
    if (typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      c.width = c.height = 288;
      const b = truheBuehne(c, groesse, { foto: true, fov: offen ? 0.6 : 0.52, zielY: offen ? 1.12 : 0.86 });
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
