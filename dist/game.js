import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.querySelector('#scene');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ab0a0);
scene.fog = new THREE.FogExp2(0x9aac96, 0.011);

const camera = new THREE.PerspectiveCamera(56, innerWidth/innerHeight, 0.1, 700);

const hemi = new THREE.HemisphereLight(0xcfe3ff,0x3d4a29,2.1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1c8,3.2); sun.position.set(-45,70,30); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;scene.add(sun);

const mats={grass:new THREE.MeshStandardMaterial({color:0x667b3d,roughness:.95}),dirt:new THREE.MeshStandardMaterial({color:0x92785a,roughness:.88}),rock:new THREE.MeshStandardMaterial({color:0x77766c,roughness:.82}),trunk:new THREE.MeshStandardMaterial({color:0x57432c,roughness:.95}),leaf:new THREE.MeshStandardMaterial({color:0x31543a,roughness:.82}),water:new THREE.MeshStandardMaterial({color:0x668f88,roughness:.18,metalness:.15,transparent:true,opacity:.82})};

// World
const ground=new THREE.Mesh(new THREE.PlaneGeometry(520,520,80,80),mats.grass); ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);

function curvePoint(t){
  const z=t*190-95;
  const x=34*Math.sin(t*Math.PI*2.15)+12*Math.sin(t*Math.PI*5.1);
  return new THREE.Vector3(x,0,z);
}
function tangent(t){return curvePoint(t+.002).sub(curvePoint(t-.002)).normalize()}

// Track as broad ribbon
const trackGeo=new THREE.BufferGeometry(); const verts=[],uvs=[],indices=[];
const segments=220, width=9;
for(let i=0;i<=segments;i++){const t=i/segments,p=curvePoint(t),d=tangent(t),side=new THREE.Vector3(-d.z,0,d.x); 
 for(const s of [-1,1]){const v=p.clone().addScaledVector(side,width*s/2);verts.push(v.x,v.y+.025,v.z);uvs.push((s+1)/2,i/segments)}
}
for(let i=0;i<segments;i++){const a=i*2,b=a+1,c=a+2,d=a+3;indices.push(a,b,c,b,d,c)}trackGeo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));trackGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));trackGeo.setIndex(indices);trackGeo.computeVertexNormals();const track=new THREE.Mesh(trackGeo,mats.dirt);track.receiveShadow=true;scene.add(track);

// Pond
const pond=new THREE.Mesh(new THREE.CircleGeometry(13,48),mats.water);pond.rotation.x=-Math.PI/2;pond.position.set(-26,.06,25);pond.receiveShadow=true;scene.add(pond);

function pine(x,z,scale=1){const g=new THREE.Group();const trunkMesh=new THREE.Mesh(new THREE.CylinderGeometry(.35*scale,.65*scale,5*scale,7),mats.trunk);trunkMesh.position.y=2.5*scale;trunkMesh.castShadow=true;g.add(trunkMesh);
 for(let i=0;i<4;i++){const r=(3.2-i*.55)*scale,c=new THREE.Mesh(new THREE.ConeGeometry(r,5*scale,9),mats.leaf);c.position.y=(4+i*2.15)*scale;c.castShadow=true;g.add(c)}g.position.set(x,0,z);scene.add(g)}
for(let i=0;i<150;i++){let x=(Math.random()-.5)*210,z=(Math.random()-.5)*210;const p=curvePoint((z+95)/190);if(Math.abs(x-p.x)<13)continue;if(Math.abs(x+26)<16&&Math.abs(z-25)<16)continue;pine(x,z,.65+Math.random()*1.15)}

// Props: mushrooms, rocks, grass and logs
for(let i=0;i<45;i++){const x=(Math.random()-.5)*180,z=(Math.random()-.5)*180;if(Math.abs(x)<13)continue;const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.4+Math.random()*1.2,0),mats.rock);rock.position.set(x,.35,z);rock.scale.y=.55+Math.random();rock.castShadow=true;rock.receiveShadow=true;scene.add(rock)}
for(let i=0;i<25;i++){const x=(Math.random()-.5)*180,z=(Math.random()-.5)*180;const cap=new THREE.Mesh(new THREE.SphereGeometry(.35,8,5),new THREE.MeshStandardMaterial({color:i%3?0xb95d39:0xc69a46,roughness:.9}));cap.position.set(x,.5,z);cap.scale.y=.45;cap.castShadow=true;scene.add(cap);const stem=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,.45,6),new THREE.MeshStandardMaterial({color:0xe3d3aa}));stem.position.set(x,.25,z);scene.add(stem)}

function robot(color,tracked=false){const g=new THREE.Group();const bodyMat=new THREE.MeshStandardMaterial({color,roughness:.48,metalness:.2});const dark=new THREE.MeshStandardMaterial({color:0x171d1e,roughness:.5,metalness:.35});
 const body=new THREE.Mesh(new THREE.BoxGeometry(2.5,1,1.65),bodyMat);body.position.y=1.35;body.castShadow=true;g.add(body);
 const top=new THREE.Mesh(new THREE.BoxGeometry(1.55,.28,1.4),dark);top.position.set(0,2,0);top.castShadow=true;g.add(top);
 for(const sx of [-.75,.75])for(const sz of [-.9,.9]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.42,12),dark);w.rotation.z=Math.PI/2;w.position.set(sx, .55,sz);w.castShadow=true;g.add(w)}
 // sensors and battery
 for(const sx of [-.35,.35]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshStandardMaterial({color:0xaef3ff,emissive:0x74cae0,emissiveIntensity:.8}));eye.position.set(sx,1.55,.84);g.add(eye)}
 if(tracked){for(const sz of [-.72,.72]){const track=new THREE.Mesh(new THREE.CapsuleGeometry(.42,1.1,5,8),dark);track.rotation.x=Math.PI/2;track.position.set(0,.65,sz);g.add(track)}}
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,1.25,6),dark);pole.position.set(.85,2.55,.35);g.add(pole);const flag=new THREE.Mesh(new THREE.PlaneGeometry(.75,.42),new THREE.MeshStandardMaterial({color:0xe7ef54,side:THREE.DoubleSide,roughness:.7}));flag.position.set(1.22,2.75,.35);g.add(flag);g.userData.wheels=g.children.filter(c=>c.geometry?.type==='CylinderGeometry');scene.add(g);return g}

const player=robot(0x83968d,false);player.position.copy(curvePoint(0));player.rotation.y=Math.PI;
const colors=[0xff6b45,0x4db6df,0xf1b82e,0xd85a9d,0x8069d7];
const racers=[];for(let i=0;i<5;i++){const r=robot(colors[i],i===1||i===4);r.position.copy(curvePoint(.006*(i+1)));r.userData.offset=i*.0025;racerPush(r,i);racers.push(r)}
function racerPush(r,i){r.userData.progress=.006*(i+1)+i*.002;r.userData.speed=.006+(i%3)*.00035;r.userData.lane=(i-2)*1.25}

let progress=0,lap=1,raceStart=0,raceRunning=false,elapsed=0,lastLap=0,bestLap=null,boost=100,steer=0,lapProgress=0;
const status=document.querySelector('#status'),lapEl=document.querySelector('#lap'),timeEl=document.querySelector('#time'),bestEl=document.querySelector('#best'),speedEl=document.querySelector('#speed'),posEl=document.querySelector('#position'),rankList=document.querySelector('#rankList');
const ranks=['فيليس','بلو','كوبرا','نارا','سبيكر','أنت'];
function updateRanks(){const all=racers.map((r,i)=>({name:ranks[i],progress:r.userData.progress})).concat({name:'أنت',progress});all.sort((a,b)=>b.progress-a.progress);rankList.innerHTML=all.map((r,i)=>`<li class="${r.name==='أنت'?'active':''}"><span class="num">${i+1}</span><span class="dot" style="background:${r.name==='أنت'?'#d9ff36':colors[Math.max(0,all.indexOf(r)-1)%colors.length]}"></span><span>${r.name}</span></li>`).join('');const pos=all.findIndex(r=>r.name==='أنت')+1;posEl.innerHTML=`${pos} <small>/6</small>`}
updateRanks();

const keys={left:false,right:false,boost:false};
for(const [id,key] of [['left','left'],['right','right'],['boost','boost']]){const el=document.querySelector('#'+id);const down=e=>{e.preventDefault();keys[key]=true;el.classList.add('pressed')};const up=e=>{e.preventDefault();keys[key]=false;el.classList.remove('pressed')};el.addEventListener('pointerdown',down);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',up)}
addEventListener('keydown',e=>{if(e.key==='ArrowLeft')keys.left=true;if(e.key==='ArrowRight')keys.right=true;if(e.key===' ')keys.boost=true});addEventListener('keyup',e=>{if(e.key==='ArrowLeft')keys.left=false;if(e.key==='ArrowRight')keys.right=false;if(e.key===' ')keys.boost=false});

function countdown(){const cd=document.querySelector('#countdown');let n=3;cd.textContent=n;cd.classList.add('show');const timer=setInterval(()=>{n--;if(n>0){cd.textContent=n;cd.classList.add('show');void cd.offsetWidth}else if(n===0){cd.textContent='انطلق!';cd.classList.add('show');raceStart=performance.now();raceRunning=true}else{clearInterval(timer);cd.classList.remove('show');}},850)}
document.querySelector('#startBtn').onclick=()=>{document.querySelector('#menu').classList.remove('open');countdown()};
document.querySelector('#settingsBtn').onclick=()=>document.querySelector('#settings').classList.add('open');document.querySelector('#closeSettings').onclick=()=>document.querySelector('#settings').classList.remove('open');
document.querySelector('#roomBtn').onclick=()=>document.querySelector('#roomModal').classList.add('open');document.querySelector('#closeRoom').onclick=()=>document.querySelector('#roomModal').classList.remove('open');document.querySelector('#copyCode').onclick=()=>navigator.clipboard?.writeText(document.querySelector('#roomCode').value);
document.querySelector('#joinRoom').onclick=()=>{document.querySelector('#roomModal').classList.remove('open');racers.forEach(r=>r.visible=false);document.querySelector('#status').textContent='غرفة انضمام: '+document.querySelector('#roomCode').value};

function format(ms){const m=Math.floor(ms/60000),s=Math.floor(ms/1000)%60,x=Math.floor(ms%1000);return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}.${String(x).padStart(3,'0')}`}

let last=performance.now(),speed=0, laneOffset=0;
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.05);last=now;
 if(raceRunning){elapsed=now-raceStart;
  steer=(keys.left?1:0)-(keys.right?1:0);laneOffset+=steer*dt*5.2;
  laneOffset*=1-dt*.12;laneOffset=Math.max(-5.8,Math.min(5.8,laneOffset));
  const p=curvePoint(progress),d=tangent(progress),side=new THREE.Vector3(-d.z,0,d.x);
  const pondDist=player.position.distanceTo(new THREE.Vector3(-26,0,25));
  const offTrack=Math.abs(laneOffset)>4.2||pondDist<12;
  let targetSpeed=offTrack?5:16;if(keys.boost&&boost>0){targetSpeed=22;boost-=dt*24}else boost=Math.min(100,boost+dt*7);
  speed+= (targetSpeed-speed)*dt*2.1;progress+=speed*.000055*dt*60;
  if(progress>=lapProgress+1/3){lapProgress+=1/3;if(lap<3){lap++;lapEl.textContent=lap+'/3';status.textContent='لفة '+lap}else{raceRunning=false;status.textContent='انتهى السباق!'}}
  if(progress>1)progress-=1;
  const pos=curvePoint(progress).addScaledVector(side,laneOffset);player.position.lerp(pos,dt*12);const ahead=curvePoint(Math.min(1,progress+.002));player.lookAt(ahead.addScaledVector(side,laneOffset));
  // Camera
  const desired=player.position.clone().addScaledVector(d,-12).add(new THREE.Vector3(0,7,0));camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(player.position.clone().addScaledVector(d,9).add(new THREE.Vector3(0,1.2,0)));
  timeEl.textContent=format(elapsed);speedEl.textContent=Math.round(speed*7.8); 
  if(offTrack)status.textContent=pondDist<12?'البركة تبطئك':'خارج الدرب';else status.textContent='';
  // Opponents
  for(let i=0;i<racers.length;i++){const r=racers[i];r.userData.progress=(r.userData.progress+r.userData.speed*dt)%1;const rp=curvePoint(r.userData.progress),rd=tangent(r.userData.progress),rs=new THREE.Vector3(-rd.z,0,rd.x);r.position.lerp(rp.clone().addScaledVector(rs,r.userData.lane),dt*5);r.lookAt(rp.clone().addScaledVector(rs,r.userData.lane).add(rd));const dist=r.position.distanceTo(player.position);if(dist<2.2){r.position.add(r.position.clone().sub(player.position).normalize().multiplyScalar(dt*7))}}
  updateRanks();
 }else if(!raceRunning&&lap===1){camera.position.lerp(new THREE.Vector3(20,9,-105),.03);camera.lookAt(curvePoint(.12))}
 // dust particles and wheels visual omitted for performance
 renderer.render(scene,camera);
 // FPS
 if(!animate.frames){animate.frames=0;animate.t0=now}animate.frames++;if(now-animate.t0>800){document.querySelector('#fps').textContent='FPS '+Math.round(animate.frames*1000/(now-animate.t0));animate.frames=0;animate.t0=now}
}

addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
camera.position.set(18,8,-105);camera.lookAt(curvePoint(.12));requestAnimationFrame(animate);
