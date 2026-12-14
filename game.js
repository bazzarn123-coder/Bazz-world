(() => {
'use strict';
const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;
const scoreEl=document.querySelector('#score'),livesEl=document.querySelector('#lives'),message=document.querySelector('#message');
const startScreen=document.querySelector('#start-screen'),winScreen=document.querySelector('#win-screen'),gameOver=document.querySelector('#game-over');
const W=960,H=540,worldW=3600,groundY=468;
let camera=0,score=0,lives=3,running=false,won=false,dead=false,last=0,elapsed=0,invuln=0;
const keys={};
const platforms=[
[0,468,620,90],[700,430,210,32],[1000,390,190,30],[1270,448,300,55],[1640,405,190,30],[1900,360,220,30],[2200,430,300,55],[2570,390,190,30],[2830,345,220,30],[3140,445,460,80],
[430,365,110,22],[1120,300,100,20],[1740,300,100,20],[2380,340,110,20],[2960,275,100,20]
];
const gems=[[250,410],[470,320],[760,375],[1080,335],[1160,250],[1370,390],[1710,350],[1785,250],[1990,305],[2300,370],[2440,285],[2640,330],[2900,285],[3010,230],[3290,385],[3410,385]].map(([x,y])=>({x,y,taken:false}));
const enemies=[
{x:560,y:438,min:500,max:600,v:65,alive:true},{x:1430,y:418,min:1320,max:1510,v:72,alive:true},
{x:2080,y:330,min:1950,max:2100,v:82,alive:true},{x:2740,y:360,min:2600,max:2780,v:75,alive:true},
{x:3240,y:415,min:3180,max:3440,v:90,alive:true}
];
const player={x:70,y:390,w:32,h:48,vx:0,vy:0,onGround:false,face:1,anim:0};
const goal={x:3470,y:335};
const clouds=Array.from({length:18},(_,i)=>({x:i*245+40,y:55+(i*47)%155,s:.65+(i%4)*.18}));
const trees=Array.from({length:24},(_,i)=>({x:120+i*148+(i%3)*33,y:groundY-8,scale:.65+(i%4)*.16,kind:i%3}));
const flowers=Array.from({length:150},(_,i)=>({x:(i*97+34)%worldW,y:groundY-(i%4)*3,kind:i%5}));
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function rounded(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function drawBackground(){
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#71c9ed');g.addColorStop(.72,'#b5e8d8');g.addColorStop(1,'#e3f4c4');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#fff4b8';ctx.beginPath();ctx.arc(790,100,38,0,Math.PI*2);ctx.fill();
 clouds.forEach(c=>{let x=((c.x-camera*.22)%(worldW+250)+worldW+250)%(worldW+250)-80;ctx.fillStyle='#ffffffb8';ctx.beginPath();ctx.ellipse(x,c.y,42*c.s,16*c.s,0,0,Math.PI*2);ctx.ellipse(x-22*c.s,c.y+4,24*c.s,13*c.s,0,0,Math.PI*2);ctx.ellipse(x+23*c.s,c.y+3,27*c.s,15*c.s,0,0,Math.PI*2);ctx.fill()});
 for(let i=0;i<8;i++){let x=i*180-camera*.42;ctx.fillStyle=i%2?'#82c9a8':'#72b99e';ctx.beginPath();ctx.moveTo(x-100,groundY);ctx.quadraticCurveTo(x+20,230+(i%3)*35,x+150,groundY);ctx.fill()}
}
function drawPlatforms(){
 platforms.forEach(([x,y,w,h])=>{let sx=x-camera;if(sx+w< -20||sx>W+20)return;
 rounded(sx,y,w,h,5,'#805034');rect(sx+2,y+10,w-4,h-10,'#a96d43');rect(sx+3,y+15,w-6,4,'#bd8251');rounded(sx-3,y-7,w+6,16,5,'#4d9c5c');rect(sx+3,y-3,w-6,5,'#8bd36c');rect(sx+8,y+8,w-16,3,'#c1e78a');
 for(let k=14;k<w-8;k+=34){rect(sx+k,y+25,13,4,'#8b5738');rect(sx+k+5,y+31,5,3,'#c18a55')}for(let k=22;k<w-12;k+=57){rect(sx+k,y-11,3,7,'#4d9c5c');rect(sx+k+3,y-8,3,5,'#6dbb61')}
 });
}
function drawTree(t){
 const x=t.x-camera*.78,y=t.y,s=t.scale;if(x< -70||x>W+70)return;
 rect(x-5*s,y-63*s,11*s,66*s,'#86563b');rect(x-2*s,y-60*s,4*s,52*s,'#a97449');
 ctx.fillStyle=t.kind===0?'#3f9b67':t.kind===1?'#55ad68':'#459b79';ctx.beginPath();ctx.arc(x,y-75*s,27*s,0,Math.PI*2);ctx.arc(x-18*s,y-60*s,19*s,0,Math.PI*2);ctx.arc(x+18*s,y-59*s,20*s,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#8ed879';ctx.fillRect(x-13*s,y-87*s,10*s,5*s);ctx.fillRect(x+7*s,y-68*s,8*s,5*s);
}
function drawFlower(f){
 let x=f.x-camera*.98;if(x< -8||x>W+8)return;rect(x,f.y-8,2,8,'#418d53');
 const colors=['#ffdf72','#fff2d0','#e9a9d5','#a9d8ff','#ff9c87'];ctx.fillStyle=colors[f.kind];
 ctx.fillRect(x-3,f.y-12,4,4);ctx.fillRect(x+1,f.y-9,4,4);ctx.fillRect(x-3,f.y-5,4,3);rect(x,f.y-8,3,3,'#f8f0a5');
}
function drawGem(g){let bob=Math.sin(elapsed*4+g.x)*4,x=g.x-camera,y=g.y+bob;ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(elapsed*2+g.x)*.18);ctx.fillStyle='#45e4cf';ctx.strokeStyle='#e0fff7';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(10,-3);ctx.lineTo(7,10);ctx.lineTo(-7,10);ctx.lineTo(-10,-3);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#bafff2';ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(4,-2);ctx.lineTo(-2,4);ctx.closePath();ctx.fill();ctx.restore()}
function drawEnemy(e){if(!e.alive)return;let x=e.x-camera;rounded(x-17,e.y-24,34,26,10,'#7c4d9d');rounded(x-13,e.y-19,26,19,7,'#a66bc1');ctx.fillStyle='#fff';ctx.fillRect(x-8,e.y-16,5,7);ctx.fillRect(x+4,e.y-16,5,7);ctx.fillStyle='#20233e';ctx.fillRect(x-6,e.y-14,3,4);ctx.fillRect(x+6,e.y-14,3,4);rect(x-12,e.y+1,9,5,'#53366e');rect(x+4,e.y+1,9,5,'#53366e')}
function drawPlayer(){
 const x=player.x-camera,y=player.y,step=Math.sin(player.anim*12)*3;
 ctx.save();ctx.translate(x+player.w/2,y+player.h/2);ctx.scale(player.face,1);
 // backpack and body
 rounded(-14,-7,28,25,8,'#236e83');rounded(-11,-13,22,29,7,'#f0a34d');
 // scarf
 rect(-11,-8,23,5,'#36d4b3');rect(8,-5,9,6,'#36d4b3');
 // head and hair
 rounded(-13,-24,26,23,8,'#f3c28f');rounded(-14,-27,27,10,6,'#293e61');rect(-14,-22,7,7,'#293e61');
 // eye
 rect(5,-17,3,5,'#18253c');
 // boots
 rounded(-12,15+step,11,8,3,'#293e61');rounded(2,15-step,12,8,3,'#293e61');
 ctx.restore();
}
function drawGoal(){let x=goal.x-camera;rect(x,goal.y,8,130,'#f3f0d6');ctx.fillStyle='#ffcf5a';ctx.beginPath();ctx.moveTo(x+8,goal.y+5);ctx.lineTo(x+60,goal.y+22);ctx.lineTo(x+8,goal.y+42);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+5,goal.y-6,9,0,Math.PI*2);ctx.fill()}
function draw(){
 drawBackground();trees.forEach(drawTree);drawPlatforms();flowers.forEach(drawFlower);
 // flowers and foreground tufts
 for(let i=0;i<75;i++){let x=(i*53-camera*.9)%(worldW+50);if(x<0)x+=worldW+50;x-=camera*.0;if(x<0||x>W)continue;rect(x,groundY-7,3,7,i%2?'#4b9b63':'#6aa95c');if(i%3===0){rect(x-2,groundY-10,7,4,'#f4d77b')}}
 gems.forEach(g=>{if(!g.taken&&g.x-camera>-30&&g.x-camera<W+30)drawGem(g)});
 enemies.forEach(drawEnemy);drawGoal();drawPlayer();
 if(invuln>0&&Math.floor(elapsed*14)%2===0){ctx.fillStyle='#ffffff66';ctx.fillRect(0,0,W,H)}
}
function update(dt){
 if(!running||won||dead)return;elapsed+=dt;if(invuln>0)invuln-=dt;
 let dir=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);
 player.vx=dir*245;if(dir)player.face=dir;player.x+=player.vx*dt;player.x=Math.max(0,Math.min(worldW-player.w,player.x));
 if((keys.Space||keys.ArrowUp||keys.KeyW)&&player.onGround){player.vy=-590;player.onGround=false;keys.Space=false;keys.ArrowUp=false;keys.KeyW=false}
 player.vy=Math.min(900,player.vy+1500*dt);let oldY=player.y;player.y+=player.vy*dt;player.onGround=false;
 if(player.vy>=0){for(const [x,y,w,h] of platforms){if(player.x+player.w>x&&player.x<x+w&&oldY+player.h<=y+8&&player.y+player.h>=y){player.y=y-player.h;player.vy=0;player.onGround=true}}}
 player.anim+=dt*(Math.abs(player.vx)>.1?12:3);
 enemies.forEach(e=>{if(!e.alive)return;e.x+=e.v*dt;if(e.x<e.min||e.x>e.max)e.v*=-1;
 const hit=player.x<e.x+16&&player.x+player.w>e.x-16&&player.y<e.y+5&&player.y+player.h>e.y-22;
 if(hit&&player.vy>80&&oldY+player.h<e.y-7){e.alive=false;player.vy=-360}else if(hit&&invuln<=0){hurt()}});
 gems.forEach(g=>{if(g.taken)return;let dx=player.x+player.w/2-g.x,dy=player.y+player.h/2-g.y;if(dx*dx+dy*dy<30*30){g.taken=true;score++;scoreEl.textContent=score+' / 12';message.textContent='Gem collected! Keep exploring.'}});
 if(player.y>H+100)hurt();
 if(player.x>goal.x-20&&score>=12){won=true;winScreen.classList.remove('hidden');message.textContent='You made it through the Lost Meadows!'}
 camera=Math.max(0,Math.min(worldW-W,player.x-W*.38));
}
function hurt(){if(invuln>0)return;lives--;livesEl.textContent='♥ '.repeat(lives).trim()||'—';if(lives<=0){dead=true;gameOver.classList.remove('hidden');return}player.x=Math.max(70,player.x-170);player.y=300;player.vy=0;invuln=1.6;message.textContent='Ouch! Watch your step.'}
function reset(){score=0;lives=3;camera=0;elapsed=0;won=false;dead=false;running=true;invuln=0;player.x=70;player.y=390;player.vx=0;player.vy=0;player.onGround=false;gems.forEach(g=>g.taken=false);enemies.forEach((e,i)=>{e.alive=true;e.x=[560,1430,2080,2740,3240][i]});scoreEl.textContent='0 / 12';livesEl.textContent='♥ ♥ ♥';message.textContent='Find the gems. Watch out for the little grumblers!';startScreen.classList.add('hidden');winScreen.classList.add('hidden');gameOver.classList.add('hidden')}
function frame(now){let dt=Math.min((now-last)/1000||0,.033);last=now;update(dt);draw();requestAnimationFrame(frame)}
document.querySelector('#start-button').addEventListener('click',reset);
document.querySelector('#next-button').addEventListener('click',reset);
document.querySelector('#retry-button').addEventListener('click',reset);
addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','Space'].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.code==='KeyR')reset()});
addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('[data-key]').forEach(btn=>{const code=btn.dataset.key;btn.addEventListener('pointerdown',e=>{e.preventDefault();keys[code]=true;btn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(type=>btn.addEventListener(type,()=>keys[code]=false))});
document.querySelector('#loading').remove();requestAnimationFrame(frame);
})();