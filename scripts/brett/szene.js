import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const F="Inter, sans-serif";
const M=(c,r=.6,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const Z=[{n:'LAGER',c:'#c98a4b',d:'#8a5a2c'},{n:'AUFBAU',c:'#4f8fb5',d:'#2c5f80'},{n:'SOUNDCHECK',c:'#8266c4',d:'#54409a'},{n:'SHOW',c:'#3a2a55',d:'#f2b632'}];
const R=[8.2,3.6,-1,-5.6], X=2.6, r=2.3;
// Weg
const L=[];{const st=.02;const line=(x0,x1,z)=>{const n=Math.round(Math.abs(x1-x0)/st);for(let i=0;i<n;i++)L.push([x0+(x1-x0)*i/n,z])};
const arc=(sx,z)=>{const n=Math.round(Math.PI*r/st);for(let i=0;i<n;i++){const a=i/n*Math.PI;L.push([sx*(X+r*Math.sin(a)),z-r+r*Math.cos(a)])}};
line(-X,X,R[0]);arc(1,R[0]);line(X,-X,R[1]);arc(-1,R[1]);line(-X,X,R[2]);arc(1,R[2]);line(X,0,R[3]);L.push([0,R[3]]);}
const N=28; export const feld=i=>{const p=L[Math.round(i/(N-1)*(L.length-1))];return new T.Vector3(p[0],0,p[1])};
const typ={0:'start',2:'auf',9:'auf',18:'ab',26:'ab',13:'pause',22:'pause',7:'panne',15:'panne',23:'panne',27:'ziel'};
[1,4,6,8,12,14,16,19,21,24].forEach(i=>typ[i]='frage');
const TC={start:'#ffffff',auf:'#58cc02',ab:'#ff4b4b',panne:'#ff4b4b',pause:'#1cb0f6',frage:'#f2b632',ziel:'#ffffff'};
function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function icon(t,i){return tex(256,256,(g)=>{const col=TC[t]||'#f3efe8';g.fillStyle=col;g.fillRect(0,0,256,256);
 g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=10;g.beginPath();g.arc(128,128,112,0,7);g.stroke();
 g.fillStyle=g.strokeStyle=['frage','start','ziel'].includes(t)||!t?'#2b2118':'#fff';g.textAlign='center';g.textBaseline='middle';g.lineWidth=20;g.lineCap=g.lineJoin='round';
 const P=(...a)=>{g.beginPath();a.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));};
 if(t=='frage'){g.font='900 180px '+F;g.fillText('?',128,138)}
 else if(t=='auf'){P([128,192],[128,70]);g.stroke();P([76,118],[128,66],[180,118]);g.stroke()}
 else if(t=='ab'){P([128,64],[128,186]);g.stroke();P([76,138],[128,190],[180,138]);g.stroke()}
 else if(t=='panne'){P([146,44],[82,142],[122,142],[108,212],[176,108],[134,108]);g.closePath();g.fill()}
 else if(t=='pause'){g.beginPath();g.roundRect(72,100,92,88,16);g.fill();g.lineWidth=15;g.beginPath();g.arc(168,138,24,-1.4,1.4);g.stroke();P([98,80],[98,60]);g.stroke();P([136,80],[136,60]);g.stroke()}
 else if(t=='start'){g.font='900 62px '+F;g.fillText('START',128,134)}
 else if(t=='ziel'){for(let a=0;a<6;a++)for(let b=0;b<6;b++)if((a+b)%2){g.fillRect(44+a*28,44+b*28,28,28)}}
 else {g.fillStyle='rgba(60,45,30,.5)';g.font='800 96px '+F;g.fillText(i,128,134)}
 })}
const S=new T.Scene();const B=new T.Group();S.add(B);
const add=(g,m,x=0,y=0,z=0,p=B)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const box=(w,h,d,m,x,y,z,p,rr=.05)=>add(new RoundedBoxGeometry(w,h,d,3,Math.min(rr,w/2.1,h/2.1,d/2.1)),m,x,y+h/2,z,p);
const cyl=(r1,r2,h,m,x,y,z,p,s=32)=>add(new T.CylinderGeometry(r1,r2,h,s),m,x,y+h/2,z,p);
const stick=(a,b,rr,m,p=B)=>{const d=b.clone().sub(a);const o=add(new T.CylinderGeometry(rr,rr,d.length(),10),m,0,0,0,p);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o};
const V=(x,y,z)=>new T.Vector3(x,y,z);const G=(x,y,z,ry=0,s=1)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);B.add(g);return g};
const alu=M('#d5dae0',.28,.85),dark=M('#23262e',.5,.2),blk=M('#15161b',.55,.2),navy=M('#26385e',.5),wood=M('#b98550',.75),gelb=M('#f2b632',.45),rot=M('#d8453b',.45);
// Brett
const W=11.9,z0=10.5,z1=-13;
box(W+.7,.9,z0-z1+.7,M('#8a5a3c',.55),0,-1.2,(z0+z1)/2,B,.35);
box(W+.36,.3,z0-z1+.36,M('#e9ddc8',.7),0,-.42,(z0+z1)/2,B,.14);
const gr=[z0,R[1]+1.0,R[2]+1.0,R[3]+1.0,z1];
Z.forEach((q,i)=>{const d=gr[i]-gr[i+1];const t=tex(1190,Math.round(d*100),(g,w,h)=>{g.fillStyle=q.c;g.fillRect(0,0,w,h);
  if(i==0){g.strokeStyle='rgba(70,35,10,.22)';g.lineWidth=5;for(let y=0;y<h;y+=62){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();for(let x=(y/62%3)*130;x<w;x+=390){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+62);g.stroke()}}}
  if(i==1){g.strokeStyle='rgba(255,255,255,.17)';g.lineWidth=3;for(let y=0;y<h;y+=70){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}for(let x=0;x<w;x+=70){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}}
  if(i==2){g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=12;for(let k=1;k<16;k++){g.beginPath();g.arc(w*.16,h*.35,k*62,0,7);g.stroke()}}
  if(i==3){for(let k=0;k<130;k++){g.fillStyle=`rgba(255,220,150,${Math.random()*.25})`;g.beginPath();g.arc(Math.random()*w,Math.random()*h,2+Math.random()*4,0,7);g.fill()}}
  const v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,'rgba(0,0,0,.18)');v.addColorStop(.3,'rgba(0,0,0,0)');g.fillStyle=v;g.fillRect(0,0,w,h)});
  const p=add(new T.PlaneGeometry(W,d),new T.MeshStandardMaterial({map:t,roughness:.8}),0,-.1,(gr[i]+gr[i+1])/2);p.rotation.x=-Math.PI/2;p.castShadow=false;});
// Weg-Band
{const pts=[];for(let i=0;i<L.length;i+=20)pts.push(V(L[i][0],0,L[i][1]));pts.push(V(0,0,R[3]));const sh=(w,y,c)=>{const pos=[],ix=[];pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];const t=b.clone().sub(a).normalize();const n=V(-t.z,0,t.x).multiplyScalar(w);pos.push(p.x+n.x,y,p.z+n.z,p.x-n.x,y,p.z-n.z);if(i){const k=i*2;ix.push(k-2,k-1,k,k-1,k+1,k)}});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();const o=add(g,new T.MeshStandardMaterial({color:c,roughness:.85,side:2}));o.castShadow=false;
 for(const e of [pts[0],pts.at(-1)]){const q=add(new T.CircleGeometry(w,40),o.material,e.x,y,e.z);q.rotation.x=-Math.PI/2;q.castShadow=false}};
 sh(.86,-.085,'#2b2118');sh(.78,-.07,'#f4e8d2');}
for(let i=0;i<N;i++){const p=feld(i),t=typ[i],rr=t=='start'||t=='ziel'?.72:.6;cyl(rr,rr+.05,.16,M(t?new T.Color(TC[t]).multiplyScalar(.62):'#b9ab95',.5),p.x,-.07,p.z,B,48);
 const o=add(new T.CircleGeometry(rr-.03,48),new T.MeshStandardMaterial({map:icon(t,i),roughness:.45}),p.x,.096,p.z);o.rotation.x=-Math.PI/2;o.castShadow=false}
// Schriften auf dem Brett
const schrift=(s,x,z,h,c,al='left')=>{const t=tex(1400,200,(g)=>{g.font='900 170px '+F;g.fillStyle=c;g.textBaseline='middle';g.textAlign=al;g.fillText(s,al=='left'?10:1390,108)});const o=add(new T.PlaneGeometry(h*7,h),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.8}),x+(al=='left'?h*3.5:-h*3.5),-.06,z);o.rotation.x=-Math.PI/2;o.castShadow=false};
schrift('LAGER',-5.6,9.6,.75,'#fff3df');schrift('AUFBAU',-3.35,.25,.52,'#e9f7ff');schrift('SOUNDCHECK',-5.7,-2.25,.66,'#efe6ff');
// Leiter = Abkürzung
function leiter(a,b){const A=feld(a),Bb=feld(b);A.y=.16;Bb.y=.16;const d=Bb.clone().sub(A).normalize();A.addScaledVector(d,.35);Bb.addScaledVector(d,-.35);const s=V(-d.z,0,d.x).multiplyScalar(.3);const up=V(0,.5,0);
 const m=M('#8fe04a',.35,.35);const q=(t,sg)=>A.clone().lerp(Bb,t).add(s.clone().multiplyScalar(sg)).add(V(0,.18+Math.sin(t*Math.PI)*.0,0));
 for(const g of[1,-1])stick(q(0,g),q(1,g),.07,m);const n=Math.round(A.distanceTo(Bb)/.42);for(let i=1;i<n;i++)stick(q(i/n,1),q(i/n,-1),.05,m)}
leiter(2,10);leiter(9,20);
// Kabelsalat = Rückfall
const wege={};function kabel(a,b,sw=.55){const A=feld(a),Bb=feld(b);const d=Bb.clone().sub(A),n=V(-d.z,0,d.x).normalize();const p=[];for(let i=0;i<=40;i++){const t=i/40;const e=Math.sin(t*Math.PI);p.push(A.clone().addScaledVector(d,t).addScaledVector(n,Math.sin(t*Math.PI*5)*sw*e).add(V(0,.22+.05*Math.cos(t*Math.PI*5),0)))}
 wege[a]=p;add(new T.TubeGeometry(new T.CatmullRomCurve3(p),200,.1,12),M('#e33d35',.4));
 for(const [q,u] of[[p[0],p[1]],[p[40],p[39]]]){const dd=u.clone().sub(q).normalize();stick(q.clone().addScaledVector(dd,-.28),q.clone().addScaledVector(dd,.15),.16,dark);stick(q.clone().addScaledVector(dd,-.45),q.clone().addScaledVector(dd,-.28),.12,alu)}}
kabel(18,11);kabel(26,19,.4);
// Requisiten
function kiste(x,y,z,w,h,d,ry=0,c='#2c3f68',p=B){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);box(w,h,d,M(c,.55),0,0,0,g,.04);const e=.045;
 for(const a of[-1,1])for(const b of[-1,1]){box(e*1.6,h+.02,e*1.6,alu,a*w/2,0,b*d/2,g,.02);box(w,e*1.5,e*1.5,alu,0,(a+1)/2*h-e*.7,b*d/2,g,.02);box(e*1.5,e*1.5,d,alu,a*w/2,(b+1)/2*h-e*.7,0,g,.02)}
 for(const a of[-1,1])for(const b of[-1,1])for(const k of[0,1]){const s=add(new T.SphereGeometry(.07,12,10),alu,a*w/2,k*h,b*d/2,g)}
 box(w*.22,h*.22,.03,alu,0,h*.42,d/2+.01,g,.01);box(w+.015,.03,d+.015,alu,0,h*.72,0,g,.01);return g}
// Regal
{const g=G(-4.45,-.1,6.55,.1,.92);for(const x of[-1.05,1.05])for(const z of[-.45,.45])box(.11,2.7,.11,M('#e0672f',.5),x,0,z,g,.02);for(const y of[.25,1.15,2.05]){box(2.25,.08,1.0,M('#e9e2d5',.6),0,y,0,g,.02)}
 kiste(-.5,.33,0,.85,.6,.75,0,'#2c3f68',g);kiste(.5,.33,0,.8,.5,.75,0,'#7a2f2b',g);kiste(-.55,1.23,0,.7,.55,.7,0,'#35604a',g);kiste(.42,1.23,0,1.0,.62,.7,0,'#2c3f68',g);
 kiste(.5,2.13,0,.8,.42,.7,0,'#4a4f5c',g);for(const[x,c]of[[-.65,'#d8453b'],[-.2,'#222']]){const t=add(new T.TorusGeometry(.24,.09,12,30),M(c,.5),x,2.24,.05,g);t.rotation.x=-Math.PI/2}}
// Kistenstapel auf Palette
{const g=G(-1.75,-.1,5.75,-.18);for(let i=0;i<5;i++)box(1.5,.07,.2,wood,0,.13,-.5+i*.25,g,.01);for(const x of[-.6,0,.6])box(.14,.13,1.2,wood,x,0,0,g,.01);kiste(-.32,.22,0,.78,.7,.95,0,'#2c3f68',g);kiste(.42,.22,.05,.62,.55,.85,0,'#7a2f2b',g);kiste(-.25,.95,0,.62,.45,.7,.25,'#4a4f5c',g)}
// Transporter
{const g=G(2.75,-.1,5.75,-.25,.98);box(1.9,1.35,1.15,M('#f3efe8',.4),-.35,.32,0,g,.09);box(.78,.95,1.1,rot,1.05,.32,0,g,.16);box(.3,.38,.95,M('#16324a',.1,.5),1.3,.78,0,g,.08);box(.45,.34,1.13,M('#16324a',.1,.5),1.06,.8,0,g,.06);box(2.9,.14,1.0,dark,.05,.24,0,g);
 for(const x of[-.85,1.0])for(const z of[-.5,.5]){const w=add(new T.CylinderGeometry(.27,.27,.2,28),blk,x,.27,z,g);w.rotation.x=Math.PI/2;const f=add(new T.CylinderGeometry(.13,.13,.22,20),alu,x,.27,z,g);f.rotation.x=Math.PI/2}
 const t=tex(512,360,(c)=>{c.clearRect(0,0,512,360);c.fillStyle='#d8453b';c.font='900 120px '+F;c.textAlign='center';c.fillText('CREW',256,215)});const o=add(new T.PlaneGeometry(1.6,1.12),new T.MeshStandardMaterial({map:t,transparent:true}),-.35,1,.59,g);o.castShadow=false}
// Traverse
function trav(a,b,s=.34,m=alu,rr=.045,p=B){const d=b.clone().sub(a);const len=d.length();d.normalize();let u=Math.abs(d.y)>.9?V(1,0,0):V(0,1,0);const v=d.clone().cross(u).normalize();u=v.clone().cross(d).normalize();const c=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>u.clone().multiplyScalar(i*s/2).addScaledVector(v,j*s/2));c.forEach(o=>stick(a.clone().add(o),b.clone().add(o),rr,m,p));const n=Math.max(2,Math.round(len/s/1.1));for(let k=0;k<n;k++)for(let e=0;e<4;e++){const A=c[e],C=c[(e+1)%4];const f=k%2;stick(a.clone().addScaledVector(d,len*k/n).add(f?A:C),a.clone().addScaledVector(d,len*(k+1)/n).add(f?C:A),rr*.55,m,p)}}
{ // Aufbau: Traversenbogen im Bau, Kettenzug
 const x1=3.1,x2=5.3,z=.9;for(const x of[x1,x2]){box(.9,.1,.9,dark,x,-.1,z);}
 trav(V(x2,0,z),V(x2,2.7,z));trav(V(x1,0,z),V(x1,1.5,z));trav(V(x2,2.5,z),V(3.7,2.5,z));
 stick(V(4.1,2.35,z),V(4.1,1.25,z),.03,dark);box(.4,.34,.3,gelb,4.1,.95,z,B,.08);const h=add(new T.TorusGeometry(.11,.035,10,24,4.6),alu,4.1,.82,z);
 // Traversenteile am Boden
 trav(V(3.0,.1,2.3),V(5.2,.1,2.2),.3);
 // Stufenleiter
 const g=G(3.0,-.1,1.0,.5,0.001);for(const s of[1,-1])for(const x of[-.3,.3])stick(V(x,0,s*.45),V(x*.75,1.7,0),.045,gelb,g);for(let i=1;i<6;i++){const t=i/6.2;stick(V(-.3+.07*t,1.7*t,.45*(1-t)),V(.3-.07*t,1.7*t,.45*(1-t)),.035,alu,g)}box(.55,.07,.25,rot,0,1.68,0,g);
 kiste(-3.0,-.1,1.4,.95,.62,.7,.3,'#4a4f5c');
 // Helm
 const H=add(new T.SphereGeometry(.27,28,16,0,7,0,Math.PI/2),gelb,-3.05,.53,1.42);const k=cyl(.36,.36,.035,gelb,-3.05,.52,1.45);}
{ // Soundcheck: FOH-Pult, Lautsprecher, Mikro, Kamera
 const g=G(-3.9,-.1,-3.55,.28);box(2.3,.75,.95,blk,0,0,0,g,.06);const pu=new T.Group();pu.position.set(0,.78,0);pu.rotation.x=.22;g.add(pu);box(2.5,.2,1.25,M('#343a49',.4,.3),0,0,0,pu,.06);
 for(let i=0;i<14;i++){box(.02,.02,.5,blk,-1.1+i*.17,.2,.28,pu,.005);box(.085,.06,.14,M(i%5==2?'#ff4b4b':'#f1f1f1',.4),-1.1+i*.17,.2,.12+((i*37)%10)/28,pu,.02);for(let k=0;k<3;k++){const c=['#58cc02','#f2b632','#1cb0f6'][(i+k)%3];box(.07,.03,.05,M(c,.4,0,{emissive:c,emissiveIntensity:.9}),-1.1+i*.17,.2,-.08-k*.1,pu,.01)}}
 for(const x of[-.62,.62]){const s=box(.95,.55,.06,blk,x,.28,-.5,pu,.03);s.rotation.x=-.35;const t=tex(256,148,(c)=>{c.fillStyle='#0c1d2e';c.fillRect(0,0,256,148);for(let i=0;i<22;i++){const h=20+Math.abs(Math.sin(i*.7+x))*90;c.fillStyle=h>90?'#f2b632':'#58cc02';c.fillRect(8+i*11,140-h,8,h)}});const q=add(new T.PlaneGeometry(.88,.48),new T.MeshBasicMaterial({map:t}),0,0,.034,s);q.castShadow=false}
 const bx=(x,z,ry,s)=>{const q=G(x,-.1,z,ry,s);box(.95,1.75,.8,blk,0,0,0,q,.07);for(const[y,rr]of[[.5,.36],[1.25,.3]]){const c=add(new T.CylinderGeometry(rr,rr,.05,36),M('#3b3f4b',.5,.3),0,y,.4,q);c.rotation.x=Math.PI/2;const d=add(new T.SphereGeometry(rr*.72,28,12,0,7,0,1.1),M('#555b6b',.4,.3),0,y,.22,q);d.rotation.x=Math.PI/2;const k=add(new T.TorusGeometry(rr,.03,10,40),alu,0,y,.42,q)}};
 bx(-1.45,-3.75,.12,1);bx(3.0,-3.35,-.3,.95);
 // Mikrostativ
 cyl(.3,.34,.07,dark,-.3,-.1,-2.75);stick(V(-.3,0,-2.75),V(-.3,1.45,-2.75),.03,alu);stick(V(-.3,1.45,-2.75),V(-.1,1.62,-2.6),.055,dark);add(new T.SphereGeometry(.11,20,16),alu,-.07,1.66,-2.57);}
{ // Show: Bühne
 const z=-10;const g=G(0,-.1,z);box(9.6,.85,4.4,M('#1a1420',.5),0,0,0,g,.08);box(9.7,.1,4.5,M('#6b4a35',.45),0,.83,0,g,.04);
 for(let i=0;i<3;i++)box(2.2,.28*(3-i),.42,M('#3a2f45',.6),0,0,2.35+i*.4,g,.03);
 for(let i=0;i<22;i++){if(Math.abs(-4.6+i*.44)<1.2)continue;add(new T.SphereGeometry(.075,14,10),new T.MeshStandardMaterial({color:'#ffe2a0',emissive:'#ffb938',emissiveIntensity:2.4}),-4.62+i*.44,.62,2.24,g)}
 const H=4.9;for(const x of[-4.5,4.5]){trav(V(x,.9,-1.5),V(x,H,-1.5),.42,alu,.05,g)}trav(V(-4.7,H,-1.5),V(4.7,H,-1.5),.42,alu,.05,g);
 box(6.6,3.1,.16,blk,0,1.35,-1.75,g,.05);
 const t=tex(1320,620,(c,w,h)=>{const q=c.createLinearGradient(0,0,w,h);q.addColorStop(0,'#5b2a86');q.addColorStop(.5,'#c8375b');q.addColorStop(1,'#f29a32');c.fillStyle=q;c.fillRect(0,0,w,h);c.globalAlpha=.16;c.fillStyle='#fff';for(let i=0;i<14;i++){c.save();c.translate(w/2,h*1.05);c.rotate(-1.5+i*.23);c.fillRect(-26,-1400,52,1400);c.restore()}c.globalAlpha=1;c.fillStyle='#fff';c.textAlign='center';c.font='900 290px '+F;c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=30;c.fillText('SHOW',w/2,h/2+102)});
 const sc=add(new T.PlaneGeometry(6.4,2.95),new T.MeshBasicMaterial({map:t,toneMapped:false,color:'#dddddd'}),0,2.9,-1.66,g);sc.castShadow=false;
 const cols=['#ffcf5a','#ff5d8a','#58c8ff','#ff5d8a','#ffcf5a'];cols.forEach((c,i)=>{const x=-3.4+i*1.7;box(.34,.34,.34,blk,x,H-.6,-1.35,g,.06);const a=V(x,H-.55,-1.3),b=V(x*.55+(i%2?.5:-.5),.95,1.1+.3*(i%2));const d=b.clone().sub(a),l=d.length();
  const cg=new T.CylinderGeometry(.12,.72,l,40,1,true);const mt=new T.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(c)}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform vec3 c;void main(){gl_FragColor=vec4(c,.27*pow(u.y,1.3));}'});
  const o=new T.Mesh(cg,mt);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,-1,0),d.clone().normalize());g.add(o);
  const k=add(new T.SphereGeometry(.13,16,12),new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:2.5}),x,H-.62,-1.18,g);
  const pk=new T.Mesh(new T.CircleGeometry(.72,40),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.3,blending:T.AdditiveBlending,depthWrite:false}));pk.rotation.x=-Math.PI/2;pk.position.set(b.x,.945,b.z);g.add(pk)});
 const arr=(x)=>{for(let i=0;i<4;i++){const s=box(.85,.36,.55,blk,x,H-.75-i*.4,-1.0+i*.05,g,.05);s.rotation.x=.06*i;const f=box(.75,.28,.03,M('#4a4f5c',.5,.4),0,-.14,.28,s,.01)}};arr(-4.35);arr(4.35);
 // Kamera auf Stativ (Bild und Ton)
 const c=G(-4.45,-.1,-6.15,.75,1);for(let i=0;i<3;i++){const a=i*2.09;stick(V(0,1.1,0),V(Math.cos(a)*.42,0,Math.sin(a)*.42),.035,alu,c)}box(.34,.4,.72,dark,0,1.12,0,c,.06);const ob=add(new T.CylinderGeometry(.17,.14,.32,26),blk,0,1.33,-.5,c);ob.rotation.x=Math.PI/2;box(.06,.26,.34,blk,.24,1.25,.1,c,.02);add(new T.SphereGeometry(.05,12,8),new T.MeshStandardMaterial({color:'#f33',emissive:'#f22',emissiveIntensity:3}),0,1.58,.28,c)}
// Spielfiguren als Aufsteller
const img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
const fg=new T.Group();B.add(fg);
async function figur({bild,farbe,f,off=[0,0],h=2.25,pos}){const I=await img('fig/'+bild);const s=700,p=40;const t=tex(s+2*p,s+2*p,(g)=>{const c=document.createElement('canvas');c.width=c.height=s+2*p;const k=c.getContext('2d');k.drawImage(I,p,p,s,s);k.globalCompositeOperation='source-in';k.fillStyle='#fff';k.fillRect(0,0,s+80,s+80);for(let a=0;a<40;a++)g.drawImage(c,Math.cos(a/40*6.283)*17,Math.sin(a/40*6.283)*17);g.drawImage(I,p,p,s,s)});
 // untere Kante finden
 const d=t.image.getContext('2d').getImageData(0,0,s+2*p,s+2*p).data;let u=0;for(let y=s+2*p-1;y>0&&!u;y--)for(let x=0;x<s+2*p;x+=3)if(d[(y*(s+2*p)+x)*4+3]>200){u=y;break}
 const P=pos?V(...pos):feld(f);const g=new T.Group();g.position.set(P.x+off[0],pos?P.y:.1,P.z+off[1]);fg.add(g);
 const c=new T.Color(farbe);cyl(.5,.56,.16,M(c,.3,.1),0,0,0,g,48);cyl(.42,.42,.03,M(c.clone().lerp(new T.Color('#fff'),.35),.3),0,.16,0,g,48);
 const ho=h*(s+2*p)/s,un=(1-u/(s+2*p))*ho;const m=new T.MeshBasicMaterial({map:t,alphaTest:.5,side:2,toneMapped:false});
 const q=new T.Group();q.position.y=.15;q.rotation.x=-.3;g.add(q);for(let i=0;i<5;i++){const o=add(new T.PlaneGeometry(ho,ho),i==4?m:new T.MeshStandardMaterial({map:t,alphaTest:.5,color:'#fff',emissive:'#999',emissiveIntensity:.35,side:2}),0,ho/2-un,-.06+i*.015,q);o.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:t,alphaTest:.5})}
 return g}
// Würfel
function wuerfel(n,p,s=1.1,rot=[0,.5,0]){const g=new T.Group();g.position.set(...p);g.rotation.set(...rot);fg.add(g);const m=M('#fbf6ec',.25);const o=add(new RoundedBoxGeometry(s,s,s,6,s*.16),m,0,0,0,g);
 const D={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,1],[-1,1],[1,-1]],5:[[-1,-1],[1,1],[-1,1],[1,-1],[0,0]],6:[[-1,-1],[1,1],[-1,1],[1,-1],[-1,0],[1,0]]};
 const top=n,seiten=[1,2,3,4,5,6].filter(k=>k!=n&&k!=7-n);const k=s*.27,e=s/2+.002;const a=seiten[0],b=seiten.find(q=>q!=a&&q!=7-a);
 const set=(z,f)=>D[z].forEach(([u,v])=>{const c=add(new T.SphereGeometry(s*.095,18,14),M(z==1?'#b3483f':'#2b2118',.35),...f(u*k,v*k),g);c.scale.setScalar(1);f.ax=='y'?c.scale.y=.25:f.ax=='z'?c.scale.z=.25:c.scale.x=.25});
 const mk=(ax,f)=>{f.ax=ax;return f};set(top,mk('y',(u,v)=>[u,e,v]));set(a,mk('z',(u,v)=>[u,v,e]));set(b,mk('x',(u,v)=>[e,u,v]));set(7-a,mk('z',(u,v)=>[u,v,-e]));set(7-b,mk('x',(u,v)=>[-e,u,v]))}
// Markierung
function ring(f,c){const p=feld(f);const o=add(new T.TorusGeometry(.82,.1,14,60),new T.MeshBasicMaterial({color:c,toneMapped:false}),p.x,.12,p.z,fg);o.rotation.x=Math.PI/2;const l=new T.PointLight(c,2,4);l.position.set(p.x,1,p.z);fg.add(l)}
function spur(a,b){for(let s=a+.5;s<b;s+=.5){const p=feld(s);add(new T.SphereGeometry(.1,14,10),new T.MeshStandardMaterial({color:'#fff',emissive:'#ffd766',emissiveIntensity:1.5}),p.x,.32+.3*Math.abs(Math.sin(s*Math.PI)),p.z,fg)}}
// Licht
const hemi=new T.HemisphereLight('#bcd0ff','#3b2a20',.55);S.add(hemi);
const sun=new T.DirectionalLight('#ffe3bd',2.5);sun.position.set(-9,17,11);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-15,right:15,top:17,bottom:-17,near:1,far:60});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sun.shadow.radius=5;S.add(sun);sun.target.position.set(0,0,-1);S.add(sun.target);
const lila=new T.PointLight('#b06cff',60,13);lila.position.set(3,4,-3);S.add(lila);const sl=new T.PointLight('#ff9a4a',45,13);sl.position.set(0,4,-8);S.add(sl);
const ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true});ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.NeutralToneMapping;ren.toneMappingExposure=.86;
S.environment=new T.PMREMGenerator(ren).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.5;
window.shoot=async(c)=>{fg.clear();B.children.forEach(o=>{o.visible=!c.allein||o===fg});for(const f of c.figuren||[])await figur(f);if(c.wuerfel)wuerfel(...c.wuerfel);if(c.ring)ring(...c.ring);if(c.spur)spur(...c.spur);
 const w=c.w||390,h=c.h||844,q=c.q||2;const sn=c.schnitt;ren.setPixelRatio(1);ren.setSize((sn?sn[2]:w)*q,(sn?sn[3]:h)*q);const cam=new T.PerspectiveCamera(c.fov||26,w/h,.5,200);cam.position.set(...c.cam);cam.lookAt(...c.auf);if(c.shift)cam.setViewOffset(w,h,c.shift[0],c.shift[1],w,h);if(sn)cam.setViewOffset(w,h,...sn);cam.updateMatrixWorld();ren.render(S,cam);
 window.wege=()=>Object.fromEntries(Object.entries(wege).map(([k,p])=>[k,p.filter((_,i)=>i%4==0).map(v=>window.proj([v.x,v.y,v.z]))]));
 window.proj=(p)=>{const v=V(...p).project(cam);return[(v.x+1)/2*w,(1-v.y)/2*h]};window.feldpx=i=>{const p=feld(i);return window.proj([p.x,0,p.z])};
 return ren.domElement.toDataURL('image/png')};
await document.fonts.load('900 20px Inter');window.bereit=1;
