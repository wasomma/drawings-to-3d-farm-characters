import {createRequire} from 'module';const require=createRequire(import.meta.url);
const {chromium}=require('playwright');import fs from 'fs';
const ROOT=new URL('../',import.meta.url).pathname,OUT=ROOT+'test/out/';fs.mkdirSync(OUT,{recursive:true});
const T=fs.readFileSync(ROOT+'node_modules/three/build/three.module.min.js');
const cut=(f,a,b)=>{const s=fs.readFileSync(ROOT+'src/'+f,'utf8');return s.slice(s.indexOf(a),s.indexOf(b))};
const src=['1-crayon.js','2b-treat.js','2-characters.js','2c-newcomers.js','2d-latecomers.js','2e-lastfour.js'].map(f=>fs.readFileSync(ROOT+'src/'+f,'utf8')).join('\n')+"\nconst AU={green:'#1f7a4d',gold:'#ffcd2e'};"+cut('3c-cricket.js','function makeBat','const cherry');
const html=`<body style="margin:0"><script type=module>
import * as THREE from 'https://t.test/three.js';
${src}
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(1500,900);document.body.append(R.domElement);R.shadowMap.enabled=true;
const S=new THREE.Scene();S.background=new THREE.Color('#cfeaf5');
S.add(new THREE.HemisphereLight('#ffffff','#e8e4c0',2.0));const L=new THREE.DirectionalLight('#fff3d6',2.2);L.position.set(-10,18,14);L.castShadow=true;L.shadow.camera.left=-16;L.shadow.camera.right=16;L.shadow.camera.top=16;L.shadow.camera.bottom=-16;L.shadow.mapSize.set(2048,2048);L.shadow.normalBias=.05;S.add(L);
const fl=new Kit().add(new THREE.PlaneGeometry(60,60).rotateX(-Math.PI/2),'#9ccb55').mesh({line:null});S.add(fl);
const c=${{old:'[makeBird(),makeShoes(),makeRobot()]',last:'[makeSkater(),makeOneEye(),makeNoodles(),makeWheels()]',late:'[makeSanta(),makeMuscles(),makeSleepy(),makeTroll()]'}[process.env.SET]||'[makeHeart(),makeTeeth(),makeWings()]'};c.forEach((o,i)=>{o.root.position.x=(c.length>3?[-7.8,-2.6,2.9,7.8]:[-7.5,0,7])[i];S.add(o.root)});
const cam=new THREE.PerspectiveCamera(30,1500/900,.1,200);
window.shot=(yaws,ph,w,tr,cy,cd,cx=0,eat=0,cap=0)=>{c.forEach((o,i)=>{o.root.rotation.y=yaws[i];for(let q=0;q<20;q++)o.pose(1.3,ph,w,tr,.1,eating(eat));o.cap.visible=!!cap;const f=eating(eat);o.treat.visible=f.h>.06;o.treat.stage(f.n)});cam.position.set(cx+Math.sin(cy)*cd,5,Math.cos(cy)*cd);cam.lookAt(cx,4,0);R.render(S,cam)};window.ok=1;
</script>`;
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1500,height:900}});
p.on('console',m=>m.type()=='error'||m.type()=='warning'?console.log(m.text().slice(0,900)):0);p.on('pageerror',e=>console.log('ERR',e.stack));
await p.route('**/*',r=>{const u=r.request().url();if(u.endsWith('three.js'))return r.fulfill({body:T,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}});if(u=='https://t.test/')return r.fulfill({body:html,contentType:'text/html'});r.fulfill({status:404})});
await p.goto('https://t.test/');await p.waitForFunction('window.ok',{timeout:60000});
const O=OUT;
const J=JSON.parse(process.argv[2]||'[["a",[-1.57,0,0],0.1,0,0,0,21],["b",[-0.8,0.6,0.6],0.3,1,0,0,21],["c",[-2.6,2.6,2.6],0.8,1,0.5,0,21]]');
for(const [n,...a] of J){await p.evaluate(a=>shot(...a),a);await p.screenshot({path:O+n+'.png'})}
await b.close();
