(() => {
'use strict';
const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;
const scoreEl=document.querySelector('#score'),livesEl=document.querySelector('#lives'),message=document.querySelector('#message');
const startScreen=document.querySelector('#start-screen'),winScreen=document.querySelector('#win-screen'),gameOver=document.querySelector('#game-over'),mapScreen=document.querySelector('#map-screen');
const W=960,H=540,GROUND=468,LEVEL_COUNT=32;
const worlds=[
{name:'Lost Meadows',short:'MEADOW',sky:['#71c9ed','#b5e8d8','#e3f4c4'],far:'#82c9a8',ground:'#4d9c5c',soil:'#a96d43',accent:'#ffcf5a'},
{name:'Sunscorch Sands',short:'DESERT',sky:['#f5b96b','#f6d49a','#f7e5b5'],far:'#d9a45e',ground:'#bd9650',soil:'#9b643d',accent:'#fff08a'},
{name:'Frostpeak Ridge',short:'FROST',sky:['#9bd7ee','#d8f0fa','#f5fbff'],far:'#9dbed0',ground:'#75b9c9',soil:'#628a9d',accent:'#c8f7ff'},
{name:'Whispering Woods',short:'WOODS',sky:['#527f8a','#a6c9a1','#d4d8a0'],far:'#507d6a',ground:'#477e50',soil:'#654d3c',accent:'#f1d27b'},
{name:'Crystal Caverns',short:'CAVERNS',sky:['#282f67','#495c9a','#7c83b2'],far:'#394b7b',ground:'#4e8c91',soil:'#4d4b70',accent:'#71f0e0'},
{name:'Cloudbreak Isles',short:'CLOUDS',sky:['#72b9ee','#d2eaff','#f8fbff'],far:'#a1cde7',ground:'#75b98e',soil:'#8d8bb5',accent:'#fff1a8'},
{name:'Emberfall Peaks',short:'EMBER',sky:['#442d4a','#9a5360','#e49b6b'],far:'#8e5360',ground:'#a85e43',soil:'#67404a',accent:'#ffc56d'},
{name:'Nightfall Citadel',short:'CITADEL',sky:['#101a36','#27345c','#59617d'],far:'#343e62',ground:'#536078',soil:'#353b55',accent:'#ff777c'}
];
const names=['The Long Meadow','Daisy Run','Old Mill Crossing','Meadow Keep','Dune Tracks','Mirage Pass','Sunken Ruins','Sandstone Gate','Icicle Trail','Blueglass Bridge','Snowdrift Sprint','Frostpeak Keep','Mosslight Path','Bramble Run','Hollow Treeway','Thornroot Hall','Glowworm Grotto','Prism Passage','Crystal River','Deepstone Vault','Updraft Fields','Cloudtop Crossing','Stormbell Ridge','Skyward Spire','Cinder Trail','Ashen Switchbacks','Magma Run','Emberheart Keep','Dusk Approach','Broken Battlements','Nightfall Bridge','The Last Beacon'];
const levels=names.map((name,i)=>({index:i,world:Math.floor(i/4),stage:i%4,name,length:6200+(i%4)*420+Math.floor(i/4)*130}));
let level=0,world=worlds[0],levelData=null,camera=0,cameraY=0,score=0,lives=3,running=false,won=false,dead=false,last=0,elapsed=0,invuln=0,fireCooldown=0,grabbed=false,grabTimer=0,unlocked=0;
const bullets=[],keys={};
const player={x:70,y:390,w:38,h:44,vx:0,vy:0,onGround:false,face:1,anim:0};
let platforms=[],gems=[],enemies=[],goal={x:6000,y:180},decor=[];
try{unlocked=Math.max(0,Math.min(31,Number(localStorage.getItem('bazworld-unlocked')||0)))}catch(e){}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function rounded(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();if(typeof ctx.roundRect==='function'){ctx.roundRect(x,y,w,h,r)}else{const rr=Math.min(r,w/2,h/2);ctx.moveTo(x+rr,y);ctx.arcTo(x+w,y,x+w,y+h,rr);ctx.arcTo(x+w,y+h,x,y+h,rr);ctx.arcTo(x,y+h,x,y,rr);ctx.arcTo(x,y,x+w,y,rr);ctx.closePath()}ctx.fill()}
function buildLevel(index){
 level=index;const info=levels[index];world=worlds[info.world];const len=info.length;
 platforms=[[0,GROUND,500,90]];gems=[];enemies=[];decor=[];
 // Long, readable stretches with deliberate gaps, raised routes and safe landing shelves.
 let x=500,segment=0;
 while(x<len-520){
  const gap=58+((segment*37+info.world*13+info.stage*19)%75);
  const width=210+((segment*71+info.stage*43)%230);
  const y=segment%5===0?410:segment%5===1?GROUND:segment%5===2?430:segment%5===3?390:GROUND;
  x+=gap;
  platforms.push([x,y,width,GROUND-y+90]);
  if(segment%3===1)platforms.push([x+55,y-95,105,18]);
  if(segment%4===2)platforms.push([x+width-145,y-75,110,18]);
  gems.push({x:x+width*.3,y:y-48,taken:false},{x:x+width*.68,y:y-52,taken:false});
  if(segment%2===0)enemies.push({x:x+width*.52,y:y-7,min:x+25,max:x+width-25,v:58+info.world*5,alive:true});
  decor.push({x:x+width*.18,y:y,kind:segment%4});
  x+=width;segment++;
 }
 platforms.push([len-420,GROUND,420,90]);
 // Finish stretch: elevated stepping stones lead to a very tall flag.
 for(let j=0;j<3;j++)platforms.push([len-590+j*110,GROUND-75-(j%2)*35,90,18]);
 goal={x:len-105,y:92};
 for(let j=0;j<4;j++)gems.push({x:900+j*1050,y:300-(j%2)*55,taken:false});
 // Add extra level-specific pickups near the finish.
 gems.push({x:len-700,y:GROUND-120,taken:false},{x:len-490,y:GROUND-90,taken:false});
 decor.push({x:len-300,y:GROUND,kind:3});
 camera=0;cameraY=0;score=0;bullets.length=0;
 scoreEl.textContent='0 / '+gems.length;
 document.querySelector('#world-label').textContent=String(info.world+1).padStart(2,'0')+' — '+world.short;
 document.querySelector('#level-label').textContent=String(info.world+1)+'-'+String(info.stage+1);
 document.querySelector('#level-name').textContent=info.name;
}
function drawBackground(){
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,world.sky[0]);g.addColorStop(.72,world.sky[1]);g.addColorStop(1,world.sky[2]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.fillStyle=world.accent;ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(790,100,38,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
 for(let i=0;i<9;i++){let x=((i*180-camera*.25)%(W+260)+W+260)%(W+260)-100;ctx.fillStyle=world.far;ctx.beginPath();ctx.moveTo(x-100,GROUND);ctx.quadraticCurveTo(x+20,220+(i%3)*45,x+150,GROUND);ctx.fill()}
 for(let i=0;i<7;i++){let x=((i*230-camera*.15)%(W+300)+W+300)%(W+300)-100;ctx.fillStyle='#ffffffaa';ctx.beginPath();ctx.ellipse(x,65+(i*43)%120,38,13,0,0,Math.PI*2);ctx.fill()}
}
function drawPlatforms(){
 platforms.forEach(([x,y,w,h])=>{let sx=x-camera;if(sx+w< -20||sx>W+20)return;
 rounded(sx,y,w,h,5,world.soil);rect(sx+2,y+10,w-4,h-10,'#a96d43');rect(sx+3,y+15,w-6,4,'#bd8251');rounded(sx-3,y-7,w+6,16,5,world.ground);rect(sx+3,y-3,w-6,5,'#a7e17a');
 for(let k=14;k<w-8;k+=38){rect(sx+k,y+25,13,4,'#8b5738');rect(sx+k+5,y+31,5,3,'#c18a55')}
 });
}
function drawScenery(){
 for(let i=0;i<28;i++){let wx=i*255+80,sx=wx-camera*.72;if(sx< -60||sx>W+60)continue;rect(sx-5,GROUND-58,10,58,'#80533a');ctx.fillStyle=world.ground;ctx.beginPath();ctx.arc(sx,GROUND-67,26,0,Math.PI*2);ctx.arc(sx-17,GROUND-54,17,0,Math.PI*2);ctx.arc(sx+18,GROUND-54,18,0,Math.PI*2);ctx.fill()}
 for(let i=0;i<90;i++){let sx=(i*109-camera*.95)%(W+60);if(sx<0)sx+=W+60;rect(sx,GROUND-7,3,7,i%2?'#4b9b63':'#6aa95c');if(i%3===0)rect(sx-2,GROUND-10,7,4,world.accent)}
}
function drawGem(g){const bob=Math.sin(elapsed*4+g.x)*4,x=g.x-camera,y=g.y+bob;ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(elapsed*2+g.x)*.18);ctx.fillStyle=world.accent;ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(10,-3);ctx.lineTo(7,10);ctx.lineTo(-7,10);ctx.lineTo(-10,-3);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
function drawEnemy(e){if(!e.alive)return;let x=e.x-camera;rounded(x-22,e.y-21,44,25,10,'#714a91');rounded(x-17,e.y-17,34,18,7,'#a66bc1');ctx.fillStyle='#fff';ctx.fillRect(x-9,e.y-15,6,7);ctx.fillRect(x+4,e.y-15,6,7);ctx.fillStyle='#20233e';ctx.fillRect(x-7,e.y-13,3,4);ctx.fillRect(x+6,e.y-13,3,4);rect(x-15,e.y+2,11,5,'#53366e');rect(x+4,e.y+2,11,5,'#53366e')}
function drawPlayer(){const x=player.x-camera,y=player.y,step=Math.sin(player.anim*12)*3;ctx.save();ctx.translate(x+player.w/2,y+player.h/2);ctx.scale(player.face,1);rounded(-14,-7,28,25,8,'#236e83');rounded(-11,-13,22,29,7,'#f0a34d');rect(-11,-8,23,5,'#36d4b3');rect(8,-5,9,6,'#36d4b3');rounded(-13,-24,26,23,8,'#f3c28f');rounded(-14,-27,27,10,6,'#293e61');rect(-14,-22,7,7,'#293e61');rect(5,-17,3,5,'#18253c');rounded(-12,15+step,11,8,3,'#293e61');rounded(2,15-step,12,8,3,'#293e61');if(grabbed){rect(8,-10,6,14,'#f3c28f');rect(10,-17,10,7,'#f3c28f')}ctx.restore()}
function drawGoal(){const x=goal.x-camera;rect(x,goal.y,10,GROUND-goal.y,'#f3f0d6');rect(x+2,goal.y,3,GROUND-goal.y,'#fff');const wave=Math.sin(elapsed*5)*5;ctx.fillStyle=world.accent;ctx.beginPath();ctx.moveTo(x+10,goal.y+14);ctx.lineTo(x+78,goal.y+32+wave);ctx.lineTo(x+10,goal.y+55);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+5,goal.y-7,10,0,Math.PI*2);ctx.fill();rect(x-18,GROUND-5,40,7,world.soil)}
function drawBullets(){bullets.forEach(b=>{ctx.fillStyle='#fff0a0';ctx.beginPath();ctx.ellipse(b.x-camera,b.y,9,5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ff9945';ctx.beginPath();ctx.arc(b.x-camera-b.dir*5,b.y,3,0,Math.PI*2);ctx.fill()})}
function draw(){drawBackground();ctx.save();ctx.translate(0,-cameraY);drawScenery();drawPlatforms();gems.forEach(g=>{if(!g.taken&&g.x-camera>-30&&g.x-camera<W+30)drawGem(g)});enemies.forEach(drawEnemy);drawBullets();drawGoal();drawPlayer();ctx.restore();if(invuln>0&&Math.floor(elapsed*14)%2===0){ctx.fillStyle='#ffffff55';ctx.fillRect(0,0,W,H)}}
function hurt(){if(invuln>0)return;lives--;livesEl.textContent='♥ '.repeat(lives).trim()||'—';if(lives<=0){dead=true;gameOver.classList.remove('hidden');return}player.x=Math.max(70,player.x-180);player.y=300;player.vy=0;invuln=1.6;message.textContent='Ouch! Watch your step.'}
function update(dt){
 if(!running||won||dead)return;elapsed+=dt;if(invuln>0)invuln-=dt;if(fireCooldown>0)fireCooldown-=dt;
 if(grabbed){grabTimer+=dt;if(grabTimer>.85){won=true;const next=level+1;if(next<LEVEL_COUNT)unlocked=Math.max(unlocked,next);else unlocked=31;try{localStorage.setItem('bazworld-unlocked',String(unlocked))}catch(e){}document.querySelector('#win-eyebrow').textContent='WORLD '+String(Math.floor(level/4)+1).padStart(2,'0')+' — LEVEL '+String(level%4+1)+' COMPLETE';document.querySelector('#win-title').textContent=level===31?'BAZWORLD SAVED!':'LEVEL COMPLETE!';document.querySelector('#win-copy').textContent=level===31?'You have conquered all eight worlds.':'You made it through '+levels[level].name+'.';document.querySelector('#next-button').textContent=level===31?'PLAY AGAIN':'NEXT LEVEL';winScreen.classList.remove('hidden')}return}
 const dir=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);player.vx=dir*285;if(dir)player.face=dir;player.x+=player.vx*dt;player.x=Math.max(0,Math.min(levels[level].length-player.w,player.x));
 if((keys.KeyF||keys.KeyX)&&fireCooldown<=0){bullets.push({x:player.face>0?player.x+player.w+7:player.x-7,y:player.y+player.h*.48,dir:player.face,life:1.25});fireCooldown=.24}
 if((keys.Space||keys.ArrowUp||keys.KeyW)&&player.onGround){player.vy=-610;player.onGround=false;keys.Space=keys.ArrowUp=keys.KeyW=false}
 player.vy=Math.min(950,player.vy+1550*dt);const oldY=player.y;player.y+=player.vy*dt;player.onGround=false;
 if(player.vy>=0){for(const [x,y,w] of platforms){if(player.x+player.w>x&&player.x<x+w&&oldY+player.h<=y+9&&player.y+player.h>=y){player.y=y-player.h;player.vy=0;player.onGround=true}}}
 player.anim+=dt*(Math.abs(player.vx)>.1?12:3);
 enemies.forEach(e=>{if(!e.alive)return;e.x+=e.v*dt;if(e.x<e.min||e.x>e.max)e.v*=-1;const hit=player.x<e.x+22&&player.x+player.w>e.x-22&&player.y<e.y+4&&player.y+player.h>e.y-21;if(hit&&player.vy>80&&oldY+player.h<e.y-7){e.alive=false;player.vy=-370}else if(hit&&invuln<=0)hurt()});
 for(let i=bullets.length-1;i>=0;i--){const b=bullets[i];b.x+=b.dir*590*dt;b.life-=dt;let spent=b.life<=0||b.x<0||b.x>levels[level].length;for(const e of enemies){if(!spent&&e.alive&&Math.abs(b.x-e.x)<25&&Math.abs(b.y-(e.y-8))<25){e.alive=false;spent=true}}if(spent)bullets.splice(i,1)}
 gems.forEach(g=>{if(g.taken)return;const dx=player.x+player.w/2-g.x,dy=player.y+player.h/2-g.y;if(dx*dx+dy*dy<32*32){g.taken=true;score++;scoreEl.textContent=score+' / '+gems.length}});
 if(player.y>GROUND+190)hurt();
 if(player.x+player.w>goal.x-12&&player.x<goal.x+38&&player.y+player.h>goal.y){grabbed=true;grabTimer=0;player.x=goal.x-27;player.y=goal.y+58;player.vx=player.vy=0;player.face=1;message.textContent='You grabbed the flag!'}
 camera=Math.max(0,Math.min(levels[level].length-W,player.x-W*.38));cameraY=Math.max(-170,Math.min(205,player.y-H*.48));
}
function startLevel(index){buildLevel(index);lives=3;running=true;won=dead=grabbed=false;grabTimer=0;elapsed=0;invuln=0;fireCooldown=0;bullets.length=0;player.x=70;player.y=390;player.vx=player.vy=0;player.onGround=false;player.face=1;scoreEl.textContent='0 / '+gems.length;livesEl.textContent='♥ ♥ ♥';message.textContent='Explore '+levels[index].name+'. Reach the flag to finish.';startScreen.classList.add('hidden');winScreen.classList.add('hidden');gameOver.classList.add('hidden');mapScreen.classList.add('hidden')}
function showMap(){running=false;mapScreen.classList.remove('hidden');const grid=document.querySelector('#level-grid');grid.innerHTML='';worlds.forEach((w,wi)=>{const section=document.createElement('section');section.className='world-group';const heading=document.createElement('h3');heading.textContent='WORLD '+(wi+1)+' · '+w.name;section.appendChild(heading);const row=document.createElement('div');row.className='level-buttons';for(let si=0;si<4;si++){const n=wi*4+si,btn=document.createElement('button');btn.textContent=(wi+1)+'-'+(si+1);btn.disabled=n>unlocked;btn.className=n===level?'current':'';btn.addEventListener('click',()=>startLevel(n));row.appendChild(btn)}section.appendChild(row);grid.appendChild(section)})}
function resetCurrent(){startLevel(level)}
function frame(now){const dt=Math.min((now-last)/1000||0,.033);last=now;update(dt);draw();requestAnimationFrame(frame)}
const stage=document.querySelector('#stage'),fullscreenButton=document.querySelector('#fullscreen-button');
fullscreenButton.addEventListener('click',async()=>{
 if(document.fullscreenElement){await document.exitFullscreen().catch(()=>{});return}
 if(stage.classList.contains('phone-fullscreen')){stage.classList.remove('phone-fullscreen');fullscreenButton.textContent='FULL SCREEN PLAY';return}
 if(stage.requestFullscreen){try{await stage.requestFullscreen();if(screen.orientation?.lock)await screen.orientation.lock('landscape').catch(()=>{});return}catch(e){}}
 stage.classList.add('phone-fullscreen');fullscreenButton.textContent='EXIT FULL SCREEN';
});
document.addEventListener('fullscreenchange',()=>{fullscreenButton.textContent=document.fullscreenElement?'EXIT FULL SCREEN':'FULL SCREEN PLAY'});
const startButton=document.querySelector('#start-button');
let lastTouchStart=0;
function activateStart(e){
 if(e)e.preventDefault();
 try{startLevel(0)}
 catch(error){
  console.error('BAZWORLD could not start:',error);
  const note=document.querySelector('#message');
  note.textContent='The level could not start: '+(error&&error.message?error.message:'unknown error');
  note.style.pointerEvents='auto';
 }
}
startButton.addEventListener('click',e=>{
 if(performance.now()-lastTouchStart<700)return;
 activateStart(e);
});
startButton.addEventListener('pointerup',e=>{
 if(e.pointerType==='touch'){
  lastTouchStart=performance.now();
  activateStart(e);
 }
});
document.querySelector('#next-button').addEventListener('click',()=>startLevel(level===31?0:level+1));
document.querySelector('#retry-button').addEventListener('click',resetCurrent);
document.querySelector('#map-button').addEventListener('click',showMap);
document.querySelector('#map-close').addEventListener('click',()=>{mapScreen.classList.add('hidden');if(!running)startLevel(level)});
addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','Space'].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.code==='KeyR')resetCurrent();if(e.code==='Escape')showMap()});
addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('[data-key]').forEach(btn=>{const code=btn.dataset.key;btn.addEventListener('pointerdown',e=>{e.preventDefault();keys[code]=true;btn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(type=>btn.addEventListener(type,()=>keys[code]=false))});
document.querySelector('#loading').remove();startLevel(0);running=false;startScreen.classList.remove('hidden');requestAnimationFrame(frame);
})();