import {createRequire} from 'module';const require=createRequire(import.meta.url);
const {chromium}=require('playwright');import fs from 'fs';
const ROOT=new URL('../',import.meta.url).pathname,OUT=ROOT+'test/out/';fs.mkdirSync(OUT,{recursive:true});
const T=fs.readFileSync(ROOT+'node_modules/three/build/three.module.min.js');
const page=fs.readFileSync(ROOT+'index.html','utf8').replace('requestAnimationFrame(tick);\n\n} catch','window.dbg={advance,game,score,at22,cherry,treats,cast,cam,pick,tap,trick,renderer,camera,get who(){return who},BLOCKS,TALL,scene,inFarm,farmUV,NODES,PLACES,routeTo,squad,plays,hail,birds,PERCH,critters,choose,road,speak,Band,TUNES,HZ,strikeUp,get p(){return[playing,ac&&ac.state,paused,band&&band.n]},set nextTreat(v){nextTreat=v}};\n\n} catch');
if(!page.includes('window.dbg'))throw 'no hook';
const J=JSON.parse(process.argv[2]);const [w,h]=(process.argv[3]||'1280x800').split('x').map(Number);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:w,height:h}});
p.on('console',m=>/GPU stall/.test(m.text())||m.type()=='log'?0:console.log(m.type(),m.text().slice(0,1200)));p.on('pageerror',e=>console.log('ERR',e.stack));
await p.route('**/*',r=>{const u=r.request().url();if(u.includes('three.module'))return r.fulfill({body:T,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}});if(u=='https://t.test/')return r.fulfill({body:page,contentType:'text/html'});if(process.env.GAEGU&&u.includes('css2'))return r.fulfill({body:fs.readFileSync(OUT+'g.css'),contentType:'text/css'});if(process.env.GAEGU&&u.includes('gstatic'))return r.fulfill({body:fs.readFileSync(OUT+'g.woff2'),contentType:'font/woff2',headers:{'access-control-allow-origin':'*'}});r.abort()});
await p.goto('https://t.test/');await p.waitForFunction('window.dbg',null,{timeout:45000}).catch(async e=>console.log('no dbg',await p.innerText('body')));
for(const [n,js] of J){const v=await p.evaluate(`(()=>{const run=(s)=>{for(let i=0;i<s*30;i++){if(i%90==0||i>s*30-3)dbg.advance(1/30);else{const r=dbg.renderer.render;dbg.renderer.render=()=>{};dbg.advance(1/30);dbg.renderer.render=r}}};${js}})()`);if(v!==undefined)console.log(n,JSON.stringify(v));await p.screenshot({path:OUT+n+'.png'})}
await b.close();
