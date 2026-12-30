// Motive flach und ohne Kantenglättung rendern, jede Farbe/Klasse bekommt eine Kennfarbe
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [,,quelle,ziel,...ids]=process.argv;fs.mkdirSync(ziel,{recursive:true});
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1920}});
for(const id of ids){let s=fs.readFileSync(`${quelle}/${id}.svg`,'utf8').replace(/<g class="halo">[\s\S]*?<\/g>/,'').replace(/<g class="schatten">[\s\S]*?<\/g>/,'').replace(/<style>[\s\S]*?<\/style>/,'').replace(/<title>[\s\S]*?<\/title>/,'');
const l=[];const farbe=k=>{let i=l.indexOf(k);if(i<0)i=l.push(k)-1;const n=i+1;return `rgb(${(n%8)*32+16},${(n>>3)*32+16},128)`};
s=s.replace(/fill="(#[0-9a-fA-F]{3,6})"/g,(a,h)=>`fill="${farbe(h)}"`).replace(/class="(c-[\w-]+)"/g,(a,k)=>`fill="${farbe(k)}"`);
s=s.replace(/^<svg/,'<svg shape-rendering="crispEdges" width="1920" height="1920"');
await p.setContent('<style>body{margin:0}.lid,.ueberlagerung{display:none}</style>'+s);
await p.screenshot({path:`${ziel}/${id}.png`,omitBackground:true});fs.writeFileSync(`${ziel}/${id}.json`,JSON.stringify(l))}
await b.close()})()
