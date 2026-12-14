import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js';

const stage = document.querySelector('#stage');
const loading = document.querySelector('#loading');
const scoreText = document.querySelector('#score');
const message = document.querySelector('#message');
const winScreen = document.querySelector('#win-screen');
const playAgain = document.querySelector('#play-again');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91d4ed);
scene.fog = new THREE.Fog(0x91d4ed, 24, 76);
const camera = new THREE.PerspectiveCamera(58, 1, .1, 120);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
stage.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdaf5ff, 0x53734d, 2.0));
const sun = new THREE.DirectionalLight(0xfff1d2, 3.0);
sun.position.set(-8, 16, 10); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -30; sun.shadow.camera.right = 30; sun.shadow.camera.top = 30; sun.shadow.camera.bottom = -30;
scene.add(sun);

const mat = (color, roughness=.8, metalness=0) => new THREE.MeshStandardMaterial({color, roughness, metalness});
const grassMat = mat(0x4d9c72), topMat = mat(0x83c98a), dirtMat = mat(0x876044), stoneMat = mat(0x7d91a8);
const platforms = [];
function platform(x,y,z,w,d,h,color=0x83c98a){
  const group = new THREE.Group(); group.position.set(x,y,z);
  const base = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat(color)); base.castShadow=true;base.receiveShadow=true;group.add(base);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(w+.08,.18,d+.08), topMat);cap.position.y=h/2+.055;cap.receiveShadow=true;group.add(cap);
  scene.add(group); platforms.push({x,y,z,w,d,h,top:y+h/2+.14}); return group;
}
platform(0,-.25,0,12,12,.5,0x5b9b76);
platform(0,.3,-10,6,5,.7,0x8b9eaa);
platform(5,1.05,-17,5,5,.7,0x9b9a87);
platform(-1,1.8,-24,6,5,.7,0x8b9eaa);
platform(-7,2.35,-31,7,6,.7,0x9b9a87);
platform(0,2.65,-40,10,8,.8,0x5b9b76);
platform(0,2.65,-40,10,8,.8,0x5b9b76);

// Decorative floating islands and cloud puffs
for(let i=0;i<18;i++){
  const a=i*2.4, r=18+(i%4)*4;
  const cloud=new THREE.Group();cloud.position.set(Math.cos(a)*r,5+(i%5)*1.7,-10-Math.sin(a)*r);
  for(let j=0;j<3;j++){const puff=new THREE.Mesh(new THREE.SphereGeometry(1.15-j*.12,16,12),new THREE.MeshStandardMaterial({color:0xf4fbff,roughness:1}));puff.position.set((j-1)*.9,Math.sin(j)*.25,0);puff.scale.y=.55;cloud.add(puff)}
  scene.add(cloud);
}
const islandGeo=new THREE.CylinderGeometry(1.7,2.5,2.2,7);
for(let i=0;i<7;i++){const island=new THREE.Mesh(islandGeo,mat(i%2?0x719b83:0x8d9eaa));island.position.set(Math.sin(i*8)*20, -2-i%3,-13-i*7);island.rotation.y=i;island.castShadow=true;scene.add(island)}

const player = new THREE.Group();
const body = new THREE.Mesh(new THREE.CapsuleGeometry(.42,.7,5,10),mat(0x315fe8,.55));
body.position.y=.72;body.castShadow=true;player.add(body);
const face = new THREE.Mesh(new THREE.SphereGeometry(.34,20,16),mat(0xffd7b0));face.position.set(0,1.35,.16);face.scale.set(.9,.85,.8);player.add(face);
const visor = new THREE.Mesh(new THREE.BoxGeometry(.43,.13,.12),mat(0x17233d,.25));visor.position.set(0,1.42,.43);player.add(visor);
const pack = new THREE.Mesh(new THREE.BoxGeometry(.52,.5,.25),mat(0x8cf3d2));pack.position.set(0,.8,-.38);player.add(pack);
scene.add(player);
let velocityY=0, grounded=false, collected=0, won=false;
const startPos=new THREE.Vector3(0,.14,3);
player.position.copy(startPos);

const shardMat = new THREE.MeshStandardMaterial({color:0x65ffe0,emissive:0x21cfae,emissiveIntensity:1.8,metalness:.45,roughness:.2});
const shards=[];
const shardPositions=[[-2,1.5,-8],[0,1.5,-11],[5,2.2,-15],[5,2.4,-19],[0,3,-23],[-1,3.1,-26],[-7,3.5,-30],[-7,3.6,-34]];
for(const p of shardPositions){const g=new THREE.Group();const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.48),shardMat);gem.rotation.z=Math.PI/4;gem.castShadow=true;g.add(gem);const halo=new THREE.Mesh(new THREE.TorusGeometry(.62,.035,8,32),new THREE.MeshBasicMaterial({color:0x9affef}));halo.rotation.x=Math.PI/2;g.add(halo);g.position.set(...p);scene.add(g);shards.push({group:g,mesh:gem,taken:false})}

const portal=new THREE.Group();portal.position.set(0,4.0,-40);
const ring=new THREE.Mesh(new THREE.TorusGeometry(1.65,.18,16,64),new THREE.MeshStandardMaterial({color:0x9c7bff,emissive:0x603bff,emissiveIntensity:2,metalness:.4,roughness:.2}));portal.add(ring);
const inner=new THREE.Mesh(new THREE.CircleGeometry(1.48,48),new THREE.MeshBasicMaterial({color:0x4a9dff,transparent:true,opacity:.35,side:THREE.DoubleSide}));inner.position.z=-.08;portal.add(inner);scene.add(portal);

const keys={};
addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='KeyR')reset()});
addEventListener('keyup',e=>keys[e.code]=false);
function reset(){player.position.copy(startPos);velocityY=0;collected=0;won=false;shards.forEach(s=>{s.taken=false;s.group.visible=true});scoreText.textContent='0 / 8';winScreen.classList.add('hidden');message.textContent='Find the eight sky shards. Reach the glowing portal.'}
playAgain.addEventListener('click',reset);

const clock=new THREE.Clock();
function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
new ResizeObserver(resize).observe(stage);resize();loading.remove();

function update(dt,t){
  if(won)return;
  const forward=new THREE.Vector3(0,0,-1), right=new THREE.Vector3(1,0,0);
  const move=new THREE.Vector3();
  if(keys.KeyW||keys.ArrowUp)move.add(forward);
  if(keys.KeyS||keys.ArrowDown)move.sub(forward);
  if(keys.KeyD||keys.ArrowRight)move.add(right);
  if(keys.KeyA||keys.ArrowLeft)move.sub(right);
  if(move.lengthSq())move.normalize();
  const speed=keys.ShiftLeft||keys.ShiftRight?10:6.5;
  player.position.x+=move.x*speed*dt;player.position.z+=move.z*speed*dt;
  player.position.x=THREE.MathUtils.clamp(player.position.x,-11,11);
  if(move.lengthSq())player.rotation.y=Math.atan2(move.x,move.z)+Math.PI;
  if((keys.Space||keys.KeyW&&keys.Space)&&grounded){velocityY=9.4;grounded=false}
  velocityY-=22*dt;player.position.y+=velocityY*dt;grounded=false;
  for(const p of platforms){if(player.position.x>p.x-p.w/2-.3&&player.position.x<p.x+p.w/2+.3&&player.position.z>p.z-p.d/2-.3&&player.position.z<p.z+p.d/2+.3&&velocityY<=0&&player.position.y>=p.top-.12&&player.position.y+velocityY*dt<=p.top+.18){player.position.y=p.top;velocityY=0;grounded=true}}
  if(player.position.y < -12) {player.position.copy(startPos);velocityY=0;message.textContent='Missed the jump. Try that section again.'}
  for(const s of shards){if(s.taken)continue;s.group.rotation.y+=dt*1.5;s.mesh.rotation.x+=dt*.7;if(player.position.distanceTo(s.group.position)<1.25){s.taken=true;s.group.visible=false;collected++;scoreText.textContent=collected+' / 8';message.textContent=collected===8?'All shards found. Head for the portal!':'Sky shard collected.'}}
  portal.rotation.z=Math.sin(t*.8)*.08;ring.rotation.y=t*.45;
  if(collected===8&&player.position.distanceTo(portal.position)<2.3){won=true;winScreen.classList.remove('hidden')}
  const desired=new THREE.Vector3(player.position.x*.65,player.position.y+5.5,player.position.z+10.5);
  camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(player.position.x,player.position.y+.7,player.position.z-3.5);
}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;update(dt,t);renderer.render(scene,camera)}
animate();