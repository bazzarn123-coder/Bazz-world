(() => {
'use strict';
const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;
const scoreEl=document.querySelector('#score'),livesEl=document.querySelector('#lives'),message=document.querySelector('#message');
const startScreen=document.querySelector('#start-screen'),winScreen=document.querySelector('#win-screen'),gameOver=document.querySelector('#game-over'),mapScreen=document.querySelector('#map-screen');
// Slightly tighter framing keeps BAZ and nearby hazards readable on phones.
const W=960,H=540,GROUND=468,LEVEL_COUNT=32,ZOOM=1.14,VIEW_W=W/ZOOM,VIEW_H=H/ZOOM;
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
const bazSprite=new Image();bazSprite.src='Bazz.png';
const player={x:70,y:390,w:38,h:44,vx:0,vy:0,onGround:false,face:1,anim:0};
let platforms=[],gems=[],enemies=[],goal={x:6000,y:180},decor=[];
try{unlocked=Math.max(0,Math.min(31,Number(localStorage.getItem('bazworld-unlocked')||0)))}catch(e){}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function rounded(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();if(typeof ctx.roundRect==='function'){ctx.roundRect(x,y,w,h,r)}else{const rr=Math.min(r,w/2,h/2);ctx.moveTo(x+rr,y);ctx.arcTo(x+w,y,x+w,y+h,rr);ctx.arcTo(x+w,y+h,x,y+h,rr);ctx.arcTo(x,y+h,x,y,rr);ctx.arcTo(x,y,x+w,y,rr);ctx.closePath()}ctx.fill()}
function buildLevel(index){
 level=index;const info=levels[index];world=worlds[info.world];const len=info.length;
 platforms=[[0,GROUND,560,90]];gems=[];enemies=[];decor=[];
 const difficulty=info.world*4+info.stage;
 const profiles=[
  {gap:54,width:300,base:420,amp:34,ledge:0.22,enemy:0.30},
  {gap:68,width:250,base:402,amp:48,ledge:0.52,enemy:0.42},
  {gap:72,width:245,base:390,amp:55,ledge:0.58,enemy:0.48},
  {gap:76,width:230,base:385,amp:62,ledge:0.62,enemy:0.52},
  {gap:80,width:220,base:380,amp:65,ledge:0.68,enemy:0.56},
  {gap:82,width:220,base:375,amp:68,ledge:0.70,enemy:0.58},
  {gap:88,width:205,base:370,amp:72,ledge:0.74,enemy:0.62},
  {gap:92,width:195,base:365,amp:76,ledge:0.78,enemy:0.66}
 ];
 const p=profiles[info.world],gapExtra=Math.min(42,difficulty*1.35),widthLoss=Math.min(105,difficulty*3.1);
 let x=560,segment=0,previousY=GROUND;
 while(x<len-560){
  const wave=Math.sin((segment+info.stage*.7)*1.17);
  const gap=p.gap+gapExtra+((segment*17+info.stage*11)%25);
  const width=Math.max(145,p.width-widthLoss+((segment*43+info.world*19)%95));
  let y=Math.round(p.base+wave*p.amp+((segment*13+info.stage*7)%19)-9);
  y=Math.max(330,Math.min(445,y));
  // Meadows use rolling, forgiving ground; the desert switches to broken ruin terraces.
  if(info.world===0)y=Math.max(390,Math.min(445,y));
  if(info.world===1)y=Math.max(350,Math.min(432, y+(segment%3===1?-22:segment%3===2?15:0)));
  // Later stages introduce more abrupt but still jumpable height changes.
  const maxStep= difficulty<4?42: difficulty<12?62:78;
  y=Math.max(previousY-maxStep,Math.min(previousY+maxStep,y));
  x+=gap;
  platforms.push([x,y,width,GROUND-y+90]);
  const ledgeChance=p.ledge+difficulty*.006;
  if(((segment+info.world)%4)/4<ledgeChance){
   const lift=info.world===1?112:88;
   platforms.push([x+Math.max(18,width*.18),Math.max(285,y-lift-(info.stage*5)),Math.max(76,Math.min(112,width*.48)),18]);
  }
  if(difficulty>=5&&segment%3===1)platforms.push([x+width*.58,Math.max(292,y-72-difficulty*.45),Math.max(78,Math.min(108,width*.38)),18]);
  if(difficulty>=13&&segment%4===2)platforms.push([x+width*.34,Math.max(275,y-132),84,16]);
  gems.push({x:x+width*.28,y:y-48,taken:false},{x:x+width*.72,y:y-48,taken:false});
  const enemyEvery=Math.max(1,Math.round(4-p.enemy*2-difficulty*.035));
  if(segment%enemyEvery===0||difficulty>=12&&segment%3===1){
   const speed=58+ difficulty*3.1;
   enemies.push({x:x+width*.52,y:y-7,min:x+22,max:x+width-22,v:speed,alive:true});
  }
  decor.push({x:x+width*.18,y,kind:(segment+info.stage+info.world)%4});
  // Desert ruins get isolated pillars and short stepping-stones; meadow gets wider turf shelves.
  if(info.world===1&&segment%2===0)platforms.push([x+width*.38,Math.max(300,y-154),Math.min(92,width*.34),16]);
  if(info.world===0&&segment%3===2)platforms.push([x+width*.42,Math.max(340,y-76),Math.min(105,width*.42),18]);
  previousY=y;x+=width;segment++;
 }
 platforms.push([len-470,GROUND,470,90]);
 for(let j=0;j<3;j++)platforms.push([len-620+j*112,GROUND-72-(j%2)*38,92,18]);
 goal={x:len-105,y:92};
 for(let j=0;j<4;j++)gems.push({x:900+j*1050,y:300-(j%2)*55,taken:false});
 gems.push({x:len-700,y:GROUND-120,taken:false},{x:len-490,y:GROUND-90,taken:false});
 decor.push({x:len-300,y:GROUND,kind:3});
 camera=0;cameraY=0;score=0;bullets.length=0;
 scoreEl.textContent='0 / '+gems.length;
 document.querySelector('#world-label').textContent=String(info.world+1).padStart(2,'0')+' — '+world.short;
 document.querySelector('#level-label').textContent=String(info.world+1)+'-'+String(info.stage+1);
 document.querySelector('#level-name').textContent=info.name;
}function drawBackground(){
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,world.sky[0]);g.addColorStop(.72,world.sky[1]);g.addColorStop(1,world.sky[2]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 const theme=level>>2;
 if(theme===0||theme===1||theme===5){ctx.fillStyle=world.accent;ctx.beginPath();ctx.arc(790,100,theme===5?30:38,0,Math.PI*2);ctx.fill()}
 if(theme===0){for(let i=0;i<7;i++){let x=i*175-camera*.18;ctx.fillStyle=i%2?'#69ad83':'#86c99a';ctx.beginPath();ctx.ellipse(x+100,GROUND+15,145,75,0,Math.PI,Math.PI*2);ctx.fill()}}
 if(theme===1){for(let i=0;i<5;i++){let x=i*250-camera*.2;ctx.fillStyle='#c98c4d';ctx.beginPath();ctx.moveTo(x,GROUND);ctx.lineTo(x+115,220+(i%2)*50);ctx.lineTo(x+245,GROUND);ctx.closePath();ctx.fill();ctx.fillStyle='#f5d18b';ctx.beginPath();ctx.moveTo(x+115,220+(i%2)*50);ctx.lineTo(x+145,GROUND);ctx.lineTo(x+245,GROUND);ctx.closePath();ctx.fill()}}
 if(theme===2){for(let i=0;i<6;i++){let x=i*210-camera*.2;ctx.fillStyle='#e9f8ff';ctx.beginPath();ctx.moveTo(x,GROUND);ctx.lineTo(x+100,210+(i%3)*35);ctx.lineTo(x+205,GROUND);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x+100,210+(i%3)*35);ctx.lineTo(x+72,275+(i%3)*35);ctx.lineTo(x+126,260+(i%3)*35);ctx.closePath();ctx.fill()}}
 if(theme===3){for(let i=0;i<8;i++){let x=i*145-camera*.22;ctx.fillStyle=i%2?'#315e50':'#3c7257';ctx.beginPath();ctx.moveTo(x,GROUND);ctx.lineTo(x+70,205+(i%3)*25);ctx.lineTo(x+140,GROUND);ctx.fill()}}
 if(theme===4){for(let i=0;i<7;i++){let x=i*160-camera*.2;ctx.fillStyle='#313b78';ctx.beginPath();ctx.moveTo(x,GROUND);ctx.lineTo(x+80,190+(i%2)*45);ctx.lineTo(x+160,GROUND);ctx.fill();ctx.fillStyle='#70e8db';ctx.fillRect(x+74,275+(i%2)*45,10,60)}}
 if(theme===5){for(let i=0;i<8;i++){let x=i*155-camera*.2;ctx.fillStyle='#ffffffaa';ctx.beginPath();ctx.ellipse(x+80,330+(i%3)*35,100,28,0,0,Math.PI*2);ctx.fill()}}
 if(theme===6){for(let i=0;i<7;i++){let x=i*180-camera*.2;ctx.fillStyle='#704657';ctx.beginPath();ctx.moveTo(x,GROUND);ctx.lineTo(x+90,215+(i%2)*55);ctx.lineTo(x+180,GROUND);ctx.fill();ctx.fillStyle='#ffbd70';ctx.fillRect(x+80,285+(i%2)*55,18,55)}}
 if(theme===7){for(let i=0;i<6;i++){let x=i*210-camera*.2;ctx.fillStyle='#242f53';ctx.fillRect(x+20,260,150,210);ctx.fillStyle='#475475';ctx.fillRect(x+40,220,110,250);ctx.fillStyle='#ff777c';ctx.fillRect(x+88,320,18,70)}}
 for(let i=0;i<7;i++){let x=((i*230-camera*.15)%(W+300)+W+300)%(W+300)-100;ctx.fillStyle=theme===4?'#8be9dc':'#ffffffaa';ctx.beginPath();ctx.ellipse(x,65+(i*43)%120,38,13,0,0,Math.PI*2);ctx.fill()}
}function drawPlatforms(){
 const theme=level>>2;
 platforms.forEach(([x,y,w,h])=>{let sx=x-camera;if(sx+w< -20||sx>W+20)return;
 const base=world.soil,top=world.ground;
 rounded(sx,y,w,h,theme===7?1:4,base);
 if(theme===0||theme===3){rect(sx+2,y+11,w-4,h-11,base);for(let k=12;k<w-8;k+=34){rect(sx+k,y+24,18,5,'#704b39');rect(sx+k+4,y+31,10,4,'#c18a55')}}
 else if(theme===1){rect(sx+2,y+12,w-4,h-12,'#a97843');for(let k=8;k<w-12;k+=42){rect(sx+k,y+22,30,3,'#e4bd79');rect(sx+k+12,y+36,3,8,'#815b3c')}}
 else if(theme===2){rect(sx+2,y+10,w-4,h-10,'#789aaa');for(let k=10;k<w-8;k+=30){rect(sx+k,y+20,15,4,'#c6eff6');rect(sx+k+5,y+34,8,3,'#4c7185')}}
 else if(theme===4){rect(sx+2,y+10,w-4,h-10,'#41466e');for(let k=10;k<w-8;k+=32){rect(sx+k,y+18,13,4,'#74e5d5');rect(sx+k+5,y+30,5,10,'#2b365d')}}
 else if(theme===5){rect(sx+2,y+10,w-4,h-10,'#8794b8');for(let k=10;k<w-8;k+=34){rect(sx+k,y+18,20,5,'#d9f5ff');rect(sx+k+7,y+28,8,4,'#697ba4')}}
 else if(theme===6){rect(sx+2,y+10,w-4,h-10,'#75464a');for(let k=8;k<w-8;k+=28){rect(sx+k,y+18,18,5,'#d47a53');rect(sx+k+6,y+30,8,5,'#4b3544')}}
 else{rect(sx+2,y+10,w-4,h-10,'#343c59');for(let k=8;k<w-8;k+=32){rect(sx+k,y+18,22,5,'#7b87a5');rect(sx+k+7,y+28,8,12,'#202b49')}}
 rounded(sx-3,y-8,w+6,17,theme===7?1:4,top);
 rect(sx+3,y-5,w-6,5,theme===1?'#e9c27c':theme===2?'#e8fbff':theme===4?'#9af5e8':theme===6?'#ffc17a':'#b7ed83');
 if(theme===1){for(let k=20;k<w-10;k+=48){rect(sx+k,y-12,6,5,'#e5c27b')}}
 if(theme===7){for(let k=14;k<w-8;k+=45){rect(sx+k,y-17,18,10,'#596784')}}
 });
}function drawScenery(){
 const theme=level>>2;
 for(let i=0;i<28;i++){
  let wx=i*255+80,sx=wx-camera*.72;if(sx< -70||sx>W+70)continue;
  if(theme===0||theme===3){rect(sx-5,GROUND-58,10,58,'#80533a');ctx.fillStyle=theme===3?'#285c49':'#3b9b55';ctx.beginPath();ctx.arc(sx,GROUND-69,theme===3?35:27,0,Math.PI*2);ctx.arc(sx-19,GROUND-52,19,0,Math.PI*2);ctx.arc(sx+20,GROUND-52,20,0,Math.PI*2);ctx.fill();if(theme===0){ctx.fillStyle='#ffdc65';ctx.beginPath();ctx.arc(sx-12,GROUND-73,5,0,Math.PI*2);ctx.fill()}}
  else if(theme===1){rect(sx-4,GROUND-47,8,47,'#397c55');rounded(sx-16,GROUND-73,32,30,10,'#3f9b57');rect(sx-21,GROUND-48,42,8,'#3f9b57');rect(sx-5,GROUND-82,10,10,'#f4c66f')}
  else if(theme===2){rect(sx-5,GROUND-60,10,60,'#6e8797');ctx.fillStyle='#eafaff';ctx.beginPath();ctx.moveTo(sx-38,GROUND-42);ctx.lineTo(sx,GROUND-105);ctx.lineTo(sx+38,GROUND-42);ctx.closePath();ctx.fill()}
  else if(theme===4){rect(sx-3,GROUND-85,6,85,'#547b8d');for(let k=0;k<3;k++){ctx.fillStyle=k%2?'#78eadc':'#a5fff0';ctx.beginPath();ctx.moveTo(sx,GROUND-110+k*22);ctx.lineTo(sx-22,GROUND-68+k*22);ctx.lineTo(sx+19,GROUND-68+k*22);ctx.closePath();ctx.fill()}}
  else if(theme===5){ctx.fillStyle='#ffffff';ctx.beginPath();ctx.ellipse(sx,GROUND-30,34,19,0,0,Math.PI*2);ctx.ellipse(sx-18,GROUND-25,22,15,0,0,Math.PI*2);ctx.ellipse(sx+18,GROUND-25,22,15,0,0,Math.PI*2);ctx.fill()}
  else if(theme===6){rect(sx-4,GROUND-65,8,65,'#67404a');ctx.fillStyle='#b65a45';ctx.beginPath();ctx.moveTo(sx-34,GROUND-50);ctx.lineTo(sx,GROUND-110);ctx.lineTo(sx+34,GROUND-50);ctx.closePath();ctx.fill();ctx.fillStyle='#ffb45f';ctx.fillRect(sx-5,GROUND-47,10,25)}
  else{rect(sx-30,GROUND-100,60,100,'#303a59');rect(sx-38,GROUND-112,76,15,'#69748e');rect(sx-12,GROUND-66,24,66,'#171f39');rect(sx-4,GROUND-91,8,8,'#ff777c')}
 }
 for(let i=0;i<90;i++){let sx=(i*109-camera*.95)%(W+60);if(sx<0)sx+=W+60;rect(sx,GROUND-7,3,7,theme===1?'#d5a653':theme===2?'#e6f9ff':theme===4?'#76e8db':theme===6?'#d87550':'#6aa95c');if(i%3===0)rect(sx-2,GROUND-10,7,4,world.accent)}
}function drawGem(g){
 const bob=Math.sin(elapsed*4+g.x)*4,x=g.x-camera,y=g.y+bob,spin=.35+Math.abs(Math.sin(elapsed*5+g.x))*.65;
 ctx.save();ctx.translate(x,y);ctx.scale(spin,1);
 ctx.fillStyle='#a75a24';ctx.beginPath();ctx.arc(0,1,13,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#ffdb55';ctx.beginPath();ctx.arc(0,-1,11,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#fff2a1';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-1,7,0,Math.PI*2);ctx.stroke();
 ctx.fillStyle='#9b642a';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('B',0,0);
 ctx.restore();
}function drawEnemy(e){
 if(!e.alive)return;const x=e.x-camera,y=e.y,theme=level>>2;
 ctx.save();ctx.translate(x,y);
 if(theme===0){rounded(-21,-18,42,24,11,'#714a91');rounded(-16,-14,32,17,8,'#b879ce');rect(-10,-14,5,7,'#fff');rect(5,-14,5,7,'#fff');rect(-8,-12,3,4,'#20233e');rect(7,-12,3,4,'#20233e');rect(-15,4,10,5,'#52356c');rect(5,4,10,5,'#52356c')}
 else if(theme===1){ctx.strokeStyle='#7b4b32';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-12,0);ctx.lineTo(-28,-12);ctx.moveTo(12,0);ctx.lineTo(28,-12);ctx.stroke();rounded(-19,-13,38,20,8,'#c87539');ctx.fillStyle='#f8df9a';ctx.fillRect(-10,-9,5,5);ctx.fillRect(6,-9,5,5);ctx.fillStyle='#29243a';ctx.fillRect(-8,-8,2,3);ctx.fillRect(8,-8,2,3)}
 else if(theme===2){ctx.fillStyle='#dffaff';ctx.beginPath();ctx.arc(-8,-4,12,0,Math.PI*2);ctx.arc(7,-8,14,0,Math.PI*2);ctx.arc(17,0,9,0,Math.PI*2);ctx.fill();rect(-8,-8,4,6,'#3b536c');rect(7,-8,4,6,'#3b536c')}
 else if(theme===3){rounded(-20,-15,40,22,7,'#416d43');ctx.fillStyle='#a3ce6c';ctx.beginPath();ctx.arc(0,-16,12,Math.PI,Math.PI*2);ctx.fill();rect(-9,-8,5,6,'#fff');rect(5,-8,5,6,'#fff');rect(-7,-6,2,3,'#1d3429');rect(7,-6,2,3,'#1d3429')}
 else if(theme===4){ctx.fillStyle='#5be0dc';ctx.beginPath();ctx.arc(0,-5,18,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#d4fff7';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(-7,-10,5,7);ctx.fillRect(5,-10,5,7);ctx.fillStyle='#29385b';ctx.fillRect(-5,-8,2,4);ctx.fillRect(7,-8,2,4)}
 else if(theme===5){ctx.fillStyle='#f2f4ff';ctx.beginPath();ctx.ellipse(0,-5,21,13,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(-12,-7);ctx.lineTo(-25,-19);ctx.lineTo(-18,-2);ctx.fill();ctx.beginPath();ctx.moveTo(12,-7);ctx.lineTo(25,-19);ctx.lineTo(18,-2);ctx.fill();rect(-7,-9,4,6,'#24324b');rect(5,-9,4,6,'#24324b');ctx.fillStyle='#f4b34d';ctx.beginPath();ctx.moveTo(0,-3);ctx.lineTo(12,1);ctx.lineTo(0,3);ctx.fill()}
 else if(theme===6){rounded(-19,-16,38,24,8,'#b75a42');ctx.fillStyle='#ffb45f';ctx.beginPath();ctx.moveTo(-12,-15);ctx.lineTo(-5,-29);ctx.lineTo(0,-15);ctx.lineTo(7,-29);ctx.lineTo(13,-14);ctx.fill();rect(-9,-9,5,6,'#fff');rect(5,-9,5,6,'#fff');rect(-7,-7,2,3,'#422d3c');rect(7,-7,2,3,'#422d3c')}
 else{ctx.fillStyle='#9ba7c7';ctx.beginPath();ctx.arc(0,-8,18,Math.PI,0);ctx.lineTo(18,5);ctx.quadraticCurveTo(0,17,-18,5);ctx.closePath();ctx.fill();rect(-9,-11,5,7,'#ff777c');rect(5,-11,5,7,'#ff777c')}
 ctx.restore();
}function drawPlayer(){const x=player.x-camera,y=player.y;if(bazSprite.complete&&bazSprite.naturalWidth>=6){const fw=bazSprite.naturalWidth/6,fh=bazSprite.naturalHeight;const moving=Math.abs(player.vx)>8;const frame=player.onGround?(moving?1+Math.floor(elapsed*10)%5:0):1;const size=76;ctx.save();ctx.translate(x+player.w/2,y+player.h-size+player.h/2+16);ctx.scale(player.face,1);ctx.drawImage(bazSprite,frame*fw,0,fw,fh,-size/2,-size/2,size,size);ctx.restore();return;}const step=Math.sin(player.anim*12)*3;ctx.save();ctx.translate(x+player.w/2,y+player.h/2);ctx.scale(player.face,1);rounded(-14,-6,28,24,6,'#187b78');rounded(-12,-14,24,30,6,'#f2a447');rect(-13,-8,26,6,'#25d8bd');rect(7,-4,10,7,'#25d8bd');rounded(-13,-25,26,23,7,'#f6c99a');rounded(-16,-30,32,12,5,'#176f79');rect(-17,-25,34,5,'#2abca8');rect(-5,-36,12,8,'#176f79');ctx.fillStyle='#fff';ctx.fillRect(2,-19,7,8);ctx.fillStyle='#18263a';ctx.fillRect(5,-17,3,5);ctx.fillStyle='#7b4734';ctx.fillRect(-7,-10,10,2);rounded(-14,14+step,14,10,3,'#253c62');rounded(1,14-step,15,10,3,'#253c62');rect(-14,21+step,16,4,'#f4c45f');rect(1,21-step,17,4,'#f4c45f');ctx.restore();}
function drawGoal(){const x=goal.x-camera;rect(x,goal.y,10,GROUND-goal.y,'#f3f0d6');rect(x+2,goal.y,3,GROUND-goal.y,'#fff');const wave=Math.sin(elapsed*5)*5;ctx.fillStyle=world.accent;ctx.beginPath();ctx.moveTo(x+10,goal.y+14);ctx.lineTo(x+78,goal.y+32+wave);ctx.lineTo(x+10,goal.y+55);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+5,goal.y-7,10,0,Math.PI*2);ctx.fill();rect(x-18,GROUND-5,40,7,world.soil)}
function drawBullets(){bullets.forEach(b=>{ctx.fillStyle='#fff0a0';ctx.beginPath();ctx.ellipse(b.x-camera,b.y,9,5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ff9945';ctx.beginPath();ctx.arc(b.x-camera-b.dir*5,b.y,3,0,Math.PI*2);ctx.fill()})}
function draw(){ctx.save();ctx.translate(W/2,H/2);ctx.scale(ZOOM,ZOOM);ctx.translate(-W/2,-H/2);drawBackground();ctx.save();ctx.translate(0,-cameraY);drawScenery();drawPlatforms();gems.forEach(g=>{if(!g.taken&&g.x-camera>-30&&g.x-camera<W+30)drawGem(g)});enemies.forEach(drawEnemy);drawBullets();drawGoal();drawPlayer();ctx.restore();ctx.restore();if(invuln>0&&Math.floor(elapsed*14)%2===0){ctx.fillStyle='#ffffff55';ctx.fillRect(0,0,W,H)}}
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
 camera=Math.max(0,Math.min(levels[level].length-VIEW_W,player.x-VIEW_W*.38));cameraY=Math.max(-170,Math.min(205,player.y-VIEW_H*.48));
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