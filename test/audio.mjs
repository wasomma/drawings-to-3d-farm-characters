import {createRequire} from 'module';const require=createRequire(import.meta.url);const {chromium}=require('playwright');import fs from 'fs';
const ROOT=new URL('../',import.meta.url).pathname,OUT=ROOT+'test/out/';fs.mkdirSync(OUT,{recursive:true});
const src=fs.readFileSync(ROOT+'src/3b-music.js','utf8');
const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.setContent('<script>'+src+`
window.go=async()=>{const rep=[];for(const T of TUNES){const beats=T.tune.split(' ').reduce((s,w)=>s+ +(w.split('/')[1]||1),0);rep.push([T.name,beats,T.chords.split(' ').length*T.per])}
const S=200,c=new OfflineAudioContext(1,22050*S,22050),B=new Band(c);B.at=0.1;let at=[];while(B.at<S-45){at.push(+B.at.toFixed(1));const T=TUNES[(B.n>>1)%TUNES.length],s=B.n%2;B.at+=B.verse(T,B.at,s)+(s?T.beat*T.bar*.5:0);B.n++}
for(const[t,f]of B.queue)f();const r=(await c.startRendering()).getChannelData(0);let pk=0,sq=0;for(const v of r){pk=Math.max(pk,Math.abs(v));sq+=v*v}
let bin='';const i16=new Int16Array(r.length);r.forEach((v,i)=>i16[i]=Math.max(-1,Math.min(1,v))*32767);const u=new Uint8Array(i16.buffer);for(let i=0;i<u.length;i+=8192)bin+=String.fromCharCode(...u.subarray(i,i+8192));
return{rep,at,pk,rms:Math.sqrt(sq/r.length),hz:[HZ('a4'),HZ('c4'),HZ('b4'),HZ('g2')],pcm:btoa(bin)}}</script>`);
const r=await p.evaluate('go()');fs.writeFileSync(OUT+'music.pcm',Buffer.from(r.pcm,'base64'));delete r.pcm;console.log(JSON.stringify(r));await b.close();
