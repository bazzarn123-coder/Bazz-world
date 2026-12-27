(() => {
'use strict';
const __mapDiag=window.__bazMapDiag=window.__bazMapDiag||{tapSeq:0,moveSeq:0,lastTapSeq:0,pointerSeq:new Map(),activeTimerId:null,activeTransitionId:null};

window.__bazMapDiag.record=data=>{console.log('[BAZ MAP DIAG]',data);};
window.addEventListener('error',event=>window.__bazMapDiag.record({kind:'javascript-error',error:event.message||'Unknown script error',filename:event.filename||'',line:event.lineno||''}));
window.addEventListener('unhandledrejection',event=>window.__bazMapDiag.record({kind:'promise-error',error:String(event.reason?.message||event.reason||'Unknown promise rejection')}));

const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;
const scoreEl=document.querySelector('#score'),livesEl=document.querySelector('#lives'),levelTimerEl=document.querySelector('#level-timer'),totalCoinsEl=document.querySelector('#total-coins'),world82CoinCounterEl=document.querySelector('#world82-coin-counter'),rockCounterEl=document.querySelector('#world44-rock-counter'),greenCoinCounterEl=document.querySelector('#world63-green-counter'),redCoinCounterEl=document.querySelector('#world53-red-counter'),world64BirdCounterEl=document.querySelector('#world64-bird-counter'),message=document.querySelector('#message');
const startScreen=document.querySelector('#start-screen'),winScreen=document.querySelector('#win-screen'),gameOver=document.querySelector('#game-over'),mapScreen=document.querySelector('#map-screen');
// Slightly tighter framing keeps BAZ and nearby hazards readable on phones.
const W=960,H=540,GROUND=468,FROST_GROUND=468,LEVEL_COUNT=32,ZOOM=1.14,VIEW_W=W/ZOOM,VIEW_H=H/ZOOM;
 const floorY=()=>level>=4&&level<=7?FROST_GROUND:GROUND;
const worlds=[
{name:'Lost Meadows',short:'MEADOW',sky:['#71c9ed','#b5e8d8','#e3f4c4'],far:'#82c9a8',ground:'#4d9c5c',soil:'#a96d43',accent:'#ffcf5a'},
{name:'Frostbound Expanse',short:'ICE',sky:['#a7def2','#d9f2fb','#f5fcff'],far:'#a8cfdf',ground:'#b8e5f1',soil:'#62899d',accent:'#e9fbff'},
{name:'Desert Lands',short:'DESERT',sky:['#f4c77d','#f6dfa5','#fff0cf'],far:'#c99a62',ground:'#d8b06c',soil:'#9b6740',accent:'#f6df9b'},
{name:'Crystal Caverns',short:'CAVERNS',sky:['#527f8a','#a6c9a1','#d4d8a0'],far:'#507d6a',ground:'#477e50',soil:'#654d3c',accent:'#f1d27b'},
{name:'Whispering Woods',short:'WOODS',sky:['#282f67','#495c9a','#7c83b2'],far:'#394b7b',ground:'#4e8c91',soil:'#4d4b70',accent:'#71f0e0'},
{name:'Cloudbreak Islands',short:'CLOUDS',sky:['#72b9ee','#d2eaff','#f8fbff'],far:'#a1cde7',ground:'#75b98e',soil:'#8d8bb5',accent:'#fff1a8'},
{name:'Underwater World',short:'OCEAN',sky:['#164d70','#1688a8','#54c5d0'],far:'#236c83',ground:'#287b82',soil:'#174e68',accent:'#8cecff'},
{name:'Windmill City',short:'WINDMILL',sky:['#101a36','#27345c','#59617d'],far:'#343e62',ground:'#536078',soil:'#353b55',accent:'#ff777c'}
];
const names=['The Long Meadow','Daisy Run','Old Mill Crossing','The Wasp Queen','Snowbound Trail','Glacier Pass','Frozen Ruins','Icebound Gate','Icicle Trail','Blueglass Bridge','Snowdrift Sprint','Frostpeak Keep','Mosslight Path','Bramble Run','Hollow Treeway','Thornroot Hall','Glowworm Grotto','Prism Passage','Crystal River','Deepstone Vault','Tidal Flats','Coral Causeway','Sunken Grotto','Abyssal Keep','Seagrass Passage','Coral Reef Run','Sunken Shipwreck','Abyssal Palace','Dusk Approach','Broken Battlements','Nightfall Bridge','The Last Beacon'];
const levels=names.map((name,i)=>({index:i,world:Math.floor(i/4),stage:i%4,name,length:i===0?6144:i===2?8640:i===3?7800:6200+(i%4)*420+Math.floor(i/4)*130}));
const TEST_LEVEL_SELECT=false; // Only completed stages appear as selectable on the map.
let level=0,world=worlds[0],levelData=null,camera=0,cameraY=0,score=0,lives=3,gameLives=5,cumulativeGoldCoins=0,nextHeartCoinMilestone=50,running=false,won=false,dead=false,last=0,elapsed=0,invuln=0,fireCooldown=0,grabbed=false,grabTimer=0,levelTransitionTimer=0,levelTimeRemaining=120,jumpBuffer=0,world5BoarBounceTimer=0,world5BoarBounceAway=1,world7BoostTimer=0,world7BoostCooldown=0,world7BoostDirection=1;
const COMPLETED_LEVELS_KEY='bazworld-completed-levels-v1',HARDER_COMPLETED_LEVELS_KEY='bazworld-harder-completed-levels-v1',LAST_MAP_LOCATION_KEY='bazworld-last-map-location-v1',MAP_WORLD_KEY='bazworld-map-world-v1';
const bossArenaFirepowerLevels=[3,7,11,19,27,31];
let harderMode=false;try{harderMode=localStorage.getItem('bazworld-harder-mode-v1')==='1';}catch(e){}
const activeCompletedLevelsKey=()=>harderMode?HARDER_COMPLETED_LEVELS_KEY:COMPLETED_LEVELS_KEY;
const activeLastMapLocationKey=()=>harderMode?LAST_MAP_LOCATION_KEY+'-harder':LAST_MAP_LOCATION_KEY;
let bonusLifeAwardedThisRun=false,bonusLifePickup=null,nextOneUpCoinMilestone=100,pendingBonusLifeRewards=0;
let completedLevels=new Set(),mapLocation=0,mapWorld=0,mapAdvancePending=false;
try{const saved=JSON.parse(localStorage.getItem(activeCompletedLevelsKey())||'[]');if(Array.isArray(saved))completedLevels=new Set(saved.filter(n=>Number.isInteger(n)&&n>=0&&n<LEVEL_COUNT));}catch(e){}
mapLocation=completedLevels.size?Math.max(...completedLevels):0;
function firstIncompleteWorld(){for(let wi=0;wi<worlds.length;wi++){if(![0,1,2,3].every(si=>completedLevels.has(wi*4+si)))return wi;}return worlds.length-1;}
function firstIncompleteLevelInWorld(wi){for(let si=0;si<4;si++)if(!completedLevels.has(wi*4+si))return wi*4+si;return wi*4+3;}
mapWorld=firstIncompleteWorld();
try{const savedLocation=Number(localStorage.getItem(activeLastMapLocationKey()));if(Number.isInteger(savedLocation)&&savedLocation>=0&&savedLocation<LEVEL_COUNT&&completedLevels.has(savedLocation))mapLocation=savedLocation;}catch(e){}
function saveCompletedLevel(index){completedLevels.add(index);mapLocation=index;mapWorld=firstIncompleteWorld();try{localStorage.setItem(activeCompletedLevelsKey(),JSON.stringify([...completedLevels].sort((a,b)=>a-b)));localStorage.setItem(activeLastMapLocationKey(),String(index));localStorage.setItem(MAP_WORLD_KEY,String(mapWorld));}catch(e){}}
function loadProgressForMode(){
 completedLevels=new Set();
 try{const saved=JSON.parse(localStorage.getItem(activeCompletedLevelsKey())||'[]');if(Array.isArray(saved))completedLevels=new Set(saved.filter(n=>Number.isInteger(n)&&n>=0&&n<LEVEL_COUNT));}catch(e){}
 mapLocation=completedLevels.size?Math.max(...completedLevels):0;
 try{const savedLocation=Number(localStorage.getItem(activeLastMapLocationKey()));if(Number.isInteger(savedLocation)&&savedLocation>=0&&savedLocation<LEVEL_COUNT&&completedLevels.has(savedLocation))mapLocation=savedLocation;}catch(e){}
 mapWorld=firstIncompleteWorld();
}
function resetModeProgress(resetHarder){
 const completedKey=resetHarder?HARDER_COMPLETED_LEVELS_KEY:COMPLETED_LEVELS_KEY;
 const locationKey=resetHarder?LAST_MAP_LOCATION_KEY+'-harder':LAST_MAP_LOCATION_KEY;
 try{localStorage.setItem(completedKey,'[]');localStorage.removeItem(locationKey);}catch(e){}
 if(harderMode===resetHarder){
  loadProgressForMode();currentSceneLevel=-1;gameLives=5;lives=3;cumulativeGoldCoins=0;nextHeartCoinMilestone=50;nextOneUpCoinMilestone=100;pendingBonusLifeRewards=0;bonusLifeAwardedThisRun=false;bonusLifePickup=null;updateTotalCoinDisplay();updateLifeDisplay();showMap(0);
 }
}
function switchGameMode(nextHarder){
 if(harderMode===nextHarder){closeMapOptions();return;}
 harderMode=nextHarder;
 try{localStorage.setItem('bazworld-harder-mode-v1',harderMode?'1':'0');}catch(e){}
 loadProgressForMode();currentSceneLevel=-1;gameLives=5;lives=3;cumulativeGoldCoins=0;nextHeartCoinMilestone=50;nextOneUpCoinMilestone=100;pendingBonusLifeRewards=0;bonusLifeAwardedThisRun=false;bonusLifePickup=null;updateTotalCoinDisplay();updateLifeDisplay();
 closeMapOptions();showMap(0);
}
const WORLD8_ENDING_GIF_URL='end.gif?v=20261227-ending-gif1';
const WORLD8_ENDING_GIF_DURATION=9550;
let world8EndingGifPreload=null;
function preloadWorld8EndingGif(){
 if(world8EndingGifPreload)return;
 world8EndingGifPreload=new Image();
 world8EndingGifPreload.src=WORLD8_ENDING_GIF_URL;
}
function startHarderMode(){
 harderMode=true;try{localStorage.setItem('bazworld-harder-mode-v1','1');localStorage.setItem(HARDER_COMPLETED_LEVELS_KEY,'[]');localStorage.removeItem(LAST_MAP_LOCATION_KEY+'-harder');}catch(e){}
 completedLevels=new Set();mapLocation=0;mapWorld=0;currentSceneLevel=-1;gameLives=5;lives=3;cumulativeGoldCoins=0;nextHeartCoinMilestone=50;nextOneUpCoinMilestone=100;pendingBonusLifeRewards=0;bonusLifeAwardedThisRun=false;bonusLifePickup=null;updateTotalCoinDisplay();updateLifeDisplay();
 showMap(0);
}
function playWorld8Ending(){
 const stage=document.querySelector('#stage');
 const overlay=document.createElement('img');
 overlay.alt='Baz and Lisa walking away together';
 overlay.setAttribute('aria-label','Baz and Lisa walking away together');
 Object.assign(overlay.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'fill',zIndex:'12',pointerEvents:'none'});
 const fade=document.createElement('div');
 Object.assign(fade.style,{position:'absolute',inset:'0',background:'#000',opacity:'0',transition:'opacity 4.9s linear',zIndex:'13',pointerEvents:'none'});
 const title=document.createElement('div');
 title.textContent='The End';
 title.setAttribute('aria-live','polite');
 title.setAttribute('aria-label','The End');
 Object.assign(title.style,{position:'absolute',top:'50%',left:'50%',transform:'translate(-50%,-50%)',width:'min(92%,780px)',boxSizing:'border-box',padding:'12px 18px',color:'#fff',textAlign:'center',textShadow:'0 3px 8px rgba(0,0,0,1)',zIndex:'14',pointerEvents:'none',fontFamily:'Georgia,serif',fontSize:'clamp(28px,5vw,50px)',fontWeight:'bold',lineHeight:'1.2',opacity:'1',transition:'opacity 350ms ease'});
 let finished=false,started=false,timer=null,textTimers=[];
 const harderButton=document.createElement('button');harderButton.type='button';harderButton.textContent='TRY THE HARDER LEVEL';Object.assign(harderButton.style,{position:'absolute',left:'50%',top:'76%',transform:'translateX(-50%)',zIndex:'15',padding:'12px 22px',border:'2px solid #fff',borderRadius:'10px',background:'#f0a52c',color:'#201708',fontWeight:'bold',fontSize:'clamp(14px,2.5vw,22px)',letterSpacing:'.04em',opacity:'0',pointerEvents:'none',transition:'opacity 350ms ease'});
 const expertFlag=document.createElement('div');expertFlag.textContent='EXPERT';expertFlag.setAttribute('aria-label','Expert');Object.assign(expertFlag.style,{position:'absolute',left:'0',top:'0',width:'100%',height:'100%',boxSizing:'border-box',display:'flex',alignItems:'center',justifyContent:'center',background:'linear-gradient(180deg,#f7f7f2 0%,#fff 100%)',color:'#c51e28',fontFamily:'Georgia,serif',fontSize:'clamp(64px,18vw,190px)',fontWeight:'900',letterSpacing:'.08em',textShadow:'0 5px 0 rgba(0,0,0,.12)',zIndex:'16',transform:'translateY(105%)',transition:'transform 1200ms cubic-bezier(.2,.8,.2,1)',pointerEvents:'none'});
 const finish=()=>{
  if(finished)return;
  finished=true;
  if(timer!==null)window.clearTimeout(timer);
  textTimers.forEach(id=>window.clearTimeout(id));
  overlay.remove();
  fade.remove();
  title.remove();harderButton.remove();expertFlag.remove();
  if(level===31&&completedLevels.has(31))showMap(7,true);
 };
 const changeText=(nextText)=>{
  if(finished)return;
  title.style.opacity='0';
  window.setTimeout(()=>{
   if(finished)return;
   title.textContent=nextText;
   title.setAttribute('aria-label',nextText);
   title.style.opacity='1';
  },350);
 };
 overlay.onload=()=>{
  if(finished||started)return;
  started=true;
  timer=window.setTimeout(finish,WORLD8_ENDING_GIF_DURATION);
  window.setTimeout(()=>{if(!finished)fade.style.opacity='0.82';},80);
  textTimers.push(window.setTimeout(()=>changeText('Baz and Lisa lived happily ever after.'),1750));
  textTimers.push(window.setTimeout(()=>changeText(harderMode?'Well done. That was amazing gameplay!':'And no big rodents ever entered their town again.'),3550));
  if(harderMode){textTimers.push(window.setTimeout(()=>{if(finished)return;stage.append(expertFlag);requestAnimationFrame(()=>{expertFlag.style.transform='translateY(0)';});},4250));}
  else textTimers.push(window.setTimeout(()=>{if(!finished)harderButton.style.opacity='1',harderButton.style.pointerEvents='auto';},4050));
 };
 harderButton.addEventListener('click',()=>{if(finished)return;finished=true;if(timer!==null)window.clearTimeout(timer);textTimers.forEach(id=>window.clearTimeout(id));overlay.remove();fade.remove();title.remove();harderButton.remove();expertFlag.remove();startHarderMode();});
 overlay.onerror=finish;
 overlay.src=WORLD8_ENDING_GIF_URL;
 stage.append(overlay,fade,title,harderButton);
 if(overlay.complete&&overlay.naturalWidth)overlay.onload();
}
const bullets=[],snowballs=[],world3FallingCacti=[],keys={},keyboardKeys={},gamepadKeys={};let firePressed=false,fireButtonHeld=false,controllerMapRepeat=0,controllerMapDirection=0,controllerPrevButtons=[];
let gameAudioContext=null,audioUnlocked=false,backgroundMusicTimer=null,backgroundMusicActive=false,backgroundMusicStep=0,backgroundMusicBossMode=false,musicEnabled=true,soundEffectsEnabled=true;
function playGameSound(kind){if(!soundEffectsEnabled)return;try{const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;gameAudioContext=gameAudioContext||new AudioCtx();const ac=gameAudioContext;if(ac.state==='suspended')ac.resume();const presets={jump:[720,1120,.13,'triangle',.0175],doubleJump:[980,1480,.15,'sine',.0175],fire:[1120,720,.1,'triangle',.0175],coin:[980,1540,.17,'sine',.075],powerup:[740,1580,.34,'sine',.085],damage:[440,245,.2,'triangle',.065],stomp:[520,330,.12,'sine',.06],defeat:[620,1480,.36,'triangle',.075],finish:[920,1840,.5,'sine',.08]};const p=presets[kind];if(!p)return;const [start,end,duration,wave,volume]=p,now=ac.currentTime,osc=ac.createOscillator(),gain=ac.createGain();osc.type=wave;osc.frequency.setValueAtTime(start,now);osc.frequency.exponentialRampToValueAtTime(Math.max(1,end),now+duration);gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(volume,now+.012);gain.gain.exponentialRampToValueAtTime(.001,now+duration);osc.connect(gain);gain.connect(ac.destination);osc.start(now);osc.stop(now+duration+.01);if(kind==='coin'||kind==='powerup'||kind==='defeat'||kind==='finish'){const second=ac.createOscillator(),g2=ac.createGain();second.type='sine';second.frequency.setValueAtTime(end*1.33,now+duration*.24);g2.gain.setValueAtTime(.0001,now);g2.gain.linearRampToValueAtTime(volume*.48,now+duration*.24+.01);g2.gain.exponentialRampToValueAtTime(.001,now+duration*.88);second.connect(g2);g2.connect(ac.destination);second.start(now+duration*.24);second.stop(now+duration*.92);}}catch(e){}}
function isBossMusicActive(){
 const bossTypes=['bossWasp','world3Boss','frostBoss','w5FinalBoar','world7CrabBoss','world8RatBoss'];
 return enemies.some(e=>bossTypes.includes(e.type)&&e.alive!==false&&!e.defeated&&!(Number.isFinite(e.hp)&&e.hp<=0)&&(e.fightStarted||e.active||Math.abs((e.x||0)-(player?.x||0))<VIEW_W*.72));
}
function playBackgroundMusicNote(){
 if(!backgroundMusicActive||!gameAudioContext)return;
 const normalMelody=[523.25,659.25,783.99,659.25,587.33,659.25,880,783.99,1046.5,880,783.99,659.25,587.33,523.25,659.25,783.99];
 const bossMelody=[196,246.94,293.66,369.99,329.63,293.66,246.94,220,196,293.66,369.99,440,392,329.63,293.66,246.94];
 const melody=backgroundMusicBossMode?bossMelody:normalMelody;
 const note=melody[backgroundMusicStep%melody.length],now=gameAudioContext.currentTime;
 try{
  const osc=gameAudioContext.createOscillator(),gain=gameAudioContext.createGain();
  osc.type=backgroundMusicBossMode?'triangle':'sine';osc.frequency.setValueAtTime(note,now);
  gain.gain.setValueAtTime(.0001,now);
  gain.gain.linearRampToValueAtTime(backgroundMusicBossMode?.006:.008,now+.025);
  gain.gain.exponentialRampToValueAtTime(.0001,now+(backgroundMusicBossMode?.19:.29));
  osc.connect(gain);gain.connect(gameAudioContext.destination);
  osc.start(now);osc.stop(now+(backgroundMusicBossMode?.2:.3));
  if(backgroundMusicBossMode){
   const bass=gameAudioContext.createOscillator(),bassGain=gameAudioContext.createGain();
   bass.type='sawtooth';bass.frequency.setValueAtTime(backgroundMusicStep%4===0?note/2:note/4,now);
   bassGain.gain.setValueAtTime(.0001,now);bassGain.gain.linearRampToValueAtTime(.0028,now+.018);
   bassGain.gain.exponentialRampToValueAtTime(.0001,now+.17);
   bass.connect(bassGain);bassGain.connect(gameAudioContext.destination);bass.start(now);bass.stop(now+.18);
  }
 }catch(e){}
 backgroundMusicStep++;
 backgroundMusicTimer=window.setTimeout(playBackgroundMusicNote,backgroundMusicBossMode?220:360);
}
function syncBackgroundMusic(){
 const shouldPlay=musicEnabled&&audioUnlocked&&running&&!won&&!dead;
 const bossMode=shouldPlay&&isBossMusicActive();
 if(shouldPlay&&gameAudioContext?.state==='suspended')gameAudioContext.resume();
 if(shouldPlay&&!backgroundMusicActive&&gameAudioContext){
  backgroundMusicActive=true;backgroundMusicBossMode=bossMode;backgroundMusicStep=0;playBackgroundMusicNote();
 }else if(!shouldPlay&&backgroundMusicActive){
  backgroundMusicActive=false;
  if(backgroundMusicTimer!==null)window.clearTimeout(backgroundMusicTimer);
  backgroundMusicTimer=null;
 }else if(shouldPlay&&backgroundMusicActive&&bossMode!==backgroundMusicBossMode){
  backgroundMusicBossMode=bossMode;backgroundMusicStep=0;
  if(backgroundMusicTimer!==null)window.clearTimeout(backgroundMusicTimer);
  backgroundMusicTimer=null;playBackgroundMusicNote();
 }
}
function unlockGameAudio(){
 audioUnlocked=true;
 if(gameAudioContext?.state==='suspended')gameAudioContext.resume();
}
window.addEventListener('pointerdown',unlockGameAudio,{passive:true});
window.addEventListener('keydown',unlockGameAudio,{passive:true});
const bazSprite=new Image();bazSprite.src='Bazz3.png?v=20261218-baz-sprite-proportions-temporary1';
const oneUpSprite=new Image();oneUpSprite.src='1%20up.png?v=20261226-static-one-up1';
const hedgehogSprite=new Image();hedgehogSprite.src='hedgehog%20.png';
const lisaSprite=new Image();lisaSprite.src='lisa.png?v=20261222-lisa1';
const lisaScene={x:690,y:GROUND,mode:'idle',count:0,timer:0,talkFrames:[1,2],dialogueText:'',dialogueSpeaker:'',dialogueHidden:false};
const waspSprite=new Image();waspSprite.src='wasp.png';
let tinyWasps=[],world6Crows=[],world61CrowBridges=[],world6PlatformStates=[],world6StandingPlatformIndex=null,world8Squirrels=[],world81RunnersStarted=false;
const squirrelSprite=new Image();squirrelSprite.src='squirrel.png?v=20261224-world81-83-squirrels1';
let world61TopPlatformReached=false,world64Splash=null,world64AudioContext=null,world64BirdsHit=0;
const world64SeaSprite=new Image();world64SeaSprite.src='sea.jpg?v=20261218-world64-water1';let world5CrowSpawnTimer=0,world5FinaleSceneLocked=false;
const meadowBackground=new Image();meadowBackground.src='w1.1.jpg';
const meadow2Background=new Image();meadow2Background.src='w1.2.jpg';
const meadow3Background=new Image();meadow3Background.src='w1.3.jpg';
const meadow4Background=new Image();meadow4Background.src='w1.4.jpg';
const WORLD2_ASSET_VERSION='20261216-shotfx1';
const WORLD3_ASSET_VERSION='20261216-coyote-down4';
const WORLD45_ASSET_VERSION='20261216-world4-platforms1';
const WORLD4_BADGER_ASSET_VERSION='20261217-badger-run1';
const world4BadgerSprite=new Image();world4BadgerSprite.src='badge.png?v='+WORLD4_BADGER_ASSET_VERSION;
const WORLD5_BOAR_ASSET_VERSION='20261217-wild-boar1';
const world5BoarSprite=new Image();world5BoarSprite.src='wild%20bore.png?v='+WORLD5_BOAR_ASSET_VERSION;
const WORLD5_CROW_ASSET_VERSION='20261217-crow-flights1';
const world5CrowSprite=new Image();world5CrowSprite.src='crow.png?v='+WORLD5_CROW_ASSET_VERSION;
const WORLD8_RAVEN_ASSET_VERSION='20261220-raven-six-frame1';
const world8RavenSprite=new Image();world8RavenSprite.src='raven.png?v='+WORLD8_RAVEN_ASSET_VERSION;
const WORLD6_BALLOON_ASSET_VERSION='20261217-world6-balloon1';
const world6BalloonSprite=new Image();world6BalloonSprite.src='baloon.png?v='+WORLD6_BALLOON_ASSET_VERSION;
const WORLD6_TRIP_BALLOON_VERSION='20261217-world63-trip-balloon1';
const world6TripBalloonSprite=new Image();world6TripBalloonSprite.src='trip%20baloon.png?v='+WORLD6_TRIP_BALLOON_VERSION;
let world6TripBalloon=null;
const WORLD5_ASSET_VERSION='20261217-world5-backgrounds1';
const WORLD4_ASSET_VERSION='20261216-world4-art-up20-hitbox-fixed';
const world4PlatformSprite=new Image();world4PlatformSprite.src='w4%20platform.png?v='+WORLD4_ASSET_VERSION;
const world4BatSprite=new Image();world4BatSprite.src='w4%20bat.png?v='+WORLD4_ASSET_VERSION;
const world4RockMonsterSprite=new Image();world4RockMonsterSprite.src='w4%20rock%20monster.png?v='+WORLD4_ASSET_VERSION;
let world4Platforms=[];
const cactusSprite=new Image();cactusSprite.src='cactus.png?v='+WORLD3_ASSET_VERSION;
const scorpionSprite=new Image();scorpionSprite.src='scorpion.png?v='+WORLD3_ASSET_VERSION;
const vultureSprite=new Image();vultureSprite.src='vulture.png?v='+WORLD3_ASSET_VERSION;
const COYOTE_FRAME_COUNT=6;
const coyoteSprite=new Image();coyoteSprite.src='coyote.png?v='+WORLD3_ASSET_VERSION;
let world3Vultures=[],world3BossSceneLocked=false;
const world3BossSprite=new Image();world3BossSprite.src='w3.4%20boss.png?v=20261222-spaced-frames';
const desert4PlatformSprite=new Image();desert4PlatformSprite.src='w3%204%20block%20platform.png?v='+WORLD3_ASSET_VERSION;
const desert5PlatformSprite=new Image();desert5PlatformSprite.src='w3%205%20block%20platform.png?v='+WORLD3_ASSET_VERSION;
let world3Platforms=[];
const frostpeakBackgrounds=['w3.1.jpg','w3.2.jpg','w3.3.jpg','w3.4.jpg'].map(src=>{const img=new Image();img.src=src+'?v='+WORLD3_ASSET_VERSION;return img;});
const iceBackgrounds=['w2.1.jpg','w2.2.jpg','w2.3.jpg','w2.4.jpg'].map(src=>{const img=new Image();img.src=src+'?v='+WORLD2_ASSET_VERSION;return img;});
const world4Background=new Image();world4Background.src='world%204.jpg?v=20261226-world4-background1';
const crystalCavernsBackgrounds=['w5.1.jpg','w5.2.jpg','w5.3.jpg','w5.4.jpg'].map(src=>{const img=new Image();img.src=src+'?v='+WORLD5_ASSET_VERSION;return img;});
const WORLD7_ASSET_VERSION='20261219-world74-boss-scene-clear-hazards2';
const world7Backgrounds=['w701.jpg','w702.jpg','w703.jpg','w704.jpg'].map(src=>{const img=new Image();img.src=src+'?v='+WORLD7_ASSET_VERSION;return img;});
const WORLD8_BACKGROUND_VERSION='20261221-world82-new-background1';
const WORLD8_RAT_BOSS_VERSION='20261219-world84-rat-boss1';
const world8RatBossSprite=new Image();world8RatBossSprite.src='rat%20boss.png?v='+WORLD8_RAT_BOSS_VERSION;
const world8CelebrateSprite=new Image();world8CelebrateSprite.src='celebrate.png?v=20261219-world84-celebration1';
const WORLD8_CELEBRATION_DURATION=30/9;
const world8Backgrounds=['w801.jpg','w8.2.jpg','w803.jpg','w804.jpg'].map((src,i)=>{const img=new Image();img.onload=()=>{if(i>=2)levels[28+i].length=img.naturalWidth*(H/img.naturalHeight);};img.src=src+'?v='+WORLD8_BACKGROUND_VERSION;return img;});
const swimmingSprite=new Image();swimmingSprite.src='bazz%20swimming.png?v='+WORLD7_ASSET_VERSION;
const world7LionfishSprite=new Image();world7LionfishSprite.src='lion%20fish1.png?v='+WORLD7_ASSET_VERSION;
const world7CrabSprite=new Image();world7CrabSprite.src='crab.png?v='+WORLD7_ASSET_VERSION;
const world7CrabBossSprite=new Image();world7CrabBossSprite.src='crab%20boss.png?v='+WORLD7_ASSET_VERSION;
const WORLD7_CRAB_BOSS_FRAMES=[{frame:1,phase:'approach',duration:.16,speedX:0,offsetY:0,hitbox:'none'},{frame:2,phase:'approach',duration:.16,speedX:0,offsetY:-3,hitbox:'none'},{frame:3,phase:'approach',duration:.16,speedX:0,offsetY:0,hitbox:'none'},{frame:4,phase:'claws-up',duration:.24,speedX:0,offsetY:-18,hitbox:'none'},{frame:5,phase:'claws-up',duration:.62,speedX:0,offsetY:-22,hitbox:'none'},{frame:6,phase:'charge',duration:.18,speedX:380,offsetY:-8,hitbox:'light'},{frame:7,phase:'charge',duration:.20,speedX:420,offsetY:-4,hitbox:'charge'},{frame:8,phase:'charge',duration:.22,speedX:460,offsetY:0,hitbox:'heavy'},{frame:9,phase:'charge',duration:.20,speedX:360,offsetY:2,hitbox:'heavy'},{frame:10,phase:'turn',duration:.18,speedX:0,offsetY:0,hitbox:'none'}];
const world7SharkSprite=new Image();world7SharkSprite.src='shark1.png?v='+WORLD7_ASSET_VERSION;
const world7CreatureSprites={lionfish:world7LionfishSprite,crab:world7CrabSprite,shark:world7SharkSprite};
const world7TropicalFishFiles=['clown%20fish.png','yellow%20tang.png','blue%20tang.png','Butterflyfish.png','Angelfish.png','Anthias.png'];
const world7TropicalFishSprites=world7TropicalFishFiles.map(src=>{const img=new Image();img.src=src+'?v='+WORLD7_ASSET_VERSION;return img;});
const snowmanWalkingSprite=new Image();snowmanWalkingSprite.src='snowman%20walking.png?v='+WORLD2_ASSET_VERSION;
const snowmanThrowingSprite=new Image();snowmanThrowingSprite.src='snowman%20throwin.png?v='+WORLD2_ASSET_VERSION;
const snowOwlSprite=new Image();snowOwlSprite.src='owl.png?v='+WORLD2_ASSET_VERSION;
const penguinSprite=new Image();penguinSprite.src='penguin.png?v='+WORLD2_ASSET_VERSION;
const frostBossSprite=new Image();frostBossSprite.src='w2%20boss.png?v='+WORLD2_ASSET_VERSION;
const ice2PlatformSprite=new Image();ice2PlatformSprite.src='ice%202%20block.png?v='+WORLD2_ASSET_VERSION;
const ice3PlatformSprite=new Image();ice3PlatformSprite.src='ice%203%20block.png?v='+WORLD2_ASSET_VERSION;
const ice4PlatformSprite=new Image();ice4PlatformSprite.src='ice%204%20block.png?v='+WORLD2_ASSET_VERSION;
let frostPlatforms=[];
// W 1-1 uses the replacement panorama as scenery only. Its ground collision
// is a fixed horizontal line; no image sampling or terrain-following is used.
// Fit the panorama to the visible game height instead of magnifying it.
const meadowBackgroundScale=()=>meadowBackground.naturalHeight?H/meadowBackground.naturalHeight:1;
const player={x:70,y:390,w:38,h:44,vx:0,vy:0,onGround:false,face:1,anim:0,iceRunup:0};
let platforms=[],gems=[],enemies=[],powerups=[],hasFirepower=false,hasDoubleJump=false,doubleJumpAvailable=false,goal={x:6000,y:180},decor=[];

let world7DecorFish=[],world7HeartPickups=[],world7HeartPickupsSpawned=0,world73BubbleVents=[],world7BossSceneStarted=false,world83Entry=null;
let currentSceneLevel=-1,world4FinaleIntroOpen=false,world4ExitUnlockedNotified=false,world13IntroOpen=false,world43IntroOpen=false,world33IntroOpen=false,world53IntroOpen=false,world23IntroOpen=false,world73IntroOpen=false,world82IntroOpen=false;
const world5WarpX=()=>{const bg=crystalCavernsBackgrounds[0];return bg.naturalHeight?bg.naturalWidth*H/bg.naturalHeight-150:730;};

function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function rounded(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();if(typeof ctx.roundRect==='function'){ctx.roundRect(x,y,w,h,r)}else{const rr=Math.min(r,w/2,h/2);ctx.moveTo(x+rr,y);ctx.arcTo(x+w,y,x+w,y+h,rr);ctx.arcTo(x+w,y+h,x,y+h,rr);ctx.arcTo(x,y+h,x,y,rr);ctx.arcTo(x,y,x+w,y,rr);ctx.closePath()}ctx.fill()}
function drawCloudShape(x,y,w,h,alpha=1){ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.fillStyle='#a9cde2';ctx.beginPath();ctx.moveTo(-w*.48,h*.18);ctx.bezierCurveTo(-w*.55,-h*.12,-w*.36,-h*.43,-w*.12,-h*.34);ctx.bezierCurveTo(-w*.05,-h*.72,w*.28,-h*.68,w*.31,-h*.28);ctx.bezierCurveTo(w*.58,-h*.38,w*.62,-h*.02,w*.46,h*.18);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-w*.48,h*.08);ctx.bezierCurveTo(-w*.54,-h*.18,-w*.34,-h*.48,-w*.10,-h*.36);ctx.bezierCurveTo(-w*.01,-h*.78,w*.29,-h*.69,w*.32,-h*.29);ctx.bezierCurveTo(w*.58,-h*.42,w*.65,-h*.02,w*.46,h*.08);ctx.quadraticCurveTo(0,h*.34,-w*.48,h*.08);ctx.fill();ctx.fillStyle='#e9f7ff';ctx.beginPath();ctx.ellipse(-w*.12,-h*.28,w*.12,h*.09,-.2,0,Math.PI*2);ctx.ellipse(w*.17,-h*.30,w*.10,h*.07,.15,0,Math.PI*2);ctx.fill();ctx.restore()}
function placeFirepowerPickups(index,len){
 powerups=[];
 if(index===20)return; // World 6.1 uses crow stepping bridges instead of a double-jump pickup.
 if(index<=3){
  const candidates=platforms.slice(1).filter(p=>p[1]<=GROUND-65&&p[2]>=100&&p[0]>350&&p[0]+p[2]<len-250);
  if(index===3){
   const bossX=len-430;
   const fixed=candidates.reduce((best,p)=>!best||Math.abs(p[0]+p[2]/2-(bossX-400))<Math.abs(best[0]+best[2]/2-(bossX-400))?p:best,null);
   if(fixed)powerups.push({x:fixed[0]+fixed[2]/2,y:fixed[1]-26,taken:false,platformX:fixed[0]});
  }
  const pool=candidates.filter(p=>!powerups.some(q=>q.platformX===p[0]));
  while(powerups.length<2&&pool.length){
   const pick=Math.floor(Math.random()*pool.length),p=pool.splice(pick,1)[0];
   powerups.push({x:p[0]+p[2]/2,y:p[1]-26,taken:false,platformX:p[0]});
  }
  return;
 }
 if(index>=4&&index<=7){powerups.push({x:Math.min(900,len-300),y:FROST_GROUND-72,taken:false},{x:Math.min(2300,len-180),y:FROST_GROUND-72,taken:false});return;}
 const candidates=platforms.filter(p=>p[0]>450&&p[2]>=125&&p[0]+p[2]<len-400);
 for(let n=0;n<2;n++){const pool=candidates.filter(p=>!powerups.some(q=>q.platformX===p[0]));const p=pool[Math.floor(Math.random()*pool.length)]||platforms[platforms.length-1];const x=p[0]+Math.min(p[2]-26,Math.max(26,p[2]*(.25+Math.random()*.5)));powerups.push({x,y:p[1]-30,taken:false,platformX:p[0]});}
}
function addMeadowUpperPlatforms(index){
 const bases=platforms.slice(1);
 bases.forEach((p,i)=>{
  if(i%3!==1)return;
  const width=112,x=p[0]+(i%2?Math.max(10,p[2]-width-10):10);
  const y=Math.max(278,p[1]-82-(i%2?8:0));
  platforms.push([x,y,width,18]);
  gems.push({x:x+width/2,y:y-34,taken:false});
 });
 if(index===3){
  const bossX=levels[index].length-430,x=bossX-460,y=GROUND-118;
  platforms.push([x,y,120,18]);
  gems.push({x:x+60,y:y-34,taken:false});
 }
}
function buildLevel(index){
 level=index;
 if(index===31)preloadWorld8EndingGif();
 if(index===0||index===28){lisaScene.x=index===28?460:690;lisaScene.y=index===28?GROUND-20:GROUND;lisaScene.mode='idle';lisaScene.count=0;lisaScene.timer=0;lisaScene.talkFrames=[1,2];lisaScene.dialogueText='';lisaScene.dialogueSpeaker='';lisaScene.dialogueHidden=false;}
 else{lisaScene.mode='gone';lisaScene.count=0;lisaScene.timer=0;lisaScene.dialogueText='';lisaScene.dialogueSpeaker='';}
 if(index===28){player.x=70;player.y=GROUND-player.h;player.vx=0;player.vy=0;player.onGround=true;player.face=1;camera=0;cameraY=0;}
 if(index===20)world61TopPlatformReached=false;if(index===23){world64Splash=null;world64BirdsHit=0;}const info=levels[index];world=worlds[info.world];let len=info.length;world6TripBalloon=null;
 platforms=[[0,GROUND,560,90]];gems=[];enemies=[];powerups=[];decor=[];world6Crows=[];world61CrowBridges=[];world8Squirrels=[];world81RunnersStarted=false;world5CrowSpawnTimer=info.world===4?1.5+Math.random()*3.5:0;
 if(index===0){
  // World 1-1 platform layout from the user's latest editor export.
  // The ground floor remains fixed; the 15 raised platforms follow the export order.
  platforms=[[0,GROUND,len,90],
   [780,365,145,18],
   [2185,310,190,18],
   [1995,385,176,18],
   [4425,310,190,18],
   [4620,370,180,18],
   [5550,370,210,18],
   [3080,380,112,18],
   [980,320,105,18],
   [1075,240,120,18],
   [2035,240,105,18],
   [2580,360,200,18],
   [3150,315,190,18],
   [4340,240,95,18],
   [5295,240,110,18],
   [5395,315,100,18]];
  const meadow11ExportMeta=[
   {leftY:365,rightY:365,invisible:false},
   {leftY:310,rightY:310,invisible:false},
   {leftY:385,rightY:385,invisible:false},
   {leftY:310,rightY:310,invisible:false},
   {leftY:370,rightY:370,invisible:false},
   {leftY:375,rightY:370,invisible:false},
   {leftY:380,rightY:380,invisible:false},
   {leftY:320,rightY:320,invisible:true},
   {leftY:240,rightY:240,invisible:true},
   {leftY:240,rightY:245,invisible:true},
   {leftY:360,rightY:360,invisible:false},
   {leftY:315,rightY:315,invisible:true},
   {leftY:240,rightY:245,invisible:true},
   {leftY:241,rightY:240,invisible:true},
   {leftY:315,rightY:320,invisible:true}
  ];
  platforms.slice(1).forEach((p,i)=>{const m=editorMeta(p,'base-'+(i+1)),v=meadow11ExportMeta[i];m.leftY=v.leftY;m.rightY=v.rightY;m.invisible=v.invisible;});
  gems=[];enemies=[];decor=[];tinyWasps=[];
  for(const [x,y,w] of platforms.slice(1))gems.push({x:x+w/2,y:y-34,taken:false});
  // World 1-1 wildlife: seven ground patrols and three looping aerial wasps.
  const hedgehogXs=[6060,1450,2220,3000,3780,4620,5420];
  hedgehogXs.forEach((x,i)=>enemies.push({type:'hedgehog',x,y:GROUND-3,min:i===0?5980:x-105,max:i===0?6120:x+105,v:i%2?-48:48,alive:true,phase:i*.7}));
  lisaScene.x=690;lisaScene.y=GROUND;lisaScene.mode='idle';lisaScene.count=0;lisaScene.timer=0;lisaScene.talkFrames=[1,2];lisaScene.dialogueText='';lisaScene.dialogueSpeaker='';
  const waspHomes=[{x:1250,y:265,r:92,a:48},{x:3050,y:225,r:108,a:58},{x:4860,y:275,r:96,a:52}];
  waspHomes.forEach((p,i)=>enemies.push({type:'wasp',x:p.x,y:p.y,cx:p.x,cy:p.y,r:p.r,a:p.a,phase:i*2.1,alive:true}));
  waspHomes.forEach((p,i)=>{for(let j=0;j<3;j++)tinyWasps.push({cx:p.x,cy:p.y,phase:i*2.1+j*2.094,r:30+j*8,a:13+j*4,size:17+(j%2)*3})});
  goal={x:len-150,y:GROUND-142};placeFirepowerPickups(index,len);camera=0;cameraY=0;world3BossSceneLocked=false;world3FallingCacti.length=0;score=0;bullets.length=0;
  scoreEl.textContent='0 / '+(gems.reduce((total,coin)=>total+(coin.value||1),0)+(level===26?10:0));
  document.querySelector('#world-label').textContent='01 — MEADOW';document.querySelector('#level-label').textContent='1-1';document.querySelector('#level-name').textContent='The Long Meadow';return;
 }
 if(index===1){
  // World 1-2 – Daisy Run: exact platform layout from the user's latest export.
  platforms=[[0,GROUND,len,90],
   [500,402,180,18],[950,374,180,18],[1450,392,190,18],
   [2440,380,190,18],[2950,368,180,18],[3445,365,190,18],
   [3950,362,185,18],[4470,380,190,18],[5950,365,185,18],
   [7450,370,190,18],[1008,284,112,18],[2440,310,190,18],
   [4013,278,112,18],[1845,355,80,18],[2180,305,105,18],
   [5415,315,100,18],[5075,355,115,18],[8320,310,175,18],
   [8285,380,105,18]];
  const daisyRunExportMeta=[
   {leftY:402,rightY:402,invisible:false},
   {leftY:374,rightY:374,invisible:false},
   {leftY:392,rightY:392,invisible:false},
   {leftY:380,rightY:380,invisible:false},
   {leftY:368,rightY:368,invisible:false},
   {leftY:365,rightY:365,invisible:false},
   {leftY:362,rightY:362,invisible:false},
   {leftY:380,rightY:380,invisible:false},
   {leftY:365,rightY:365,invisible:false},
   {leftY:370,rightY:370,invisible:false},
   {leftY:284,rightY:284,invisible:false},
   {leftY:313,rightY:310,invisible:false},
   {leftY:278,rightY:278,invisible:false},
   {leftY:355,rightY:365,invisible:true},
   {leftY:305,rightY:305,invisible:true},
   {leftY:320,rightY:315,invisible:true},
   {leftY:360,rightY:355,invisible:true},
   {leftY:310,rightY:310,invisible:true},
   {leftY:380,rightY:380,invisible:true}
  ];
  platforms.slice(1).forEach((p,i)=>{const m=editorMeta(p,'base-'+(i+1)),v=daisyRunExportMeta[i];m.leftY=v.leftY;m.rightY=v.rightY;m.invisible=v.invisible;});
  gems=[];enemies=[];decor=[];tinyWasps=[];
  // Keep the previously requested coin rule: three on wide (150px+) and two on narrow platforms.
  for(let i=1;i<platforms.length;i++){
   const [x,y,w]=platforms[i],m=editorPlatformMeta.get(platforms[i]),count=w>=150?3:2;
   for(let n=0;n<count;n++){
    const t=count===3?(n+1)/4:(n+1)/3,coinX=x+w*t;
    const surfaceY=m.leftY+(m.rightY-m.leftY)*t;
    gems.push({x:coinX,y:surfaceY-34,taken:false});
   }
  }
  const hedgehogPairs=[760,1760,2760,3820,4880,5860];
  hedgehogPairs.forEach((x,i)=>{
   const direction=i%2?-52:52;
   for(let n=0;n<2;n++)enemies.push({type:'hedgehog',x:x+n*64,y:GROUND-3,min:x-55,max:x+126,v:direction,alive:true,phase:i*.8+n*.25});
  });
  // Each wasp loops around a raised platform from time to time rather than
  // filling the whole sky with flying hazards.
  [[1315,350,58,25],[3225,352,62,27],[5215,350,58,25]].forEach((p,i)=>
   enemies.push({type:'wasp',x:p[0],y:p[1],cx:p[0],cy:p[1],r:p[2],a:p[3],phase:i*1.9,alive:true})
  );
  goal={x:len-150,y:GROUND-142};placeFirepowerPickups(index,len);camera=0;cameraY=0;score=0;bullets.length=0;
  scoreEl.textContent='0 / '+(gems.reduce((total,coin)=>total+(coin.value||1),0)+(level===26?10:0));
  document.querySelector('#world-label').textContent='01 — MEADOW';document.querySelector('#level-label').textContent='1-2';document.querySelector('#level-name').textContent='Daisy Run';return;
 }
 // World 1-3: repeat the uploaded panorama exactly twice to create a
 // longer continuous meadow route with flat ground and separate raised ledges.
 if(index===2){
  // World 1-3 – Old Mill Crossing: exact platform layout from the user's export.
  // Keep the ground floor and all non-platform gameplay elements unchanged.
  platforms=[[0,GROUND,len,90],
   [500,375,180,18],
   [950,374,180,18],
   [2445,370,190,18],
   [2950,368,180,18],
   [3450,365,190,18],
   [3950,362,185,18],
   [4445,370,190,18],
   [5950,365,185,18],
   [6445,360,190,18],
   [6950,360,180,18],
   [7455,365,190,18],
   [1008,284,112,18],
   [2470,280,112,18],
   [4013,278,112,18],
   [7008,280,112,18],
   [1800,380,100,18],
   [1685,385,65,18],
   [1840,310,180,18],
   [4925,385,70,18],
   [5045,380,105,18],
   [5075,310,190,18],
   [8325,310,175,18],
   [8285,375,105,18],
   [8170,385,65,18]];
  const oldMillExportMeta=[
   {leftY:375,rightY:375,invisible:false},
   {leftY:374,rightY:374,invisible:false},
   {leftY:370,rightY:370,invisible:false},
   {leftY:368,rightY:368,invisible:false},
   {leftY:365,rightY:365,invisible:false},
   {leftY:362,rightY:362,invisible:false},
   {leftY:370,rightY:370,invisible:false},
   {leftY:365,rightY:365,invisible:false},
   {leftY:360,rightY:360,invisible:false},
   {leftY:360,rightY:360,invisible:false},
   {leftY:365,rightY:365,invisible:false},
   {leftY:284,rightY:284,invisible:false},
   {leftY:280,rightY:280,invisible:false},
   {leftY:278,rightY:278,invisible:false},
   {leftY:280,rightY:280,invisible:false},
   {leftY:385,rightY:380,invisible:true},
   {leftY:390,rightY:385,invisible:true},
   {leftY:310,rightY:310,invisible:true},
   {leftY:390,rightY:385,invisible:true},
   {leftY:380,rightY:380,invisible:true},
   {leftY:310,rightY:310,invisible:true},
   {leftY:315,rightY:310,invisible:true},
   {leftY:375,rightY:375,invisible:true},
   {leftY:390,rightY:385,invisible:true}
  ];
  platforms.slice(1).forEach((p,i)=>{const m=editorMeta(p,'base-'+(i+1)),v=oldMillExportMeta[i];m.leftY=v.leftY;m.rightY=v.rightY;m.invisible=v.invisible;});
  gems=[];enemies=[];decor=[];tinyWasps=[];
  // Three coins on large platforms (150px+) and two on smaller platforms.
  // Coin heights follow each platform's interpolated surface, including slopes.
  for(let i=1;i<platforms.length;i++){
   const [x,y,w]=platforms[i],m=editorPlatformMeta.get(platforms[i]),count=w>=150?3:2;
   for(let n=0;n<count;n++){
    const t=count===3?(n+1)/4:(n+1)/3,coinX=x+w*t;
    const surfaceY=m.leftY+(m.rightY-m.leftY)*t;
    gems.push({x:coinX,y:surfaceY-34,taken:false});
   }
  }
  const hedgehogXs=[830,1630,2450,3270,4100,4930,5760,6600,7420,8100];
  hedgehogXs.forEach((x,i)=>enemies.push({type:'hedgehog',x,y:GROUND-3,min:x-105,max:x+105,v:i%2?-48:48,alive:true,phase:i*.63}));
  [[1250,320,72,32],[2850,315,82,38],[4550,325,78,35],[6250,315,85,38],[7750,320,75,34]].forEach((p,i)=>
   enemies.push({type:'wasp',x:p[0],y:p[1],cx:p[0],cy:p[1],r:p[2],a:p[3],phase:i*1.55,alive:true})
  );
  goal={x:len-150,y:GROUND-142};placeFirepowerPickups(index,len);camera=0;cameraY=0;score=0;bullets.length=0;
  scoreEl.textContent='0 / '+(gems.reduce((total,coin)=>total+(coin.value||1),0)+(level===26?10:0));
  document.querySelector('#world-label').textContent='01 — MEADOW';document.querySelector('#level-label').textContent='1-3';document.querySelector('#level-name').textContent='Old Mill Crossing';return;
 }
 if(index===3){
  // World 1-4 – The Wasp Queen: exact platform layout from the user's export.
  // Preserve the ground floor and all existing non-platform gameplay elements.
  platforms=[[0,GROUND,len,90],
   [900,378,180,18],
   [1355,360,190,18],
   [4400,360,180,18],
   [958,288,112,18],
   [325,365,310,18],
   [1885,355,50,18],
   [2630,320,230,18],
   [2525,385,130,18],
   [2885,385,90,18],
   [3575,355,280,18],
   [5120,360,50,18],
   [5745,385,155,18],
   [5880,315,230,18],
   [6110,385,100,18],
   [6805,365,295,18],
   [7495,360,140,18]];
  const waspQueenExportMeta=[
   {leftY:378,rightY:378,invisible:false},
   {leftY:360,rightY:360,invisible:false},
   {leftY:360,rightY:360,invisible:false},
   {leftY:288,rightY:288,invisible:false},
   {leftY:365,rightY:365,invisible:true},
   {leftY:360,rightY:355,invisible:true},
   {leftY:320,rightY:320,invisible:true},
   {leftY:385,rightY:390,invisible:true},
   {leftY:390,rightY:385,invisible:true},
   {leftY:355,rightY:355,invisible:true},
   {leftY:360,rightY:360,invisible:true},
   {leftY:385,rightY:390,invisible:true},
   {leftY:315,rightY:315,invisible:true},
   {leftY:385,rightY:385,invisible:true},
   {leftY:365,rightY:365,invisible:true},
   {leftY:360,rightY:360,invisible:false}
  ];
  platforms.slice(1).forEach((p,i)=>{const m=editorMeta(p,'base-'+(i+1)),v=waspQueenExportMeta[i];m.leftY=v.leftY;m.rightY=v.rightY;m.invisible=v.invisible;});
  gems=[];enemies=[];decor=[];tinyWasps=[];
  // Three coins on large platforms (150px+) and two on smaller platforms.
  // Coin heights follow each platform's interpolated surface, including slopes.
  for(let i=1;i<platforms.length;i++){
   const [x,y,w]=platforms[i],m=editorPlatformMeta.get(platforms[i]),count=w>=150?3:2;
   for(let n=0;n<count;n++){
    const t=count===3?(n+1)/4:(n+1)/3,coinX=x+w*t;
    const surfaceY=m.leftY+(m.rightY-m.leftY)*t;
    gems.push({x:coinX,y:surfaceY-34,taken:false});
   }
  }
  const hedgehogXs=[720,1320,1940,2560,3180,3800,4420,5040,5660,6280,6860];
  hedgehogXs.forEach((x,i)=>enemies.push({type:'hedgehog',x,y:GROUND-3,min:x-90,max:x+90,v:i%2?-58:58,alive:true,phase:i*.57}));
  [[1080,300,78,34],[1850,280,86,40],[2580,305,82,36],[3330,275,90,42],[4100,300,84,38],[4880,278,92,42],[5600,300,86,38],[6320,278,90,42],[6900,305,80,36]].forEach((p,i)=>
   enemies.push({type:'wasp',x:p[0],y:p[1],cx:p[0],cy:p[1],r:p[2],a:p[3],phase:i*1.27,alive:true})
  );
  const bossX=len-430;
  enemies.push({type:'bossWasp',x:bossX,y:350,cx:bossX,cy:350,r:58,a:25,phase:0,hp:12,maxHp:12,alive:true,attackState:'patrol',attackClock:0,attackTimer:0,tilt:0});
  goal={x:len-120,y:GROUND-142};placeFirepowerPickups(index,len);camera=0;cameraY=0;score=0;bullets.length=0;
  scoreEl.textContent='0 / '+(gems.reduce((total,coin)=>total+(coin.value||1),0)+(level===26?10:0));
  document.querySelector('#world-label').textContent='01 — MEADOW';document.querySelector('#level-label').textContent='1-4';document.querySelector('#level-name').textContent='The Wasp Queen';return;
 }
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
 let x=560,segment=0,previousY=info.world===1?FROST_GROUND:GROUND;
 while(x<len-560){
  const wave=Math.sin((segment+info.stage*.7)*1.17);
  const gap=p.gap+gapExtra+((segment*17+info.stage*11)%25);
  const width=Math.max(145,p.width-widthLoss+((segment*43+info.world*19)%95));
  let y=Math.round(p.base+wave*p.amp+((segment*13+info.stage*7)%19)-9);
  y=Math.max(330,Math.min(445,y));
  // Meadows use rolling, forgiving ground; the desert switches to broken ruin terraces.
  if(info.world===0)y=Math.max(390,Math.min(445,y));
  if(info.world===1)y=FROST_GROUND;
  // Later stages introduce more abrupt but still jumpable height changes.
  const maxStep= difficulty<4?42: difficulty<12?62:78;
  y=Math.max(previousY-maxStep,Math.min(previousY+maxStep,y));
  x+=gap;
  if(info.world!==1)platforms.push([x,y,width,GROUND-y+90]);
  const ledgeChance=p.ledge+difficulty*.006;
  if(info.world!==1&&((segment+info.world)%4)/4<ledgeChance){
   const lift=info.world===1?112:88;
   platforms.push([x+Math.max(18,width*.18),Math.max(285,y-lift-(info.stage*5)),Math.max(76,Math.min(112,width*.48)),18]);
  }
  if(info.world!==1&&difficulty>=5&&segment%3===1)platforms.push([x+width*.58,Math.max(292,y-72-difficulty*.45),Math.max(78,Math.min(108,width*.38)),18]);
  if(difficulty>=13&&segment%4===2)platforms.push([x+width*.34,Math.max(275,y-132),84,16]);
  gems.push({x:x+width*.28,y:info.world>=2?GROUND-48:y-48,taken:false},{x:x+width*.72,y:info.world>=2?GROUND-48:y-48,taken:false});
  const enemyEvery=Math.max(1,Math.round(4-p.enemy*2-difficulty*.035));
  // World 2 has a guaranteed, deliberate snow-enemy roster; never fall back to the old generic critters.
  if(info.world!==1&&(segment%enemyEvery===0||difficulty>=12&&segment%3===1)){
   const speed=58+ difficulty*3.1;
   if(info.world===1){const kind=['snowmanWalker','penguin','snowmanThrower'][(Math.floor(segment/2)+info.stage)%3];enemies.push({type:kind,x:x+width*.52,y:(info.world===1?FROST_GROUND:GROUND)-3,min:x+22,max:x+width-22,v:kind==='snowmanThrower'?0:kind==='penguin'?-speed*.55:speed*.55,throwCooldown:1.5+segment%3*.35,phase:segment*.7,alive:true});}else enemies.push({x:x+width*.52,y:info.world>=2?GROUND-3:y-7,min:x+22,max:x+width-22,v:speed,alive:true});
  }
  decor.push({x:x+width*.18,y,kind:(segment+info.stage+info.world)%4});
  // Desert ruins get isolated pillars and short stepping-stones; meadow gets wider turf shelves.
  // World 2 stepping surfaces are generated from the panorama's visible ice blocks.
  if(info.world===0&&segment%3===2)platforms.push([x+width*.42,Math.max(340,y-76),Math.min(105,width*.42),18]);
  previousY=y;x+=width;segment++;
 }
 if(info.world===1){
  platforms=[[0,FROST_GROUND,len,90]];
  gems=[]; // World 2 coins come only from the fixed ice-block layout below.
  addFrostIcePlatforms(info.stage,len);
  // World 2.2 — Glacier Pass: use the exact platform layout from the supplied editor export.
  if(index===5){
   const glacierPassPlatforms=[
    {x:264,y:353,width:187,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:590,y:353,width:187,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:1350,y:353,width:187,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:1682,y:353,width:187,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:2835,y:353,width:129,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:3504,y:353,width:187,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:3830,y:353,width:187,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:4590,y:353,width:187,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:4922,y:353,width:187,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:6075,y:355,width:129,height:12,leftHeight:355,rightHeight:355,invisible:false},
    {x:6744,y:353,width:187,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:7070,y:353,width:187,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:7830,y:353,width:187,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:8162,y:353,width:187,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:9315,y:353,width:129,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:1175,y:430,width:80,height:18,leftHeight:430,rightHeight:430,invisible:true},
    {x:6235,y:410,width:60,height:18,leftHeight:410,rightHeight:415,invisible:true},
    {x:5830,y:425,width:125,height:18,leftHeight:425,rightHeight:425,invisible:true},
    {x:6115,y:210,width:150,height:18,leftHeight:210,rightHeight:210,invisible:false},
    {x:5935,y:295,width:190,height:18,leftHeight:295,rightHeight:295,invisible:false},
    {x:5340,y:415,width:65,height:18,leftHeight:415,rightHeight:415,invisible:true},
    {x:4425,y:425,width:70,height:18,leftHeight:425,rightHeight:425,invisible:true},
    {x:4025,y:405,width:50,height:18,leftHeight:405,rightHeight:405,invisible:true},
    {x:2995,y:415,width:55,height:18,leftHeight:415,rightHeight:415,invisible:true},
    {x:2590,y:420,width:120,height:18,leftHeight:420,rightHeight:420,invisible:true},
    {x:2100,y:420,width:65,height:18,leftHeight:420,rightHeight:420,invisible:true},
    {x:780,y:410,width:55,height:18,leftHeight:410,rightHeight:410,invisible:true}
   ];
   platforms=[[0,FROST_GROUND,len,90]];
   frostPlatforms=[];
   gems=[];
   glacierPassPlatforms.forEach((v,i)=>{
    const ref=[v.x,v.y,v.width,v.height];
    platforms.push(ref);
    const meta=editorMeta(ref,'base-'+(i+1));
    meta.leftY=v.leftHeight;meta.rightY=v.rightHeight;meta.invisible=v.invisible;
    if(!v.invisible){
     frostPlatforms.push({x:v.x,y:v.y,w:v.width,h:42*H/416,sprite:ice2PlatformSprite});
     gems.push({x:v.x+v.width/2,y:Math.min(v.leftHeight,v.rightHeight)-24,taken:false});
    }
   });
  }
  // World 2.3 — Frozen Ruins: apply the supplied platform-editor layout.
  if(index===6){
   const frozenRuinsPlatforms=[
    {x:242,y:310,width:187,height:12,leftHeight:310,rightHeight:310,invisible:false},
    {x:241,y:410,width:129,height:12,leftHeight:410,rightHeight:410,invisible:false},
    {x:710,y:310,width:242,height:12,leftHeight:310,rightHeight:310,invisible:false},
    {x:1427,y:353,width:129,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:2378,y:310,width:187,height:12,leftHeight:310,rightHeight:310,invisible:false},
    {x:2432,y:410,width:129,height:12,leftHeight:410,rightHeight:410,invisible:false},
    {x:3482,y:310,width:187,height:12,leftHeight:310,rightHeight:310,invisible:false},
    {x:3481,y:410,width:129,height:12,leftHeight:410,rightHeight:410,invisible:false},
    {x:3950,y:310,width:242,height:12,leftHeight:310,rightHeight:310,invisible:false},
    {x:4667,y:353,width:129,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:5618,y:310,width:187,height:12,leftHeight:310,rightHeight:310,invisible:false},
    {x:5672,y:410,width:129,height:12,leftHeight:410,rightHeight:410,invisible:false},
    {x:6722,y:310,width:187,height:12,leftHeight:310,rightHeight:310,invisible:false},
    {x:6721,y:410,width:129,height:12,leftHeight:410,rightHeight:410,invisible:false},
    {x:7190,y:310,width:242,height:12,leftHeight:310,rightHeight:310,invisible:false},
    {x:7907,y:353,width:129,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:8858,y:310,width:187,height:12,leftHeight:310,rightHeight:310,invisible:false},
    {x:8912,y:410,width:129,height:12,leftHeight:410,rightHeight:410,invisible:false},
    {x:4460,y:410,width:60,height:18,leftHeight:410,rightHeight:411,invisible:true},
    {x:5405,y:415,width:60,height:18,leftHeight:415,rightHeight:416,invisible:true},
    {x:2165,y:410,width:60,height:18,leftHeight:410,rightHeight:411,invisible:true},
    {x:1220,y:415,width:50,height:18,leftHeight:415,rightHeight:416,invisible:true},
    {x:740,y:410,width:190,height:18,leftHeight:410,rightHeight:410,invisible:false},
    {x:4035,y:420,width:150,height:18,leftHeight:420,rightHeight:420,invisible:false}
   ];
   platforms=[[0,FROST_GROUND,len,90]];
   frostPlatforms=[];
   gems=[];
   frozenRuinsPlatforms.forEach((v,i)=>{
    const ref=[v.x,v.y,v.width,v.height];
    platforms.push(ref);
    const meta=editorMeta(ref,'base-'+(i+1));
    meta.leftY=v.leftHeight;meta.rightY=v.rightHeight;meta.invisible=v.invisible;
    if(!v.invisible){
     frostPlatforms.push({x:v.x,y:v.y,w:v.width,h:42*H/416,sprite:ice2PlatformSprite});
     gems.push({x:v.x+v.width/2,y:Math.min(v.leftHeight,v.rightHeight)-24,taken:false});
    }
   });
  }
  // World 2.4 — Icebound Gate: apply the supplied platform-editor layout.
  if(index===7){
   const iceboundGatePlatforms=[
    {x:600,y:353,width:129,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:1381,y:299,width:187,height:12,leftHeight:299,rightHeight:299,invisible:false},
    {x:2425,y:353,width:187,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:2811,y:353,width:129,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:3840,y:353,width:129,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:4621,y:299,width:187,height:12,leftHeight:299,rightHeight:299,invisible:false},
    {x:5665,y:353,width:187,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:6051,y:353,width:129,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:7861,y:299,width:187,height:12,leftHeight:299,rightHeight:299,invisible:false},
    {x:8905,y:353,width:187,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:9291,y:353,width:129,height:12,leftHeight:353,rightHeight:353,invisible:false},
    {x:225,y:310,width:55,height:18,leftHeight:325,rightHeight:310,invisible:true},
    {x:280,y:310,width:55,height:18,leftHeight:310,rightHeight:325,invisible:true},
    {x:320,y:370,width:45,height:18,leftHeight:370,rightHeight:370,invisible:true},
    {x:440,y:415,width:75,height:18,leftHeight:415,rightHeight:415,invisible:true},
    {x:1735,y:415,width:55,height:18,leftHeight:415,rightHeight:420,invisible:true},
    {x:1850,y:365,width:55,height:18,leftHeight:375,rightHeight:365,invisible:true},
    {x:1895,y:305,width:60,height:18,leftHeight:330,rightHeight:305,invisible:true},
    {x:1955,y:305,width:56,height:18,leftHeight:305,rightHeight:319,invisible:true},
    {x:3560,y:370,width:45,height:18,leftHeight:370,rightHeight:370,invisible:true},
    {x:3520,y:310,width:36,height:18,leftHeight:310,rightHeight:325,invisible:true},
    {x:3465,y:310,width:55,height:18,leftHeight:319,rightHeight:310,invisible:true},
    {x:3675,y:410,width:80,height:18,leftHeight:410,rightHeight:415,invisible:true},
    {x:5195,y:310,width:55,height:18,leftHeight:310,rightHeight:325,invisible:true},
    {x:5145,y:310,width:50,height:18,leftHeight:324,rightHeight:310,invisible:true},
    {x:4955,y:415,width:70,height:18,leftHeight:415,rightHeight:420,invisible:true},
    {x:5095,y:370,width:40,height:18,leftHeight:375,rightHeight:370,invisible:true},
    {x:6715,y:320,width:90,height:18,leftHeight:325,rightHeight:320,invisible:true},
    {x:6805,y:370,width:40,height:18,leftHeight:370,rightHeight:376,invisible:true},
    {x:6920,y:420,width:85,height:18,leftHeight:420,rightHeight:420,invisible:true}
   ];
   platforms=[[0,FROST_GROUND,len,90]];
   frostPlatforms=[];
   gems=[];
   iceboundGatePlatforms.forEach((v,i)=>{
    const ref=[v.x,v.y,v.width,v.height];
    platforms.push(ref);
    const m=editorMeta(ref,'base-'+(i+1));
    m.leftY=v.leftHeight;
    m.rightY=v.rightHeight;
    m.invisible=v.invisible;
    if(!v.invisible){
     frostPlatforms.push({x:v.x,y:v.y,w:v.width,h:42*H/416,sprite:ice2PlatformSprite});
     gems.push({x:v.x+v.width/2,y:Math.min(v.leftHeight,v.rightHeight)-24,got:false});
    }
   });
  }
  // Four walking snowmen patrol separate sections of the snow floor.
  // Each turns around at its own pair of bounds instead of roaming the full stage.
  for(let n=0;n<4;n++){
   const x=Math.round(len*(n+1)/5),range=118;
   enemies.push({type:'snowmanWalker',x,y:FROST_GROUND,min:Math.max(140,x-range),max:Math.min(len-140,x+range),v:n%2===0?48:-48,phase:n*.9,alive:true});
  }
  // Two snowball throwers stand on separate raised ice platforms in each stage.
  // Choose existing main blocks (not the small stepping stones) and anchor
  // their feet to the exact platform top/collision height.
  const throwerPlatforms=frostPlatforms.filter(p=>!p.step&&p.x>500&&p.x<len-500).sort((a,b)=>a.x-b.x);
  [0.28,0.72].forEach((fraction,n)=>{
   if(!throwerPlatforms.length)return;
   const targetX=len*fraction;
   const platform=throwerPlatforms.reduce((best,p)=>Math.abs((p.x+p.w/2)-targetX)<Math.abs((best.x+best.w/2)-targetX)?p:best,throwerPlatforms[0]);
   if(enemies.some(e=>e.type==='snowmanThrower'&&Math.abs(e.x-(platform.x+platform.w/2))<80))return;
   enemies.push({type:'snowmanThrower',x:platform.x+platform.w/2,y:platform.y,throwCooldown:1.25+n*.8,phase:n*1.4,alive:true});
  });
  // Four penguins per Frostbound stage continue walking right-to-left.
  for(let n=0;n<4;n++){
   const x=Math.round(len*(n+1)/5+180);
   enemies.push({type:'penguin',x,y:FROST_GROUND,v:-86,phase:n*1.3,alive:true});
  }
  // Four owls wait off-screen and launch right-to-left when BAZ enters their scene.
  for(let n=0;n<4;n++){const x=Math.round(len*(n+1)/5),y=205+(n%2)*48;enemies.push({type:'snowOwl',x,y,baseY:y,state:'waiting',vx:-360,phase:n*.8,diveOnPass:n%2===0,alive:true});}
  // Icebound Gate finale: either 50 successful shots OR three clean top-down stomps defeat the Frost King;
  // three top-down stomps defeat the roaming boss and release the finish gate.
  if(index===7){const arenaLeft=len-VIEW_W,bossHomeX=len-105,bossMin=arenaLeft+100;enemies.push({type:'frostBoss',x:bossHomeX,homeX:bossHomeX,y:FROST_GROUND,minX:bossMin,maxX:bossHomeX,v:0,phase:'shoot',shotsLeft:50,maxShots:50,stompHits:0,stompAnim:0,stompReady:true,defeated:false,attackState:'waiting',attackTimer:0,slideFrom:bossHomeX,slideTo:bossHomeX,slideDuration:1.55,prevX:bossHomeX,face:-1,fightStarted:false,alive:true});}
 }else{platforms.push([len-470,GROUND,470,90]);for(let j=0;j<3;j++)platforms.push([len-620+j*112,GROUND-72-(j%2)*38,92,18]);}
 // World 3 is an empty test level: discard all generic procedural hazards,
 // raised platforms, pickups, gems, and decorative props after generation.
 if(info.world===2){
  platforms=[[0,GROUND,len,90]];
  enemies.length=0;
  powerups.length=0;
  gems.length=0;
  decor.length=0;
 }
 if(info.world>2)platforms=[[0,GROUND,len,90]];
  // World 6 has a cloud-platform route in every stage. Only 6.1 keeps its ground runway.
  if(info.world===5){
   const keepGround=info.stage===0,firstX=keepGround?390:300;
   world6PlatformStates=[];
   if(info.stage===1){
    // World 6.2 is a single-screen-wide, eight-screen vertical climb.
    len=VIEW_W;levels[index].length=VIEW_W;
    platforms=[[0,420,440,18]]; // Wide starter platform safely supports Baz's x=260 spawn before the climb begins.
    for(let n=0;n<120;n++){
     // Alternate narrow, randomly placed ledges with half-screen sliding bridges.
     // Preserve the established vertical spacing while making horizontal progress
     // depend on riding a bridge and timing the next jump.
     const moving=n%2===1,pw=moving?320:145;
     const randomX=30+((Math.sin((n+1)*127.1)*43758.5453)%1+1)%1*(VIEW_W-pw-60);
     const px=n===0?140:(moving?(VIEW_W-pw)/2:randomX);
     const py=360-n*106;
     platforms.push([px,py,pw,18]);
     const travel=(VIEW_W-pw)/2;
     world6PlatformStates.push({index:platforms.length-1,moving,originX:moving?travel:px,phase:n*.83-(moving?Math.PI/2:0),speed:0.55+((n*7)%9)*0.05,amplitude:moving?travel:0,crumble:n%4===2,vanishAt:null,hiddenUntil:0});
    }
    // Final exit: a fixed cloud platform, one normal jump above the last climb step, with the flag planted on it.
    const finalPlatformX=VIEW_W-260;
    platforms.push([finalPlatformX,-12360,260,18]);
    world6PlatformStates.push({index:platforms.length-1,moving:false,originX:finalPlatformX,phase:0,amplitude:0,crumble:false,vanishAt:null,hiddenUntil:0});
   }else if(info.stage===3){
    // World 6.4: Baz starts on one platform at the top; the flag is at the bottom.
    // No intermediate platforms are present in this level.
    len=VIEW_W;levels[index].length=VIEW_W;
    platforms=[[0,-12360,VIEW_W-170,18]];
    world6PlatformStates=[];
   }else{
    platforms=info.stage===0?[[0,420,245,18]]:[[0,420,245,18]];
    for(let n=0,px=firstX;px<len-560;n++,px+=360){
     const wave=Math.sin((n+info.stage*.9)*1.17),offset=((n*19+info.stage*23)%17)-8;
     const py=Math.max(-1230,Math.min(414,382-n*78-Math.floor(n/3)*75+wave*10+offset)),pw=190+(n%3)*8;
     platforms.push([px,py,pw,18]);
    }
    platforms.push([len-470,-1230,470,18]);
   }
   if(info.stage===0){
    // Fixed World 6.1 platform layout imported from the editor export (Level 21).
    platforms=[
     [0,420,245,18],[390,374,190,18],[750,307,198,18],[1110,229,206,18],
     [1470,67,190,18],[2190,-85,206,18],[2550,-225,190,18],[2910,-299,198,18],
     [3270,-383,206,18],[3630,-561,190,18],[3990,-636,198,18],[4350,-701,206,18],
     [4710,-845,190,18],[5070,-926,198,18],[5430,-1013,206,18],[5430,-1100,190,18],[5790,-1168,190,18],
     
     [6150,-1230,198,18],[6380,-1230,470,18]
    ];
    len=6850;levels[index].length=len;
   }
   gems=[];
   // Put collectible coins along the whole ascent, on alternating ledges and
   // in the gaps between them, rather than concentrating them near the start.
   platforms.forEach(([px,py,pw],n)=>{
    if(n>0&&n<platforms.length-1)gems.push({x:px+pw/2,y:py-46,taken:false});
    if(n>0&&n<platforms.length-2){
     const next=platforms[n+1],gapX=px+pw+(next[0]-px-pw)/2;
     gems.push({x:gapX,y:(py+next[1])/2-42,taken:false});
    }
   });
   const firstCloud=platforms.find(p=>p[0]>=firstX)||platforms[0];
   // World 6.1 has a full sky flock as well as stompable crows in
   // genuinely unreachable platform gaps. Small birds stay in the background;
   // larger birds cross the route in both directions as hazards.
   if(info.stage===0){
    const firstHazardX=firstX+3*360+150;
    const largeCrows=Array.from({length:12},(_,n)=>{
     const baseY=65-n*92;
     const x=firstHazardX+n*365;
     return {type:'w6Crow',x,y:baseY,baseY,vx:n%2===0?105:-105,phase:n*1.17,alive:true,hazard:true,size:104+(n%3)*12};
    });
    const smallCrows=Array.from({length:18},(_,n)=>{
     const baseY=35-n*55;
     const x=firstX+180+n*285;
     return {type:'w6Crow',x,y:baseY,baseY,vx:n%2===0?-34:34,phase:n*1.53,alive:true,hazard:false,size:42+(n%3)*7};
    });
    world6Crows=[...largeCrows,...smallCrows];
    powerups=[];
   }else{
    const crowCount=10;
    const largeCrows=Array.from({length:crowCount},(_,n)=>{
     const baseY=-620-n*920;
     const x=len*(n+1)/(crowCount+1);
     return {type:'w6Crow',x,y:baseY,baseY,vx:n%2===0?88:-88,phase:n*1.37+info.stage*.6,alive:true,hazard:true,size:(114+(n%3)*12)*(info.stage===3?1.82:1)};
    });
    const smallCrowCount=8;
    const smallCrows=Array.from({length:smallCrowCount},(_,n)=>{
     const baseY=-760-n*1080;
     const x=len*(n+1)/(smallCrowCount+1)+((n%2)*140);
     return {type:'w6Crow',x,y:baseY,baseY,vx:n%2===0?15:-15,phase:n*1.91+info.stage*.9,alive:true,hazard:false,size:57+(n%3)*6};
    });
    world6Crows=[...largeCrows,...smallCrows];
   }
   if(info.stage===2){
    // World 6.3 starts with one wide platform. Baz and the Trip Balloon begin together.
    // The balloon's centre is 60 pixels to the right of Baz's centre.
    platforms=[[0,420,490,18],[len-900,420,900+VIEW_W,18]];
    world6PlatformStates=[];
    gems=[];
    world6TripBalloon={x:420,y:420,platformY:420,startY:420,topY:420-H*2,frame:0,mode:'idle',animationTime:0,vy:0};
    // Scatter coins across the full flight area using a seeded pattern.
    // The independent x/y positions avoid rows, columns, and straight lines.
    gems=[];
    const scatterCoins=(count,green,phase)=>{
     let seed=2463534242+phase*1013904223;
     const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
     for(let n=0;n<count;n++){
      const x=520+random()*(len-1040);
      const y=390-random()*960;
      gems.push({x,y,taken:false,green,value:1});
     }
    };
    scatterCoins(10,true,1);
    scatterCoins(200,false,3);
    // Twenty-two crows cross the balloon route from right to left.
    // Seeded independent positions create irregular, staggered formations.
    let crowSeed=0x63c0ffee;
    const crowRandom=()=>{crowSeed=(Math.imul(crowSeed,1664525)+1013904223)>>>0;return crowSeed/4294967296;};
    const balloonCrows=Array.from({length:28},(_,n)=>{
     const x=900+crowRandom()*Math.max(400,len-1100);
     const baseY=360-crowRandom()*(H*2+120);
     return {x,y:baseY,baseY,vx:-(105+crowRandom()*85),phase:crowRandom()*Math.PI*2,alive:true,hazard:true,size:82+crowRandom()*28,balloonHazard:true};
    });
    world6Crows.push(...balloonCrows);
   }
   if(info.stage===3){
    // World 6.4: a long descending coin stream and fifty active crow hazards.
    // Coins span the full drop so Baz can keep collecting as the camera follows.
    gems=[];
    const dropTop=-12280,dropBottom=330,coinCount=180;
    for(let n=0;n<coinCount;n++){
     const t=n/(coinCount-1);
     const phase=(n%24)/23;
     const zigzag=phase<.5?phase*2:(1-phase)*2;
     const x=145+zigzag*550;
     const y=dropTop+t*(dropBottom-dropTop);
     gems.push({x,y,taken:false,green:false,value:1});
    }
    let dropCrowSeed=0x64c0ffee;
    const dropCrowRandom=()=>{dropCrowSeed=(Math.imul(dropCrowSeed,1664525)+1013904223)>>>0;return dropCrowSeed/4294967296;};
    world6Crows=Array.from({length:50},(_,n)=>{
     const baseY=-12100+dropCrowRandom()*12350;
     const x=70+dropCrowRandom()*(VIEW_W-140);
     const direction=n%2===0?1:-1;
     return {x,y:baseY,baseY,vx:direction*(55+dropCrowRandom()*65),phase:dropCrowRandom()*Math.PI*2,alive:true,hazard:true,size:76+dropCrowRandom()*24,balloonHazard:false};
    });
   }
  }
 // World 6.1 only: add a patrolling, stompable crow in each gap that a
 // normal jump cannot clear directly but can cross as two shorter jumps.
 if(index===20){
  const jumpSpeed=610,gravity=1550,horizontalSpeed=235;
  const jumpReach=(rise)=>{
   const d=jumpSpeed*jumpSpeed-2*gravity*rise;
   return d<=0?0:horizontalSpeed*(jumpSpeed+Math.sqrt(d))/gravity;
  };
  for(let n=0;n<platforms.length-1;n++){
   const from=platforms[n],to=platforms[n+1];
   const gapStart=from[0]+from[2],gapEnd=to[0],gap=gapEnd-gapStart,rise=from[1]-to[1];
   if(gap<=0||gap<=jumpReach(rise)*.88)continue;
   if(gap/2>jumpReach(rise/2)*.88)continue;
   const surfaceY=(from[1]+to[1])/2,inset=Math.min(58,gap/2);
   world61CrowBridges.push({
    type:'w6BridgeCrow',x:(gapStart+gapEnd)/2,surfaceY,y:surfaceY+22,
    minX:gapStart+inset,maxX:gapEnd-inset,
    vx:(n%2===0?1:-1)*(68+(n%3)*9),phase:n*.91,
    w:112,h:78,size:112,alive:true
   });
  }
  powerups=[];
 }
 // Fixed World 6.1 sprite layout imported from the latest sprite editor export (Level 21).
 if(index===20){
  const savedWorld61Sprites=[
   [4882.344499999974,65,1,0],
   [5772.949999999947,-27,1,0],
   [5611.432999999995,-119,1,0],
   [6503.71849999998,-211,1,0],
   [6342.2540000000245,-303,1,0],
   [184.1359999999897,-395,1,0],
   [20.917999999999886,-487,1,0],
   [913.1509999999731,-579,1,0],
   [751.6549999999977,-671,1,0],
   [1643.940500000135,-763,1,0],
   [1480.6490000000063,-855,1,0],
   [2373.1865000001835,-947,1,0],
   [4280.812999999415,35,1,0],
   [4194.296399999876,-20,1,0],
   [4851.268399999543,-75,1,0],
   [4764.296400000002,-130,1,0],
   [5420.76499999966,-185,1,0],
   [5334.296400000122,-240,1,0],
   [5990.795399999787,-295,1,0],
   [5904.296400000262,-350,1,0],
   [6560.798599999921,-405,1,0],
   [6474.296400000444,-460,1,0],
   [80.7036000001538,-515,1,0],
   [-6.153199999999854,-570,1,0],
   [650.7036000002065,-625,1,0],
   [563.8159999999925,-680,1,0],
   [1220.7036000000287,-735,1,0],
   [1133.849799999981,-790,1,0],
   [1790.703599999929,-845,1,0],
   [1703.9448000000248,-900,1,0],
   [372.6872931640628,271.3756694283394,0,-91.22808356034125],
   [1041.71062419819,291.5118664277105,0,1.3157894736842195],
   [1397.6120000000014,170.2916734679858,0,0],
   [1730.817268421053,49.51776136218797,1,1.3157894736842266],
   [2088.4423442228617,-27.218998028428246,1,0.8771996749074731],
   [2469.7607000000003,-133.23915886078498,1,0],
   [2838.130100000004,-239.91996370844458,1,0],
   [3209.2068,-318.9559616023711,1,0],
   [3556.2392999999997,-450.1441561384548,1,0],
   [3891.869899999996,-576.2777373925378,1,0],
   [4248.793199999999,-646.3149902334649,1,0],
   [4629.760700000001,-751.0286572849491,1,0],
   [4998.130100000005,-863.6353992465092,1,0],
   [5369.206800000001,-947.7247199385868,1,0]
  ];
  savedWorld61Sprites.slice(0,30).forEach((v,i)=>{
   const c=world6Crows[i];if(!c)return;
   c.x=v[0];c.y=v[1];c.baseY=v[1];c.alive=!!v[2];c.editorHitboxOffsetY=v[3];
  });
  savedWorld61Sprites.slice(30).forEach((v,i)=>{
   const c=world61CrowBridges[i];if(!c)return;
   const dx=v[0]-c.x;c.x=v[0];c.minX+=dx;c.maxX+=dx;
   c.surfaceY=v[1]-22;c.y=v[1];c.alive=!!v[2];c.editorHitboxOffsetY=v[3];
  });
  world61CrowBridges.push({"type":"w6BridgeCrow","x":1908.4491405324843,"surfaceY":-14.131272037731236,"y":7.868727962268764,"minX":1877.359540532485,"maxX":1931.359540532485,"vx":68,"phase":5.46,"w":112,"h":78,"size":112,"alive":true,"editorHitboxOffsetY":35.96492566560448,"editorClone":true});
  world61CrowBridges.push({"type":"w6BridgeCrow","x":1394.2230294613491,"surfaceY":121.81600362999737,"y":143.81600362999737,"minX":1363.4986294613489,"maxX":1401.4986294613489,"vx":-86,"phase":4.55,"w":112,"h":78,"size":112,"alive":true,"editorHitboxOffsetY":95.61403174149362,"editorClone":true});
 }
 goal={x:info.world===5&&(info.stage===1||info.stage===3)?VIEW_W-150:len-105,y:info.world===1?FROST_GROUND-142:info.world===5?(info.stage===1?-12460:info.stage===3?420:info.stage===2?platforms[platforms.length-1][1]-105:-1160):92};
 if(info.world!==1&&info.world!==5){for(let j=0;j<4;j++)gems.push({x:900+j*1050,y:300-(j%2)*55,taken:false});gems.push({x:len-700,y:GROUND-120,taken:false},{x:len-490,y:GROUND-90,taken:false});}
 decor.push({x:len-300,y:GROUND,kind:3});
 camera=0;cameraY=0;score=0;bullets.length=0;
 scoreEl.textContent='0 / '+(gems.reduce((total,coin)=>total+(coin.value||1),0)+(level===26?10:0));
 document.querySelector('#world-label').textContent=String(info.world+1).padStart(2,'0')+' — '+world.short;
 document.querySelector('#level-label').textContent=String(info.world+1)+'-'+String(info.stage+1);
 document.querySelector('#level-name').textContent=info.name;
 placeFirepowerPickups(index,len);
 // World 7.4: guarantee one firepower pickup shortly before the crab boss scene.
 if(index===27){powerups=[{x:len-365-850,y:H/2,taken:false}];}
 // World 8.1 and 8.2: raise their power-ups by 20px.
 if(index===28||index===29)powerups.forEach(p=>p.y-=20);
 // World 8.2: raise all gold coins by 20px and power-ups another 10px.
 if(index===29){gems.forEach(g=>g.y-=20);powerups.forEach(p=>p.y-=10);}
 // World 8.4 has no double-jump pickup.
 if(index===31)powerups=powerups.filter(p=>p.type!=='doubleJump');
 // Final World 3 test-level guard: run after ALL generic level setup so no
 // later setup step can reintroduce enemies, raised platforms, pickups or props.
 if(info.world===2){
  platforms=[[0,GROUND,len,90]];
  enemies.length=0;
  powerups.length=0;
  gems.length=0;
  decor.length=0;
  frostPlatforms.length=0;
  world3Platforms=[];
  // Desert Plains has a visible coin trail in all four levels, including
  // ground-level coins between the cactus routes and elevated stepping paths.
  for(let coinX=420;coinX<len-260;coinX+=620){
   gems.push({x:coinX,y:GROUND-48-(Math.floor(coinX/620)%2)*34,taken:false});
  }
  // Four animated vultures cross the desert at varied heights in alternating directions.
  world3Vultures=Array.from({length:4},(_,i)=>({x:len*(i+1)/5,y:[178,238,202,270][i],vx:i%2===0?92:-108,dir:i%2===0?1:-1,phase:i*1.7,alive:true}));
  // Keep the original five scorpions in their existing positions on every stage.
  for(let n=0;n<5;n++){
   const slot=(n+1)/6,baseX=Math.round(len*slot);
   const spread=Math.min(95,len/18),x=Math.max(150,Math.min(len-150,baseX+(Math.random()-.5)*spread));
   const patrol=Math.min(105,Math.max(55,len/35));
   enemies.push({type:'w3Scorpion',x,y:GROUND,v:(n%2===0?1:-1)*(34+Math.random()*20),min:Math.max(120,x-patrol),max:Math.min(len-120,x+patrol),alive:true});
  }
  // Add three more scorpions at each successive stage after World 3.1.
  // These are additional enemies; the original scorpions, coyotes, cactuses
  // and flying vultures retain their existing setup and behaviour.
  const extraScorpionFractions=info.stage===1?[.083,.417,.75]:
   info.stage===2?[.083,.25,.417,.583,.75,.917]:
   info.stage===3?[.04,.083,.25,.38,.417,.583,.71,.75,.917]:[];
  extraScorpionFractions.forEach((fraction,n)=>{
   const x=Math.round(len*fraction),patrol=Math.min(85,Math.max(45,len/55));
   enemies.push({type:'w3Scorpion',x,y:GROUND,v:(n%2===0?1:-1)*(34+Math.random()*20),min:Math.max(120,x-patrol),max:Math.min(len-120,x+patrol),alive:true,animPhase:n*.65});
  });
  // Five cactuses across World 3: two in the first stage and one in each later stage.
  const cactusCount=info.stage===0?2:1;
  for(let n=0;n<cactusCount;n++){
   const x=Math.round(len*(n+1)/(cactusCount+1)),range=92;
   enemies.push({type:'cactus',x,y:GROUND+12,min:Math.max(130,x-range),max:Math.min(len-180,x+range),v:(info.stage+n)%2===0?42:-42,pauseTimer:.25+n*.22,alive:true});
   // A stepped route rises to high lookout platforms above the vultures.
   // Every platform remains to one side of the cactus, never directly over it.
   // Collision Y is the artwork's TOP edge, not its lower edge.
   const placements=[-760,-570,-380,-190,125,320];
   const lifts=[92,142,192,252,282,222];
   placements.forEach((offset,j)=>{
    const sprite=(info.stage+n+j)%2===0?desert4PlatformSprite:desert5PlatformSprite;
    const width=sprite===desert4PlatformSprite?203:253;
    const px=Math.max(90,Math.min(len-width-90,x+offset));
    const surfaceY=GROUND-lifts[j]-(n%2)*5;
    platforms.push([px,surfaceY,width,12]);
    world3Platforms.push({x:px,y:surfaceY+50,w:width,h:50,sprite});
    // Place a collectible coin above every step and high lookout.
    gems.push({x:px+width/2,y:surfaceY-30,taken:false});
   });
  }
  // Two guaranteed firepower pickups on the stepped route in every Desert Plains stage.
  const fireSteps=platforms.filter(p=>p[1]<GROUND-70&&p[2]>=110&&p[0]>300&&p[0]<len-500);
  [0.32,0.72].forEach(fraction=>{
   const target=len*fraction;
   const p=fireSteps.reduce((best,item)=>!best||Math.abs(item[0]+item[2]/2-target)<Math.abs(best[0]+best[2]/2-target)?item:best,null);
   if(p)powerups.push({x:p[0]+p[2]/2,y:p[1]-27,taken:false,platformX:p[0]});
  });
  // Two coyotes patrol the latter part of every World 3 stage, including World 3.4.
  for(let n=0;n<2;n++){
   const x=Math.round(len*(.58+n*.28));
   enemies.push({type:'coyote',x,y:GROUND,v:-165,phase:n*1.9,alive:true});
  }
  // W3.4 finale: the vulture waits above the finish flag and drops round cacti.
  if(index===11){
   const bossX=len-205;
   // Keep regular enemies on the approach; clear them only on arena entry.
   // Level 12 — Frostpeak Keep: permanent platform layout from the supplied editor export.
   const frostpeakKeepExport=[
    {x:3100,y:376,width:253,height:12,leftHeight:376,rightHeight:376,invisible:false},
    {x:3290,y:326,width:203,height:12,leftHeight:326,rightHeight:326,invisible:false},
    {x:3480,y:276,width:253,height:12,leftHeight:276,rightHeight:276,invisible:false},
    {x:3670,y:216,width:203,height:12,leftHeight:216,rightHeight:216,invisible:false},
    {x:3985,y:186,width:253,height:12,leftHeight:186,rightHeight:186,invisible:false},
    {x:4180,y:246,width:203,height:12,leftHeight:246,rightHeight:246,invisible:false},
    {x:6865,y:378,width:180,height:18,leftHeight:378,rightHeight:378,invisible:false},
    {x:7385,y:310,width:195,height:18,leftHeight:310,rightHeight:310,invisible:false},
    {x:7525,y:390,width:160,height:18,leftHeight:390,rightHeight:390,invisible:false},
    {x:7005,y:310,width:190,height:18,leftHeight:310,rightHeight:310,invisible:false},
    {x:7190,y:240,width:190,height:18,leftHeight:240,rightHeight:240,invisible:false}
   ];
   frostpeakKeepExport.forEach((v,i)=>{
    const ref=[v.x,v.y,v.width,v.height];
    platforms.push(ref);
    const meta=editorMeta(ref,'base-'+(i+1));meta.leftY=v.leftHeight;meta.rightY=v.rightHeight;meta.invisible=v.invisible;
    if(!v.invisible){
     // Preserve the established World 3 platform-art renderer.
     const sprite=v.width>=240?desert5PlatformSprite:desert4PlatformSprite;
     world3Platforms.push({x:v.x,y:v.y+50,w:v.width,h:50,sprite});
     gems.push({x:v.x+v.width/2,y:v.y-30,taken:false});
    }
   });
   // Guaranteed firepower immediately before the boss arena.
   powerups.push({x:bossX-470,y:GROUND-34,taken:false,bossApproach:true});
   enemies.push({type:'world3Boss',x:bossX,y:280,homeX:bossX,homeY:280,minX:len-VIEW_W*.82,maxX:len-150,patrolDir:-1,attackState:'patrol',attackTimer:1.6,attackTargetX:bossX,attackTargetY:GROUND-90,phase:0,hp:50,maxHp:50,stompHits:0,stompReady:true,active:false,alive:true});
  }
 }
 // World 4 woodland platforms: three rising steps, then isolated ledges.
 // The collision line is the exact vertical centreline of each 304x48 image.
 if(info.world===3){
  world4Platforms=[];
  const platformWidth=304,platformHeight=48;
  const addWoodlandPlatform=(x,topY)=>{
   // Keep the landing hitbox at its original height; only the artwork is raised.
   const y=topY+platformHeight/2;
   world4Platforms.push({x,y,w:platformWidth,h:platformHeight});
   gems.push({x:x+platformWidth/2,y:topY-24,taken:false});
  };
  // Level 13 — Mosslight Path: permanent platform layout from the supplied editor export.
  // Export Y values are the collision surface heights; artwork remains rendered by the
  // existing woodland platform renderer. Other World 4 stages retain their generated layouts.
  const stage=index-12;
  if(index===12){
   const mosslightExport=[
    {x:791,y:404,w:304,h:48,leftY:404,rightY:404,invisible:false},
    {x:1017,y:347,w:304,h:48,leftY:347,rightY:347,invisible:false},
    {x:1243,y:290,w:304,h:48,leftY:290,rightY:290,invisible:false},
    {x:3097,y:367,w:190,h:48,leftY:367,rightY:367,invisible:false},
    {x:3295,y:307,w:190,h:48,leftY:307,rightY:307,invisible:false},
    {x:3493,y:247,w:220,h:48,leftY:247,rightY:247,invisible:false},
    {x:0,y:320,w:304,h:48,leftY:320,rightY:320,invisible:false},
    {x:1565,y:360,w:190,h:48,leftY:360,rightY:360,invisible:false},
    {x:3503,y:377,w:190,h:48,leftY:377,rightY:377,invisible:false},
    {x:3731,y:317,w:190,h:48,leftY:317,rightY:317,invisible:false},
    {x:323,y:388,w:190,h:48,leftY:388,rightY:388,invisible:false}
   ];
   world4Platforms=mosslightExport.map((v,i)=>{
    const p={x:v.x,y:v.y,w:v.w,h:v.h};
    const m=editorMeta(p,'base-'+(i+1));m.leftY=v.leftY;m.rightY=v.rightY;m.invisible=v.invisible;
    return p;
   });
   mosslightExport.forEach(v=>gems.push({x:v.x+v.w/2,y:v.y-48,taken:false}));
  }else if(index===13){
   // Level 14 — Bramble Run: permanent platform layout from the supplied editor export.
   const brambleExport=[
    {x:1332,y:380,w:304,h:48,leftY:380,rightY:380,invisible:false},
    {x:1520,y:314,w:304,h:48,leftY:314,rightY:314,invisible:false},
    {x:1708,y:254,w:304,h:48,leftY:254,rightY:254,invisible:false},
    {x:3014,y:347,w:190,h:48,leftY:347,rightY:347,invisible:false},
    {x:3330,y:282,w:190,h:48,leftY:282,rightY:282,invisible:false},
    {x:3645,y:217,w:220,h:48,leftY:217,rightY:217,invisible:false},
    {x:0,y:400,w:304,h:48,leftY:400,rightY:400,invisible:false},
    {x:1,y:304,w:304,h:48,leftY:304,rightY:304,invisible:false},
    {x:1,y:380,w:304,h:48,leftY:380,rightY:380,invisible:false},
    {x:1,y:282,w:304,h:48,leftY:282,rightY:282,invisible:false},
    {x:1842,y:384,w:190,h:48,leftY:384,rightY:384,invisible:false},
    {x:2030,y:324,w:190,h:48,leftY:324,rightY:324,invisible:false},
    {x:3538,y:352,w:190,h:48,leftY:352,rightY:352,invisible:false},
    {x:3883,y:287,w:190,h:48,leftY:287,rightY:287,invisible:false},
    {x:323,y:374,w:190,h:48,leftY:374,rightY:374,invisible:false}
   ];
   world4Platforms=brambleExport.map((v,i)=>{
    const p={x:v.x,y:v.y,w:v.w,h:v.h};
    const m=editorMeta(p,'base-'+(i+1));m.leftY=v.leftY;m.rightY=v.rightY;m.invisible=v.invisible;
    return p;
   });
   brambleExport.forEach(v=>gems.push({x:v.x+v.w/2,y:v.y-48,taken:false}));
  }else if(index===15){
   // Level 16 — Thornroot Hall: permanent platform layout from the supplied editor export.
   const thornrootExport=[
    {x:1727,y:396,w:304,h:48,leftY:396,rightY:396,invisible:false},
    {x:1931,y:326,w:304,h:48,leftY:326,rightY:326,invisible:false},
    {x:2135,y:240,w:304,h:48,leftY:240,rightY:240,invisible:false},
    {x:3454,y:360,w:190,h:48,leftY:360,rightY:360,invisible:false},
    {x:3847,y:290,w:190,h:48,leftY:290,rightY:290,invisible:false},
    {x:4318,y:224,w:220,h:48,leftY:224,rightY:224,invisible:false},
    {x:1,y:408,w:304,h:48,leftY:408,rightY:408,invisible:false},
    {x:2253,y:396,w:190,h:48,leftY:396,rightY:396,invisible:false},
    {x:2457,y:310,w:190,h:48,leftY:310,rightY:310,invisible:false},
    {x:4055,y:360,w:190,h:48,leftY:360,rightY:360,invisible:false},
    {x:4556,y:294,w:190,h:48,leftY:294,rightY:294,invisible:false},
    {x:323,y:348,w:190,h:48,leftY:348,rightY:348,invisible:false}
   ];
   world4Platforms=thornrootExport.map((v,i)=>{
    const p={x:v.x,y:v.y,w:v.w,h:v.h};
    const m=editorMeta(p,'base-'+(i+1));m.leftY=v.leftY;m.rightY=v.rightY;m.invisible=v.invisible;
    return p;
   });
   thornrootExport.forEach(v=>gems.push({x:v.x+v.w/2,y:v.y-48,taken:false}));
  }else{
   const stairLayouts=[{x:.12,gap:226,rise:[88,145,202]},{x:.19,gap:188,rise:[112,178,238]},{x:.10,gap:252,rise:[76,158,220]},{x:.22,gap:204,rise:[96,166,252]}];
   const stair=stairLayouts[stage]||stairLayouts[0],stairX=Math.round(len*stair.x);
   stair.rise.forEach((rise,i)=>addWoodlandPlatform(stairX+i*stair.gap,GROUND-rise));
   const bonusLayouts=[
    [[.47,125,190],[.50,185,190],[.53,245,220]],
    [[.43,145,190],[.475,210,190],[.52,275,220]],
    [[.49,112,190],[.535,178,190],[.58,238,220]],
    [[.44,132,190],[.49,202,190],[.55,268,220]]
   ];
   const bonusSteps=bonusLayouts[stage].map(([x,rise,w])=>[Math.round(len*x),GROUND-rise,w]);
   bonusSteps.forEach(([x,topY,w],i)=>{world4Platforms.push({x,y:topY+platformHeight/2,w,h:platformHeight});if(i<2)gems.push({x:x+w/2,y:topY-25,taken:false});});
   const bonusTop=bonusSteps[2][1],bonusX=bonusSteps[2][0]+bonusSteps[2][2]/2;
   gems.push({x:bonusX,y:bonusTop-205,taken:false,value:20});
   [[bonusX-92,bonusTop-48],[bonusX-48,bonusTop-88],[bonusX+48,bonusTop-88],[bonusX+92,bonusTop-48]].forEach(([x,y])=>gems.push({x,y,taken:false}));
   const ledgeLayouts=[
    [[.39,126],[.62,72],[.75,174],[.88,108]],
    [[.34,92],[.60,188],[.72,112],[.86,210]],
    [[.42,178],[.65,96],[.78,220],[.90,132]],
    [[.36,150],[.63,214],[.76,84],[.89,186]]
   ];
   ledgeLayouts[stage].forEach(([x,rise])=>addWoodlandPlatform(Math.round(x),GROUND-rise));
   world4Platforms.filter(p=>p.y<GROUND-125).forEach(p=>{
    const stepX=p.x>len*.72?p.x-178:p.x+p.w+18,stepY=Math.min(GROUND-55,p.y+70);
    if(stepX>=80&&stepX+190<=len-80&&!world4Platforms.some(q=>Math.abs(q.x-stepX)<145&&Math.abs(q.y-stepY)<34))world4Platforms.push({x:stepX,y:stepY,w:190,h:48});
   });
  }
 }
 // Worlds 4–8 are cleared of generic hazards before their dedicated rosters.
 if(info.world>=3){enemies.length=0;world3Vultures=[];world3FallingCacti.length=0;}
 if(info.world===3){
  const stage=index-12;
  // Six ground patrols are distributed from the opening through the final stretch.
  const rockFractions=[
   [.22,.35,.49,.63,.77,.92],
   [.22,.36,.50,.64,.79,.93],
   [.23,.37,.51,.65,.80,.94],
   [.22,.36,.50,.65,.80,.93]
  ][stage];
  rockFractions.forEach((fraction,n)=>{
   const x=Math.round(len*fraction),patrolHalf=145;
   enemies.push({type:'w4RockFloor',x,y:GROUND-34,v:n%2===0?-72:72,min:Math.max(55,x-patrolHalf),max:Math.min(len-55,x+patrolHalf),phase:stage*.9+n*.8,alive:true});
  });
  // Six platform patrols walk back and forth on six separated raised platforms.
  const raised=world4Platforms.filter(p=>p.x>=1100).sort((a,b)=>a.x-b.x);
  for(let n=0;n<6;n++){
   const p=raised[Math.round((n+0.5)*(raised.length-1)/6)];
   if(!p)continue;
   const min=p.x+48,max=p.x+p.w-48;
   enemies.push({type:'w4RockPlatform',x:min+((n+stage)%3)*Math.max(1,(max-min)/2),y:p.y-p.h/2,v:n%2===0?48:-48,min,max,phase:stage*1.1+n*.7,alive:true});
  }
  if(index===15){
   // A short stepping stone makes the high rock-monster platform reachable.
   world4Platforms.push({x:4140,y:310,w:150,h:18});
   // A separate small shelf sits directly below the high red ten-point coin.
   world4Platforms.push({x:4285,y:174,w:170,h:18});
  }
  // Eighteen bats per level, in six groups spread across the entire stage.
  // Each patrol reverses at its bounds so bats fly in both directions.
  const batLanes=[
   [[.14,164],[.29,212],[.44,260],[.59,188],[.74,236],[.89,176]],
   [[.12,236],[.28,172],[.45,284],[.61,204],[.77,252],[.91,188]],
   [[.15,188],[.31,268],[.47,156],[.63,232],[.79,180],[.92,260]],
   [[.13,276],[.29,196],[.46,240],[.62,164],[.78,284],[.91,212]]
  ][stage];
  batLanes.forEach(([fraction,baseY],wave)=>{
   const center=Math.round(len*fraction);
   for(let n=0;n<3;n++){
    const x=center+(n-1)*34;
    const y=baseY+((n+stage)%2)*24;
    const span=105+stage*8;
    enemies.push({type:'w4Bat',x,y,baseY:y,v:(wave+n+stage)%2===0?150+stage*8:-(150+stage*8),min:Math.max(55,center-span),max:Math.min(len-55,center+span),phase:stage*1.9+wave*1.3+n*.55,alive:true});
   }
  });
 }
 // World 5: four deliberately different platform routes, with varied heights
 // and spacing throughout each level. The ground remains continuous below them.
 if(info.world===4){
  const stageLayouts=[
   [[.09,92,178],[.15,158,150],[.23,218,172],[.32,126,190],[.41,76,154],[.49,184,178],[.58,242,160],[.67,142,196],[.77,208,168],[.87,112,184],[.94,176,150]],
   [[.08,176,190],[.17,104,160],[.26,222,178],[.35,264,150],[.44,142,198],[.54,82,160],[.63,194,176],[.72,246,158],[.81,128,190],[.91,212,172]],
   [[.10,72,160],[.19,198,182],[.28,142,150],[.37,252,176],[.46,214,190],[.56,96,158],[.65,168,184],[.74,232,160],[.84,118,196],[.93,188,166]],
   [[.07,132,184],[.16,224,158],[.25,88,196],[.34,178,166],[.43,258,182],[.52,116,154],[.61,206,190],[.70,72,168],[.79,242,176],[.88,152,194],[.96,214,150]]
  ];
  stageLayouts[info.stage].forEach(([fraction,rise,width])=>{
   const x=Math.round(len*fraction-width/2),y=GROUND-rise;
   platforms.push([x,y,width,18]);
   // High ledges carry a large coin on top as a reward for reaching them.
   gems.push({x:x+width/2,y:y-34,taken:false,...(rise>=160?{value:20}:{})});
  });
  // World 5.1: add a raised platform directly above the hidden warp point,
  // with a 20-point mega coin positioned above the platform.
  if(info.stage===0){
   const warpPlatformX=world5WarpX()-60,warpPlatformY=GROUND-160;
   platforms.push([warpPlatformX,warpPlatformY,120,18]);
   gems.push({x:world5WarpX(),y:warpPlatformY-38,taken:false,value:20});
  }
   // World 5 ground badgers: six running patrols in every Crystal Caverns level.
   // The first patrol is near the start so one is visible immediately in 5.1.
   const badgerFractions=[.10,.25,.40,.56,.72,.88];
   badgerFractions.forEach((fraction,n)=>{
    const x=Math.round(len*fraction),range=92;
    enemies.push({type:'w4Badger',x,y:GROUND,min:Math.max(70,x-range),max:Math.min(len-70,x+range),v:n%2===0?72:-72,phase:info.stage*.8+n*.6,alive:true});
   });
   // World 5.1: a seventh badger patrols the ground immediately before the warp
   // tunnel. Keep its lane bounded and clear of the six regular patrols.
   if(info.stage===0){
    const tunnelX=world5WarpX();
    let patrolX=tunnelX-150;
    const patrolHalf=58;
    const existingBadgers=enemies.filter(e=>e.type==='w4Badger');
    while(patrolX>200&&existingBadgers.some(e=>patrolX+patrolHalf>=e.min-24&&patrolX-patrolHalf<=e.max+24))patrolX-=140;
    enemies.push({type:'w4Badger',x:patrolX,y:GROUND,min:Math.max(70,patrolX-patrolHalf),max:Math.min(len-70,patrolX+patrolHalf),v:72,phase:info.stage+6.2,alive:true});
   }
   // Five boars run continuously from right to left across every World 5 stage.
   // Their 144 px/s speed is exactly twice the badgers' 72 px/s patrol speed.
   [.18,.36,.54,.72,.90].forEach((fraction,n)=>{
    enemies.push({type:'w5Boar',x:Math.round(len*fraction),y:GROUND,v:-144,phase:info.stage*.9+n*.7,alive:true});
   });
 }
 // World 5.1 — Glowworm Grotto: apply the supplied invisible platform layout.
 if(index===16){
  const glowwormGrottoPlatforms=[
   {x:570,y:345,width:36,height:18,leftHeight:355,rightHeight:345,invisible:true},
   {x:430,y:380,width:80,height:18,leftHeight:380,rightHeight:380,invisible:true},
   {x:225,y:255,width:120,height:18,leftHeight:255,rightHeight:260,invisible:true},
   {x:1725,y:375,width:80,height:18,leftHeight:375,rightHeight:375,invisible:true},
   {x:1980,y:360,width:120,height:18,leftHeight:371,rightHeight:360,invisible:true},
   {x:2790,y:375,width:70,height:18,leftHeight:380,rightHeight:375,invisible:true},
   {x:2930,y:275,width:55,height:18,leftHeight:280,rightHeight:275,invisible:true},
   {x:2930,y:395,width:225,height:18,leftHeight:471,rightHeight:395,invisible:true},
   {x:3000,y:260,width:235,height:18,leftHeight:270,rightHeight:260,invisible:true},
   {x:2795,y:215,width:120,height:18,leftHeight:215,rightHeight:215,invisible:true},
   {x:3225,y:260,width:250,height:18,leftHeight:260,rightHeight:265,invisible:true},
   {x:3330,y:390,width:215,height:18,leftHeight:390,rightHeight:461,invisible:true},
   {x:3490,y:275,width:50,height:18,leftHeight:275,rightHeight:280,invisible:true},
   {x:3585,y:220,width:95,height:18,leftHeight:220,rightHeight:220,invisible:true},
   {x:4375,y:365,width:130,height:18,leftHeight:365,rightHeight:380,invisible:true},
   {x:4690,y:380,width:65,height:18,leftHeight:380,rightHeight:385,invisible:true},
   {x:4580,y:295,width:70,height:18,leftHeight:295,rightHeight:300,invisible:true},
   {x:4675,y:145,width:120,height:18,leftHeight:145,rightHeight:195,invisible:true},
   {x:4795,y:190,width:95,height:18,leftHeight:190,rightHeight:205,invisible:true},
   {x:4890,y:195,width:115,height:18,leftHeight:205,rightHeight:195,invisible:true},
   {x:5015,y:160,width:85,height:18,leftHeight:190,rightHeight:160,invisible:true},
   {x:5950,y:375,width:95,height:18,leftHeight:380,rightHeight:375,invisible:true},
   {x:6125,y:255,width:140,height:18,leftHeight:265,rightHeight:255,invisible:true}
  ];
  platforms=[[0,GROUND,len,90]];
  gems=[];
  glowwormGrottoPlatforms.forEach((v,i)=>{
   const ref=[v.x,v.y,v.width,v.height];
   platforms.push(ref);
   const m=editorMeta(ref,'base-'+(i+1));
   m.leftY=v.leftHeight;
   m.rightY=v.rightHeight;
   m.invisible=true;
  });
 }
 // World 5.2 — Prism Passage: apply the supplied platform-editor layout.
 if(index===17){
  const prismPassagePlatforms=[
   {x:5035,y:255,width:198,height:18,leftHeight:255,rightHeight:255,invisible:false},
   {x:6420,y:265,width:172,height:18,leftHeight:265,rightHeight:265,invisible:false},
   {x:560,y:340,width:45,height:18,leftHeight:350,rightHeight:340,invisible:true},
   {x:1660,y:260,width:50,height:18,leftHeight:260,rightHeight:260,invisible:true},
   {x:1460,y:320,width:80,height:18,leftHeight:389,rightHeight:320,invisible:true},
   {x:2250,y:305,width:190,height:18,leftHeight:305,rightHeight:305,invisible:false},
   {x:2345,y:200,width:80,height:18,leftHeight:225,rightHeight:200,invisible:true},
   {x:2810,y:225,width:85,height:18,leftHeight:225,rightHeight:225,invisible:true},
   {x:2940,y:290,width:45,height:18,leftHeight:290,rightHeight:290,invisible:true},
   {x:3015,y:255,width:245,height:18,leftHeight:255,rightHeight:270,invisible:true},
   {x:3260,y:260,width:205,height:18,leftHeight:270,rightHeight:260,invisible:true},
   {x:3480,y:290,width:65,height:18,leftHeight:290,rightHeight:290,invisible:true},
   {x:3600,y:225,width:75,height:18,leftHeight:230,rightHeight:225,invisible:true},
   {x:2775,y:385,width:40,height:18,leftHeight:385,rightHeight:385,invisible:true},
   {x:3645,y:385,width:45,height:18,leftHeight:385,rightHeight:390,invisible:true},
   {x:4775,y:260,width:50,height:18,leftHeight:260,rightHeight:261,invisible:true},
   {x:4445,y:320,width:180,height:18,leftHeight:320,rightHeight:320,invisible:false},
   {x:5870,y:350,width:45,height:18,leftHeight:350,rightHeight:355,invisible:true},
   {x:5970,y:385,width:90,height:18,leftHeight:385,rightHeight:385,invisible:true},
   {x:6135,y:255,width:40,height:18,leftHeight:275,rightHeight:255,invisible:true},
   {x:6180,y:255,width:67,height:18,leftHeight:255,rightHeight:284,invisible:true},
   {x:6300,y:350,width:36,height:18,leftHeight:350,rightHeight:360,invisible:true}
  ];
  platforms=[[0,GROUND,len,90]];
  frostPlatforms=[];
  gems=[];
  prismPassagePlatforms.forEach((v,i)=>{
   const ref=[v.x,v.y,v.width,v.height];
   platforms.push(ref);
   const m=editorMeta(ref,'base-'+(i+1));
   m.leftY=v.leftHeight;
   m.rightY=v.rightHeight;
   m.invisible=v.invisible;
   if(!v.invisible){
    gems.push({x:v.x+v.width/2,y:Math.min(v.leftHeight,v.rightHeight)-24,taken:false});
   }
  });
 }
 // World 5.3 — Crystal River: apply the supplied platform-editor layout.
 if(index===18){
  const crystalRiverPlatforms=[
   {x:1345,y:270,width:182,height:18,leftHeight:270,rightHeight:270,invisible:false},
   {x:1925,y:325,width:267,height:18,leftHeight:325,rightHeight:326,invisible:false},
   {x:2709,y:216,width:176,height:18,leftHeight:216,rightHeight:216,invisible:false},
   {x:5514,y:236,width:160,height:18,leftHeight:236,rightHeight:236,invisible:false},
   {x:1675,y:265,width:125,height:18,leftHeight:265,rightHeight:265,invisible:true},
   {x:2785,y:335,width:36,height:18,leftHeight:335,rightHeight:336,invisible:true},
   {x:3010,y:265,width:455,height:18,leftHeight:270,rightHeight:265,invisible:true},
   {x:3605,y:225,width:135,height:18,leftHeight:225,rightHeight:230,invisible:true},
   {x:3660,y:315,width:36,height:18,leftHeight:315,rightHeight:315,invisible:true},
   {x:4690,y:265,width:140,height:18,leftHeight:265,rightHeight:270,invisible:true},
   {x:4950,y:340,width:50,height:18,leftHeight:340,rightHeight:355,invisible:true},
   {x:5760,y:300,width:145,height:18,leftHeight:350,rightHeight:300,invisible:true},
   {x:3890,y:180,width:180,height:18,leftHeight:180,rightHeight:180,invisible:false}
  ];
  platforms=[[0,GROUND,len,90]];
  frostPlatforms=[];
  gems=[];
  crystalRiverPlatforms.forEach((v,i)=>{
   const ref=[v.x,v.y,v.width,v.height];
   platforms.push(ref);
   const m=editorMeta(ref,'base-'+(i+1));
   m.leftY=v.leftHeight;
   m.rightY=v.rightHeight;
   m.invisible=v.invisible;
   if(!v.invisible){
    gems.push({x:v.x+v.width/2,y:Math.min(v.leftHeight,v.rightHeight)-24,taken:false});
   }
  });
 }
 // World 5.4 — Deepstone Vault: apply the supplied platform-editor layout.
 if(index===19){
  const deepstoneVaultPlatforms=[
   {x:1198,y:244,width:158,height:18,leftHeight:244,rightHeight:244,invisible:false},
   {x:7115,y:310,width:195,height:18,leftHeight:311,rightHeight:310,invisible:false},
   {x:7640,y:305,width:150,height:18,leftHeight:305,rightHeight:305,invisible:false},
   {x:500,y:320,width:140,height:18,leftHeight:320,rightHeight:380,invisible:true},
   {x:1735,y:380,width:45,height:18,leftHeight:380,rightHeight:380,invisible:true},
   {x:1980,y:365,width:130,height:18,leftHeight:380,rightHeight:365,invisible:true},
   {x:1075,y:335,width:105,height:18,leftHeight:354,rightHeight:335,invisible:true},
   {x:2785,y:385,width:50,height:18,leftHeight:385,rightHeight:385,invisible:true},
   {x:2800,y:220,width:100,height:18,leftHeight:220,rightHeight:225,invisible:true},
   {x:3010,y:260,width:470,height:18,leftHeight:265,rightHeight:260,invisible:true},
   {x:3585,y:225,width:95,height:18,leftHeight:225,rightHeight:225,invisible:true},
   {x:4390,y:370,width:115,height:18,leftHeight:370,rightHeight:370,invisible:true},
   {x:4700,y:375,width:45,height:18,leftHeight:375,rightHeight:375,invisible:true},
   {x:5865,y:330,width:105,height:18,leftHeight:376,rightHeight:330,invisible:true},
   {x:6080,y:235,width:105,height:18,leftHeight:315,rightHeight:235,invisible:true},
   {x:6185,y:235,width:105,height:18,leftHeight:235,rightHeight:275,invisible:true},
   {x:6975,y:295,width:95,height:18,leftHeight:295,rightHeight:380,invisible:true},
   {x:6705,y:240,width:60,height:18,leftHeight:280,rightHeight:240,invisible:true},
   {x:6770,y:240,width:100,height:18,leftHeight:240,rightHeight:305,invisible:true},
   {x:3630,y:385,width:65,height:18,leftHeight:385,rightHeight:385,invisible:true},
   {x:2940,y:285,width:50,height:18,leftHeight:290,rightHeight:285,invisible:true},
   {x:3490,y:290,width:50,height:18,leftHeight:290,rightHeight:296,invisible:true}
  ];
  platforms=[[0,GROUND,len,90]];
  frostPlatforms=[];
  gems=[];
  deepstoneVaultPlatforms.forEach((v,i)=>{
   const ref=[v.x,v.y,v.width,v.height];
   platforms.push(ref);
   const m=editorMeta(ref,'base-'+(i+1));
   m.leftY=v.leftHeight;
   m.rightY=v.rightHeight;
   m.invisible=v.invisible;
   if(!v.invisible){
    gems.push({x:v.x+v.width/2,y:Math.min(v.leftHeight,v.rightHeight)-24,taken:false});
   }
  });
 }
 // Spawn the World 5.4 finale boss only after all World 5 roster setup is complete. (deployment trigger)
 // Earlier placement was erased by the World 5 enemy-list reset above.
 if(index===19){
  const arenaLeft=Math.max(0,len-VIEW_W),halfW=124;
  enemies.push({type:'w5FinalBoar',x:goal.x-halfW,y:GROUND,v:-175,min:arenaLeft+halfW,max:goal.x-halfW,shotsHit:0,stompHits:0,alive:true});
 }
 // World 8.1 is an introductory, enemy-free stage; keep its platforms and coins.
 if(index===28)enemies.length=0;
 // World 8.2 – permanent invisible platform layout from the supplied level-30 export.
 // Coordinates are stored in game.js so they persist across devices and sessions.
 if(index===29){
  const world82Platforms=[
   {x:615,y:375,w:135,left:455,right:375},
   {x:405,y:390,w:90,left:390,right:425},
   {x:1070,y:330,w:190,left:405,right:330},
   {x:1275,y:335,w:190,left:335,right:365},
   {x:1290,y:175,w:110,left:210,right:175},
   {x:1395,y:300,w:190,left:300,right:300},
   {x:1545,y:240,w:190,left:240,right:240},
   {x:1690,y:305,w:205,left:305,right:305},
   {x:1905,y:310,w:125,left:340,right:310},
   {x:1980,y:365,w:285,left:405,right:365},
   {x:2375,y:440,w:140,left:440,right:450},
   {x:1970,y:125,w:165,left:140,right:125},
   {x:1870,y:140,w:95,left:165,right:140},
   {x:2560,y:440,w:145,left:455,right:440},
   {x:2885,y:315,w:95,left:315,right:340},
   {x:2785,y:360,w:130,left:360,right:390},
   {x:2975,y:350,w:280,left:354,right:350},
   {x:3225,y:270,w:265,left:270,right:270},
   {x:2855,y:135,w:180,left:135,right:165},
   {x:3100,y:180,w:50,left:202,right:180},
   {x:2720,y:120,w:190,left:120,right:135},
   {x:3530,y:365,w:265,left:370,right:365},
   {x:3645,y:190,w:110,left:225,right:190},
   {x:3750,y:210,w:180,left:210,right:225},
   {x:3905,y:360,w:210,left:360,right:415},
   {x:4525,y:355,w:195,left:411,right:355},
   {x:4840,y:365,w:295,left:365,right:370},
   {x:4715,y:210,w:170,left:210,right:220},
   {x:4885,y:210,w:85,left:210,right:230},
   {x:5150,y:270,w:260,left:270,right:275},
   {x:5340,y:350,w:340,left:360,right:350},
   {x:5645,y:320,w:120,left:330,right:320},
   {x:5620,y:145,w:100,left:165,right:145},
   {x:5485,y:170,w:60,left:170,right:174},
   {x:5735,y:370,w:140,left:405,right:370},
   {x:5725,y:135,w:205,left:150,right:135},
   {x:5925,y:440,w:155,left:440,right:460},
   {x:6130,y:440,w:125,left:465,right:440},
   {x:6405,y:370,w:250,left:370,right:410},
   {x:6610,y:310,w:105,left:310,right:335},
   {x:6720,y:325,w:280,left:325,right:325},
   {x:6895,y:245,w:220,left:250,right:245},
   {x:7065,y:305,w:190,left:305,right:305},
   {x:6690,y:140,w:110,left:140,right:170},
   {x:6495,y:145,w:190,left:145,right:145},
   {x:7195,y:330,w:150,left:370,right:330}
  ];
  platforms=[[0,GROUND,len,90],...world82Platforms.map(p=>[p.x,p.y,p.w,18])];
  world82Platforms.forEach((p,i)=>{
   const ref=platforms[i+1],m=editorMeta(ref,'base-'+(i+1));
   m.leftY=p.left;m.rightY=p.right;m.invisible=true;
  });
 }
 // World 8.3: ten small patrol rats enter in five staged pairs, using the same sprite, patrol movement and contact damage as World 8.4.
 if(index===30){
  const routeStart=700,routeEnd=len-600;
  for(let pair=0;pair<5;pair++){
   const stageX=Math.round(routeStart+(routeEnd-routeStart)*pair/4);
   for(let member=0;member<2;member++){
    const x=stageX+(member===0?-72:72),speed=member===0?64:82,direction=member===0?1:-1;
    if(x>=len/2)enemies.push({type:'world84PatrolRat',x,y:GROUND,v:speed*direction,min:Math.max(len/2,x-58),max:x+58,alive:true,active:true,facing:direction,phase:pair*.8+member*.37,frameTimer:0});
   }
  }
 }
 // World 8.3 – Nightfall Bridge: exact default invisible platform layout
 // supplied by the user for level 31. Each top follows its left/right heights.
 if(index===30){
  const nightfallBridgePlatforms=[
   {x:3830,y:440,w:310,left:466,right:440},
   {x:940,y:270,w:395,left:330,right:270},
   {x:925,y:160,w:120,left:210,right:160},
   {x:875,y:175,w:55,left:175,right:210},
   {x:785,y:180,w:85,left:205,right:180},
   {x:1195,y:145,w:375,left:145,right:190},
   {x:1405,y:265,w:150,left:265,right:275},
   {x:1580,y:245,w:170,left:245,right:250},
   {x:1655,y:310,w:265,left:310,right:310},
   {x:1925,y:320,w:145,left:365,right:320},
   {x:2000,y:355,w:226,left:405,right:355},
   {x:2545,y:315,w:271,left:395,right:315},
   {x:2865,y:300,w:150,left:300,right:320},
   {x:2955,y:345,w:340,left:345,right:345},
   {x:2805,y:375,w:116,left:376,right:375},
   {x:2855,y:115,w:160,left:115,right:135},
   {x:3105,y:160,w:36,left:190,right:160},
   {x:3695,y:365,w:60,left:365,right:375},
   {x:70,y:365,w:155,left:370,right:365},
   {x:425,y:370,w:240,left:370,right:380},
   {x:210,y:380,w:195,left:380,right:385},
   {x:1315,y:320,w:97,left:320,right:340},
   {x:1590,y:355,w:120,left:405,right:355},
   {x:870,y:385,w:80,left:390,right:385},
   {x:3985,y:375,w:135,left:455,right:375}
  ];platforms=[[0,GROUND,len,90],...nightfallBridgePlatforms.map(p=>[p.x,p.y,p.w,18])];
  nightfallBridgePlatforms.forEach((p,i)=>{
   const ref=platforms[i+1],m=editorMeta(ref,'base-'+(i+1));
   m.leftY=p.left;m.rightY=p.right;m.invisible=true;
  });
 }
 // World 8.3: five hedgehogs patrol the first half, but stay clear of the start.
 // Their patrol ranges remain 630px wide and cannot come closer than x=900.
 if(index===30){
  const firstHedgehogX=1600,lastHedgehogX=Math.max(1600,len/2-500),range=315;
  for(let n=0;n<5;n++){
   const x=Math.round(firstHedgehogX+(lastHedgehogX-firstHedgehogX)*n/4);
   enemies.push({type:'hedgehog',x,y:GROUND-3,min:Math.max(900,x-range),max:Math.min(len/2-90,x+range),v:n%2===0?48:-48,alive:true,phase:n*.7,world83Small:true});
  }
 }
 // World 8.3 has exactly five ravens across the entire level.
 // They are queued and enter one at a time; each raven is used only once.
 if(index===30){
  for(let n=0;n<5;n++){
   const baseY=145+(n%2)*34;
   enemies.push({type:'world8Raven',number:n+1,x:n===0?VIEW_W+600:-10000,y:baseY,baseY,v:-165,state:n===0?'fly':'queued',spawnTimer:0,attackCooldown:0,attackTimer:0,hasDived:false,phase:Math.random()*Math.PI*2,alive:true});
  }
 }
 // World 8.1–8.3 squirrel groups. World 8.1 and 8.3 retain their existing layouts.
 if(index===28||index===29||index===30){
  const patrolXs=index===28?[850,1900,2950,4000,5050,6100]:index===29?[850,1900,2950,4000,5050,6100]:[850];
  const runnerXs=index===28?[2150,3200,4250,5300,6350,6900]:index===29?[2150,3200,4250,5300,6350,6900]:[1100];
  for(const x of patrolXs)world8Squirrels.push({type:'world8Squirrel',alive:true,motion:'patrol',x,minX:x-100,maxX:x+100,y:index===28?GROUND-35:GROUND-30,direction:1,speed:34,animTime:0,restTimer:0,restEvery:3.8,paused:0,frame:0});
  for(const x of runnerXs)world8Squirrels.push({type:'world8Squirrel',alive:true,motion:'walk',x,y:GROUND-30,direction:-1,speed:90,phase:0,animTime:0,frame:1});
  if(index===29){
   // Three additional squirrels patrol existing invisible World 8.2 platforms.
   // Platform positions/heights below match the permanent exported platform layout above.
   const elevatedPatrols=[
    {x:2052,y:132.5,minX:1995,maxX:2110},
    {x:3357.5,y:270,minX:3260,maxX:3455},
    {x:5510,y:355,minX:5375,maxX:5645}
   ];
   elevatedPatrols.forEach((p,n)=>world8Squirrels.push({type:'world8Squirrel',alive:true,motion:'patrol',x:p.x,minX:p.minX,maxX:p.maxX,y:p.y-30,direction:n%2===0?1:-1,speed:34,animTime:0,restTimer:0,restEvery:3.8,paused:0,frame:0}));
  }
  if(index===30){
   // Three additional squirrels patrol existing flat/near-flat invisible Nightfall Bridge platforms.
   // Their patrol limits stay inside the exported platform edges; no platforms are created.
   const elevatedPatrols=[
    {x:545,y:345,minX:455,maxX:635},
    {x:1787.5,y:280,minX:1690,maxX:1885},
    {x:3125,y:315,minX:2985,maxX:3265}
   ];
   elevatedPatrols.forEach((p,n)=>world8Squirrels.push({type:'world8Squirrel',alive:true,motion:'patrol',x:p.x,minX:p.minX,maxX:p.maxX,y:p.y,direction:n%2===0?1:-1,speed:34,animTime:0,restTimer:0,restEvery:3.8,paused:0,frame:0}));
  }
 }
 // World 8.4 – The Last Beacon: exact platform export (level 32).
 // Keep the existing floor sections and opening gap; replace only the 24 raised platforms.
 if(index===31){
  const gapStart=2578,gapWidth=270;
  const world84ExportPlatforms=[
   {x:560,y:245,w:413,left:245,right:245,invisible:false},
   {x:1240,y:350,w:220,left:350,right:350,invisible:false},
   {x:1810,y:355,w:240,left:355,right:355,invisible:false},
   {x:1600,y:400,w:110,left:400,right:400,invisible:false},
   {x:3480,y:365,w:205,left:365,right:365,invisible:false},
   {x:490,y:305,w:60,left:305,right:305,invisible:false},
   {x:475,y:375,w:60,left:375,right:375,invisible:false},
   {x:1550,y:165,w:230,left:165,right:165,invisible:false},
   {x:4095,y:370,w:220,left:370,right:370,invisible:false},
   {x:4500,y:305,w:180,left:305,right:305,invisible:false},
   {x:5900,y:315,w:180,left:315,right:315,invisible:false},
   {x:1465,y:285,w:60,left:285,right:285,invisible:false},
   {x:1780,y:275,w:60,left:275,right:275,invisible:false},
   {x:3870,y:190,w:90,left:190,right:190,invisible:false},
   {x:1970,y:190,w:125,left:190,right:190,invisible:false},
   {x:3750,y:295,w:140,left:295,right:295,invisible:false},
   {x:2345,y:230,w:230,left:400,right:230,invisible:true},
   {x:2195,y:245,w:455,left:255,right:245,invisible:true},
   {x:2250,y:310,w:40,left:310,right:310,invisible:true},
   {x:2255,y:370,w:36,left:370,right:370,invisible:true},
   {x:2755,y:230,w:155,left:230,right:230,invisible:true},
   {x:2650,y:230,w:105,left:245,right:230,invisible:true},
   {x:3170,y:380,w:200,left:380,right:380,invisible:true},
   {x:3165,y:300,w:190,left:300,right:300,invisible:false}
  ];
  platforms=[
   [0,GROUND,2578,90],
   [2848,GROUND,len-2848,90],
   ...world84ExportPlatforms.map(p=>[p.x,p.y,p.w,18])
  ];
  world84ExportPlatforms.forEach((p,i)=>{
   const ref=platforms[i+2],m=editorMeta(ref,'base-'+(i+2));
   m.leftY=p.left;m.rightY=p.right;m.invisible=p.invisible;
  });
  // Retain the existing firepower pickup's platform anchor.
  const ledges=[[560,245,413,18],[1240,350,220,18],[1810,355,240,18],[1600,400,110,18],[3480,365,205,18]];
  // World 8.4: clear every previously generated/high coin and lay out five-coin groups along the ground route, with ten coin-spacings between groups.
  gems.length=0;
  const coinSpacing=36,firstCoinX=420,coinGroupSize=5,groupStride=15*coinSpacing;
  for(let groupX=firstCoinX;groupX+coinGroupSize*coinSpacing<len-180;groupX+=groupStride){
   for(let n=0;n<coinGroupSize;n++)gems.push({x:groupX+n*coinSpacing,y:GROUND-48,taken:false,value:1});
  }
  // Determine the boss arena boundary before placing the red ten-point coins.
  const arenaLeft=Math.max(0,len-VIEW_W);
  // Three large red ten-point coins, each fixed above one of the highest platforms.
  [[1665,113],[3915,138],[2032,138]].forEach(([x,y])=>gems.push({x,y,taken:false,value:10,redTen:true}));
  // Firepower remains on the fourth raised ledge; World 8.4 has no double-jump pickup.
  powerups.push({x:ledges[3][0]+ledges[3][2]*.55,y:ledges[3][1]-34,taken:false,type:'fire'});
  // Four single rats enter at spaced intervals along the route; never spawn them in pairs.
  const routeStart=850,routeEnd=arenaLeft-600;
  for(let n=0;n<4;n++){
   let x=Math.round(routeStart+(routeEnd-routeStart)*n/3);
   // Keep each patrol entirely on its side of the floor opening.
   const onLeftSide=x<gapStart+gapWidth/2;
   if(x>gapStart-58&&x<gapStart+gapWidth+58)x=onLeftSide?gapStart-60:gapStart+gapWidth+60;
   const min=onLeftSide?Math.max(routeStart,x-58):Math.max(gapStart+gapWidth+53,x-58);
   const max=onLeftSide?Math.min(gapStart-53,x+58):Math.min(routeEnd,x+58);
   const direction=n%2===0?1:-1,speed=72;
   enemies.push({type:'world84PatrolRat',x,y:GROUND,v:speed*direction,min,max,alive:true,active:true,facing:direction,phase:n*.8,frameTimer:0});
  }
  // Four pairs of repository bats enter at later stages and fly right-to-left past BAZ.
  const batHeights=[150,225,185,265,135,245,195,275];
  for(let pair=0;pair<4;pair++){
   const stageX=Math.round(routeStart+(routeEnd-routeStart)*(pair+.45)/4);
   for(let member=0;member<2;member++){
    const i=pair*2+member;
    enemies.push({type:'w4Bat',x:0,y:batHeights[i],baseY:batHeights[i],v:-(150+member*38+pair*7),min:0,max:0,phase:i*.83,pairMember:member,alive:false,active:false,spawnAt:stageX});
   }
  }
  // One owl flies continuously from right to left through the main windmill route,
  // and is kept well away from the final boss scene.
  enemies.push(
   {type:'snowOwl',x:routeEnd,y:155,baseY:155,state:'flying',vx:-190,flightClock:0,diveOnPass:false,phase:0,alive:true}
  );
  // Guard the World 8.4 end scene with the repository's rat boss sprite.
  enemies.push({type:'world8RatBoss',x:goal.x-270,y:GROUND,v:0,alive:true,fightStarted:false,bossPhase:'idle',frameIndex:0,frameTimer:0,facing:-1,hp:10,maxHp:10,stompHits:0,shotsTaken:0,nextShotAllowedAt:0});
}
}function drawBackground(){
 if(level>=28&&level<=31){
  const bg=world8Backgrounds[level-28];
  ctx.fillStyle=level===31?'#6b452e':'#18233d';ctx.fillRect(0,0,W,H);
  if(bg.complete&&bg.naturalWidth){
   const iw=bg.naturalWidth,ih=bg.naturalHeight,drawW=iw*(H/ih);
   if(level===28||level===29){
    // Repeat World 8.1 and 8.2 to the end of each level, mirroring every other tile.
    for(let tile=Math.floor(camera/drawW);tile<=Math.ceil((camera+VIEW_W)/drawW);tile++){
     const tileX=tile*drawW-camera;
     if(Math.abs(tile%2)===1){
      ctx.save();ctx.translate(tileX+drawW,0);ctx.scale(-1,1);
      ctx.drawImage(bg,0,0,iw,ih,0,0,drawW+1,H);ctx.restore();
     }else ctx.drawImage(bg,0,0,iw,ih,tileX,0,drawW+1,H);
    }
   }else{
    const backgroundCamera=Math.min(Math.max(0,drawW-VIEW_W),camera);
    ctx.drawImage(bg,-backgroundCamera,0,drawW,H);
   }
  }
  return;
 }
 if(level>=24&&level<=27){
  const bg=world7Backgrounds[level-24];
  if(bg.complete&&bg.naturalWidth){
   const iw=bg.naturalWidth,ih=bg.naturalHeight,scale=H/ih,drawW=iw*scale;
   ctx.fillStyle='#173b58';ctx.fillRect(0,0,W,H);
   if(level===26){
    // World 7.3: repeat the seamless four-tile sequence normal, mirrored,
    // mirrored, normal. Pixel-snap shared boundaries to avoid fractional gaps.
    const firstTile=Math.floor(camera/drawW),lastTile=Math.ceil((camera+VIEW_W)/drawW);
    for(let tile=firstTile;tile<=lastTile;tile++){
     const left=Math.floor(tile*drawW-camera),right=Math.ceil((tile+1)*drawW-camera),tileWidth=right-left;
     const patternTile=((tile%4)+4)%4,mirrored=patternTile===1||patternTile===2;
     if(mirrored){
      ctx.save();ctx.translate(left+tileWidth,0);ctx.scale(-1,1);
      ctx.drawImage(bg,0,0,iw,ih,0,0,tileWidth,H);ctx.restore();
     }else ctx.drawImage(bg,0,0,iw,ih,left,0,tileWidth,H);
    }
   }else{
    for(let tile=Math.floor(camera/drawW);tile<=Math.ceil((camera+VIEW_W)/drawW);tile++){
     const tileX=tile*drawW-camera;
     if(Math.abs(tile%2)===1){
      ctx.save();ctx.translate(tileX+drawW,0);ctx.scale(-1,1);
      ctx.drawImage(bg,0,0,iw,ih,0,0,drawW+1,H);ctx.restore();
     }else ctx.drawImage(bg,0,0,iw,ih,tileX,0,drawW+1,H);
    }
   }
   return;
  }
 }
 if(level>=16&&level<=19){
  const bg=crystalCavernsBackgrounds[level-16];
  if(bg.complete&&bg.naturalWidth){
   const iw=bg.naturalWidth,ih=bg.naturalHeight,scale=H/ih,drawW=iw*scale,drawH=ih*scale;
   ctx.fillStyle='#171b43';ctx.fillRect(0,0,W,H);
   for(let tile=Math.floor(camera/drawW);tile<=Math.ceil((camera+VIEW_W)/drawW);tile++){
    const tileX=tile*drawW-camera;
    if(Math.abs(tile%2)===1){
     // Mirror alternate World 5.1 tiles so the panorama's left/right edges meet.
     ctx.save();ctx.translate(tileX+drawW,0);ctx.scale(-1,1);
     ctx.drawImage(bg,0,0,iw,ih,0,0,drawW+1,H);ctx.restore();
    }else ctx.drawImage(bg,0,0,iw,ih,tileX,0,drawW+1,H);
   }
   return;
  }
 }
 if(level>=12&&level<=15){
  const bg=world4Background;
  if(bg.complete&&bg.naturalWidth){
   // Fit each World 4 panorama exactly from the top to the bottom of the game view.
   // Repeat horizontally as the camera advances; BAZ's position is independent.
   const iw=bg.naturalWidth,ih=bg.naturalHeight,drawW=iw*(H/ih);
   ctx.fillStyle='#527f70';ctx.fillRect(0,0,W,H);
   for(let tile=Math.floor(camera/drawW);tile<=Math.ceil((camera+VIEW_W)/drawW);tile++)ctx.drawImage(bg,0,0,iw,ih,tile*drawW-camera,0,drawW,H);
   return;
  }
 }
 if(level>=8&&level<=11){
  const bg=frostpeakBackgrounds[level-8];
  if(bg.complete&&bg.naturalWidth){
   const iw=bg.naturalWidth,ih=bg.naturalHeight,scale=H/ih,drawW=iw*scale,drawH=ih*scale;
   ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
   for(let tile=Math.floor(camera/drawW);tile<=Math.ceil((camera+VIEW_W)/drawW);tile++)ctx.drawImage(bg,0,0,iw,ih,tile*drawW-camera,30,drawW,drawH);
   drawDistantVultures();
   return;
  }
 }
 if(level>=4&&level<=7){
  const bg=iceBackgrounds[level-4];
  if(bg.complete&&bg.naturalWidth){
   const iw=bg.naturalWidth,ih=bg.naturalHeight,scale=H/ih,drawW=iw*scale,drawH=ih*scale;
   ctx.fillStyle='#c9eaf5';ctx.fillRect(0,0,W,H);
   for(let tile=Math.floor(camera/drawW);tile<=Math.ceil((camera+VIEW_W)/drawW);tile++)ctx.drawImage(bg,0,0,iw,ih,tile*drawW-camera,30,drawW,drawH);
   return;
  }
 }
 if(level===3&&meadow4Background.complete&&meadow4Background.naturalWidth){const iw=meadow4Background.naturalWidth,ih=meadow4Background.naturalHeight,scale=H/ih,drawW=iw*scale,drawH=ih*scale;ctx.fillStyle='#39b9ed';ctx.fillRect(0,0,W,H);for(let tile=Math.floor(camera/drawW);tile<=Math.ceil((camera+VIEW_W)/drawW);tile++)ctx.drawImage(meadow4Background,0,0,iw,ih,tile*drawW-camera,30,drawW,drawH);return;}
 if(level===2&&meadow3Background.complete&&meadow3Background.naturalWidth){const iw=meadow3Background.naturalWidth,ih=meadow3Background.naturalHeight,scale=H/ih,drawW=iw*scale,drawH=ih*scale;ctx.fillStyle='#39b9ed';ctx.fillRect(0,0,W,H);for(let tile=Math.floor(camera/drawW);tile<=Math.ceil((camera+VIEW_W)/drawW);tile++)ctx.drawImage(meadow3Background,0,0,iw,ih,tile*drawW-camera,30,drawW,drawH);return;}
 if(level===1&&meadow2Background.complete&&meadow2Background.naturalWidth){const iw=meadow2Background.naturalWidth,ih=meadow2Background.naturalHeight,scale=H/ih,drawW=iw*scale,drawH=ih*scale;ctx.fillStyle='#39b9ed';ctx.fillRect(0,0,W,H);for(let tile=Math.floor(camera/drawW);tile<=Math.ceil((camera+VIEW_W)/drawW);tile++)ctx.drawImage(meadow2Background,0,0,iw,ih,tile*drawW-camera,30,drawW,drawH);return;}
 if(level===0&&meadowBackground.complete&&meadowBackground.naturalWidth){const iw=meadowBackground.naturalWidth,ih=meadowBackground.naturalHeight,scale=meadowBackgroundScale(),drawW=iw*scale,drawH=ih*scale;ctx.fillStyle='#39b9ed';ctx.fillRect(0,0,W,H);for(let tile=Math.floor(camera/drawW);tile<=Math.ceil((camera+VIEW_W)/drawW);tile++){const tileX=tile*drawW-camera;if(Math.abs(tile%2)===1){ctx.save();ctx.translate(tileX+drawW,0);ctx.scale(-1,1);ctx.drawImage(meadowBackground,0,0,iw,ih,0,30,drawW+1,drawH);ctx.restore();}else ctx.drawImage(meadowBackground,0,0,iw,ih,tileX,30,drawW+1,drawH);}return;}
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,world.sky[0]);g.addColorStop(.72,world.sky[1]);g.addColorStop(1,world.sky[2]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 const theme=level>>2;
 if(level>=4&&level<=7){ctx.fillStyle='#c9eaf5';ctx.fillRect(0,0,W,H);return;} // Never show the old desert fallback over an ice-world panorama.
 if(theme===0||theme===5){ctx.fillStyle=world.accent;ctx.beginPath();ctx.arc(790,100,theme===5?30:38,0,Math.PI*2);ctx.fill()}
 // Distant silhouettes are specific to each biome, with a slow parallax drift.
 if(theme===0){for(let i=0;i<8;i++){let x=i*175-camera*.16;ctx.fillStyle=i%2?'#69ad83':'#86c99a';ctx.beginPath();ctx.ellipse(x+100,GROUND+15,145,75,0,Math.PI,Math.PI*2);ctx.fill()}}
 else if(theme===1){
  for(let i=0;i<6;i++){let x=i*245-camera*.16,peak=205+(i%3)*32;ctx.fillStyle=i%2?'#d9a05e':'#c4874e';ctx.beginPath();ctx.moveTo(x,GROUND);ctx.lineTo(x+120,peak);ctx.lineTo(x+245,GROUND);ctx.closePath();ctx.fill();ctx.fillStyle='#f3d39a';ctx.beginPath();ctx.moveTo(x+120,peak);ctx.lineTo(x+151,GROUND);ctx.lineTo(x+245,GROUND);ctx.closePath();ctx.fill()}
  // Distant saguaro silhouettes instead of woodland trees.
  for(let i=0;i<9;i++){let x=i*190+45-camera*.23,y=GROUND-42-(i%3)*13;rect(x-5,y-45,10,48,'#8d9b56');rect(x-19,y-34,14,7,'#8d9b56');rect(x-19,y-43,7,16,'#8d9b56');rect(x+5,y-25,14,7,'#8d9b56');rect(x+12,y-36,7,18,'#8d9b56')}
 }
 else if(theme===2){for(let i=0;i<8;i++){const x=i*230-camera*.16,base=GROUND,crest=300+(i%3)*34;ctx.fillStyle=i%2?'#d9ad70':'#c99458';ctx.beginPath();ctx.moveTo(x,base);ctx.quadraticCurveTo(x+65,crest-26,x+128,crest);ctx.quadraticCurveTo(x+178,crest+22,x+230,base);ctx.closePath();ctx.fill();ctx.strokeStyle='#edc98f';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+30,base-4);ctx.quadraticCurveTo(x+75,crest-24,x+128,crest+3);ctx.stroke()}}
 else if(theme===3){for(let i=0;i<12;i++){let x=i*125-camera*.19,h=185+(i*37%90);ctx.fillStyle=i%2?'#315e50':'#3c7257';ctx.beginPath();ctx.moveTo(x,GROUND);ctx.lineTo(x+62,GROUND-h);ctx.lineTo(x+124,GROUND);ctx.closePath();ctx.fill();ctx.fillStyle='#527f5a';ctx.beginPath();ctx.arc(x+62,GROUND-h+12,35,0,Math.PI*2);ctx.fill()}}
 else if(theme===4){for(let i=0;i<9;i++){let x=i*160-camera*.18;ctx.fillStyle='#313b78';ctx.beginPath();ctx.moveTo(x,GROUND);ctx.lineTo(x+80,190+(i%2)*45);ctx.lineTo(x+160,GROUND);ctx.fill();ctx.fillStyle='#70e8db';ctx.beginPath();ctx.moveTo(x+80,225);ctx.lineTo(x+65,GROUND);ctx.lineTo(x+95,GROUND);ctx.closePath();ctx.fill()}}
 else if(theme===5){for(let i=0;i<12;i++){const x=i*205-camera*.18,y=260+(i%4)*48;drawCloudShape(x+65,y,150+(i%3)*32,68+(i%2)*12,.34+(i%3)*.08)}}
 else if(theme===6){for(let i=0;i<8;i++){let x=i*180-camera*.18,peak=205+(i%2)*55;ctx.fillStyle='#704657';ctx.beginPath();ctx.moveTo(x,GROUND);ctx.lineTo(x+90,peak);ctx.lineTo(x+180,GROUND);ctx.fill();ctx.fillStyle='#ffbd70';ctx.beginPath();ctx.moveTo(x+90,peak);ctx.lineTo(x+78,peak+43);ctx.lineTo(x+105,peak+35);ctx.closePath();ctx.fill()}}
 else{for(let i=0;i<8;i++){let x=i*210-camera*.18;ctx.fillStyle='#242f53';ctx.fillRect(x+20,260,150,210);ctx.fillStyle='#475475';ctx.fillRect(x+40,220,110,250);ctx.fillStyle='#202a49';ctx.fillRect(x+65,285,60,185);ctx.fillStyle='#ff777c';ctx.fillRect(x+88,320,18,70)}}
 if(theme!==1){for(let i=0;i<7;i++){let x=((i*230-camera*.13)%(W+300)+W+300)%(W+300)-100;if(theme===5)drawCloudShape(x,65+(i*43)%120,95+(i%3)*22,43+(i%2)*8,.72);else{ctx.fillStyle=theme===4?'#8be9dc':'#ffffffaa';ctx.beginPath();ctx.ellipse(x,65+(i*43)%120,38,13,0,0,Math.PI*2);ctx.fill()}}}
}
function addFrostIcePlatforms(stage,len){
 // Fixed, stage-specific ice-block coordinates. No random platform placement.
 // Only the main raised blocks remain; the low intermediate ice steps have
 // been removed throughout World 2 so none sit close to the snow floor.
 const layouts=[
  [[435,204,3],[1140,236,2],[1815,236,2]],
  [[164,204,3],[370,204,3],[850,204,3],[1060,204,3],[1790,204,2]],
  [[150,177,3],[150,240,2],[445,177,4],[900,204,2],[1500,177,3],[1535,240,2]],
  [[377,204,2],[870,170,3],[1530,204,3],[1775,204,2]]
 ];
 const previewScale=H/(416*2048/2496),blockH=42*previewScale;
 const sprites={2:ice2PlatformSprite,3:ice3PlatformSprite,4:ice4PlatformSprite};
 frostPlatforms=[];
 for(let tile=0;tile*2496*H/416<len;tile++){
  for(const [left,top,count] of layouts[stage]||layouts[0]){
   const sprite=sprites[count],ratio=count===2?1028/504:count===3?742/250:844/220;
   const x=tile*2496*H/416+left*previewScale,y=30+top*previewScale,w=blockH*ratio;
   platforms.push([x+w*.025,y,w*.95,12]);
   frostPlatforms.push({x,y,w,h:blockH,sprite});
   // One coin at each main block: fixed with the platform layout.
   gems.push({x:x+w/2,y:y-24,taken:false});
  }
 }
}
function drawPlatforms(){
 // World 8.4 alone uses invisible collision platforms; its background contains the finished walkway artwork.
 if(level===31)return;
 // World 4 woodland ledges are painted as moss-covered timber shelves.
 if(level>=12&&level<=15){
  world4Platforms.forEach(p=>{
   if(editorIsInvisible(p)||editorHasSlope(p))return;
   const sx=p.x-camera;if(sx+p.w< -24||sx>W+24)return;
   if(world4PlatformSprite.complete&&world4PlatformSprite.naturalWidth){
    // Keep the artwork at its raised position while the landing hitbox stays 10px lower.
    ctx.drawImage(world4PlatformSprite,sx,p.y-p.h-10,p.w,p.h);
   }else{
    rounded(sx,p.y-22,p.w,4,2,'#47764b');rounded(sx,p.y-20,p.w,3,1,'#654b36');
   }
  });
  return;
 }
 // World 3 uses its supplied platform art as raised cactus-jump footholds.
 // World 5 uses visible timber walkways aligned to its platform collision surfaces.
 if(level>=16&&level<=19){
  platforms.forEach((ref,platformIndex)=>{
   if(editorIsInvisible(ref)||editorHasSlope(ref))return;const [x,y,w,h]=ref;
   const sx=x-camera;
   if(sx+w< -24||sx>W+24)return;
   const plankY=y-2,plankH=19;
   ctx.save();
   ctx.shadowColor='rgba(20,12,7,.38)';ctx.shadowBlur=5;ctx.shadowOffsetY=4;
   const wood=ctx.createLinearGradient(0,plankY,0,plankY+plankH);
   wood.addColorStop(0,'#d6a15d');wood.addColorStop(.35,'#a96d38');wood.addColorStop(1,'#684126');
   ctx.fillStyle=wood;ctx.fillRect(sx,plankY,w,plankH);
   ctx.restore();
   // Individual board seams, grain marks and nail heads make the ledges read as wood.
   ctx.fillStyle='#e7bb7c';ctx.fillRect(sx,plankY,w,4);
   ctx.fillStyle='#754526';ctx.fillRect(sx,plankY+plankH-3,w,3);
   for(let k=0;k<w;k+=46){
    const bx=sx+k;
    if(k>0){ctx.fillStyle='rgba(64,36,19,.65)';ctx.fillRect(bx,plankY+4,2,plankH-7);}
    ctx.strokeStyle='rgba(244,195,125,.48)';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(bx+7,plankY+9);ctx.quadraticCurveTo(bx+17,plankY+6,bx+29,plankY+10);ctx.stroke();
    ctx.fillStyle='#51402f';ctx.beginPath();ctx.arc(bx+5,plankY+6,1.6,0,Math.PI*2);ctx.fill();
    if(k+34<w){ctx.beginPath();ctx.arc(bx+Math.min(38,w-k-5),plankY+14,1.5,0,Math.PI*2);ctx.fill();}
   }
  });
  return;
 }
 if(level>=8&&level<=27){
  if(level<=11)world3Platforms.forEach(p=>{
   const ref=platforms.slice(1).find(v=>Math.abs(v[0]-p.x)<4&&Math.abs(v[1]+50-p.y)<5);if(ref&&(editorIsInvisible(ref)||editorHasSlope(ref)))return;
   const sx=p.x-camera;
   if(sx+p.w< -24||sx>W+24)return;
   if(p.sprite.complete&&p.sprite.naturalWidth)ctx.drawImage(p.sprite,sx,p.y-p.h,p.w,p.h);
  });
  // World 6 only: draw its cloud platforms explicitly before the legacy
  // later-world early return, using strong contrast against the sky.
  if(level>=20&&level<=23)platforms.forEach(([x,y,w,h],platformIndex)=>{
   const state=world6PlatformStates.find(p=>p.index===platformIndex);
   if(state&&(state.hiddenUntil>elapsed||state.vanishAt!==null&&state.vanishAt<=elapsed))return;const ref=platforms[platformIndex];if(editorIsInvisible(ref)||editorHasSlope(ref))return;
   const sx=x-camera;
   if(sx+w< -24||sx>W+24)return;
   if(y>=GROUND-1&&x===0)return;
   ctx.save();
   ctx.shadowColor='rgba(12,42,76,.8)';ctx.shadowBlur=12;ctx.shadowOffsetY=7;
   if(state?.crumble){rounded(sx+2,y-1,w-4,17,8,'#a9d9ed');rounded(sx+5,y-3,w-10,10,6,'#d9f2fa');ctx.strokeStyle='#76a9c0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sx+w*.28,y-1);ctx.lineTo(sx+w*.39,y+5);ctx.lineTo(sx+w*.34,y+12);ctx.moveTo(sx+w*.39,y+5);ctx.lineTo(sx+w*.57,y+1);ctx.lineTo(sx+w*.67,y+12);ctx.stroke();ctx.restore();return;}
   rounded(sx+2,y-1,w-4,17,8,'#17618f');
   ctx.restore();
   rounded(sx+5,y-3,w-10,10,6,'#42b9e8');
   ctx.fillStyle='#fff';ctx.beginPath();
   ctx.ellipse(sx+w*.2,y-7,Math.min(25,w*.14),11,0,Math.PI,Math.PI*2);
   ctx.ellipse(sx+w*.43,y-12,Math.min(32,w*.17),16,0,Math.PI,Math.PI*2);
   ctx.ellipse(sx+w*.68,y-10,Math.min(29,w*.16),14,0,Math.PI,Math.PI*2);
   ctx.ellipse(sx+w*.86,y-6,Math.min(21,w*.12),9,0,Math.PI,Math.PI*2);
   ctx.fill();
   ctx.strokeStyle='#d9f7ff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sx+14,y+1);ctx.lineTo(sx+w-14,y+1);ctx.stroke();
  });
  return;
 }
 if(level>=4&&level<=7){
  frostPlatforms.forEach(p=>{
   const ref=platforms.slice(1).find(v=>Math.abs(v[0]-p.x)<4&&Math.abs(v[1]-p.y)<5);if(ref&&(editorIsInvisible(ref)||editorHasSlope(ref)))return;
   const sx=p.x-camera;
   if(sx+p.w< -24||sx>W+24)return;
   if(p.sprite.complete&&p.sprite.naturalWidth){
    // Transparent headroom in each supplied sprite is ~12%; the visible
    // ice top aligns with the invisible collision strip at p.y.
    ctx.drawImage(p.sprite,sx,p.y-p.h*.12,p.w,p.h);
   }
  });
  return;
 }
 const theme=level>>2;
 platforms.forEach((ref,platformIndex)=>{const [x,y,w,h]=ref;if(editorIsInvisible(ref)||editorHasSlope(ref))return;if((level<=3||level>=28&&level<=30)&&x===0&&y===GROUND)return;let sx=x-camera;if(sx+w< -20||sx>W+20)return;
 // World 6 cloud ledges need a strong silhouette against the pale sky.
 // Draw a deep blue underside, saturated cyan body, and bright white cloud
 // lobes so every landing surface is distinct from the background clouds.
 if(level>=20&&level<=23&&h<=20){
  ctx.save();
  ctx.shadowColor='rgba(18,55,91,.55)';ctx.shadowBlur=9;ctx.shadowOffsetY=6;
  ctx.fillStyle='#285a83';ctx.beginPath();ctx.ellipse(sx+w/2,y+8,w*.52,13,0,0,Math.PI*2);ctx.fill();
  ctx.restore();
  rounded(sx+5,y-1,w-10,15,7,'#3f9fc7');
  ctx.fillStyle='#176b9b';ctx.fillRect(sx+13,y+9,w-26,5);
  ctx.fillStyle='#ffffff';ctx.beginPath();
  ctx.ellipse(sx+w*.18,y-3,Math.min(25,w*.14),11,0,Math.PI,Math.PI*2);
  ctx.ellipse(sx+w*.38,y-8,Math.min(31,w*.17),16,0,Math.PI,Math.PI*2);
  ctx.ellipse(sx+w*.64,y-7,Math.min(29,w*.16),15,0,Math.PI,Math.PI*2);
  ctx.ellipse(sx+w*.84,y-3,Math.min(23,w*.13),10,0,Math.PI,Math.PI*2);
  ctx.fill();
  ctx.strokeStyle='#d5f5ff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sx+12,y+2);ctx.lineTo(sx+w-12,y+2);ctx.stroke();
  return;
 }
 const base=world.soil,top=world.ground;
 rounded(sx,y,w,h,theme===7?1:4,base);
 if(theme===0||theme===3){rect(sx+2,y+11,w-4,h-11,base);if(level>3||theme===3){for(let k=12;k<w-8;k+=34){rect(sx+k,y+24,18,5,'#704b39');rect(sx+k+4,y+31,10,4,'#c18a55')}}}
 else if(theme===1){rect(sx+2,y+12,w-4,h-12,'#a97843');for(let k=8;k<w-12;k+=42){rect(sx+k,y+22,30,3,'#e4bd79');rect(sx+k+12,y+36,3,8,'#815b3c')}}
 else if(theme===2){rect(sx+2,y+10,w-4,h-10,'#a97843');for(let k=8;k<w-12;k+=42){rect(sx+k,y+22,30,3,'#e4bd79');rect(sx+k+12,y+36,3,8,'#815b3c')}}
 else if(theme===4){rect(sx+2,y+10,w-4,h-10,'#41466e');for(let k=10;k<w-8;k+=32){rect(sx+k,y+18,13,4,'#74e5d5');rect(sx+k+5,y+30,5,10,'#2b365d')}}
 else if(theme===5){drawCloudShape(sx+w/2,y+1,w+14,34,.98);rect(sx+14,y+7,w-28,Math.max(5,h-7),'#9bb4ce');rect(sx+20,y+10,w-40,4,'#e7f8ff')}
 else if(theme===6){rect(sx+2,y+10,w-4,h-10,'#75464a');for(let k=8;k<w-8;k+=28){rect(sx+k,y+18,18,5,'#d47a53');rect(sx+k+6,y+30,8,5,'#4b3544')}}
 else{rect(sx+2,y+10,w-4,h-10,'#343c59');for(let k=8;k<w-8;k+=32){rect(sx+k,y+18,22,5,'#7b87a5');rect(sx+k+7,y+28,8,12,'#202b49')}}
 rounded(sx-3,y-8,w+6,17,theme===7?1:4,top);
 rect(sx+3,y-5,w-6,5,theme===1?'#e9c27c':theme===2?'#f0d091':theme===4?'#9af5e8':theme===6?'#ffc17a':'#b7ed83');
 if(theme===1){for(let k=20;k<w-10;k+=48){rect(sx+k,y-12,6,5,'#e5c27b')}}
 if(theme===7){for(let k=14;k<w-8;k+=45){rect(sx+k,y-17,18,10,'#596784')}}
 });
}function drawScenery(){
 if(level>=28&&level<=31)return; // World 8 uses only its supplied background images.
 if(level<=19||(level>=20&&level<=27))return; // Worlds 6 and 7 do not use the surface-biome decorative scenery.
 const theme=level>>2;
 // Repeating props use deterministic size and spacing so every stage has a composed, distinct backdrop.
 for(let i=0;i<34;i++){
  const wx=i*215+55,sx=wx-camera*.72;if(sx< -95||sx>W+95)continue;
  const scale=.72+(i*17%5)*.13,ground=level>=21?300+(i%4)*42:GROUND;
  ctx.save();ctx.translate(sx,ground);ctx.scale(scale,scale);
  if(theme===0){
   // Meadows: rounded leafy trees, flowering shrubs and occasional fence posts.
   rect(-5,-61,10,61,'#80533a');ctx.fillStyle=i%2?'#329653':'#3b9b55';ctx.beginPath();ctx.arc(0,-76,30,0,Math.PI*2);ctx.arc(-22,-59,21,0,Math.PI*2);ctx.arc(22,-59,22,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#ffdc65';for(let k=0;k<3;k++){ctx.beginPath();ctx.arc(-15+k*14,-77+(k%2)*12,4,0,Math.PI*2);ctx.fill()}
  }else if(theme===1){
   // Desert: unmistakable saguaro cacti, dry scrub and sun-bleached rock; no trees.
   rect(-5,-67,10,67,'#66894d');rect(-22,-45,17,7,'#66894d');rect(-22,-57,7,19,'#66894d');rect(5,-35,18,7,'#66894d');rect(16,-49,7,21,'#66894d');
   rect(-2,-63,2,58,'#9fba70');ctx.fillStyle=i%3?'#ad8651':'#c19a62';ctx.beginPath();ctx.ellipse(34,-8,19,7,-.15,0,Math.PI*2);ctx.fill();
   if(i%3===0){ctx.fillStyle='#e7b66f';ctx.beginPath();ctx.arc(-35,-7,12,Math.PI,Math.PI*2);ctx.fill();rect(-47,-7,24,7,'#b98751')}
  }else if(theme===2){
   // Frost: snow-loaded firs and icy boulders.
   rect(-4,-57,8,57,'#718a9a');ctx.fillStyle='#477e91';for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(0,-112+k*25);ctx.lineTo(-31,-52+k*19);ctx.lineTo(31,-52+k*19);ctx.closePath();ctx.fill();ctx.fillStyle='#f2fcff';ctx.beginPath();ctx.moveTo(0,-112+k*25);ctx.lineTo(-20,-73+k*19);ctx.lineTo(0,-80+k*19);ctx.lineTo(18,-73+k*19);ctx.closePath();ctx.fill();ctx.fillStyle='#477e91'}
   ctx.fillStyle='#d8f3f8';ctx.beginPath();ctx.ellipse(38,-8,23,9,0,0,Math.PI*2);ctx.fill();
  }else if(theme===3){
   // Whispering Woods: tall trunks, layered broad canopies, hanging vines and fern clusters.
   rect(-7,-105,14,105,'#604b37');rect(-4,-95,4,37,'#98704b');ctx.strokeStyle='#604b37';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(0,-73);ctx.lineTo(-29,-101);ctx.moveTo(2,-80);ctx.lineTo(30,-111);ctx.stroke();
   for(let k=0;k<5;k++){ctx.fillStyle=['#285b43','#34734b','#438653','#55965a','#2e6848'][(i+k)%5];ctx.beginPath();ctx.arc(-24+k*12,-116-(k%2)*12,27,0,Math.PI*2);ctx.fill()}
   ctx.strokeStyle='#a6bd72';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(25,-105);ctx.quadraticCurveTo(40,-75,32,-55);ctx.stroke();
   ctx.fillStyle='#4d985b';for(let k=0;k<3;k++){ctx.beginPath();ctx.ellipse(-30+k*9,-12,7,18,-.5,0,Math.PI*2);ctx.fill()}
  }else if(theme===4){
   // Caverns: crystal clusters and glowing mineral spires.
   for(let k=0;k<3;k++){ctx.fillStyle=k%2?'#6ce5db':'#a2fff0';ctx.beginPath();ctx.moveTo(-20+k*19,0);ctx.lineTo(-13+k*19,-54-(k%2)*35);ctx.lineTo(-3+k*19,0);ctx.closePath();ctx.fill();ctx.fillStyle='#e0fffa';ctx.fillRect(-13+k*19,-43-(k%2)*35,3,20)}
   ctx.fillStyle='#4c5a8b';ctx.beginPath();ctx.ellipse(34,-8,22,10,0,0,Math.PI*2);ctx.fill();
  }else if(theme===5){
   // Sculpted cloud-bank props with a wind-bent flower.
   drawCloudShape(0,-12,88,54,.96);
   ctx.strokeStyle='#6caa9d';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-28);ctx.quadraticCurveTo(12,-58,25,-68);ctx.stroke();ctx.fillStyle='#ffdf7c';ctx.beginPath();ctx.arc(26,-69,7,0,Math.PI*2);ctx.fill();
  }else if(theme===6){
   // Emberfall: scorched stumps, volcanic rock and small glowing lava vents.
   rect(-5,-57,10,57,'#59404a');ctx.fillStyle='#70464a';ctx.beginPath();ctx.moveTo(-25,-8);ctx.lineTo(-20,-42);ctx.lineTo(-7,-32);ctx.lineTo(0,-51);ctx.lineTo(13,-30);ctx.lineTo(25,-8);ctx.closePath();ctx.fill();
   ctx.fillStyle='#ffb45f';ctx.beginPath();ctx.ellipse(0,-5,15,5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffdf82';ctx.fillRect(-3,-13,6,8);
  }else{
   // Citadel: ruined towers, battlements, banners and narrow lit windows.
   rect(-27,-92,54,92,'#303a59');rect(-34,-105,68,14,'#69748e');rect(-18,-119,12,15,'#46516f');rect(8,-119,12,15,'#46516f');rect(-7,-54,14,54,'#171f39');rect(-3,-82,6,12,'#ff777c');
   ctx.fillStyle='#aab4d0';ctx.fillRect(-39,-8,78,8);
  }
  ctx.restore();
 }
 // Small ground-level accents vary by biome; desert gets pebbles and dry tufts, not flowers or grass.
 if(!(theme===5&&level>=21)&&!(level>=24&&level<=27))for(let i=0;i<110;i++){let sx=(i*97-camera*.94)%(W+70);if(sx<0)sx+=W+70;
  if(theme===1){rect(sx,GROUND-5,5,3,'#c49a60');if(i%5===0)rect(sx+3,GROUND-9,3,4,'#9e9a59')}
  else if(theme===2){rect(sx,GROUND-6,4,6,'#e6f9ff')}
  else if(theme===4){rect(sx,GROUND-9,3,9,'#76e8db')}
  else if(theme===6){rect(sx,GROUND-5,5,3,'#d87550');if(i%7===0)rect(sx+3,GROUND-10,3,5,'#ffb45f')}
  else if(theme===7){rect(sx,GROUND-6,4,6,'#7b87a5')}
  else{rect(sx,GROUND-7,3,7,theme===3?'#4c8750':'#6aa95c');if(i%3===0)rect(sx-2,GROUND-10,7,4,world.accent)}
 }
}
function drawFirepowerPickup(p){
 const bob=Math.sin(elapsed*5+p.x)*4,x=p.x-camera,y=p.y+bob+(level>=16&&level<=19?-30:0)+(p.type!=='doubleJump'&&level>=12&&level<=15?-39:0);ctx.save();ctx.translate(x,y);
 if(p.type==='doubleJump'){
  ctx.globalAlpha=.3;ctx.fillStyle='#70f4ff';ctx.beginPath();ctx.arc(0,0,27,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  ctx.fillStyle='#16b9cf';ctx.beginPath();ctx.arc(0,0,17,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#d9ffff';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='bold 21px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('↑↑',0,1);ctx.restore();return;
 }
 ctx.globalAlpha=.28;ctx.fillStyle='#fff16b';ctx.beginPath();ctx.arc(0,0,24,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
 ctx.fillStyle='#f4a52e';ctx.beginPath();ctx.arc(0,0,15,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff4a5';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.stroke();
 ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(3,-11);ctx.lineTo(-6,2);ctx.lineTo(0,2);ctx.lineTo(-3,12);ctx.lineTo(8,-2);ctx.lineTo(2,-2);ctx.closePath();ctx.fill();ctx.restore();
}
function drawGem(g){
 const bob=Math.sin(elapsed*4+g.x)*4,x=g.x-camera,y=g.y+bob+(level>=16&&level<=19?-30:0)+(level>=12&&level<=15?-39:0),spin=.35+Math.abs(Math.sin(elapsed*5+g.x))*.65;
 if(g.redTen||g.sandyTen){
  const sandy=!!g.sandyTen,leaf=level===2,lightBlue=[6,26].includes(level),crystal=level===14,wood=[18,29].includes(level),reduced=[6,18,26,29].includes(level);
  ctx.save();ctx.translate(x,y);if(sandy||reduced||crystal||leaf)ctx.scale(.7,.7);
  const shadow=leaf?'#8bd45a':sandy?'#b58a54':crystal?'#42ffc0':lightBlue?'#a9d8eb':wood?'#694326':'#ff5364';
  const outer=leaf?'#315d20':sandy?'#49301c':crystal?'#087b55':lightBlue?'#83b9d0':wood?'#4a2c18':'#641322';
  const inner=leaf?'#79bd3e':sandy?'#b58a54':crystal?'#12b981':lightBlue?'#c8e8f3':wood?'#98643a':'#f02d49';
  const outline=leaf?'#c8f49a':sandy?'#f0d5a7':crystal?'#d8fff1':lightBlue?'#f2fbff':wood?'#d8b58a':'#ffd4d8';
  if(leaf){
   ctx.shadowColor='#8bd45a';ctx.shadowBlur=24;ctx.fillStyle='#315d20';ctx.beginPath();ctx.moveTo(0,36);ctx.bezierCurveTo(-13,18,-34,-7,-2,-37);ctx.bezierCurveTo(27,-30,37,-5,0,36);ctx.closePath();ctx.fill();ctx.shadowBlur=0;
   ctx.fillStyle='#79bd3e';ctx.beginPath();ctx.moveTo(0,29);ctx.bezierCurveTo(-10,13,-27,-7,-2,-30);ctx.bezierCurveTo(20,-25,29,-4,0,29);ctx.closePath();ctx.fill();
   ctx.strokeStyle='#d5f7a8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,29);ctx.quadraticCurveTo(-2,-1,-2,-28);ctx.moveTo(-1,5);ctx.lineTo(-15,-9);ctx.moveTo(-1,-7);ctx.lineTo(13,-19);ctx.stroke();
  }else if(crystal){
   ctx.shadowColor='#36ffc0';ctx.shadowBlur=28;
   ctx.fillStyle='#087b55';ctx.beginPath();ctx.moveTo(0,-35);ctx.lineTo(28,-13);ctx.lineTo(23,20);ctx.lineTo(0,35);ctx.lineTo(-23,20);ctx.lineTo(-28,-13);ctx.closePath();ctx.fill();
   ctx.shadowBlur=0;
   ctx.fillStyle='#12b981';ctx.beginPath();ctx.moveTo(0,-29);ctx.lineTo(21,-10);ctx.lineTo(17,16);ctx.lineTo(0,28);ctx.lineTo(-17,16);ctx.lineTo(-21,-10);ctx.closePath();ctx.fill();
   ctx.fillStyle='#9bffe0';ctx.beginPath();ctx.moveTo(0,-29);ctx.lineTo(21,-10);ctx.lineTo(0,1);ctx.lineTo(-21,-10);ctx.closePath();ctx.fill();
   ctx.fillStyle='#d8fff1';ctx.beginPath();ctx.moveTo(-13,-12);ctx.lineTo(-3,-24);ctx.lineTo(-5,-5);ctx.lineTo(-15,3);ctx.closePath();ctx.fill();
   ctx.fillStyle='#087b55';ctx.globalAlpha=.45;ctx.beginPath();ctx.moveTo(0,1);ctx.lineTo(17,16);ctx.lineTo(0,28);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
   ctx.strokeStyle='#d8fff1';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-29);ctx.lineTo(0,28);ctx.moveTo(-21,-10);ctx.lineTo(17,16);ctx.moveTo(21,-10);ctx.lineTo(-17,16);ctx.stroke();
  }else{
   ctx.shadowColor=shadow;ctx.shadowBlur=30;
   ctx.fillStyle=outer;ctx.beginPath();ctx.arc(0,0,34,0,Math.PI*2);ctx.fill();
   ctx.fillStyle=inner;ctx.beginPath();ctx.arc(0,0,29,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle=outline;ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,23,0,Math.PI*2);ctx.stroke();
  }
  ctx.shadowBlur=0;ctx.fillStyle=crystal?'#effff8':'#fff';ctx.font='bold 21px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('10',0,1);
  ctx.restore();return;
 }
 if(g.value===20){
  ctx.save();ctx.translate(x,y);ctx.scale(spin,1);
  ctx.shadowColor='#ffe47a';ctx.shadowBlur=20;
  ctx.fillStyle='#9a5314';ctx.beginPath();ctx.arc(0,0,44,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffbd35';ctx.beginPath();ctx.arc(0,0,39,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#fff1a6';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,31,0,Math.PI*2);ctx.stroke();
  ctx.shadowBlur=0;ctx.fillStyle='#fff9dc';ctx.font='bold 25px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('20',0,1);
  ctx.restore();return;
 }
 ctx.save();ctx.translate(x,y);ctx.scale(spin,1);if(g.green)ctx.scale(2,2);
 ctx.fillStyle=g.green?'#176b36':g.blue?'#145d9c':'#a75a24';ctx.beginPath();ctx.arc(0,1,13,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=g.green?'#49df70':g.blue?'#49c8ff':'#ffdb55';ctx.beginPath();ctx.arc(0,-1,11,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle=g.green?'#c9ffd4':g.blue?'#c7f3ff':'#fff2a1';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-1,7,0,Math.PI*2);ctx.stroke();
 ctx.fillStyle=g.green?'#12602d':g.blue?'#07518a':'#9b642a';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('B',0,0);
 ctx.restore();
}function drawDistantVultures(){
 if(level<8||level>11||!vultureSprite.complete||!vultureSprite.naturalWidth)return;
 // Two circling flocks are anchored to level coordinates, not the screen.
 const len=levels[level].length;
 [len*.34,len*.72].forEach((center,index)=>{
  if(center>=goal.x-450)return;
  const screenX=center-camera;
  if(screenX< -150||screenX>W+150)return;
  const proximity=Math.max(0,Math.min(1,(player.x-(center-430))/180,(center+430-player.x)/180));
  if(proximity<=0)return;
  const angle=elapsed*.72+index*1.35;
  ctx.save();ctx.globalAlpha=.48*proximity;
  for(let i=0;i<3;i++){
   const a=angle+i*Math.PI*2/3,radius=15+i*8;
   const x=screenX+Math.cos(a)*radius,y=128+Math.sin(a)*radius*.52;
   drawSheetSprite(vultureSprite,6,Math.floor(elapsed*5+i*1.8),x,y,25.5,18,Math.sin(a)>=0?1:-1);
  }
  ctx.restore();
 });
}
function drawWorld3Vultures(){
  if(level<8||level>11)return;
  world3Vultures.forEach(v=>{
   if(!v.alive||v.x>=goal.x-450||v.x-camera< -90||v.x-camera>W+90)return;
   drawSheetSprite(vultureSprite,6,Math.floor(elapsed*9+v.phase),v.x-camera,v.y+Math.sin(elapsed*2.3+v.phase)*5,114,81,v.dir,0,null,.055);
  });
 }
 function drawFullEnemyImage(img,x,y,w,h,flip=-1){
 if(!img.complete||!img.naturalWidth||!img.naturalHeight)return false;
 ctx.save();ctx.translate(x,y);ctx.scale(flip,1);
 ctx.drawImage(img,-w/2,-h/2,w,h);
 ctx.restore();return true;
}
 function drawCoyoteFrame(img,frame,x,y,w,h,flip=-1){
 if(!img.complete||!img.naturalWidth||!img.naturalHeight)return false;
 const cellWidth=img.naturalWidth/COYOTE_FRAME_COUNT;
 if(!Number.isFinite(cellWidth)||cellWidth<1)return drawFullEnemyImage(img,x,y,w,h,flip);
 const frameIndex=((frame%COYOTE_FRAME_COUNT)+COYOTE_FRAME_COUNT)%COYOTE_FRAME_COUNT;
 const sx=Math.floor(frameIndex*cellWidth),right=Math.floor((frameIndex+1)*cellWidth);
 if(right<=sx||right>img.naturalWidth)return drawFullEnemyImage(img,x,y,w,h,flip);
 ctx.save();ctx.translate(x,y);ctx.scale(flip,1);
 ctx.drawImage(img,sx,0,right-sx,img.naturalHeight,-w/2,-h/2,w,h);
 ctx.restore();return true;
}
function drawSheetSprite(img,frameCount,frame,x,y,w,h,flip=1,cropY=0,cropH=null,insetFraction=0){
 if(!img.complete||!img.naturalWidth)return false;
 const count=Math.max(1,Math.min(frameCount,Math.floor(img.naturalWidth)));
 const frameIndex=((frame%count)+count)%count,frameLeft=Math.round(frameIndex*img.naturalWidth/count),frameRight=Math.round((frameIndex+1)*img.naturalWidth/count),inset=Math.round((frameRight-frameLeft)*insetFraction),sourceX=frameLeft+inset,sourceRight=frameRight-inset,fw=sourceRight-sourceX,sourceY=Math.max(0,Math.min(img.naturalHeight-1,cropY)),sourceH=cropH===null?img.naturalHeight-sourceY:Math.max(1,Math.min(cropH,img.naturalHeight-sourceY));
 ctx.save();ctx.translate(x,y);ctx.scale(flip,1);ctx.drawImage(img,sourceX,sourceY,fw,sourceH,-w/2,-h/2,w,h);ctx.restore();return true;
}
function drawGridSprite(img,columns,rows,frame,x,y,w,h,flip=1,insetFraction=0){
 if(!img.complete||!img.naturalWidth||!img.naturalHeight)return false;
 const total=columns*rows,index=((frame%total)+total)%total,col=index%columns,row=Math.floor(index/columns);
 const cellW=img.naturalWidth/columns,cellH=img.naturalHeight/rows;
 const insetX=Math.round(cellW*insetFraction),insetY=Math.round(cellH*insetFraction);
 const sx=Math.round(col*cellW)+insetX,sy=Math.round(row*cellH)+insetY;
 const left=Math.round(col*cellW),right=Math.round((col+1)*cellW),top=Math.round(row*cellH),bottom=Math.round((row+1)*cellH);
 const sw=Math.max(1,right-left-insetX*2),sh=Math.max(1,bottom-top-insetY*2);
 ctx.save();ctx.translate(x,y);ctx.scale(flip,1);
 ctx.drawImage(img,sx,sy,sw,sh,-w/2,-h/2,w,h);ctx.restore();return true;
}
function drawWorld3BossFrame(frame,x,y){
 if(!world3BossSprite.complete||!world3BossSprite.naturalWidth)return;
 // The revised sheet uses 260px frame cells with 40px transparent gutters.
 const count=6,cellWidth=260,frameStride=300,index=Math.max(0,Math.min(count-1,frame));
 const sx=index*frameStride,sw=Math.min(cellWidth,world3BossSprite.naturalWidth-sx);
 if(sw<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(-1,1);ctx.drawImage(world3BossSprite,sx,0,sw,world3BossSprite.naturalHeight,-110,-118,220,236);ctx.restore();
}
function drawLisa(){
 if((level!==0&&level!==28)||lisaScene.mode==='gone')return;
 let frame=0;
 if(lisaScene.mode==='speaking'&&lisaScene.dialogueSpeaker==='lisa'){
  const frameDuration=1.08/3;
  frame=[1,2,3][Math.min(2,Math.floor(lisaScene.timer/frameDuration))];
 }else if(lisaScene.mode==='walking')frame=4+(Math.floor(lisaScene.timer/.14)%3);
 const bazFace=player.x+player.w/2<lisaScene.x?-1:1;
 // Keep Lisa oriented toward Baz during idle and speech; only her walk-off animation overrides this.
 const facing=lisaScene.mode==='walking'?-1:bazFace;
 drawSheetSprite(lisaSprite,7,frame,lisaScene.x-camera,lisaScene.y-50,58.75,100,facing,0,null,.025);
}
function drawDialogueBubble(centerX,anchorY,text){
 if(!text)return;
 ctx.save();
 ctx.font='22px Arial, sans-serif';
 const maxTextWidth=Math.max(180,Math.min(560,W-64)),lineHeight=29,padX=22,padY=18,lines=[];
 for(const paragraph of text.split(/\n/)){
  let line='';
  for(const word of paragraph.split(/\s+/)){
   const test=line?line+' '+word:word;
   if(line&&ctx.measureText(test).width>maxTextWidth){lines.push(line);line=word;}else line=test;
  }
  if(line)lines.push(line);
 }
 const width=Math.min(W-16,Math.max(210,...lines.map(line=>ctx.measureText(line).width+padX*2)));
 const height=lines.length*lineHeight+padY*2;
 const left=centerX-width/2;
 const top=Math.max(8,anchorY-height-34);
 const right=left+width,bottom=top+height,r=13;
 ctx.fillStyle='#fffdf3';ctx.strokeStyle='#493b32';ctx.lineWidth=2.5;
 ctx.beginPath();ctx.moveTo(left+r,top);ctx.lineTo(right-r,top);ctx.quadraticCurveTo(right,top,right,top+r);ctx.lineTo(right,bottom-r);ctx.quadraticCurveTo(right,bottom,right-r,bottom);
 const tailX=centerX;
 ctx.lineTo(tailX+9,bottom);ctx.lineTo(tailX,bottom+14);ctx.lineTo(tailX-9,bottom);ctx.lineTo(left+r,bottom);ctx.quadraticCurveTo(left,bottom,left,bottom-r);ctx.lineTo(left,top+r);ctx.quadraticCurveTo(left,top,left+r,top);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#252525';ctx.textAlign='left';ctx.textBaseline='top';
 lines.forEach((line,i)=>ctx.fillText(line,left+padX,top+padY+i*lineHeight));
 ctx.restore();
}
function updateLisaInteraction(dt){
 const button=document.querySelector('#speak-touch-button');
 if(level!==0&&level!==28){button.hidden=true;return;}
 if(lisaScene.mode==='speaking'){
  lisaScene.timer+=dt;
  const speechDuration=lisaScene.dialogueSpeaker==='lisa'?1.08:.54;
  if(lisaScene.timer>=speechDuration){lisaScene.timer=0;lisaScene.mode='idle';}
 }else if(lisaScene.mode==='departing'){
  lisaScene.timer+=dt;
  if(lisaScene.timer>=.12){lisaScene.timer=0;lisaScene.mode='walking';}
 }else if(lisaScene.mode==='walking'){
  lisaScene.timer+=dt;lisaScene.x-=145*dt;
  if(lisaScene.x< -100)lisaScene.mode='gone';
 }
 const close=Math.abs(player.x+player.w/2-lisaScene.x)<=200;
 button.hidden=!(close&&lisaScene.mode==='idle');
}
function updateWorld8Squirrels(dt){
 if(level!==28&&level!==29&&level!==30)return;
 if(level===28&&player.x>=VIEW_W)world81RunnersStarted=true;
 const len=levels[level].length;
 for(const s of world8Squirrels){
  if(s.alive===false)continue;
  if(s.motion==='walk'){
   if(level===28&&!world81RunnersStarted)continue;
   s.x-=s.speed*dt;
   if(s.x<camera-115){s.alive=false;continue;}
   s.animTime+=dt;s.frame=1+(Math.floor(s.animTime*10)%5);
  }else{
   if(s.paused>0){s.paused=Math.max(0,s.paused-dt);s.frame=0;continue;}
   s.restTimer+=dt;
   if(s.restTimer>=s.restEvery){s.restTimer=0;s.paused=1.25;s.frame=0;continue;}
   s.x+=s.direction*s.speed*dt;
   if(s.x<=s.minX||s.x>=s.maxX){s.x=Math.max(s.minX,Math.min(s.maxX,s.x));s.direction*=-1;s.paused=1.25;s.restTimer=0;s.frame=0;continue;}
   s.animTime+=dt;s.frame=1+(Math.floor(s.animTime*8)%5);
  }
 }
}
function drawWorld8Squirrels(){
 if(level!==28&&level!==29&&level!==30)return;
 for(const s of world8Squirrels){
  if(s.alive===false)continue;
  if(level===28&&s.motion==='walk'&&!world81RunnersStarted)continue;
  const x=s.x-camera;if(x< -100||x>W+100)continue;
  const hop=s.motion==='walk'?Math.abs(Math.sin(elapsed*7+s.phase))*13:0;
  const size=s.layer==='ground'?92:84,y=s.y-hop;
  drawSheetSprite(squirrelSprite,6,s.frame,x,y,size,size,s.direction>0?1:-1,0,null,.025);
 }
}
function drawEnemy(e){
 const bossTypes=['world3Boss','bossWasp','frostBoss','w5FinalBoar','world7CrabBoss','world8RatBoss'];
 if(!e.alive)return;const x=e.x-camera,y=e.y,theme=level>>2;
 if(e.type==='world3Boss'){const frame=e.defeated?5:Math.floor(elapsed*7)%5;drawWorld3BossFrame(frame,x,e.defeated?GROUND-118:y);if(e.active&&!e.defeated){rounded(x-60,y-132,120,9,4,'#26313a');rect(x-58,y-130,116*(e.hp/e.maxHp),5,'#e85c45');if(e.attackState==='telegraph'){ctx.save();ctx.globalAlpha=.8;ctx.strokeStyle='#ffd65a';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(e.attackTargetX-camera,e.attackTargetY,24+Math.sin(elapsed*18)*5,12,0,0,Math.PI*2);ctx.stroke();ctx.restore();}}return;}
 if(e.type==='w3Scorpion'){
  const frame=Math.floor(elapsed*9+(e.animPhase||0))%6;
  if(!drawGridSprite(scorpionSprite,3,2,frame,x,y-27,87,54,e.v>=0?-1:1,.025)){
   ctx.fillStyle='#9b542d';ctx.beginPath();ctx.ellipse(x,y-18,34,15,0,0,Math.PI*2);ctx.fill();
  }
  return;
 }
 if(e.type==='cactus'){
  if(cactusSprite.complete&&cactusSprite.naturalWidth){ctx.drawImage(cactusSprite,x-73,y-185,146,185);}
  else{ctx.save();ctx.translate(x,y);ctx.scale(2.15,2.15);ctx.fillStyle='#368b48';ctx.fillRect(-13,-72,26,72);ctx.fillRect(-31,-55,18,9);ctx.fillRect(-31,-55,9,28);ctx.fillRect(13,-43,18,9);ctx.fillRect(22,-43,9,25);ctx.restore();}
  return;
 }
 if(e.type==='coyote'){
  const frame=Math.floor(elapsed*14+(e.phase||0))%COYOTE_FRAME_COUNT;
  if(!drawCoyoteFrame(coyoteSprite,frame,x,y-47,138,102,-1)){
   drawFullEnemyImage(coyoteSprite,x,y-47,138,102,-1);
  }
  return;
 }
 if(e.type==='w4Badger'){
  const frame=Math.floor(elapsed*10+(e.phase||0))%6;
  if(!drawSheetSprite(world4BadgerSprite,6,frame,x,y-70,112,112,e.v>=0?1:-1,0,null,.08)){
   ctx.fillStyle='#4b4744';ctx.beginPath();ctx.ellipse(x,y-58,39,20,0,0,Math.PI*2);ctx.fill();
  }
  return;
 }
 if(e.type==='world7CrabBoss'){
  const img=world7CrabBossSprite,frameData=WORLD7_CRAB_BOSS_FRAMES[e.frameIndex||0];
  if(img.complete&&img.naturalWidth){const fw=img.naturalWidth/5,fh=img.naturalHeight/2,col=(e.frameIndex||0)%5,row=Math.floor((e.frameIndex||0)/5),drawW=fw*1.4,drawH=fh*1.4,drawY=e.y+(frameData?.offsetY||0);ctx.save();ctx.translate(x,drawY);ctx.scale(e.facing||1,1);ctx.drawImage(img,col*fw,row*fh,fw,fh,-drawW/2,-drawH,drawW,drawH);ctx.restore();ctx.save();const barW=150,barX=x-barW/2,barY=drawY-drawH-22;rounded(barX,barY,barW,10,5,'#172b3d');rounded(barX+2,barY+2,(barW-4)*(e.hp/e.maxHp),6,3,'#ff795f');ctx.fillStyle='#fff';ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillText('CRAB '+e.hp+'/5',x,barY-6);ctx.restore();}return;
 }
 if(e.type==='world7Fish'){
  const size=e.size||58,dir=e.v>=0?1:-1,img=world7CreatureSprites[e.species]||world7LionfishSprite;
  if(img.complete&&img.naturalWidth){
   // Lionfish and shark are single images; the crab remains a four-frame sheet.
   const frameCount=e.species==='shark'||e.species==='lionfish'?1:4,frameWidth=img.naturalWidth/frameCount;
   const frame=frameCount===1?0:Math.floor(elapsed*7+(e.phase||0))%frameCount;
   const aspect=img.naturalHeight/frameWidth,w=e.species==='crab'?size*1.9*1.2*1.2:e.species==='shark'?size*1.85*4:size*1.85*1.2,h=w*aspect;
   ctx.save();ctx.translate(x,e.species==='crab'?e.y-h*.42+20:y);ctx.scale(dir,1);
   ctx.drawImage(img,frame*frameWidth,0,frameWidth,img.naturalHeight,-w/2,-h/2,w,h);
   ctx.restore();
  }else{
   ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.fillStyle='#f3a65b';ctx.beginPath();ctx.ellipse(0,0,size*.52,size*.28,0,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  return;
 }
 if(e.type==='world8Raven'){
  // Six-frame sheet: 1-2 flying, 3-4 diving, 5-6 pulling back up.
  const frame=e.state==='dive'?2+Math.min(1,Math.floor((e.attackProgress||0)*2)):e.state==='rise'?4+Math.min(1,Math.floor((e.riseProgress||0)*2)):Math.floor(elapsed*5+(e.phase||0))%2;
  const frameCropY=[220,320,320,360,280,250][frame],frameCropH=200;
  if(!drawSheetSprite(world8RavenSprite,6,frame,x,y,110,92,-1,frameCropY,frameCropH,.03)){
   ctx.save();ctx.translate(x,y);ctx.scale(-1,1);ctx.fillStyle='#171b28';ctx.beginPath();ctx.ellipse(0,0,35,15,-.12,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(8,-2);ctx.lineTo(31,2);ctx.lineTo(8,5);ctx.fill();ctx.beginPath();ctx.moveTo(-8,-2);ctx.lineTo(-42,-25);ctx.lineTo(-23,8);ctx.fill();ctx.restore();
  }
  return;
 }
 if(e.type==='w5Crow'){
  const frame=Math.floor(elapsed*12+(e.phase||0))%6;
  // Keep the enemy visible if a future asset edit makes the six-frame crop unusable.
  if(!drawSheetSprite(world5CrowSprite,6,frame,x,y,112,78,e.v>=0?1:-1,0,null,.04)){
   drawFullEnemyImage(world5CrowSprite,x,y,112,78,e.v>=0?1:-1);
  }
  return;
 }
 if(e.type==='w5Boar'){
  const frame=Math.floor(elapsed*10+(e.phase||0))%6;
  if(!drawSheetSprite(world5BoarSprite,6,frame,x,y-70,124,112,e.v>=0?1:-1,0,null,.06)){
   ctx.fillStyle='#76503a';ctx.beginPath();ctx.ellipse(x,y-57,43,22,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#e8d8b0';ctx.beginPath();ctx.moveTo(x-32,y-57);ctx.lineTo(x-46,y-67);ctx.lineTo(x-35,y-48);ctx.fill();
   ctx.beginPath();ctx.moveTo(x+32,y-57);ctx.lineTo(x+46,y-67);ctx.lineTo(x+35,y-48);ctx.fill();
  }
  return;
 }
 if(e.type==='world84PatrolRat'){
   const frames=[2,3,4,5],frame=frames[Math.floor(elapsed*12+(e.phase||0))%frames.length];
   if(world8RatBossSprite.complete&&world8RatBossSprite.naturalWidth){
    const cellW=world8RatBossSprite.naturalWidth/6,cellH=world8RatBossSprite.naturalHeight/2;
    const sx=Math.round(frame*cellW),sr=Math.round((frame+1)*cellW),sh=Math.round(cellH);
    ctx.save();ctx.translate(x,y);ctx.scale(e.facing===-1?1:-1,1);
    ctx.drawImage(world8RatBossSprite,sx+3,3,sr-sx-6,sh-6,-52.5,-83,105,83);ctx.restore();
   }else{
    ctx.save();ctx.translate(x,y);ctx.scale(e.facing===-1?1:-1,1);ctx.fillStyle='#76645c';ctx.beginPath();ctx.ellipse(0,-21,25,15,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#76645c';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-20,-17);ctx.quadraticCurveTo(-36,-8,-31,0);ctx.stroke();ctx.restore();
   }
   return;
  }
 if(e.type==='world8RatBoss'){
   const frame=e.frameIndex||0;
   const col=frame%6,row=Math.floor(frame/6);
   if(world8RatBossSprite.complete&&world8RatBossSprite.naturalWidth){
    const cellW=world8RatBossSprite.naturalWidth/6,cellH=world8RatBossSprite.naturalHeight/2;
    const sx=Math.round(col*cellW),sr=Math.round((col+1)*cellW),sy=Math.round(row*cellH),sh=Math.round((row+1)*cellH)-sy;
    ctx.save();ctx.translate(x,y-70);ctx.scale(e.facing===-1?1:-1,1);
    ctx.drawImage(world8RatBossSprite,sx+3,sy+3,sr-sx-6,sh-6,-190,-150,380,300);ctx.restore();
   }else{
    ctx.fillStyle='#76645c';ctx.beginPath();ctx.ellipse(x,y-150,140,86,0,0,Math.PI*2);ctx.fill();
   }
   // Ten visible markers show the number of back-stomps still required.
   const stompCount=e.stompHits||0,barY=y-252;
   ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font='bold 15px sans-serif';ctx.lineWidth=3;ctx.strokeStyle='#263746';
   ctx.strokeText('RAT HITS  '+stompCount+'/10',x,barY-10);
   ctx.fillStyle='#fff';ctx.fillText('RAT HITS  '+stompCount+'/10',x,barY-10);
   for(let n=0;n<10;n++){
    ctx.beginPath();ctx.arc(x+(n-4.5)*19,barY+12,6,0,Math.PI*2);
    ctx.fillStyle=n<stompCount?'#ffcf55':'#f4f7fa';ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle='#263746';ctx.stroke();
   }
   ctx.restore();
   return;
  }
  if(e.type==='w5FinalBoar'){
  const frame=Math.floor(elapsed*10)%6;
  if(!drawSheetSprite(world5BoarSprite,6,frame,x,y-112,248,224,e.v>=0?1:-1,0,null,.06)){
   ctx.fillStyle='#76503a';ctx.beginPath();ctx.ellipse(x,y-112,124,112,0,0,Math.PI*2);ctx.fill();
  }
  return;
 }
 if(e.type==='w4RockFloor'||e.type==='w4RockPlatform'){
  const frame=Math.floor(elapsed*8+(e.phase||0))%6;
  if(!drawSheetSprite(world4RockMonsterSprite,6,frame,x,y-57,129,114,e.v>=0?1:-1,0,null,.045)){
   ctx.fillStyle='#756d68';ctx.beginPath();ctx.ellipse(x,y-38,43.5,37.5,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#d6b36d';ctx.fillRect(x-19.5,y-48,10.5,9);ctx.fillRect(x+9,y-48,10.5,9);
  }
  return;
 }
 if(e.type==='w4Bat'){
  const frame=Math.floor(elapsed*12+(e.phase||0))%6;
  if(!drawSheetSprite(world4BatSprite,6,frame,x,y,70,62,e.v>=0?1:-1)){
   ctx.fillStyle='#292b3d';ctx.beginPath();ctx.ellipse(x,y,13,9,0,0,Math.PI*2);ctx.moveTo(x-7,y);ctx.lineTo(x-34,y-17);ctx.lineTo(x-25,y+9);ctx.lineTo(x,y+5);ctx.lineTo(x+25,y+9);ctx.lineTo(x+34,y-17);ctx.lineTo(x+7,y);ctx.fill();
  }
  return;
 }
 if(e.type==='hedgehog'){
  const frame=Math.floor(elapsed*9+(e.phase||0))%2;
  const size=e.world83Small?64:76,centerY=e.world83Small?y-31:y-35;
  if(!drawSheetSprite(hedgehogSprite,2,frame,x,centerY,size,size,e.v>=0?1:-1)){ctx.fillStyle='#79543d';ctx.beginPath();ctx.ellipse(x,e.world83Small?y-22:y-25,e.world83Small?29:34,e.world83Small?19:23,0,0,Math.PI*2);ctx.fill();}
  return;
 }
 if(e.type==='frostBoss'){
  let frame=0;if(e.defeated)frame=2;else if(e.stompAnim>0)frame=5;else if(e.phase==='shoot'){if(e.attackState==='crouch')frame=1;else if(e.attackState==='slideLeft'||e.attackState==='slideRight')frame=2;else if(e.attackState==='pauseLeft'||e.attackState==='pauseRight')frame=0;}
  const size=176,width=150;
  if(!drawSheetSprite(frostBossSprite,6,frame,x,y-size/2,width,size,e.face||1)){
   ctx.save();ctx.translate(x,y-size/2);ctx.fillStyle='#24394e';ctx.beginPath();ctx.ellipse(0,0,48,65,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f5fbff';ctx.beginPath();ctx.ellipse(0,12,30,43,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e6a13e';ctx.beginPath();ctx.moveTo(12,-18);ctx.lineTo(48,-8);ctx.lineTo(12,0);ctx.fill();ctx.restore();
  }
  if(!e.defeated)rounded(x-79,y-198,158,11,4,'#203346');
  if(e.phase==='shoot'&&!e.defeated){
   rect(x-77,y-196,154*(e.shotsLeft/e.maxShots),7,'#e65a4d');
   ctx.fillStyle='#fff';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText('FROST KING · '+e.shotsLeft+' SHOTS OR '+(3-e.stompHits)+' STOMPS',x,y-207);
   for(let n=0;n<3;n++){ctx.fillStyle=n<e.stompHits?'#ffcf62':'#eaf7ff';ctx.beginPath();ctx.arc(x-13+n*13,y-181,4,0,Math.PI*2);ctx.fill();}
  }else if(!e.defeated){
   ctx.fillStyle='#fff';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText('STOMP '+e.stompHits+'/3',x,y-207);
   for(let n=0;n<3;n++){ctx.fillStyle=n<e.stompHits?'#ffcf62':'#eaf7ff';ctx.beginPath();ctx.arc(x-13+n*13,y-193,4,0,Math.PI*2);ctx.fill();}
  }
  if(e.defeated){
   for(let n=0;n<3;n++){
    const a=elapsed*2.8+n*Math.PI*2/3,sx=x+Math.cos(a)*28,sy=y-132+Math.sin(a*1.35)*7;
    ctx.save();ctx.translate(sx,sy);ctx.rotate(a*.35);ctx.fillStyle=n===1?'#ffe36e':'#fff8c7';ctx.strokeStyle='#d8a83d';ctx.lineWidth=1.5;ctx.beginPath();
    for(let p=0;p<10;p++){const radius=p%2===0?8:3.5,angle=-Math.PI/2+p*Math.PI/5;ctx.lineTo(Math.cos(angle)*radius,Math.sin(angle)*radius);}
    ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
   }
  }
  return;
 }
 if(e.type==='bossWasp'){
  const frame=Math.floor(elapsed*9)%5;
  ctx.save();ctx.translate(x,y);ctx.rotate(e.tilt||0);ctx.globalAlpha=.48;ctx.fillStyle='#f5f4dc';ctx.beginPath();ctx.ellipse(-27,-26,34,17,-.5,0,Math.PI*2);ctx.ellipse(27,-26,34,17,.5,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  if(!drawSheetSprite(waspSprite,5,frame,0,0,116,116,e.facing||1)){ctx.fillStyle='#d79c20';ctx.beginPath();ctx.ellipse(0,0,48,34,0,0,Math.PI*2);ctx.fill();}ctx.restore();
  rounded(x-58,y-69,116,10,4,'#24243a');rect(x-56,y-67,112*(e.hp/e.maxHp),6,'#e34b46');
  if(e.attackState==='telegraph'){const markerX=e.targetX-camera;ctx.save();ctx.strokeStyle='#fff2a0';ctx.fillStyle='#fff2a044';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(markerX,GROUND-8,25,7,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(markerX,GROUND-28);ctx.lineTo(markerX-8,GROUND-16);ctx.lineTo(markerX+8,GROUND-16);ctx.closePath();ctx.stroke();ctx.restore();}return;
 }
 if(e.type==='snowmanWalker'||e.type==='snowmanThrower'){
  const img=e.type==='snowmanThrower'?snowmanThrowingSprite:snowmanWalkingSprite;
  const drawn=e.type==='snowmanThrower'
    ?drawSheetSprite(img,6,Math.floor(elapsed*7+(e.phase||0)),x,y-56,96,112,player.x<e.x?-1:1,0,null,.055)
    :drawSheetSprite(img,6,Math.floor(elapsed*9+(e.phase||0)),x,y-56,96,112,e.v>=0?1:-1,132,170,.055);
  if(!drawn){ctx.save();ctx.translate(x,y-29);ctx.fillStyle='#f8fdff';ctx.strokeStyle='#6b9eb4';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-17,15,0,Math.PI*2);ctx.arc(0,5,22,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#263b4b';ctx.beginPath();ctx.arc(-5,-20,2.5,0,Math.PI*2);ctx.arc(5,-20,2.5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f39a39';ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(13,-11);ctx.lineTo(0,-8);ctx.fill();ctx.strokeStyle='#42677c';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-17,2);ctx.lineTo(-28,-7);ctx.moveTo(17,2);ctx.lineTo(28,-7);ctx.stroke();ctx.restore();}
  return;
 }
 if(e.type==='penguin'){
  const drawn=drawSheetSprite(penguinSprite,6,Math.floor(elapsed*10+(e.phase||0)),x,y-4,68,160,e.v>=0?1:-1,90,212);
  if(!drawn){ctx.save();ctx.translate(x,y-25);ctx.fillStyle='#253c53';ctx.beginPath();ctx.ellipse(0,0,19,27,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f7fbff';ctx.beginPath();ctx.ellipse(0,5,12,19,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f0a43e';ctx.beginPath();ctx.moveTo(4,-4);ctx.lineTo(19,1);ctx.lineTo(4,5);ctx.fill();ctx.fillRect(-12,24,11,5);ctx.fillRect(3,24,11,5);ctx.restore();}
  return;
 }
 if(e.type==='snowOwl'){
  const drawn=drawSheetSprite(snowOwlSprite,6,e.state==='waiting'?0:Math.floor(elapsed*9+(e.phase||0)),x,y,150,112,e.vx>=0?1:-1,0,140);
  if(!drawn){ctx.save();ctx.translate(x,y);ctx.fillStyle='#f5fbff';ctx.beginPath();ctx.ellipse(0,0,24,18,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(-10,-11,12,0,Math.PI*2);ctx.arc(10,-11,12,0,Math.PI*2);ctx.fill();ctx.fillStyle='#263a50';ctx.beginPath();ctx.arc(-10,-11,3,0,Math.PI*2);ctx.arc(10,-11,3,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e9a33c';ctx.beginPath();ctx.moveTo(-3,-6);ctx.lineTo(3,-6);ctx.lineTo(0,1);ctx.fill();ctx.restore();}
  return;
 }
 if(e.type==='wasp'||e.type==='w6Wasp'){
  const count=5;
  const frame=Math.floor(elapsed*13+e.phase*2)%count,size=e.type==='w6Wasp'?41:82;
  if(!drawSheetSprite(waspSprite,5,frame,x,y,size,size,Math.cos(elapsed+e.phase)>=0?1:-1)){ctx.fillStyle='#e6bd35';ctx.beginPath();ctx.ellipse(x,y,e.type==='w6Wasp'?9:17,e.type==='w6Wasp'?5:10,0,0,Math.PI*2);ctx.fill();}
  return;
 }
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
}function drawPlayer(){if(level===23&&world64Splash)return;if(level===22&&world6TripBalloon&&(world6TripBalloon.mode!=='idle'&&world6TripBalloon.mode!=='landed'||world6TripBalloon.mode==='landed'&&!world6TripBalloon.exitAnimationDone))return;const celebrationBoss=level===31?enemies.find(e=>e.type==='world8RatBoss'&&e.defeated&&e.celebrationStarted&&e.deathTimer>0):null;if(celebrationBoss&&world8CelebrateSprite.complete&&world8CelebrateSprite.naturalWidth){const frame=Math.min(29,Math.floor((WORLD8_CELEBRATION_DURATION-celebrationBoss.deathTimer)*9)),col=frame%10,row=Math.floor(frame/10),sw=world8CelebrateSprite.naturalWidth/10,sh=world8CelebrateSprite.naturalHeight/3,sx=Math.round(col*sw),sy=Math.round(row*sh),sr=Math.round((col+1)*sw),sb=Math.round((row+1)*sh),baseSize=player.ducking?60:76,size=baseSize*1.05*(level===0?1:1.15)*1.6,drawW=size*(sr-sx)/(sb-sy);ctx.save();ctx.imageSmoothingEnabled=true;ctx.translate(celebrationBoss.celebrateX-camera,celebrationBoss.celebrateY);ctx.scale(celebrationBoss.celebrateFace||1,1);ctx.drawImage(world8CelebrateSprite,sx,sy,sr-sx,sb-sy,-drawW/2,-size/2,drawW,size);ctx.restore();return;}const x=player.x-camera,platformVisualDrop=level>=4&&level<=11&&player.onGround&&player.y+player.h<GROUND-1?6:0,world4VisualDrop=level>=12&&level<=15?-39:0,world5VisualDrop=level>=16&&level<=19?-36:0,world8VisualLift=level===28?-26:level===29?-26:level===30?-24:level===31?-16:0,y=player.y+platformVisualDrop+world4VisualDrop+world5VisualDrop+world8VisualLift;if(level>=24&&level<=27&&swimmingSprite.complete&&swimmingSprite.naturalWidth>=6){const fw=swimmingSprite.naturalWidth/6,fh=swimmingSprite.naturalHeight;const boosting=!!keys.Space;const frame=boosting?Math.floor(elapsed*4)%6:4;const size=101*(level===0?1:1.15);ctx.save();ctx.translate(x+player.w/2,y+player.h+8);ctx.scale(player.face,1);ctx.drawImage(swimmingSprite,frame*fw,0,fw,fh,-size/2,-size/2,size,size);ctx.restore();return;}if(bazSprite.complete&&bazSprite.naturalWidth>=8){const fw=bazSprite.naturalWidth/8,fh=bazSprite.naturalHeight;const moving=Math.abs(player.vx)>8||(level>=4&&level<=7&&player.iceRunup>.06);const firingUp=hasFirepower&&!!keys.KeyAimUp&&(keys.KeyF||keys.KeyX);const frame=player.ducking?7:firingUp?6:(player.onGround?(moving?1+Math.floor(elapsed*10)%5:0):1);const baseSize=player.ducking?60:76,size=baseSize*(level===0?1.3125:1.05*1.15);ctx.save();ctx.imageSmoothingEnabled=true;const drawW=size*fw/fh,drawH=size;ctx.translate(x+player.w/2,y+player.h-baseSize+player.h/2+16-(size-baseSize)/2);ctx.scale(player.face,1);ctx.drawImage(bazSprite,frame*fw,0,fw,fh,-drawW/2,-drawH/2,drawW,drawH);ctx.restore();return;}const step=Math.sin(player.anim*12)*3;ctx.save();ctx.translate(x+player.w/2,y+player.h/2);ctx.scale(player.face,1);rounded(-14,-6,28,24,6,'#187b78');rounded(-12,-14,24,30,6,'#f2a447');rect(-13,-8,26,6,'#25d8bd');rect(7,-4,10,7,'#25d8bd');rounded(-13,-25,26,23,7,'#f6c99a');rounded(-16,-30,32,12,5,'#176f79');rect(-17,-25,34,5,'#2abca8');rect(-5,-36,12,8,'#176f79');ctx.fillStyle='#fff';ctx.fillRect(2,-19,7,8);ctx.fillStyle='#18263a';ctx.fillRect(5,-17,3,5);ctx.fillStyle='#7b4734';ctx.fillRect(-7,-10,10,2);rounded(-14,14+step,14,10,3,'#253c62');rounded(1,14-step,15,10,3,'#253c62');rect(-14,21+step,16,4,'#f4c45f');rect(1,21-step,17,4,'#f4c45f');ctx.restore();}
function drawGoal(){/* Finish markers and all flag-related artwork are hidden; the invisible goal trigger remains active. */}
function drawTinyWasps(){
 tinyWasps.forEach((w)=>{if(w.cx>=goal.x-450)return;const t=elapsed*1.45+w.phase,x=w.cx+Math.sin(t)*w.r,y=w.cy+Math.sin(t*2)*w.a;drawSheetSprite(waspSprite,5,Math.floor(elapsed*9+w.phase*3),x-camera,y,w.size,w.size*.82,Math.cos(t)>=0?1:-1);});
}
function drawPowerupStatus(){ctx.save();rounded(14,12,230,30,8,'#182b3dcc');ctx.fillStyle=hasDoubleJump?'#70f4ff':hasFirepower?'#ffe27a':'#c7d4dc';ctx.font='bold 13px sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(hasDoubleJump?'DOUBLE JUMP READY':hasFirepower?'FIREPOWER READY':'NO POWER-UP',25,27);ctx.restore();}
function drawBullets(){bullets.forEach(b=>{const x=b.x-camera,y=b.y;ctx.save();ctx.translate(x,y);ctx.rotate(b.angle||0);ctx.scale(b.dir||1,1);ctx.shadowColor='#ff9a35';ctx.shadowBlur=11;ctx.fillStyle='#ff8b32';ctx.beginPath();ctx.moveTo(-16,0);ctx.lineTo(-6,-8);ctx.quadraticCurveTo(8,-10,15,0);ctx.quadraticCurveTo(8,10,-6,8);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#ffd45f';ctx.beginPath();ctx.ellipse(3,0,10,6,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff9cf';ctx.beginPath();ctx.ellipse(6,-1,5,3.5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(7,-2,1.8,0,Math.PI*2);ctx.fill();ctx.restore()})}
function drawSnowballs(){snowballs.forEach(b=>{const x=b.x-camera;ctx.fillStyle='#f7fdff';ctx.beginPath();ctx.arc(x,b.y,9,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#7ebbd2';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x-3,b.y-3,3,0,Math.PI*2);ctx.fill()})}
function drawWorld3FallingCacti(){world3FallingCacti.forEach(c=>{ctx.save();ctx.translate(c.x-camera,c.y);ctx.rotate(c.spin);ctx.fillStyle='#4d9d48';ctx.strokeStyle='#236b37';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,17,15,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle='#b5d66a';ctx.lineWidth=2;for(let n=-2;n<=2;n++){ctx.beginPath();ctx.moveTo(n*6,-12);ctx.lineTo(n*6+2,-17);ctx.moveTo(n*6,12);ctx.lineTo(n*6-2,17);ctx.stroke();}ctx.fillStyle='#d5e98a';ctx.beginPath();ctx.ellipse(-5,-4,3,5,-.3,0,Math.PI*2);ctx.fill();ctx.restore();});}
function drawWorld5WarpTunnel(){}
function drawWorld6Balloon(){
 if(level!==20||!world6BalloonSprite.complete||!world6BalloonSprite.naturalWidth)return;
 // Keep the balloon near the middle of the view. As the vertical camera follows
 // BAZ upward, its world position follows too, so it rises alongside him.
 const w=132,h=w*world6BalloonSprite.naturalHeight/world6BalloonSprite.naturalWidth;
 // A distant balloon stays in the same part of the view with only a slight drift.
 const screenX=W*.72+Math.sin(elapsed*.12)*7;
 const screenY=H*.48+Math.sin(elapsed*.22)*2;
 ctx.save();ctx.globalAlpha=.96;
 ctx.drawImage(world6BalloonSprite,screenX-w/2,cameraY+screenY-h/2,w,h);
 ctx.restore();
}
function registerWorld64BirdHit(){if(level!==23)return;world64BirdsHit=Math.min(10,world64BirdsHit+1);if(world64BirdCounterEl)world64BirdCounterEl.textContent='BIRDS LEFT · '+(10-world64BirdsHit);message.textContent='BIRDS HIT · '+world64BirdsHit+'/10';}
function resetWorld64ToTop(){player.x=70;player.y=-12360-player.h;player.vx=0;player.vy=0;player.onGround=true;player.ducking=false;player.h=44;jumpBuffer=0;camera=0;cameraY=-12600;world64Splash=null;invuln=.9;message.textContent='HIT 10 BIRDS BEFORE THE WATER · '+world64BirdsHit+'/10 — BACK TO THE TOP!';}
function drawWorld64Water(){
 if(level!==23)return;
 const y=400,w=VIEW_W,h=160;
 if(world64SeaSprite.complete&&world64SeaSprite.naturalWidth){ctx.drawImage(world64SeaSprite,0,0,world64SeaSprite.naturalWidth,world64SeaSprite.naturalHeight,0,y,w,h);}
 else{ctx.fillStyle='#168fbd';ctx.fillRect(0,y,w,h);}
 ctx.save();ctx.strokeStyle='#b9f5ff';ctx.lineWidth=3;
 for(let i=0;i<7;i++){const x=i*138+((elapsed*42)%138)-138;ctx.beginPath();ctx.moveTo(x,y+13+Math.sin(elapsed*3+i)*4);ctx.quadraticCurveTo(x+28,y+3+Math.sin(elapsed*3+i)*4,x+56,y+13+Math.sin(elapsed*3+i)*4);ctx.stroke();}
 ctx.restore();
}
function drawWorld64Splash(){
 if(level!==23||!world64Splash)return;
 const p=world64Splash,age=p.age,alpha=Math.max(0,1-age/.72),spread=22+age*115;
 ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle='#d8fbff';ctx.lineWidth=4;
 ctx.beginPath();ctx.ellipse(p.x-camera,p.y+5,spread,7+age*12,0,Math.PI,Math.PI*2);ctx.stroke();
 for(let i=0;i<8;i++){const a=-Math.PI*.92+i*Math.PI*.84/7,dist=spread*.7+age*32;ctx.beginPath();ctx.arc(p.x-camera+Math.cos(a)*dist,p.y-Math.sin(a)*(18+age*44),3.5*(1-age/.9),0,Math.PI*2);ctx.fillStyle='#e5fcff';ctx.fill();}
 ctx.restore();
}
function playWorld64SplashSound(){
 try{
  const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;
  world64AudioContext=world64AudioContext||new AudioCtx();if(world64AudioContext.state==='suspended')world64AudioContext.resume();
  const ac=world64AudioContext,buffer=ac.createBuffer(1,Math.floor(ac.sampleRate*.24),ac.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);
  const noise=ac.createBufferSource();noise.buffer=buffer;const filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.setValueAtTime(1700,ac.currentTime);filter.frequency.exponentialRampToValueAtTime(260,ac.currentTime+.22);
  const gain=ac.createGain();gain.gain.setValueAtTime(.32,ac.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.24);noise.connect(filter);filter.connect(gain);gain.connect(ac.destination);noise.start();noise.stop(ac.currentTime+.25);
  const tone=ac.createOscillator(),tg=ac.createGain();tone.type='sine';tone.frequency.setValueAtTime(230,ac.currentTime);tone.frequency.exponentialRampToValueAtTime(85,ac.currentTime+.18);tg.gain.setValueAtTime(.13,ac.currentTime);tg.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.2);tone.connect(tg);tg.connect(ac.destination);tone.start();tone.stop(ac.currentTime+.21);
 }catch(e){}
}
function drawWorld6TripBalloon(){
  const b=world6TripBalloon;
  if(level!==22||!b||!world6TripBalloonSprite.complete||!world6TripBalloonSprite.naturalWidth)return;
  const frameW=world6TripBalloonSprite.naturalWidth/6;
  const w=289.8,h=w*world6TripBalloonSprite.naturalHeight/frameW;
  drawSheetSprite(world6TripBalloonSprite,6,b.frame,b.x-camera,b.y-h/2,w,h,b.mode==='landed'?-1:1);
 }
function drawWorld61CrowBridges(){
 if(level!==20||!world61CrowBridges.length)return;
 world61CrowBridges.forEach(c=>{
  if(!c.alive)return;
  const x=c.x-camera,y=c.surfaceY+22,screenY=y-cameraY;
  if(x< -100||x>W+100||screenY< -100||screenY>H+100)return;
  const frame=Math.floor(elapsed*9+c.phase)%6,direction=c.vx>=0?1:-1;
  if(!drawSheetSprite(world5CrowSprite,6,frame,x,y,112,78,direction)){
   ctx.save();ctx.translate(x,y);ctx.scale(direction,1);ctx.fillStyle='#252832';ctx.beginPath();
   ctx.ellipse(0,3,34,17,0,0,Math.PI*2);ctx.arc(24,-8,12,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#e4ad48';ctx.beginPath();ctx.moveTo(34,-8);ctx.lineTo(47,-3);ctx.lineTo(34,1);ctx.fill();
   const flap=Math.sin(elapsed*13+c.phase)*9;ctx.beginPath();
   ctx.moveTo(-5,0);ctx.quadraticCurveTo(-28,-36-flap,-49,-22-flap*.4);
   ctx.quadraticCurveTo(-35,5,-5,10);ctx.fill();ctx.restore();
  }
 });
}
 function drawWorld6Crows(backgroundOnly=false){
 if(level<20||level>23||!world6Crows.length)return;
 world6Crows.forEach(c=>{
  if(!c.alive||Boolean(c.hazard)===backgroundOnly)return;
  if(level===22&&c.balloonHazard&&!world6TripBalloon?.crowsActive)return;
  const x=c.x-camera,y=c.baseY+Math.sin(elapsed*1.8+c.phase)*24;
  if((level!==21&&level!==23&&c.x>=goal.x-450)||x< -130||x>W+130||y-cameraY< -130||y-cameraY>H+130)return;
  const direction=c.vx>=0?1:-1;
  if(!drawSheetSprite(world5CrowSprite,6,Math.floor(elapsed*9+c.phase),x,y,c.size,c.size*.78,direction)){
   // Always render a visible fallback while the sprite sheet is loading or unavailable.
   ctx.save();ctx.translate(x,y);ctx.scale(direction,1);
   ctx.fillStyle='#20232b';ctx.beginPath();ctx.ellipse(0,5,c.size*.27,c.size*.17,-.08,0,Math.PI*2);ctx.fill();
   ctx.beginPath();ctx.arc(c.size*.20,-c.size*.08,c.size*.105,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#d9a64b';ctx.beginPath();ctx.moveTo(c.size*.29,-c.size*.08);ctx.lineTo(c.size*.43,-c.size*.02);ctx.lineTo(c.size*.29,c.size*.015);ctx.fill();
   const flap=Math.sin(elapsed*13+c.phase)*c.size*.12;
   ctx.beginPath();ctx.moveTo(-c.size*.08,0);ctx.quadraticCurveTo(-c.size*.23,-c.size*.52-flap,-c.size*.53,-c.size*.31-flap*.4);ctx.quadraticCurveTo(-c.size*.39,c.size*.02,-c.size*.08,c.size*.12);ctx.fill();
   ctx.beginPath();ctx.moveTo(c.size*.02,0);ctx.quadraticCurveTo(-c.size*.12,c.size*.40+flap,c.size*.38,c.size*.28+flap*.3);ctx.quadraticCurveTo(c.size*.26,c.size*.03,c.size*.02,0);ctx.fill();
   ctx.restore();
  }
 });
}
function drawWorld7FishImage(img,x,y,w,flip=1,alpha=1){
 if(!img||!img.complete||!img.naturalWidth)return;
 const h=w*img.naturalHeight/img.naturalWidth;
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(flip,1);
 ctx.drawImage(img,-w/2,-h/2,w,h);ctx.restore();
}
function drawWorld7BackgroundFish(){
 if(level<24||level>27||(level===27&&enemies.some(e=>e.type==='world7CrabBoss'&&e.fightStarted)))return;
 for(const f of world7DecorFish){if(f.layer!==0||f.x<camera*.34-60||f.x>camera*.34+W+60)continue;drawWorld7FishImage(world7TropicalFishSprites[f.species],f.x-camera*.34,f.y,f.size,f.direction,.72);}
}
function drawWorld7ForegroundFish(){
 if(level<24||level>27||(level===27&&enemies.some(e=>e.type==='world7CrabBoss'&&e.fightStarted)))return;
 for(const f of world7DecorFish){if(f.layer!==1||f.x>=goal.x-450)continue;const x=f.x-camera;if(x< -90||x>W+90)continue;drawWorld7FishImage(world7TropicalFishSprites[f.species],x,f.y,f.size,f.direction,.96);}
}
function updateWorld7DecorFish(dt){
 if(level<24||level>27)return;
 const boss=enemies.find(e=>e.type==='world7CrabBoss'&&e.alive);
 const bossScene=level===27&&boss&&Math.abs(boss.x-player.x)<=VIEW_W*.82;
 if(bossScene&&!world7BossSceneStarted){
  world7BossSceneStarted=true;
  // Every hostile sea creature visibly turns and flees; remove it only
  // after it has travelled beyond the camera view.
  for(const e of enemies){
   if(e.type!=='world7Fish'||!e.alive)continue;
   const distance=e.x-(player.x+player.w/2);
   const fleeDirection=distance>=0?1:-1;
   e.fleeing=true;
   e.v=fleeDirection*(920+Math.random()*220);
   e.fleeStartedAt=elapsed;
  }
 }
 for(const f of world7DecorFish){
  const px=f.layer===0?player.x-camera*.66:player.x,distance=f.x-px;
  if(world7BossSceneStarted&&!f.bossFleeing){f.bossFleeing=true;f.fleeing=true;f.direction=distance>=0?1:-1;f.speed=820+Math.random()*200;}
  else if(!f.fleeing&&Math.abs(distance)<205){f.fleeing=true;f.direction=distance>=0?1:-1;f.speed=430+Math.random()*170;}
  if(f.fleeing)f.x+=f.direction*f.speed*dt;
 }
 world7DecorFish=world7DecorFish.filter(f=>!f.fleeing||(f.x>-180&&f.x<levels[level].length+180));
}
function updateLevelTimerDisplay(){const seconds=Math.max(0,Math.ceil(levelTimeRemaining));levelTimerEl.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');levelTimerEl.classList.toggle('timer-warning',seconds<=30);}
 function updateTotalCoinDisplay(){totalCoinsEl.textContent=String(cumulativeGoldCoins);}
function updateLifeDisplay(){livesEl.innerHTML=Array.from({length:3},(_,i)=>'<span class="heart-icon '+(i<lives?'heart-full':'heart-empty')+'">'+(i<lives?'♥':'♡')+'</span>').join('');document.querySelector('#game-lives').textContent='♥ '+String(gameLives);}
function loseLife(reason){
 gameLives=Math.max(0,gameLives-1);updateLifeDisplay();
 if(gameLives>0){
  lives=3;startLevel(level);message.textContent=(reason||'All three hearts lost.')+' Life lost. '+gameLives+' lives remaining.';
  updateLifeDisplay();return;
 }
 dead=true;running=false;
 document.querySelector('#game-over h2').textContent='GAME OVER';
 document.querySelector('#game-over p').textContent='All reserve lives have been used.';
 document.querySelector('#retry-button').textContent='BACK TO MAP';
 gameOver.classList.remove('hidden');
}
function checkBonusLifeReward(){
 if(bonusLifePickup){const dx=player.x+player.w/2-bonusLifePickup.x,dy=player.y+player.h/2-bonusLifePickup.y;if(dx*dx+dy*dy<32*32){bonusLifePickup=null;gameLives++;updateLifeDisplay();playGameSound('powerup');message.textContent='1 UP COLLECTED — EXTRA LIFE ADDED!';return true;}return false;}
 if(pendingBonusLifeRewards>0){const direction=player.face||1;bonusLifePickup={x:player.x+player.w/2+direction*48,y:player.y+player.h/2};pendingBonusLifeRewards--;playGameSound('powerup');message.textContent='100 COINS! A 1-UP COIN HAS APPEARED NEXT TO BAZ.';return true;}
 return false;
}
function loseHeart(reason){
 lives=Math.max(0,lives-1);updateLifeDisplay();
 if(lives===0){loseLife(reason||'All three hearts lost.');return true;}
 return false;
}
function awardCoinHeart(g){if(g.green||g.blue)return false;cumulativeGoldCoins+=g.value||1;updateTotalCoinDisplay();while(cumulativeGoldCoins>=nextOneUpCoinMilestone){nextOneUpCoinMilestone+=100;pendingBonusLifeRewards++;}let restored=false;while(cumulativeGoldCoins>=nextHeartCoinMilestone){nextHeartCoinMilestone+=50;if(lives<3&&!restored){lives++;updateLifeDisplay();restored=true;}}return restored;}
function drawWorld7HeartPickup(p){const x=p.x-camera,y=p.y;ctx.save();ctx.translate(x,y);ctx.shadowColor='#ff6f9c';ctx.shadowBlur=14;ctx.fillStyle='#ff477d';ctx.beginPath();ctx.moveTo(0,13);ctx.bezierCurveTo(-35,-8,-17,-28,0,-12);ctx.bezierCurveTo(17,-28,35,-8,0,13);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#ffe6ef';ctx.lineWidth=2;ctx.stroke();ctx.restore();}
function drawWorld73BubbleVents(){if(level!==26)return;world73BubbleVents.forEach(v=>{const x=v.x-camera;if(x< -55||x>W+55)return;ctx.save();ctx.translate(x,0);ctx.fillStyle='#315e6c';ctx.strokeStyle='#9ceeff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-29,H-3);ctx.lineTo(-22,H-23);ctx.lineTo(-10,H-31);ctx.lineTo(8,H-31);ctx.lineTo(24,H-20);ctx.lineTo(31,H-3);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#17475a';ctx.beginPath();ctx.ellipse(0,H-29,12,5,0,0,Math.PI*2);ctx.fill();if(!v.taken){const by=v.bubbleY,radius=29;ctx.shadowColor='#8cecff';ctx.shadowBlur=18;ctx.fillStyle='rgba(130,231,255,.22)';ctx.strokeStyle='#d9fbff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,by,radius,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.ellipse(-10,by-11,7,12,-.45,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.58)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,by,20,.2,2.5);ctx.stroke();}else{ctx.fillStyle='#77d7c8';ctx.beginPath();ctx.arc(0,H-29,5,0,Math.PI*2);ctx.fill();}ctx.restore();});}
function handleWorld7CoinCollection(){if(level<24||level>27)return;while(world7HeartPickupsSpawned<3&&score>=50*(world7HeartPickupsSpawned+1)){const len=levels[level].length,x=Math.max(120,Math.min(len-180,player.x+260+Math.random()*350)),y=70+Math.random()*330;world7HeartPickups.push({x,y,taken:false});world7HeartPickupsSpawned++;message.textContent='50 COINS! A HEART REPLACEMENT HAS APPEARED IN THE WATER.';}}
function drawWorld7Bubbles(){
 if(level<24||level>27)return;
 // Fixed, irregularly spaced vents make the bubble streams feel naturally scattered.
 for(let i=0;i<40;i++){
  const seed=(i*73+19)%101,worldX=i*251+seed*5;
  const sx=worldX-camera;
  if(sx< -45||sx>W+45)continue;
  const period=4.1+(i*37%29)*.13,phase=((elapsed+i*1.713)%period)/period;
  if(phase>.88)continue;
  const rise=phase/.88,streamHeight=115+(i*47%155);
  const baseX=sx+Math.sin(elapsed*1.7+i*2.4)*5;
  const count=2+(i*7%4);
  for(let j=0;j<count;j++){
   const stagger=(j*.19)/.88,progress=rise-stagger;
   if(progress<0||progress>1)continue;
   const radius=2.2+((i*11+j*7)%5)*.72;
   const x=baseX+Math.sin(elapsed*2.1+i+j*1.8)*7+j*2.5;
   const y=H+14-progress*streamHeight-j*3;
   const alpha=Math.min(.72,(1-progress)*1.8+.16);
   ctx.save();ctx.globalAlpha=alpha;
   ctx.fillStyle='rgba(190,244,255,.18)';ctx.strokeStyle='rgba(210,249,255,.88)';ctx.lineWidth=1.5;
   ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();ctx.stroke();
   ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.arc(x-radius*.3,y-radius*.35,Math.max(1,radius*.24),0,Math.PI*2);ctx.fill();
   ctx.restore();
  }
 }
 // Extra small bubbles fizz directly along the seabed between the larger vents.
 for(let i=0;i<54;i++){
  const worldX=i*173+((i*47)%89)*2,sx=worldX-camera;
  if(sx< -30||sx>W+30)continue;
  const cycle=(elapsed*(.42+(i%5)*.09)+i*.371)%1;
  const radius=1.4+(i%4)*.55;
  const x=sx+Math.sin(elapsed*2.8+i*1.7)*3;
  const y=H-3-cycle*(12+(i%6)*3);
  ctx.save();ctx.globalAlpha=.28+(1-cycle)*.48;
  ctx.fillStyle='rgba(190,244,255,.22)';ctx.strokeStyle='rgba(210,249,255,.82)';ctx.lineWidth=1.1;
  ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.arc(x-radius*.28,y-radius*.32,Math.max(.7,radius*.23),0,Math.PI*2);ctx.fill();ctx.restore();
 }
}

let debugHitboxesEnabled=false;
function drawDebugHitboxes(){
  if(level!==12||!debugHitboxesEnabled)return;
  const rect=(x,y,w,h,color='#ff2bd6')=>{ctx.save();ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.strokeRect(x-camera,y,w,h);ctx.restore();};
  const line=(x1,y1,x2,y2,color='#ffb52e')=>{ctx.save();ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(x1-camera,y1);ctx.lineTo(x2-camera,y2);ctx.stroke();ctx.restore();};
  const ellipse=(x,y,rx,ry,color='#ff2bd6')=>{ctx.save();ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.beginPath();ctx.ellipse(x-camera,y,rx,ry,0,0,Math.PI*2);ctx.stroke();ctx.restore();};
  rect(player.x,player.y-39,player.w,player.h,'#39e6ff');
  if(level===20)for(const c of world61CrowBridges)if(c.alive)rect(c.x-c.w/2,c.surfaceY-2,c.w,4,'#39e6ff');
  for(const e of enemies){
   if(!e.alive||e.defeated||e.type==='w5Crow')continue;
   const x=e.x,y=e.y;
   if(e.type==='world7CrabBoss'){
    const frame=WORLD7_CRAB_BOSS_FRAMES[e.frameIndex||0];
    if(e.fightStarted&&frame&&frame.hitbox!=='none'){const reach=frame.hitbox==='heavy'?95:65,boxW=frame.hitbox==='heavy'?90:70;rect(e.facing===1?x+reach-boxW:x-reach,y-80,boxW,80);}
    continue;
   }
   if(e.type==='world8RatBoss'){
    if(e.fightStarted&&!e.stompLock){rect(x-165,(GROUND+(e.editorHitboxOffsetY||0))-100,330,1,'#ffb52e');rect(x-120,(GROUND+(e.editorHitboxOffsetY||0))-95,42,58);rect(x+78,(GROUND+(e.editorHitboxOffsetY||0))-95,42,58);}
    continue;
   }
   if(e.type==='world3Boss'){ellipse(x,y-8,48,40);continue;}
   if(e.type==='world8Raven'){ellipse(x,y,48,38);continue;}
   if(e.type==='bossWasp'){if(e.attackState==='patrol'||e.attackState==='dive')ellipse(x,y,32,23);continue;}
   if(e.type==='frostBoss'){
    const sliding=e.attackState==='slideLeft'||e.attackState==='slideRight';
    if(!e.defeated&&sliding){
     const flip=e.face>0?-1:1;
     const body=[[-70,-42],[-61,-65],[-38,-78],[-7,-82],[24,-75],[52,-58],[72,-37],[68,-15],[48,-5],[18,-8],[-12,-15],[-43,-24],[-64,-30]];
     const back=[[-18,-78],[-7,-82],[24,-75],[52,-58],[72,-37],[55,-24],[28,-27],[2,-35]];
     const trace=points=>{ctx.beginPath();points.forEach(([px,py],i)=>{const sx=x+px*flip-camera,sy=y+py;if(i===0)ctx.moveTo(sx,sy);else ctx.lineTo(sx,sy);});ctx.closePath();};
     ctx.save();ctx.lineWidth=3;ctx.setLineDash([6,4]);trace(body);ctx.fillStyle='rgba(57,230,107,.18)';ctx.strokeStyle='#39e66b';ctx.fill();ctx.stroke();trace(back);ctx.fillStyle='rgba(57,230,255,.30)';ctx.strokeStyle='#39e6ff';ctx.fill();ctx.stroke();ctx.restore();
    }
    continue;
   }
   if(e.type==='world7Fish'){
    const half=e.species==='crab'?(e.size||54)*.7:(e.size||54)*.55,top=y-(e.species==='crab'?(e.size||54)*.58:(e.size||54)*.3),bottom=y+(e.species==='crab'?(e.size||54)*.12:(e.size||54)*.3);
    rect(x-half,top,half*2,bottom-top);continue;
   }
   const halfW=e.type==='w3Scorpion'?32:e.type==='w5FinalBoar'?124:e.type==='w6Wasp'?16:e.type==='w6Crow'?30:e.type==='cactus'?47:e.type==='coyote'?58.5:e.type==='wasp'?31:e.type==='hedgehog'?26:e.type==='snowOwl'?50:e.type==='penguin'?29:e.type==='snowmanWalker'||e.type==='snowmanThrower'?30:e.type==='w4RockFloor'||e.type==='w4RockPlatform'?29:e.type==='w4Badger'?46:e.type==='w5Boar'?56:e.type==='w4Bat'?29:e.type==='world84PatrolRat'?53:e.type==='w5Crow'?56:29;
   const top=e.type==='w3Scorpion'?y-41:e.type==='cactus'?y-168:e.type==='coyote'?y-87:e.type==='w4RockFloor'||e.type==='w4RockPlatform'?y-92:e.type==='w4Badger'?(GROUND+(e.editorHitboxOffsetY||0))-48:e.type==='w5Boar'?(GROUND+(e.editorHitboxOffsetY||0))-48:e.type==='w4Bat'?y-29:e.type==='w5FinalBoar'?(GROUND+(e.editorHitboxOffsetY||0))-224:e.type==='snowOwl'?y-44:e.type==='penguin'?y-84:e.type==='snowmanWalker'||e.type==='snowmanThrower'?y-94:e.type==='hedgehog'?(GROUND+(e.editorHitboxOffsetY||0))-56:e.type==='world84PatrolRat'?(GROUND+(e.editorHitboxOffsetY||0))-83:e.type==='w5Crow'?y-39:e.type==='w6Crow'?y-25:e.type==='w6Wasp'?y-15:e.type==='wasp'?y-31:y-112;
   const bottom=e.type==='w3Scorpion'?y:e.type==='cactus'||e.type==='coyote'?y:e.type==='w4RockFloor'?y+37:e.type==='w4RockPlatform'?y-20:e.type==='w4Badger'||e.type==='w5Boar'||e.type==='hedgehog'||e.type==='world84PatrolRat'?(GROUND+(e.editorHitboxOffsetY||0)):e.type==='w4Bat'?y+29:e.type==='w5FinalBoar'?(GROUND+(e.editorHitboxOffsetY||0)):e.type==='snowOwl'?y+44:e.type==='penguin'?y+76:e.type==='snowmanWalker'||e.type==='snowmanThrower'?y+2:e.type==='w5Crow'?y+39:e.type==='w6Crow'?y+23:e.type==='w6Wasp'?y+15:e.type==='wasp'?y+31:y+2;
   rect(x-halfW,top,halfW*2,bottom-top);
  }
  if(level>=8&&level<=11)for(const v of world3Vultures)if(v.alive)ellipse(v.x,v.y+Math.sin(elapsed*2.3+v.phase)*5,57,40.5);
  if(level>=20&&level<=23)for(const c of world6Crows)if(c.alive&&c.hazard)ellipse(c.x,c.baseY+Math.sin(elapsed*1.8+c.phase)*24,c.size*.32,c.size*.28);
}
function draw1UpPickup(p){
 const x=p.x-camera,y=p.y-cameraY,size=48;
 if(oneUpSprite.complete&&oneUpSprite.naturalWidth>0){
  ctx.save();ctx.imageSmoothingEnabled=true;
  ctx.drawImage(oneUpSprite,x-size/2,y-size/2,size,size);
  ctx.restore();
 }
}
function draw(){const celebrationBoss=level===31?enemies.find(e=>e.type==='world8RatBoss'&&e.defeated&&e.celebrationStarted&&e.deathTimer>0):null;const celebrationProgress=celebrationBoss?Math.max(0,Math.min(1,(5-celebrationBoss.deathTimer)/(30/9))):0;const easedCelebrationProgress=celebrationProgress*celebrationProgress*(3-2*celebrationProgress);const celebrationFocusX=celebrationBoss?celebrationBoss.celebrateX-camera:W/2;const celebrationSize=(player.ducking?60:76)*1.05*1.6;const celebrationTop=celebrationBoss?celebrationBoss.celebrateY-cameraY-celebrationSize/2:H/2;const celebrationTopLimit=H/2+(16-H/2)/ZOOM;const celebrationMaxZoom=celebrationBoss?Math.max(1,Math.min(3.1,(H-celebrationTopLimit)/(H-celebrationTop))):3.1;const celebrationZoom=1+(celebrationMaxZoom-1)*easedCelebrationProgress;const celebrationFocusY=H;ctx.save();ctx.translate(W/2,H/2);ctx.scale(ZOOM,ZOOM);ctx.translate(-W/2,-H/2);ctx.translate(celebrationFocusX,celebrationFocusY);ctx.scale(celebrationZoom,celebrationZoom);ctx.translate(-celebrationFocusX,-celebrationFocusY);drawBackground();drawWorld7BackgroundFish();ctx.save();ctx.translate(0,-cameraY);drawWorld6Balloon();drawScenery();drawWorld7Bubbles();drawWorld73BubbleVents();drawWorld64Water();drawWorld6Crows(true);drawPlatforms();drawWorld61CrowBridges();drawEditorSlopePlatforms();drawPlatformEditorOverlay();drawWorld6TripBalloon();drawWorld5WarpTunnel();drawWorld6Crows(false);ctx.save();ctx.translate(0,3);enemies.forEach(drawEnemy);drawWorld8Squirrels();window.BazSpriteEditor?.draw(camera);if(level===0||level===28)drawLisa();drawWorld7ForegroundFish();world7HeartPickups.forEach(p=>{if(!p.taken&&p.x-camera>-30&&p.x-camera<W+30)drawWorld7HeartPickup(p)});drawWorld3Vultures();if(level===0)drawTinyWasps();if(!bazInsideInvisibleBoundary())drawPlayer();drawDebugHitboxes();if((level===0||level===28)&&!lisaScene.dialogueHidden&&lisaScene.dialogueText){const speakerX=lisaScene.x-camera;const speakerY=lisaScene.y-166;drawDialogueBubble(speakerX,speakerY,lisaScene.dialogueText);}window.BazForegroundEditor?.draw(camera);window.BazInvisibleBoundaryEditor?.draw(camera);ctx.restore();gems.forEach(g=>{if(!g.taken&&g.basketOffset===undefined&&g.x-camera>-30&&g.x-camera<W+30)drawGem(g)});if(!harderMode||bossArenaFirepowerLevels.includes(level))powerups.forEach(p=>{if(!p.taken)drawFirepowerPickup(p)});if(bonusLifePickup)draw1UpPickup(bonusLifePickup);if(!bazInsideInvisibleBoundary())drawBullets();drawSnowballs();drawWorld3FallingCacti();drawWorld64Splash();drawGoal();ctx.restore();ctx.restore();if(invuln>0&&Math.floor(elapsed*14)%2===0){ctx.fillStyle='#ffffff55';ctx.fillRect(0,0,W,H)}}
function bazInsideInvisibleBoundary(){if(level===16){const visualBounds={...player,x:player.x-14,y:player.y-48,w:66,h:92};return !!window.BazInvisibleBoundaryEditor?.hidesPlayer(visualBounds);}return !!window.BazInvisibleBoundaryEditor?.hidesPlayer(player);}
function hurtByCrow(){hurt();}
function hurt(){if(bazInsideInvisibleBoundary()||invuln>0)return;playGameSound('damage');player.ducking=false;player.h=44;const lostFirepower=hasFirepower,lostDoubleJump=!lostFirepower&&hasDoubleJump;if(lostFirepower||lostDoubleJump){if(lostFirepower){hasFirepower=false;bullets.length=0;}else{hasDoubleJump=false;doubleJumpAvailable=false;}if(lostFirepower&&bossArenaFirepowerLevels.includes(level)){const direction=Math.random()<.5?1:-1,minX=level===27||level===31?Math.max(100,levels[level].length-VIEW_W+100):100,x=Math.max(minX,Math.min(levels[level].length-140,player.x+direction*(360+Math.random()*150))),y=level>=24?Math.max(55,Math.min(H-90,player.y+(Math.random()-.5)*210)):Math.max(90,Math.min(GROUND-75,player.y-80));powerups.push({x,y,taken:false,type:'firepower',replacement:true});}if(level===21){player.vy=-260;player.onGround=false;invuln=1.6;message.textContent=lostFirepower?'Firepower lost. No heart lost.':'Double jump lost. No heart lost.';return;}player.x=Math.max(70,player.x-180);player.y=300;player.vy=0;invuln=1.6;message.textContent=lostFirepower&&bossArenaFirepowerLevels.includes(level)?'Firepower dropped! Find the replacement pickup in the arena.':lostFirepower?'Firepower lost. No heart lost.':'Double jump lost. No heart lost.';return}if(loseHeart('Three hearts lost.'))return;if(level===21){player.vy=-260;player.onGround=false;invuln=1.6;message.textContent='Ouch! Heart lost — watch your step.';return;}player.x=Math.max(70,player.x-180);player.y=300;player.vy=0;invuln=1.6;message.textContent='Ouch! Heart lost — watch your step.'}
function update(dt){
 syncBackgroundMusic();
 if(world4FinaleIntroOpen||world13IntroOpen||world33IntroOpen||world53IntroOpen||world23IntroOpen||world73IntroOpen||world82IntroOpen)return;
 if(won){elapsed+=dt;if(level===23){if(world64Splash){world64Splash.age+=dt;if(world64Splash.age>=.72)showMap(6,true);}return;}player.vx=420;player.face=1;player.anim+=dt*12;player.x+=player.vx*dt;if(player.x-camera>W+player.w){if(level<31){won=false;showMap(Math.floor((level+1)/4),true);}else if(harderMode){won=false;playWorld8Ending();}else startLevel(0);}return}if(!running||dead)return;const lisaConversationActive=(level===0||level===28)&&lisaScene.count>0&&lisaScene.mode!=='gone';if(!lisaConversationActive){levelTimeRemaining=Math.max(0,levelTimeRemaining-dt);updateLevelTimerDisplay();if(levelTimeRemaining<=0){loseLife('TIME UP!');return;}}elapsed+=dt;updateWorld7DecorFish(dt);if(level===26){for(const vent of world73BubbleVents){if(vent.taken)continue;vent.bubbleY-=82*dt;if(vent.bubbleY< -32)vent.bubbleY=H-31;const dx=player.x+player.w/2-vent.x,dy=player.y+player.h/2-vent.bubbleY;if(dx*dx+dy*dy<47*47){vent.taken=true;score++;const heartRestored=awardCoinHeart({value:1});playGameSound('coin');const collected=world73BubbleVents.filter(v=>v.taken).length;scoreEl.textContent=score+' / '+(gems.reduce((total,coin)=>total+(coin.value||1),0)+10);message.textContent='BUBBLE COLLECTED! '+collected+'/10';if(heartRestored)message.textContent='50 GOLD COINS COLLECTED — ONE HEART RESTORED!';}}}updateLisaInteraction(dt);updateWorld8Squirrels(dt);if(level===30&&bazInsideInvisibleBoundary()){running=false;won=false;saveCompletedLevel(level);message.textContent='WORLD 8.3 COMPLETE — RETURNING TO THE WORLD MAP.';showMap(7,true);return;}if(level>=16&&level<=19){world5CrowSpawnTimer-=dt;if(world5CrowSpawnTimer<=0){const direction=Math.random()<.5?1:-1,speed=105+Math.random()*75,y=58+Math.random()*190,x=direction>0?camera-105:camera+W+105;enemies.push({type:'w5Crow',x,y,v:direction*speed,phase:Math.random()*6,alive:true});world5CrowSpawnTimer=2.8+Math.random()*5.2;}}if(level===21){for(const state of world6PlatformStates){const p=platforms[state.index];if(state.moving&&state.hiddenUntil<=elapsed){const oldX=p[0];p[0]=state.originX+Math.sin(elapsed*state.speed+state.phase)*state.amplitude;if(world6StandingPlatformIndex===state.index&&player.onGround)player.x+=p[0]-oldX;}if(state.vanishAt!==null&&state.vanishAt<=elapsed){state.hiddenUntil=elapsed+3;state.vanishAt=null;if(world6StandingPlatformIndex===state.index){world6StandingPlatformIndex=null;player.onGround=false;}}else if(state.hiddenUntil>0&&state.hiddenUntil<=elapsed){state.hiddenUntil=0;}}}
 if(level>=20&&level<=23){const len=levels[level].length;world6Crows.forEach(c=>{if(!c.alive)return;if(level===22&&c.balloonHazard&&!world6TripBalloon?.crowsActive)return;c.x+=c.vx*dt;if(c.vx>0&&c.x>len+100)c.x=-100;if(c.vx<0&&c.x< -100)c.x=len+100;});}
 if(level===20){world61CrowBridges.forEach(c=>{if(!c.alive)return;c.x+=c.vx*dt;if(c.x<c.minX||c.x>c.maxX){c.x=Math.max(c.minX,Math.min(c.maxX,c.x));c.vx*=-1;}c.y=c.surfaceY+22;});}
  if(level===22&&world6TripBalloon){
   const b=world6TripBalloon,upHeld=!!(keys.KeyF||keys.KeyX||fireButtonHeld),steer=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);
   if(b.mode==='idle'&&Math.abs((player.x+player.w/2)-b.x)<105&&Math.abs((player.y+player.h)-b.platformY)<62){b.mode='approach';b.animationTime=0;b.boarded=true;}
   if(b.mode==='approach'){
    b.animationTime+=dt;b.frame=Math.min(3,1+Math.floor(b.animationTime/.16));
    if(b.animationTime>=.48){b.frame=3;b.mode='ready';}
   }else if(b.mode==='ready'&&upHeld){b.mode='rising';b.frame=4;b.crowsActive=true;}
   else if(b.mode==='rising'&&!upHeld){b.mode='dropping';b.frame=5;b.vy=35;}else if(b.mode==='dropping'&&upHeld){b.mode='rising';b.frame=4;b.vy=0;}
   if(b.mode==='rising'){b.frame=4;b.x=Math.max(170,Math.min(levels[level].length-170,b.x+steer*235*dt));b.y=Math.max(b.topY,b.y-138*dt);}
   else if(b.mode==='dropping'){
    b.frame=5;b.x=Math.max(170,Math.min(levels[level].length-170,b.x+steer*235*dt));b.vy=Math.min(330,b.vy+260*dt);b.y+=b.vy*dt;
    const landingPlatform=platforms[platforms.length-1];
    if(b.y>=landingPlatform[1]&&b.x>=landingPlatform[0]+80){
     const greenCoinsCollected=gems.filter(coin=>coin.green&&coin.taken).length;
     if(greenCoinsCollected<10){
      b.y=landingPlatform[1]-1;b.vy=0;
      message.textContent='COLLECT 10 GREEN COINS BEFORE LANDING — '+greenCoinsCollected+'/10';
     }else{
      b.y=landingPlatform[1];b.mode='landed';b.frame=3;b.animationTime=0;b.exitAnimationDone=false;b.vy=0;b.boarded=false;
      player.x=Math.min(levels[level].length-player.w-8,b.x+130);player.y=landingPlatform[1]-player.h;player.vx=0;player.vy=0;player.onGround=true;player.face=1;
     }
    }
   }else if(b.mode==='ready'){b.x=Math.max(170,Math.min(levels[level].length-170,b.x+steer*235*dt));}
   else if(b.mode==='landed'&&!b.exitAnimationDone){b.animationTime+=dt;b.frame=Math.max(0,3-Math.floor(b.animationTime/.16));if(b.animationTime>=.64){b.frame=0;b.exitAnimationDone=true;player.x=Math.min(levels[level].length-player.w-8,b.x+130);player.y=b.platformY-player.h;player.vx=0;player.vy=0;player.onGround=true;player.face=1;}}
   // Crows are harmless to the balloon itself; only a direct basket hit causes damage.
   if(b.mode==='ready'||b.mode==='rising'||b.mode==='dropping'){
    for(const c of world6Crows){
     if(!c.alive||!c.balloonHazard)continue;
     const crowY=c.baseY+Math.sin(elapsed*1.8+c.phase)*24;
     const screenX=c.x-camera,screenY=crowY-cameraY;
     if(screenX< -c.size/2||screenX>W+c.size/2||screenY< -c.size/2||screenY>H+c.size/2)continue;
     const dx=(c.x-b.x)/Math.max(1,48+c.size*.22);
     const dy=(crowY-(b.y+42))/Math.max(1,30+c.size*.18);
     if(dx*dx+dy*dy<1){
      c.alive=false;
      hurtByCrow();
      message.textContent='CROW HIT THE BASKET — ONE HEART LOST.';
      break;
     }
    }
   }
   // The landed balloon plays the boarding sequence backwards so Baz appears to climb out.
  }if(level>=8&&level<=11){world3Vultures.forEach(v=>{if(!v.alive)return;v.x+=v.vx*dt;if(v.vx>0&&v.x>levels[level].length+100)v.x=-100;if(v.vx<0&&v.x< -100)v.x=levels[level].length+100;});}if(jumpBuffer>0)jumpBuffer=Math.max(0,jumpBuffer-dt);if(invuln>0)invuln-=dt;if(fireCooldown>0)fireCooldown-=dt;if(world7BoostCooldown>0)world7BoostCooldown=Math.max(0,world7BoostCooldown-dt);if(world7BoostTimer>0)world7BoostTimer=Math.max(0,world7BoostTimer-dt);
 if(grabbed){grabTimer+=dt;if(grabTimer>.85){won=true;saveCompletedLevel(level);levelTransitionTimer=0;winScreen.classList.add('hidden');player.vx=420;player.face=1}return}
 const balloonBoarded=level===22&&world6TripBalloon&&world6TripBalloon.mode!=='idle'&&world6TripBalloon.mode!=='landed';const ratFloorDropBoss=level===31?enemies.find(e=>e.type==='world8RatBoss'&&e.defeated&&!e.celebrationStarted&&player.y+player.h<GROUND-1):null;const ratWalkBoss=level===31?enemies.find(e=>e.type==='world8RatBoss'&&e.defeated&&!e.celebrationStarted&&player.y+player.h>=GROUND-1&&player.onGround):null;const ratWalkTarget=ratWalkBoss?Math.max(0,Math.min(levels[level].length-player.w,camera+VIEW_W/2-player.w/2)):null;const ratWalkDirection=ratWalkBoss?Math.sign(ratWalkTarget-player.x):0;const dir=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);const iceWorld=level>=4&&level<=7;const fireHeld=fireButtonHeld||keys.KeyF||keys.KeyX;const shouldDuck=!ratWalkBoss&&level!==22&&!(level>=24&&level<=27)&&!!keys.ArrowDown&&player.onGround;if(shouldDuck&&!player.ducking){player.y+=14;player.h=30;}else if(!shouldDuck&&player.ducking){player.y-=14;player.h=44;}player.ducking=shouldDuck;if(ratFloorDropBoss){player.vx=0;player.vy=360;player.y=Math.min(GROUND-player.h,player.y+360*dt);player.onGround=player.y+player.h>=GROUND-1;if(player.onGround){player.y=GROUND-player.h;player.vy=0;}}else if(ratWalkBoss){player.face=ratWalkDirection||player.face;player.vx=ratWalkDirection*285;player.x+=player.vx*dt;if(Math.abs(ratWalkTarget-player.x)<=Math.max(1,285*dt)){player.x=ratWalkTarget;player.vx=0;const baseSize=player.ducking?60:76,size=baseSize*1.05;ratWalkBoss.celebrateX=player.x+player.w/2;ratWalkBoss.celebrateY=player.y-16+player.h-baseSize+player.h/2+16-(size-baseSize)/2;ratWalkBoss.celebrateFace=player.face;ratWalkBoss.celebrationStarted=true;}}else if(world5BoarBounceTimer>0){world5BoarBounceTimer=Math.max(0,world5BoarBounceTimer-dt);player.vx=player.ducking?0:(dir||world5BoarBounceAway)*430;}else if(iceWorld&&!balloonBoarded){const maxIceSpeed=285*(fireHeld?1.25:1);if(player.ducking){player.vx=0;player.iceRunup=0;}else if(dir){if(player.onGround&&Math.abs(player.vx)<24&&Math.sign(player.vx||dir)===dir){player.iceRunup=Math.min(.24,player.iceRunup+dt);if(player.iceRunup<.19)player.vx=0;else player.vx+=dir*690*dt;}else{player.iceRunup=0;const acceleration=player.onGround?620:250;player.vx+=dir*acceleration*dt;}player.vx=Math.max(-maxIceSpeed,Math.min(maxIceSpeed,player.vx));}else{player.iceRunup=0;const friction=player.onGround?430:45;if(Math.abs(player.vx)<=friction*dt)player.vx=0;else player.vx-=Math.sign(player.vx)*friction*dt;}}else{player.iceRunup=0;player.vx=balloonBoarded?0:(player.ducking?0:dir*((level>=24&&level<=27)?0:285*(fireHeld?1.25:1)));}if(!ratWalkBoss){if(level>=24&&level<=27){if(dir)player.face=dir;player.vx=keys.Space?player.face*135:0;}else if(dir&&!balloonBoarded)player.face=dir;}if(!balloonBoarded){if(!ratWalkBoss){player.x+=player.vx*dt;}player.x=Math.max(0,Math.min(levels[level].length-player.w,player.x));}
 if((!harderMode||bossArenaFirepowerLevels.includes(level))&&level!==22&&!balloonBoarded&&(firePressed||(level===20&&(keys.KeyF||keys.KeyX)))){if(hasFirepower&&fireCooldown<=0&&bullets.length<2){const up=!(level>=24&&level<=27)&&!!keys.KeyAimUp,playerVisualOffset=level>=4&&level<=11&&player.onGround&&player.y+player.h<GROUND-1?6:0,world4VisualDrop=level>=12&&level<=15?-39:0,world5VisualDrop=level>=16&&level<=19?-36:0,world8FireRaise=level===28?-30:level===29?-55:level===30?-30:level===31?-40:0,fireY=player.y+playerVisualOffset+world4VisualDrop+world5VisualDrop+world8FireRaise;playGameSound('fire');bullets.push({x:up?player.x+player.w/2:(player.face>0?player.x+player.w+7:player.x-7),y:up?fireY+4:fireY+((level>=24&&level<=27)?player.h*.78:player.h*.48),dir:up?1:player.face,vx:up?0:player.face*590,vy:up?-590:0,angle:up?-Math.PI/2:0,life:1.25});fireCooldown=.24;}firePressed=false;}
 if(bazInsideInvisibleBoundary())jumpBuffer=0;const wasGrounded=player.onGround;let jumped=false;
 if(!bazInsideInvisibleBoundary()&&jumpBuffer>0&&player.onGround){const frostBoss=level===7?enemies.find(e=>e.type==='frostBoss'&&e.alive&&e.fightStarted):null;const closeToFrostKing=!!frostBoss&&Math.abs(player.x+player.w/2-frostBoss.x)<360;player.vy=(closeToFrostKing?-770:-610)*(fireHeld?1.1:1);player.onGround=false;if(level===21)world6StandingPlatformIndex=null;jumped=true;playGameSound('jump');jumpBuffer=0;keys.Space=keys.ArrowUp=keys.KeyW=false}
 else if(!bazInsideInvisibleBoundary()&&jumpBuffer>0&&hasDoubleJump&&doubleJumpAvailable&&!player.onGround){player.vy=-790*(fireHeld?1.1:1);player.onGround=false;if(level===21)world6StandingPlatformIndex=null;doubleJumpAvailable=false;jumped=true;playGameSound('doubleJump');jumpBuffer=0;keys.Space=keys.ArrowUp=keys.KeyW=false;message.textContent='DOUBLE JUMP!'}
 const oldY=player.y;
 if(balloonBoarded){player.x=world6TripBalloon.x-player.w/2;player.y=world6TripBalloon.y+58-player.h/2;player.vy=0;player.onGround=false;}
 else if(ratFloorDropBoss){player.vy=0;player.onGround=player.y+player.h>=GROUND-1;}
 else{if(level>=24&&level<=27){player.vy=Math.min(125,player.vy+95*dt);player.vy*=Math.pow(.985,dt*60);if(keys.KeyAimUp)player.vy=Math.max(-160,player.vy-380*dt);if(keys.ArrowDown)player.vy=Math.min(160,player.vy+380*dt);}else{player.vy=Math.min(950,player.vy+1550*dt);}player.y+=player.vy*dt;if(level>=24&&level<=27&&player.y<0){player.y=0;player.vy=0;}player.onGround=false;}
 if(!balloonBoarded&&player.vy>=0){
  if(!ratFloorDropBoss)for(let platformIndex=0;platformIndex<platforms.length;platformIndex++){const ref=platforms[platformIndex],[x,y,w]=ref,state=world6PlatformStates.find(p=>p.index===platformIndex);if(state&&(state.hiddenUntil>elapsed||state.vanishAt!==null&&state.vanishAt<=elapsed))continue;const footX=Math.max(x,Math.min(x+w,player.x+player.w/2)),hitboxY=editorPlatformMeta.has(ref)?editorSurfaceY(ref,footX)+(level>=16&&level<=19?40:0):y+(level>=16&&level<=19?40:0);if(player.x+player.w>x&&player.x<x+w&&((oldY+player.h<=hitboxY+9&&player.y+player.h>=hitboxY)||(wasGrounded&&editorHasSlope(ref)&&Math.abs(oldY+player.h-hitboxY)<=40))){player.y=hitboxY-player.h;player.vy=0;player.onGround=true;if(state?.crumble&&state.vanishAt===null)state.vanishAt=elapsed+1.5;if(level===21)world6StandingPlatformIndex=platformIndex;if(level===20&&platformIndex===platforms.length-1&&!world61TopPlatformReached){world61TopPlatformReached=true;message.textContent='TOP PLATFORM REACHED — EXIT UNLOCKED!';}}}
  if(level===20&&player.vy>=0){
   for(const c of world61CrowBridges){
    if(!c.alive)continue;
    const top=c.surfaceY,halfW=49,overlapX=player.x+player.w>c.x-halfW&&player.x<c.x+halfW;
    const oldBottom=oldY+player.h,newBottom=player.y+player.h;
    const stomp=overlapX&&oldBottom<=top+20&&newBottom>=top&&player.y<top&&player.vy>=0;
    if(stomp){
     c.alive=false;player.y=top-player.h;player.vy=-610;player.onGround=false;
     playGameSound('stomp');message.textContent='CROW STOMPED! BOUNCE TO THE NEXT CLOUD!';
     break;
    }
    const overlapY=player.y+player.h>top+8&&player.y<top+55;
    if(overlapX&&overlapY){hurtByCrow();break;}
   }
  }
  if(level>=12&&level<=15){
   for(const p of world4Platforms){const footX=Math.max(p.x,Math.min(p.x+p.w,player.x+player.w/2)),top=editorSurfaceY(p,footX);if(player.x+player.w>p.x&&player.x<p.x+p.w&&((oldY+player.h<=top+9&&player.y+player.h>=top)||(wasGrounded&&editorHasSlope(p)&&Math.abs(oldY+player.h-top)<=40))){player.y=top-player.h;player.vy=0;player.onGround=true}}
  }
  // World 3 onward has a continuous flat floor: keep its physics body snapped
  // to that floor so the jump-ready state cannot be lost between frames.
  if(level===23&&player.vy>=0&&player.y+player.h>=400){if(harderMode||world64BirdsHit>=10){player.y=400-player.h;player.vy=0;player.onGround=true;world64Splash={x:player.x+player.w/2,y:400,age:0};playWorld64SplashSound();won=true;message.textContent='SPLASH!';}else{resetWorld64ToTop();}}
  if((level>=8&&level<=19||level===31&&ratFloorDropBoss)&&player.y+player.h>=GROUND){player.y=GROUND-player.h;player.vy=0;player.onGround=true;}
  // If BAZ returns to the ground without double jump, ensure one pickup is available.
  
 }
 // A rising Baz can also strike the underside or side of a patrol crow.
 if(level===20&&player.vy<0){
  for(const c of world61CrowBridges){
   if(!c.alive)continue;
   const overlapX=player.x+player.w>c.x-49&&player.x<c.x+49;
   const overlapY=player.y+player.h>c.surfaceY+8&&player.y<c.surfaceY+55;
   if(overlapX&&overlapY){hurtByCrow();break;}
  }
 }
 if(level>=20&&level<=23){for(const c of world6Crows){if(!c.alive||!c.hazard)continue;const crowY=c.baseY+Math.sin(elapsed*1.8+c.phase)*24;const halfW=c.size*.48,halfH=c.size*.39,top=crowY-halfH,bottom=crowY+halfH;const overlapX=player.x+player.w>c.x-halfW&&player.x<c.x+halfW;const oldBottom=oldY+player.h,newBottom=player.y+player.h;const descending=player.vy>=0;const stomp=overlapX&&descending&&oldBottom<=crowY+8&&newBottom>=top-8;const overlapY=player.y+player.h>top&&player.y<bottom;if(harderMode){if(overlapX&&overlapY&&invuln<=0){hurtByCrow();break;}continue;}if(stomp){c.alive=false;if(level===23)registerWorld64BirdHit();player.y=top-player.h;player.vy=-500;player.onGround=false;message.textContent=level===23?'BIRD HIT · '+world64BirdsHit+'/10':'CROW STOMPED!';break;}if(overlapX&&overlapY){hurtByCrow();break;}}}
 player.anim+=dt*(Math.abs(player.vx)>.1?12:3);
 // Lock World 2-4 to its final 842-world-pixel viewport as soon as the
 // camera reaches the end of its scroll. The fight cannot retreat into the level.
 if(level===7){
  const frostBoss=enemies.find(e=>e.type==='frostBoss'&&e.alive);
  if(frostBoss){
   const arenaLeft=Math.max(0,levels[level].length-VIEW_W);
   const cameraLockTrigger=arenaLeft+VIEW_W*.38;
   if(!frostBoss.fightStarted&&player.x>=cameraLockTrigger){
    frostBoss.fightStarted=true;camera=arenaLeft;
    message.textContent='FROST KING ARENA — defeat him with 50 shots OR 3 stomps!';
   }
   if(frostBoss.fightStarted){
    camera=arenaLeft;
    player.x=Math.max(arenaLeft+20,Math.min(levels[level].length-player.w-20,player.x));
   }
  }
 }
 if(level===31){
  for(const e of enemies){
   if(e.type!=='w4Bat'||e.active||player.x<e.spawnAt)continue;
   e.active=true;e.alive=true;
   e.x=Math.min(player.x+VIEW_W*.68+e.pairMember*90,levels[level].length-180);
  }
 }
 enemies.forEach(e=>{if(!e.alive)return;
  if(e.type==='frostBoss'){e.prevX=e.x;if(!e.defeated&&!e.stompReady&&player.onGround)e.stompReady=true;}
  if(e.type==='world3Boss'){
   e.prevX=Number.isFinite(e.prevX)?e.x:e.x;
   e.prevY=Number.isFinite(e.prevY)?e.y:e.y;
   if(!e.defeated&&!e.stompReady&&player.onGround)e.stompReady=true;
   if(!e.defeated&&!e.active&&player.x>e.x-250){e.active=true;message.textContent='DESERT VULTURE — dodge its swoops, then land 5 stomps or use 50 fire shots!';}
   if(e.active&&!e.defeated){
    if(e.attackState==='patrol'){
     e.x+=e.patrolDir*96*dt;
     if(e.x<=e.minX||e.x>=e.maxX){e.x=Math.max(e.minX,Math.min(e.maxX,e.x));e.patrolDir*=-1;}
     e.y=e.homeY+Math.sin(elapsed*2.1+e.phase)*8;
     e.attackTimer-=dt;
     if(e.attackTimer<=0){
      e.attackState='telegraph';e.attackTimer=.68;
      e.attackTargetX=Math.max(e.minX+55,Math.min(e.maxX-55,player.x+player.w/2));
      e.attackTargetY=Math.min(GROUND-12,Math.max(e.homeY+80,player.y+player.h+70));
      e.telegraphStartY=e.y;
     }
    }else if(e.attackState==='telegraph'){
     e.attackTimer-=dt;
     e.y=e.homeY-20+Math.sin(elapsed*12)*2;
     if(e.attackTimer<=0){
      e.attackState='dive';e.attackTimer=.78;
      e.diveStartX=e.x;e.diveStartY=e.y;
     }
    }else if(e.attackState==='dive'){
     e.attackTimer-=dt;
     const progress=Math.max(0,Math.min(1,1-e.attackTimer/.78));
     const eased=progress*progress*(3-2*progress);
     e.x=e.diveStartX+(e.attackTargetX-e.diveStartX)*eased;
     e.y=e.diveStartY+(e.attackTargetY-e.diveStartY)*eased;
     if(e.attackTimer<=0){
      e.attackState='recover';e.attackTimer=.82;
      e.recoverStartX=e.x;e.recoverStartY=e.y;
     }
    }else if(e.attackState==='recover'){
     e.attackTimer-=dt;
     const progress=Math.max(0,Math.min(1,1-e.attackTimer/.82));
     e.x=e.recoverStartX+(e.homeX-e.recoverStartX)*progress;
     e.y=e.recoverStartY+(e.homeY-e.recoverStartY)*progress;
     if(e.attackTimer<=0){e.x=e.homeX;e.y=e.homeY;e.attackState='patrol';e.attackTimer=1.15;e.patrolDir=-1;}
    }
   }
  }
  else if(e.type==='w3Scorpion'){
   e.x+=e.v*dt;
   if(e.x<=e.min||e.x>=e.max){e.x=Math.max(e.min,Math.min(e.max,e.x));e.v*=-1;}
  }
  else if(e.type==='cactus'){
   if(e.pauseTimer>0)e.pauseTimer-=dt;
   else{e.x+=e.v*dt;if(e.x<=e.min||e.x>=e.max){e.x=Math.max(e.min,Math.min(e.max,e.x));e.v*=-1;e.pauseTimer=.55+(Math.floor(e.x/100)%3)*.18;}}
  }
  else if(e.type==='coyote'){
   e.x+=e.v*dt;
   if(e.x< -110)e.x=levels[level].length+110;
  }
  else if(e.type==='w4Badger'){
   e.x+=e.v*dt;
   if(e.x<e.min||e.x>e.max){e.x=Math.max(e.min,Math.min(e.max,e.x));e.v*=-1;}
  }
  else if(e.type==='w5Boar'){
   e.x+=e.v*dt;
   if(e.x< -110)e.x=levels[level].length+110;
  }
  else if(e.type==='w5FinalBoar'){
   e.x+=e.v*dt;
   if(e.x<=e.min||e.x>=e.max){e.x=Math.max(e.min,Math.min(e.max,e.x));e.v*=-1;}
  }
  else if(e.type==='world7CrabBoss'){
   if(e.fightStarted&&e.hp>0){const arenaLeft=Math.max(0,levels[level].length-VIEW_W)+90,rightEdge=goal.x-105,playerCenter=player.x+player.w/2;e.y=GROUND-5;e.frameTimer=(e.frameTimer||0)+dt;const runSpeed=320;if(!e.bossPhase){e.bossPhase='travel-in';e.travelTarget=arenaLeft;e.facing=-1;}if(e.bossPhase==='travel-in'){e.frameIndex=Math.floor((elapsed*8)%3);e.facing=e.travelTarget<e.x?-1:1;e.x+=e.facing*runSpeed*dt;if((e.facing<0&&e.x<=e.travelTarget)||(e.facing>0&&e.x>=e.travelTarget)){e.x=e.travelTarget;e.bossPhase='claws-up';e.frameIndex=3;e.frameTimer=0;e.facing=playerCenter<e.x?-1:1;}}else if(e.bossPhase==='claws-up'){e.facing=playerCenter<e.x?-1:1;if(e.frameTimer>=WORLD7_CRAB_BOSS_FRAMES[e.frameIndex].duration){e.frameTimer=0;if(e.frameIndex===3)e.frameIndex=4;else{e.bossPhase='travel-out';e.travelTarget=e.x<=arenaLeft+1?rightEdge:arenaLeft;e.facing=e.travelTarget<e.x?-1:1;e.frameIndex=5;}}}else if(e.bossPhase==='travel-out'){const runFrames=[5,6,7,8];e.frameIndex=runFrames[Math.floor((elapsed*10)%runFrames.length)];e.facing=e.travelTarget<e.x?-1:1;e.x+=e.facing*runSpeed*dt;if((e.facing<0&&e.x<=e.travelTarget)||(e.facing>0&&e.x>=e.travelTarget)){e.x=e.travelTarget;e.bossPhase='turn';e.frameIndex=9;e.frameTimer=0;}}else if(e.bossPhase==='turn'){if(e.frameTimer>=WORLD7_CRAB_BOSS_FRAMES[9].duration){e.frameTimer=0;e.bossPhase='claws-up';e.frameIndex=3;e.shotCountedThisCycle=false;e.facing=playerCenter<e.x?-1:1;}}e.x=Math.max(arenaLeft,Math.min(rightEdge,e.x));e.v=e.bossPhase==='travel-in'||e.bossPhase==='travel-out'?e.facing*runSpeed:0;}
  }
  else if(e.type==='world84PatrolRat'){
   e.frameTimer=(e.frameTimer||0)+dt;e.x+=e.v*dt;e.y=GROUND;
   if(e.x<=e.min||e.x>=e.max){e.x=Math.max(e.min,Math.min(e.max,e.x));e.v*=-1;e.facing=e.v<0?-1:1;}
  }
  else if(e.type==='world8RatBoss'){
   // Keep looping frames 1-2 while BAZ is away or airborne. Once grounded nearby,
   // play four idle cycles before the two wind-up cycles and six-frame leap.
   e.y=GROUND;e.frameTimer=(e.frameTimer||0)+dt;
   const playerCenter=player.x+player.w/2,playerSide=playerCenter<e.x?-1:1;
   const leftEdge=camera+185,rightEdge=goal.x-190,idleFrameDuration=1/6,windupDuration=1/6,leapFrameDuration=1/6;
   if(e.defeated){
    if(!e.celebrationStarted){
     // Once Baz has landed, the player movement block walks him to screen centre.
    }else{
     e.deathTimer=Math.max(0,(e.deathTimer||WORLD8_CELEBRATION_DURATION)-dt);
     e.frameIndex=10;
     if(e.deathTimer<=0){
      e.alive=false;running=false;
      document.querySelector('#win-eyebrow').textContent='BAZWORLD';
      document.querySelector('#win-title').textContent='CONGRATULATIONS!';
      document.querySelector('#win-copy').textContent='You saved the world. You defeated the Rat Boss!';
      document.querySelector('.advance-note').style.display='none';
      saveCompletedLevel(31);
      winScreen.classList.remove('hidden');
      window.setTimeout(()=>{
       if(level===31&&completedLevels.has(31)){
        winScreen.classList.add('hidden');
        playWorld8Ending();
       }
      },3000);
     }
    }
    e.v=0;
   }else if(e.bossPhase!=='charge'){
    e.bossPhase='idle';e.chargeStage='idle';e.v=0;
    e.frameIndex=Math.floor(e.frameTimer/idleFrameDuration)%2;
    // Start the run earlier, as soon as BAZ enters the 450px approach zone.
    if(e.fightStarted&&Math.abs(playerCenter-e.x)<=450){
     e.bossPhase='charge';e.chargeStage='windup';e.facing=playerSide;
     e.frameIndex=2;e.frameTimer=0;e.idleGroundTimer=0;
    }else e.idleGroundTimer=0;
   }else if(e.chargeStage==='windup'){
    const windupFrames=[2,3,2,3];
    e.frameIndex=windupFrames[Math.min(3,Math.floor(e.frameTimer/windupDuration))];
    e.v=0;
    if(e.frameTimer>=windupDuration*4){
     e.chargeStage='leap';e.frameTimer=0;e.frameIndex=4;
     e.chargeTarget=e.facing<0?leftEdge:rightEdge;
     e.chargeSpeed=Math.abs(e.chargeTarget-e.x)/(leapFrameDuration*6);
    }
   }else{
    // Frames 5-10 play forwards while the rat crosses the arena; it flips at the far side.
    const leapFrames=[4,5,6,7,8,9];
    e.frameIndex=leapFrames[Math.min(5,Math.floor(e.frameTimer/leapFrameDuration))];
    e.x+=e.facing*e.chargeSpeed*dt;
    const reached=e.facing<0?e.x<=e.chargeTarget:e.x>=e.chargeTarget;
    if(reached||e.frameTimer>=leapFrameDuration*6){
     e.x=e.chargeTarget;e.facing*=-1;e.bossPhase='idle';e.chargeStage='idle';e.frameTimer=0;e.idleGroundTimer=0;e.frameIndex=0;e.v=0;
    }
   }
   e.x=Math.max(leftEdge,Math.min(rightEdge,e.x));
  }
  else if(e.type==='world7Fish'){
   e.x+=e.v*dt;
   if(e.fleeing){
    if(e.species==='crab')e.y=e.baseY;
    else e.y=e.baseY+Math.sin(elapsed*e.wobble+e.phase)*e.amplitude;
    if(e.x<camera-180||e.x>camera+VIEW_W+180)e.alive=false;
   }else{
    if(level===27&&e.species!=='crab'){const arenaLeft=Math.max(0,levels[level].length-VIEW_W)+90,arenaRight=levels[level].length-150;if(e.x<arenaLeft||e.x>arenaRight){e.x=Math.max(arenaLeft,Math.min(arenaRight,e.x));e.v*=-1;}}
    if(e.species==='crab'){
     if(e.x<=e.min||e.x>=e.max){e.x=Math.max(e.min,Math.min(e.max,e.x));e.v*=-1;}
     e.y=e.baseY;
    }else{
     e.y=e.baseY+Math.sin(elapsed*e.wobble+e.phase)*e.amplitude;
     if(e.v>0&&e.x>levels[level].length+90)e.x=-90;
     if(e.v<0&&e.x< -90)e.x=levels[level].length+90;
    }
   }
  }
  else if(e.type==='w5Crow'){
   e.x+=e.v*dt;
   if((e.v>0&&e.x>camera+W+110)||(e.v<0&&e.x<camera-110))e.alive=false;
  }
  else if(e.type==='w6Wasp'){
   const t=elapsed*1.25+e.phase;
   e.x=e.baseX+Math.sin(t)*e.range;
   e.y=e.baseY+Math.sin(t*1.8)*22;
   e.v=Math.cos(t)*85;
  }
  else if(e.type==='w4RockFloor'){
   e.x+=e.v*dt;
   if(e.x<e.min||e.x>e.max){e.x=Math.max(e.min,Math.min(e.max,e.x));e.v*=-1;}
  }
  else if(e.type==='w4RockPlatform'){
   e.x+=e.v*dt;
   if(e.x<e.min||e.x>e.max){e.x=Math.max(e.min,Math.min(e.max,e.x));e.v*=-1;}
  }
  else if(e.type==='world8Raven'){
   e.attackCooldown=Math.max(0,(e.attackCooldown||0)-dt);
   if(e.state==='queued'){
    e.spawnTimer=Math.max(0,(e.spawnTimer||0)-dt);
    if(e.spawnTimer<=0&&!enemies.some(other=>other!==e&&other.type==='world8Raven'&&other.alive&&other.state!=='queued')){
     e.x=camera+VIEW_W+600;e.y=e.baseY;e.state='fly';e.attackCooldown=0;e.hasDived=false;e.phase=Math.random()*Math.PI*2;
    }
   }else if(e.state==='waiting'){
    e.alive=false;
   }else if(e.state==='fly'){
    e.v=-100;e.x+=e.v*dt;e.y=e.baseY+Math.sin(elapsed*1.5+e.phase)*5;
    const distance=e.x-(player.x+player.w/2);
    const anotherRavenAttacking=enemies.some(other=>other!==e&&other.type==='world8Raven'&&other.alive&&(other.state==='dive'||other.state==='rise'));
    if(!e.hasDived&&distance<600&&!anotherRavenAttacking){
     e.hasDived=true;e.state='dive';e.attackTimer=1.6;e.attackDuration=1.6;e.attackProgress=0;e.startX=e.x;e.startY=e.y;e.targetX=player.x+player.w/2;e.targetY=player.y+player.h/2;
    }
    if(e.x<camera-145){
     e.alive=false;
     const nextRaven=enemies.find(other=>other.type==='world8Raven'&&other.alive&&other.state==='queued');
     if(nextRaven)nextRaven.spawnTimer=1.5+Math.random()*2.5;
    }
   }else if(e.state==='dive'){
    e.attackTimer=Math.max(0,e.attackTimer-dt);e.attackProgress=1-e.attackTimer/e.attackDuration;const p=e.attackProgress,ease=p*p*(3-2*p);
    e.x=e.startX+(e.targetX-e.startX)*ease;e.y=e.startY+(e.targetY-e.startY)*ease;
    if(e.attackTimer<=0){e.state='rise';e.attackTimer=1.4;e.riseDuration=1.4;e.riseProgress=0;e.startX=e.x;e.startY=e.y;}
   }else if(e.state==='rise'){
    e.attackTimer=Math.max(0,e.attackTimer-dt);e.riseProgress=1-e.attackTimer/e.riseDuration;const p=e.riseProgress,ease=p*p*(3-2*p);
    e.x=e.startX-90*ease;e.y=e.startY+(e.baseY-e.startY)*ease;
    if(e.attackTimer<=0){e.state='fly';e.v=-100;e.attackCooldown=2.5+Math.random()*5.5;}
   }
  }
  else if(e.type==='w4Bat'){
   e.x+=e.v*dt;e.y=e.baseY+Math.sin(elapsed*4+e.phase)*12;
   if(level===31){
    if(e.x<camera-110)e.alive=false;
   }else if(e.x<=e.min||e.x>=e.max){e.x=Math.max(e.min,Math.min(e.max,e.x));e.v*=-1;}
  }
  else if(e.type==='penguin'){e.x+=e.v*dt;if(e.x<camera-150)e.alive=false;}
   else if(e.type==='frostBoss'){
    if(!e.defeated&&e.phase==='shoot'&&e.stompAnim<=0&&e.fightStarted){
     const playerCenter=player.x+player.w/2,distance=e.x-playerCenter,duration=e.slideDuration||1.7;
     // Start once BAZ approaches from the left. Then repeat a deliberate
     // full-arena left slide, two-second pause, right slide, and pause.
     if(e.attackState==='waiting'&&playerCenter<e.x-30&&distance<270){
      e.attackState='crouch';e.attackTimer=.16;e.face=-1;
     }else if(e.attackState==='crouch'){
      e.attackTimer-=dt;
      if(e.attackTimer<=0){e.attackState='slideLeft';e.attackTimer=duration;e.slideFrom=e.x;e.slideTo=e.minX;e.face=-1;}
     }else if(e.attackState==='slideLeft'||e.attackState==='slideRight'){
      e.attackTimer-=dt;const p=1-Math.max(0,e.attackTimer)/duration;
      e.x=e.slideFrom+(e.slideTo-e.slideFrom)*p;
      if(e.attackTimer<=0){
       e.x=e.slideTo;
       if(e.attackState==='slideLeft'){e.attackState='pauseLeft';e.attackTimer=2;}
       else{e.attackState='pauseRight';e.attackTimer=2;}
      }
     }else if(e.attackState==='pauseLeft'){
      e.attackTimer-=dt;
      if(e.attackTimer<=0){e.attackState='slideRight';e.attackTimer=duration;e.slideFrom=e.x;e.slideTo=e.homeX;e.face=1;}
     }else if(e.attackState==='pauseRight'){
      e.attackTimer-=dt;
      if(e.attackTimer<=0){e.attackState='slideLeft';e.attackTimer=duration;e.slideFrom=e.x;e.slideTo=e.minX;e.face=-1;}
     }
     e.x=Math.max(e.minX,Math.min(e.homeX,e.x));
    }
    if(e.stompAnim>0){
     e.stompAnim=Math.max(0,e.stompAnim-dt);
     if(e.stompAnim<=0){
      if(e.defeatPending){e.defeated=true;e.defeatPending=false;e.attackState='defeated';message.textContent='FROST KING DEFEATED!';}
      else{e.attackState=e.x<=(e.minX+e.homeX)/2?'pauseLeft':'pauseRight';e.attackTimer=1.2;}
     }
    }
   }
   else if(e.type==='hedgehog'||e.type==='snowmanWalker'){e.x+=e.v*dt;if(e.x<e.min||e.x>e.max){e.v*=-1;e.x=Math.max(e.min,Math.min(e.max,e.x))}}
  else if(e.type==='snowmanThrower'){e.throwCooldown-=dt;if(e.throwCooldown<=0){const dir=Math.sign(player.x+player.w/2-e.x)||1;snowballs.push({x:e.x+dir*24,y:e.y-42,vx:dir*225,vy:-135,life:3.2});e.throwCooldown=2.4;}}
  else if(e.type==='snowOwl'){
    if(e.state==='barnPatrol'){
     e.x+=e.vx*dt;
     if(e.x>e.maxX)e.x=e.minX;
     else if(e.x<e.minX)e.x=e.maxX;
     e.y=e.baseY+Math.sin(elapsed*3.2+(e.phase||0))*5;
    }else if(e.state==='waiting'){
     if(e.x>=camera-30&&e.x<=camera+VIEW_W+30){e.state='flying';e.flightClock=0;e.vx=-360;}
    }else{
     e.flightClock+=dt;e.x+=e.vx*dt;
     const swoopDuration=1.55,swoopProgress=Math.min(1,e.flightClock/swoopDuration);
     const swoop=e.diveOnPass?Math.sin(Math.PI*swoopProgress)*118:0;
     e.y=e.baseY+swoop+Math.sin(e.flightClock*3.2+e.phase)*5;
     if(e.x<camera-155)e.alive=false;
    }
   }
  else if(e.type==='bossWasp'){
   // The Queen is completely paused until her sprite enters BAZ's horizontal viewport.
   // Attack timers and movement also pause if she moves off-screen, then resume on re-entry.
   const frameLeft=Math.max(0,Math.min(levels[level].length-VIEW_W,player.x-VIEW_W*.38));
   const bossInFrame=e.x+58>=frameLeft&&e.x-58<=frameLeft+VIEW_W;
   if(bossInFrame){
    e.attackClock+=dt;
    if(e.attackState==='patrol'){const t=elapsed*.72+e.phase;e.x=e.cx+Math.sin(t)*e.r;e.y=e.cy+Math.sin(t*2)*e.a;e.tilt=Math.sin(t*2)*.05;e.facing=Math.cos(t)>=0?1:-1;if(e.attackClock>2.7){e.attackState='telegraph';e.attackTimer=.72;e.targetX=Math.max(e.cx-135,Math.min(e.cx+135,player.x+player.w/2));e.targetY=player.y+player.h/2;e.aimDir=Math.sign(e.targetX-e.x)||1;e.tilt=e.aimDir*.16;e.attackClock=0;}}
    else if(e.attackState==='telegraph'){e.attackTimer-=dt;e.tilt=e.aimDir*.16;e.y=Math.max(210,e.y-18*dt);if(e.attackTimer<=0){e.attackState='rise';e.attackTimer=.48;e.riseX=e.x;e.riseY=e.y;e.riseTargetX=Math.max(e.cx-145,Math.min(e.cx+145,e.targetX+e.aimDir*145));e.facing=e.aimDir;}}
    else if(e.attackState==='rise'){e.attackTimer-=dt;const p=1-Math.max(0,e.attackTimer)/.48;e.x=e.riseX+(e.riseTargetX-e.riseX)*p;e.y=e.riseY+(155-e.riseY)*p;e.tilt=e.aimDir*.2;if(e.attackTimer<=0){e.attackState='dive';e.attackTimer=.68;e.diveX=e.x;e.diveY=e.y;e.diveTargetX=Math.max(e.cx-135,Math.min(e.cx+135,e.targetX));e.diveTargetY=Math.min(GROUND-52,Math.max(250,e.targetY+16));}}
    else if(e.attackState==='dive'){e.attackTimer-=dt;const p=1-Math.max(0,e.attackTimer)/.68;e.x=e.diveX+(e.diveTargetX-e.diveX)*p;e.y=e.diveY+(e.diveTargetY-e.diveY)*p;e.tilt=Math.atan2(e.diveTargetY-e.diveY,e.diveTargetX-e.diveX)*.55;e.facing=e.aimDir;if(e.attackTimer<=0){e.attackState='recover';e.attackTimer=.55;e.recoverX=e.x;e.recoverY=e.y;}}
    else if(e.attackState==='recover'){e.attackTimer-=dt;const p=1-Math.max(0,e.attackTimer)/.55;e.x=e.recoverX+(e.cx-e.recoverX)*p;e.y=e.recoverY+(e.cy-e.recoverY)*p;e.tilt*=.88;if(e.attackTimer<=0){e.attackState='patrol';e.attackClock=0;e.tilt=0;}}
    // Keep every attack phase inside the Wasp Queen's arena so she cannot chase BAZ across the level.
    e.x=Math.max(e.cx-150,Math.min(e.cx+150,e.x));
   }
  }
  else if(e.type==='wasp'){const t=elapsed*.95+e.phase;e.x=e.cx+Math.sin(t)*e.r;e.y=e.cy+Math.sin(t*2)*e.a}
  else{e.x+=e.v*dt;if(e.x<e.min||e.x>e.max)e.v*=-1}
  if(e.type==='w5Crow'){const crowTop=e.y-39,oldBottom=oldY+player.h,newBottom=player.y+player.h,overlapsX=player.x+player.w>e.x-56&&player.x<e.x+56,overlapsY=player.y<e.y+39&&player.y+player.h>crowTop,stomped=overlapsX&&player.vy>60&&oldBottom<=crowTop+10&&newBottom>=crowTop;if(harderMode){if(overlapsX&&overlapsY&&invuln<=0)hurtByCrow();return;}if(stomped){e.alive=false;player.y=crowTop-player.h;player.vy=-440;player.onGround=false;doubleJumpAvailable=false;playGameSound('stomp');message.textContent='BIRD STOMPED!';}else if(overlapsX&&overlapsY&&invuln<=0)hurtByCrow();return;}
  const halfW=e.type==='world8Raven'?48:e.type==='world8RatBoss'?190:e.type==='world7CrabBoss'?160:e.type==='world7Fish'?(e.species==='crab'?(e.size||54)*.7:(e.size||54)*.55):e.type==='w5FinalBoar'?124:e.type==='w6Wasp'?16:e.type==='w6Crow'?30:e.type==='world3Boss'?0:e.type==='cactus'?47:e.type==='coyote'?58.5:e.type==='bossWasp'?54:e.type==='frostBoss'?75:e.type==='wasp'?31:e.type==='hedgehog'?26:e.type==='snowOwl'?50:e.type==='penguin'?29:e.type==='snowmanWalker'||e.type==='snowmanThrower'?30:e.type==='w4RockFloor'||e.type==='w4RockPlatform'?29:e.type==='w4Badger'?46:e.type==='w5Boar'?56:e.type==='w4Bat'?29:29;
   const top=e.type==='world8Raven'?e.y-38:e.type==='world8RatBoss'?(GROUND+(e.editorHitboxOffsetY||0))-100:e.type==='world7CrabBoss'?e.y-185:e.type==='world7Fish'?e.y-(e.species==='crab'?(e.size||54)*.58:(e.size||54)*.3):e.type==='w5FinalBoar'?(GROUND+(e.editorHitboxOffsetY||0))-224:e.type==='w6Wasp'?e.y-15:e.type==='w6Crow'?e.y-25:e.type==='cactus'?e.y-168:e.type==='coyote'?e.y-87:e.type==='bossWasp'?e.y-45:e.type==='frostBoss'?e.y-176:e.type==='wasp'?e.y-31:e.type==='hedgehog'?(GROUND+(e.editorHitboxOffsetY||0))-4-52:e.type==='world84PatrolRat'?(GROUND+(e.editorHitboxOffsetY||0))-83:e.type==='snowOwl'?e.y-44:e.type==='penguin'?e.y-84:e.type==='snowmanWalker'||e.type==='snowmanThrower'?e.y-94:e.type==='w4RockFloor'?e.y-57:e.type==='w4RockPlatform'?e.y-57:e.type==='w4Badger'?(GROUND+(e.editorHitboxOffsetY||0))-48:e.type==='w5Boar'?(GROUND+(e.editorHitboxOffsetY||0))-48:e.type==='w4Bat'?e.y-29:e.y-112;
   const bottom=e.type==='world8Raven'?e.y+38:e.type==='world8RatBoss'?(GROUND+(e.editorHitboxOffsetY||0))+80:e.type==='world7CrabBoss'?e.y+8:e.type==='world7Fish'?e.y+(e.species==='crab'?(e.size||54)*.12:(e.size||54)*.3):e.type==='w5FinalBoar'?(GROUND+(e.editorHitboxOffsetY||0)):e.type==='w6Wasp'?e.y+15:e.type==='w6Crow'?e.y+23:e.type==='cactus'?e.y:e.type==='coyote'?e.y:e.type==='bossWasp'?e.y+43:e.type==='frostBoss'?e.y:e.type==='wasp'?e.y+31:e.type==='hedgehog'?(GROUND+(e.editorHitboxOffsetY||0)):e.type==='world84PatrolRat'?(GROUND+(e.editorHitboxOffsetY||0)):e.type==='snowOwl'?e.y+44:e.type==='penguin'?e.y+76:e.type==='snowmanWalker'||e.type==='snowmanThrower'?e.y+2:e.type==='w4RockFloor'?e.y+57:e.type==='w4RockPlatform'?e.y:e.type==='w4Badger'?(GROUND+(e.editorHitboxOffsetY||0)):e.type==='w5Boar'?(GROUND+(e.editorHitboxOffsetY||0)):e.type==='w4Bat'?e.y+29:e.y+2;
  let hit;
  if(e.type==='world7CrabBoss'){
   const attackFrame=WORLD7_CRAB_BOSS_FRAMES[e.frameIndex||0],reach=attackFrame.hitbox==='heavy'?95:65,boxW=attackFrame.hitbox==='heavy'?90:70,boxH=80,boxX=e.facing===1?e.x+reach-boxW:e.x-reach,boxY=e.y-boxH;
   hit=attackFrame.hitbox!=='none'&&player.x<boxX+boxW&&player.x+player.w>boxX&&player.y<boxY+boxH&&player.y+player.h>boxY;
  }else if(e.type==='world84PatrolRat'){
   // Rats can be defeated by landing on top; side contact remains harmful.
   const ratTop=(GROUND+(e.editorHitboxOffsetY||0))-83,oldBottom=oldY+player.h,newBottom=player.y+player.h;
   const overlapsRat=player.x<e.x+53&&player.x+player.w>e.x-53;
   const landedOnRat=overlapsRat&&player.vy>80&&oldBottom<=ratTop+9&&newBottom>=ratTop;
   hit=overlapsRat&&player.y<(GROUND+(e.editorHitboxOffsetY||0))&&player.y+player.h>ratTop;
   if(landedOnRat){player.y=ratTop-player.h;hit=true;}
  }else if(e.type==='w4Bat'&&level===31){
   // World 8.4 bats are hazards too; use their visible flying body for contact.
   hit=player.x<e.x+29&&player.x+player.w>e.x-29&&player.y<e.y+29&&player.y+player.h>e.y-29;
  }else if(e.type==='world8RatBoss'){
   if(e.defeated){hit=false;}else{
   const stompSurface=(GROUND+(e.editorHitboxOffsetY||0))-100,oldBottom=oldY+player.h,newBottom=player.y+player.h;
   const overlapsBack=player.x+player.w>e.x-165&&player.x<e.x+165;
   const landedOnBack=e.alive&&e.fightStarted&&!e.stompLock&&overlapsBack&&player.vy>80&&oldBottom<=stompSurface+10&&newBottom>=stompSurface;
   if(landedOnBack){
    const playerCenter=player.x+player.w/2,side=playerCenter<e.x?-1:1;
    const bounceDirection=Math.abs(playerCenter-e.x)<28?-e.facing:side;
    player.x+=bounceDirection*42;player.vx=bounceDirection*780;
    player.y=stompSurface-player.h;player.vy=-610;player.onGround=false;doubleJumpAvailable=false;
    e.stompLock=true;e.stompHits=(e.stompHits||0)+1;e.hp=Math.max(0,e.maxHp-e.stompHits);
    if(e.stompHits>=10){e.defeated=true;e.celebrationStarted=false;e.deathTimer=WORLD8_CELEBRATION_DURATION;e.frameTimer=0;e.frameIndex=10;e.v=0;message.textContent='RAT BOSS DEFEATED — THE EXIT WILL OPEN SOON!';}
    else message.textContent='RAT STOMPED! '+(10-e.stompHits)+' MORE JUMPS TO DEFEAT IT.';
    hit=false;
   }else{
    if(!overlapsBack)e.stompLock=false;
    // Only the compact head and rear zones are damaging; the back/top stays safe for stomps.
    const hitboxWidth=42,hitboxHeight=58,hitboxTop=(GROUND+(e.editorHitboxOffsetY||0))-95;
    const overlapsSideRim=
     ((player.x+player.w>e.x-120&&player.x<e.x-120+hitboxWidth)||
      (player.x+player.w>e.x+78&&player.x<e.x+78+hitboxWidth))&&
     player.y+player.h>hitboxTop&&player.y<hitboxTop+hitboxHeight;
    hit=!e.stompLock&&overlapsSideRim;
   }
   }
  }else if(e.type==='w5FinalBoar'){
   const stompSurface=(GROUND+(e.editorHitboxOffsetY||0))-45,oldBottom=oldY+player.h,newBottom=player.y+player.h;
   const overlapsBoss=player.x+player.w>e.x-halfW&&player.x<e.x+halfW;
   const landedOnBoss=overlapsBoss&&player.vy>80&&oldBottom<=stompSurface+8&&newBottom>=stompSurface;
   if(landedOnBoss){world5BoarBounceAway=player.x+player.w/2<e.x?-1:1;world5BoarBounceTimer=.28;player.vx=(dir||world5BoarBounceAway)*430;player.y=stompSurface-player.h;player.vy=-610;player.onGround=false;doubleJumpAvailable=false;e.stompHits++;if(e.stompHits>=4){e.alive=false;playGameSound('defeat');message.textContent='WILD BOAR DEFEATED — THE FLAG GATE IS OPEN!';}else message.textContent='WILD BOAR HIT! '+e.stompHits+'/4 — steer to bounce away.';hit=false;}
   else hit=player.x<e.x+halfW&&player.x+player.w>e.x-halfW&&player.y<bottom&&player.y+player.h>top;
  }else if(e.type==='world3Boss'){
   const previousBossX=Number.isFinite(e.prevX)?e.prevX:e.x;
   const previousBossTop=(Number.isFinite(e.prevY)?e.prevY:e.y)-108;
   const stompSurface=e.y-108,oldBottom=oldY+player.h,newBottom=player.y+player.h;
   const sweptLeft=Math.min(previousBossX,e.x)-62,sweptRight=Math.max(previousBossX,e.x)+62;
   const overlapsBoss=player.x+player.w>sweptLeft&&player.x<sweptRight;
   const landedOnBoss=overlapsBoss&&player.vy>0&&oldBottom<=previousBossTop+30&&newBottom>=stompSurface-4;
   if(!e.defeated&&landedOnBoss&&e.stompReady){
    player.y=stompSurface-player.h;player.vy=-610;player.onGround=false;
    doubleJumpAvailable=false;e.stompReady=false;e.stompHits++;e.hp=Math.max(0,e.hp-10);
    e.attackState='recover';e.attackTimer=.82;e.recoverStartX=e.x;e.recoverStartY=e.y;
    playGameSound('stomp');
    if(e.hp<=0){e.defeated=true;e.active=false;message.textContent='DESERT VULTURE DEFEATED — THE FLAG IS CLEAR!';}
    else message.textContent='VULTURE STOMPED! '+Math.ceil(e.hp/e.maxHp*100)+'% ENERGY LEFT — '+(5-e.stompHits)+' more jump'+(5-e.stompHits===1?'':'s')+' to defeat it.';
    hit=false;
   }else if(!e.defeated){
    // Keep the upper back safe to land on; body/side contact remains hazardous.
    hit=player.x<e.x+48&&player.x+player.w>e.x-48&&player.y<e.y+34&&player.y+player.h>e.y-48&&!(player.vy<0&&player.y+player.h<stompSurface+28);
   }
  }
  else if(e.type==='frostBoss'){
    const sliding=e.attackState==='slideLeft'||e.attackState==='slideRight';
    const oldBottom=oldY+player.h,newBottom=player.y+player.h;
    const flip=e.face>0?-1:1;
    const body=[[-70,-42],[-61,-65],[-38,-78],[-7,-82],[24,-75],[52,-58],[72,-37],[68,-15],[48,-5],[18,-8],[-12,-15],[-43,-24],[-64,-30]].map(([px,py])=>[e.x+px*flip,e.y+py]);
    const back=[[-18,-78],[-7,-82],[24,-75],[52,-58],[72,-37],[55,-24],[28,-27],[2,-35]].map(([px,py])=>[e.x+px*flip,e.y+py]);
    const pointInPolygon=(px,py,poly)=>{
     let inside=false;
     for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const [xi,yi]=poly[i],[xj,yj]=poly[j];
      if((yi>py)!==(yj>py)&&px<(xj-xi)*(py-yi)/(yj-yi)+xi)inside=!inside;
     }
     return inside;
    };
    const playerPoints=[[player.x,player.y],[player.x+player.w,player.y],[player.x,player.y+player.h],[player.x+player.w,player.y+player.h],[player.x+player.w/2,player.y+player.h/2]];
    const bodyOverlap=playerPoints.some(([px,py])=>pointInPolygon(px,py,body))||body.some(([px,py])=>px>=player.x&&px<=player.x+player.w&&py>=player.y&&py<=player.y+player.h);
    const backTopAtX=px=>{
     let topY=Infinity;
     for(let i=0;i<back.length;i++){
      const [x1,y1]=back[i],[x2,y2]=back[(i+1)%back.length];
      if(Math.abs(x2-x1)<.001){if(Math.abs(px-x1)<.5)topY=Math.min(topY,y1,y2);continue;}
      if(px>=Math.min(x1,x2)&&px<=Math.max(x1,x2)){
       const t=(px-x1)/(x2-x1);
       if(t>=0&&t<=1)topY=Math.min(topY,y1+t*(y2-y1));
      }
     }
     return topY;
    };
    let stompSurface=null;
    if(sliding&&player.vy>80){
     for(let n=0;n<=8;n++){
      const sampleX=player.x+6+(player.w-12)*n/8,surface=backTopAtX(sampleX);
      if(Number.isFinite(surface)&&oldBottom<=surface+4&&newBottom>=surface-4){stompSurface=surface;break;}
     }
    }
    const landedOnBack=stompSurface!==null;
    const playerOnBeakSide=e.face<0?player.x+player.w/2<e.x:player.x+player.w/2>e.x;
    if(e.defeated||!sliding)hit=false;
    else if(landedOnBack&&e.stompReady!==false){
     const stompSide=player.x+player.w/2<e.x?-1:1;
     player.x=Math.max(camera+24,Math.min(levels[level].length-player.w-24,e.x+stompSide*116-player.w/2));
     player.vx=stompSide*220;player.y=stompSurface-player.h;player.vy=-590;player.onGround=false;
     e.stompReady=false;e.stompHits++;e.stompAnim=.42;e.attackState='stunned';e.attackTimer=.42;
     if(e.stompHits>=3){e.defeatPending=true;message.textContent='FROST KING DEFEATED!';}
     else message.textContent='Frost King hit on the back! '+(3-e.stompHits)+' more hit'+(3-e.stompHits===1?'':'s')+' — land and jump again.';
     hit=false;
    }else hit=bodyOverlap&&playerOnBeakSide;
  }else if(e.type==='world8Raven'){
   if(level===30){
    const ravenTop=e.y-38,oldBottom=oldY+player.h,newBottom=player.y+player.h;
    const overlapsRaven=player.x+player.w>e.x-48&&player.x<e.x+48;
    const landedOnRaven=e.alive&&overlapsRaven&&player.vy>80&&oldBottom<=ravenTop+9&&newBottom>=ravenTop;
    if(landedOnRaven){player.y=ravenTop-player.h;player.vy=-560;player.onGround=false;doubleJumpAvailable=false;e.alive=false;hit=false;}
    else{
     const nearX=Math.max(player.x,Math.min(e.x,player.x+player.w));
     const nearY=Math.max(player.y,Math.min(e.y,player.y+player.h));
     const dx=(nearX-e.x)/48,dy=(nearY-e.y)/38;
     hit=dx*dx+dy*dy<1;
    }
   }else{
    const nearX=Math.max(player.x,Math.min(e.x,player.x+player.w));
    const nearY=Math.max(player.y,Math.min(e.y,player.y+player.h));
    const dx=(nearX-e.x)/48,dy=(nearY-e.y)/38;
    hit=dx*dx+dy*dy<1;
   }
  }else if(e.type==='w3Scorpion'){
   const half=32,top=(GROUND+(e.editorHitboxOffsetY||0))-41;
   hit=player.x<e.x+half&&player.x+player.w>e.x-half&&player.y+player.h>top&&player.y<(GROUND+(e.editorHitboxOffsetY||0));
  }else if(e.type==='bossWasp'){
   // Tight body-only collision; the wings and decorative sprite do not hurt BAZ.
   const canDamage=e.attackState==='patrol'||e.attackState==='dive';
   const nearX=Math.max(player.x,Math.min(e.x,player.x+player.w));
   const nearY=Math.max(player.y,Math.min(e.y,player.y+player.h));
   const nx=(nearX-e.x)/32,ny=(nearY-e.y)/23;
   hit=canDamage&&nx*nx+ny*ny<1;
  }else if(e.type==='w4RockFloor'||e.type==='w4RockPlatform'){
   // Match Baz's raised artwork and bring the rock-monster collision box up 20px.
   const raisedPlayerY=player.y-39,raisedMonsterTop=top-35,raisedMonsterBottom=bottom-20;
   hit=player.x<e.x+halfW&&player.x+player.w>e.x-halfW&&raisedPlayerY<raisedMonsterBottom&&raisedPlayerY+player.h>raisedMonsterTop;
  }else{
   hit=!(e.type==='world7Fish'&&e.fleeing)&&player.x<e.x+halfW&&player.x+player.w>e.x-halfW&&player.y<bottom&&player.y+player.h>top;
  }
  if(harderMode){
   const rockMonster=e.type==='w4RockFloor'||e.type==='w4RockPlatform';
   const safeRockLanding=rockMonster&&hit&&player.vy>80&&(oldY-39)+player.h<(top-35)+9;
   if(safeRockLanding){player.vy=-370;player.onGround=false;hit=false;}
   else if(hit&&invuln<=0){if(e.type==='w6Crow')hurtByCrow();else hurt();}
   return;
  }
  const waspStompSurface=e.y-23,waspOldBottom=oldY+player.h,waspNewBottom=player.y+player.h;
  const stompedBossWasp=e.type==='bossWasp'&&e.alive&&player.vy>60&&waspOldBottom<=waspStompSurface+12&&waspNewBottom>=waspStompSurface-5&&player.x+player.w>e.x-30&&player.x<e.x+30;
  if(stompedBossWasp){
   e.hp=Math.max(0,e.hp-1);player.y=waspStompSurface-player.h;player.vy=-560;player.onGround=false;doubleJumpAvailable=false;playGameSound('stomp');hit=false;
   if(e.hp<=0){e.alive=false;playGameSound('defeat');message.textContent='WASP QUEEN DEFEATED!';}
   else message.textContent='WASP QUEEN STOMPED! '+e.hp+'/'+e.maxHp+' LEFT';
  }else if(hit&&e.type!=='world7Fish'&&e.type!=='world7CrabBoss'&&e.type!=='hedgehog'&&e.type!=='bossWasp'&&e.type!=='frostBoss'&&e.type!=='world3Boss'&&player.vy>80&&(oldY-((e.type==='w4RockFloor'||e.type==='w4RockPlatform')?39:0))+player.h<(top-((e.type==='w4RockFloor'||e.type==='w4RockPlatform')?35:0))+9){if(e.type==='w4RockFloor'||e.type==='w4RockPlatform'){playGameSound('stomp');e.stompHits=(e.stompHits||0)+1;if(e.stompHits>=2){e.alive=false;message.textContent='ROCK MONSTER DEFEATED!'}else{message.textContent='ROCK MONSTER STUNNED — JUMP ON IT AGAIN!'}}else{e.alive=false;playGameSound('stomp')}player.vy=-370}else if(hit&&invuln<=0){if(e.type==='w6Crow')hurtByCrow();else hurt();}
 });
 // World 8 squirrels are hazards only: they cannot be shot or stomped, but contact hurts Baz.
 if(level===28||level===29||level===30){
  for(const s of world8Squirrels){
   if(s.alive===false)continue;
   const squirrelLeft=s.x-26,squirrelRight=s.x+26,squirrelTop=s.y-18,squirrelBottom=s.y+18;
   const touching=player.x+player.w>squirrelLeft&&player.x<squirrelRight&&player.y+player.h>squirrelTop&&player.y<squirrelBottom;
   if(touching&&invuln<=0){hurt();break;}
  }
 }
 // Large flying vultures are independent of the ground-enemy list.
 // Use an ellipse matching their enlarged 114 x 81 pixel sprite for contact damage.
 if(level>=8&&level<=11){
  for(const v of world3Vultures){
   if(!v.alive)continue;
   const vx=v.x,vy=v.y+Math.sin(elapsed*2.3+v.phase)*5;
   const vultureTop=vy-40.5,oldBottom=oldY+player.h,newBottom=player.y+player.h;
   const overlapsX=player.x+player.w>vx-57&&player.x<vx+57;
   if(harderMode){const nearX=Math.max(player.x,Math.min(vx,player.x+player.w)),nearY=Math.max(player.y,Math.min(vy,player.y+player.h)),nx=(nearX-vx)/57,ny=(nearY-vy)/40.5;if(nx*nx+ny*ny<1&&invuln<=0){hurtByCrow();break;}continue;}
   if(overlapsX&&player.vy>80&&oldBottom<=vultureTop+9&&newBottom>=vultureTop){
    v.alive=false;player.y=vultureTop-player.h;player.vy=-520;player.onGround=false;doubleJumpAvailable=false;playGameSound('stomp');message.textContent='VULTURE STOMPED!';break;
   }
   const nearX=Math.max(player.x,Math.min(vx,player.x+player.w));
   const nearY=Math.max(player.y,Math.min(vy,player.y+player.h));
   const nx=(nearX-vx)/57,ny=(nearY-vy)/40.5;
   if(nx*nx+ny*ny<1&&invuln<=0){hurtByCrow();break;}
  }
 }
 // Do not hard-stop BAZ at the Wasp Queen arena edge; boss contact and exit checks handle progression.

 for(let i=world3FallingCacti.length-1;i>=0;i--){const c=world3FallingCacti[i];c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=720*dt;c.spin+=dt*2.8;c.life-=dt;const hit=player.x+player.w>c.x-15&&player.x<c.x+15&&player.y+player.h>c.y-13&&player.y<c.y+13;if(hit&&invuln<=0){world3FallingCacti.splice(i,1);hurt();continue}if(c.y>GROUND+25||c.life<=0)world3FallingCacti.splice(i,1);}
 for(let i=snowballs.length-1;i>=0;i--){const b=snowballs[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=360*dt;b.life-=dt;const hit=player.x+player.w>b.x-9&&player.x<b.x+9&&player.y+player.h>b.y-9&&player.y<b.y+9;if(hit&&invuln<=0){snowballs.splice(i,1);hurt();continue}if(b.life<=0||b.x<camera-100||b.x>levels[level].length||b.y>floorY()+40)snowballs.splice(i,1)}
 const pickupPlayerCenterY=player.y+player.h/2+(level===29?-26:0);
 powerups.forEach(p=>{if((harderMode&&!bossArenaFirepowerLevels.includes(level))||p.taken)return;const dx=player.x+player.w/2-p.x,dy=pickupPlayerCenterY-p.y;if(dx*dx+dy*dy<38*38){p.taken=true;if(p.type==='doubleJump'){hasDoubleJump=true;doubleJumpAvailable=true;message.textContent='DOUBLE JUMP ACQUIRED — tap JUMP again in mid-air for a higher second jump.'}else{hasFirepower=true;message.textContent='FIREPOWER ACQUIRED — hold FIRE to shoot; push the joystick UP to aim upwards.'}}});world7HeartPickups.forEach(p=>{if(p.taken||lives>=3)return;const dx=player.x+player.w/2-p.x,dy=player.y+player.h/2-p.y;if(dx*dx+dy*dy<38*38){p.taken=true;lives=Math.min(3,lives+1);livesEl.textContent=('♥ '.repeat(lives)+'♡ '.repeat(3-lives)).trim();message.textContent='HEART REPLACED!';}});
 for(let i=bullets.length-1;i>=0;i--){const b=bullets[i];b.x+=(b.vx??(b.dir*590))*dt;b.y+=(b.vy||0)*dt;b.life-=dt;let spent=b.life<=0||b.x<0||b.x>levels[level].length||b.y<0;if(!spent&&level>=20&&level<=23){for(const c of world6Crows){const crowY=c.baseY+Math.sin(elapsed*1.8+c.phase)*24;if(c.alive&&c.hazard&&Math.abs(b.x-c.x)<c.size*.32&&Math.abs(b.y-crowY)<c.size*.28){c.alive=false;if(level===23)registerWorld64BirdHit();spent=true;break;}}}for(const e of enemies){if(!spent&&e.type!=='hedgehog'&&e.alive&&!e.defeated&&(e.type!=='world7CrabBoss'||(e.fightStarted&&(e.frameIndex===3||e.frameIndex===4)&&e.facing===(player.x+player.w/2<e.x?-1:1)))&&(e.type!=='world8RatBoss'||e.fightStarted)&&Math.abs(b.x-e.x)<(e.type==='world8RatBoss'?95:e.type==='world7CrabBoss'?165:e.type==='w5FinalBoar'?248:e.type==='world3Boss'?104:e.type==='cactus'?65:e.type==='bossWasp'?64:e.type==='frostBoss'?76:e.type==='wasp'?40:e.type==='snowOwl'?52:32)&&Math.abs(b.y-(e.type==='wasp'?e.y:e.type==='world8RatBoss'?e.y-55:e.type==='world7CrabBoss'?e.y-78:e.type==='w5FinalBoar'?e.y-112:e.type==='world3Boss'?e.y-35:e.type==='cactus'?e.y-92:e.type==='hedgehog'?GROUND-22:e.type==='w4Badger'?GROUND-28:e.type==='snowOwl'?e.y:e.type==='frostBoss'?e.y-80:e.y-28))<(e.type==='wasp'?42:e.type==='world8RatBoss'?75:e.type==='world7CrabBoss'?115:e.type==='w5FinalBoar'?112:e.type==='world3Boss'?100:e.type==='bossWasp'?58:e.type==='frostBoss'?84:38)){if(e.type==='world8RatBoss'){e.stompHits=(e.stompHits||0)+1;e.hp=Math.max(0,e.maxHp-e.stompHits);if(e.stompHits>=10){e.defeated=true;e.celebrationStarted=false;e.deathTimer=WORLD8_CELEBRATION_DURATION;e.frameTimer=0;e.frameIndex=10;e.v=0;message.textContent='RAT BOSS DEFEATED — THE EXIT WILL OPEN SOON!';}else message.textContent='RAT HIT! '+(10-e.stompHits)+' MORE FIRE HITS OR STOMPS TO DEFEAT IT.';}else if(e.type==='world7CrabBoss'){if(!e.shotCountedThisCycle&&e.shotsTaken<5&&elapsed>=(e.nextShotAllowedAt||0)){e.shotCountedThisCycle=true;e.shotsTaken++;e.nextShotAllowedAt=elapsed+1.0;e.hp=Math.max(0,e.maxHp-e.shotsTaken);if(e.shotsTaken>=5){e.alive=false;playGameSound('defeat');message.textContent='GIANT CRAB DEFEATED — THE FLAG IS OPEN!';}else{message.textContent='CRAB HIT! '+e.hp+'/5 SHOTS LEFT — WAIT FOR HIS CLAWS TO RISE AGAIN!';}}}else if(e.type==='world3Boss'){if(b.vy<0&&e.active&&!e.defeated){e.hp=Math.max(0,e.hp-1);if(e.hp<=0){e.defeated=true;e.active=false;world3FallingCacti.length=0;message.textContent='DESERT VULTURE KNOCKED DOWN — THE FLAG IS CLEAR!';}}}else if(e.type==='bossWasp'){e.hp--;if(e.hp<=0){e.alive=false;playGameSound('defeat');}}else if(e.type==='w5FinalBoar'){e.shotsHit++;if(e.shotsHit>=100){e.alive=false;message.textContent='WILD BOAR DEFEATED — THE FLAG GATE IS OPEN!';}else if(e.shotsHit%10===0){message.textContent='WILD BOAR: '+e.shotsHit+'/100 SHOTS';}}else if(e.type==='frostBoss'){if(e.phase==='shoot'&&!e.defeated){e.shotsLeft=Math.max(0,e.shotsLeft-1);if(e.shotsLeft===0){playGameSound('defeat');e.defeated=true;e.stompAnim=0;e.attackState='defeated';message.textContent='FROST KING DEFEATED BY FIREPOWER!';}}}else if(e.type==='w4RockFloor'||e.type==='w4RockPlatform'){spent=true;}else e.alive=false;spent=true}}if(spent)bullets.splice(i,1)}

 if(level===22&&world6TripBalloon&&world6TripBalloon.mode!=='idle'&&world6TripBalloon.mode!=='landed'){
  const b=world6TripBalloon;
  // Coins collect only when their hitbox touches the centre point of the basket.
  const basketX=b.x,basketY=b.y+42;
  gems.forEach(g=>{
   if(g.taken)return;
   const dx=g.x-basketX,dy=(g.y+80)-basketY;
   const coinTouchRadius=42;
   if(dx*dx+dy*dy<=coinTouchRadius*coinTouchRadius){
    g.taken=true;score+=g.value||1;playGameSound(g.blue?'powerup':'coin');const heartRestored=awardCoinHeart(g);
    scoreEl.textContent=score+' / '+(gems.reduce((total,coin)=>total+(coin.value||1),0)+(level===26?10:0));
    if(g.green){const collected=gems.filter(coin=>coin.green&&coin.taken).length;message.textContent='GREEN COINS — '+collected+'/10';}
    else{const collected=gems.filter(coin=>!coin.green&&coin.taken).length;message.textContent='GOLD COINS — '+collected+'/50';}if(heartRestored)message.textContent='50 GOLD COINS COLLECTED — ONE HEART RESTORED!';
   }
  });
 }else{
  gems.forEach(g=>{if(g.taken||(g.green&&!balloonBoarded))return;const coinHitboxOffset=level===22?80:0;const dx=player.x+player.w/2-g.x,dy=pickupPlayerCenterY-(g.y+coinHitboxOffset),reach=g.basketOffset!==undefined?86:g.green?52:(g.value===20||g.redTen||g.sandyTen)?55:32;if(dx*dx+dy*dy<reach*reach){g.taken=true;score+=g.value||1;playGameSound(g.blue?'powerup':'coin');const heartRestored=awardCoinHeart(g);scoreEl.textContent=score+' / '+(gems.reduce((total,coin)=>total+(coin.value||1),0)+(level===26?10:0));if(g.green){const collected=gems.filter(coin=>coin.green&&coin.taken).length;message.textContent='GREEN COINS — '+collected+'/10'}else if(g.blue){if(!harderMode){hasDoubleJump=true;doubleJumpAvailable=true;message.textContent='BLUE COIN ACQUIRED — DOUBLE JUMP UNLOCKED!'}else message.textContent='BLUE COIN COLLECTED!'}else if(g.sandyTen){message.textContent='BONUS COIN! +10 COINS'}else if(g.redTen){message.textContent=level===14?'BONUS CRYSTAL! +10 COINS':level===2?'SPECIAL LEAF! +10 COINS':'BONUS COIN! +10 COINS'}else if(g.value===20){message.textContent='MEGA COIN! +20 COINS'}if(heartRestored)message.textContent='50 GOLD COINS COLLECTED — ONE HEART RESTORED!'}});
 }
 if(player.onGround&&hasDoubleJump)doubleJumpAvailable=true;
 if(level===23&&player.y+player.h>=cameraY+400){
  if(world64BirdsHit<10){resetWorld64ToTop();return;}
  world64Splash={x:player.x+player.w/2,y:cameraY+400,age:0};
  won=true;saveCompletedLevel(level);playWorld64SplashSound();message.textContent='Level complete!';return;
 }
 if(level===20&&player.y>cameraY+H+80){
  loseLife('Baz fell off the cloud route.');
 }else if(level===21&&player.y>cameraY+H+80){
  // Falling off any part of the vertical route returns BAZ to the fixed start platform.
  player.x=70;player.y=420-player.h;player.vx=0;player.vy=0;player.onGround=true;world6StandingPlatformIndex=null;
  player.ducking=false;player.h=44;jumpBuffer=0;camera=0;cameraY=0;invuln=.8;
  message.textContent='Fell off the climb — back to the starting platform.';
 }else if(level===31&&player.y>floorY()+190){
  // Falling through the World 8.4 floor gap returns Baz to this level's start.
  player.x=260;player.y=GROUND-player.h;player.vx=0;player.vy=0;player.onGround=true;
  player.ducking=false;player.h=44;jumpBuffer=0;camera=0;cameraY=0;invuln=.8;
  message.textContent='Fell through the gap — back to the start of 8.4.';
 }else if(level!==21&&level!==23&&player.y>floorY()+190)hurt();
 if(level===19){const arenaLeft=Math.max(0,levels[level].length-VIEW_W);if(!world5FinaleSceneLocked&&player.x>=arenaLeft+VIEW_W*.25){world5FinaleSceneLocked=true;camera=arenaLeft;}if(world5FinaleSceneLocked){camera=arenaLeft;player.x=Math.max(arenaLeft+24,player.x);}const finalBoar=enemies.find(e=>e.type==='w5FinalBoar'&&e.alive);if(finalBoar)player.x=Math.min(player.x,goal.x-player.w-8);}
 if(level===27){const crabBoss=enemies.find(e=>e.type==='world7CrabBoss');if(crabBoss&&crabBoss.fightStarted){const arenaLeft=Math.max(0,levels[level].length-VIEW_W);camera=arenaLeft;if(crabBoss.alive)player.x=Math.max(arenaLeft+24,Math.min(goal.x-player.w-8,player.x));}}
 const greenCoinsCollected=level===22?gems.filter(coin=>coin.green&&coin.taken).length:0;
 const redCoinsCollected=[2,6,14,18,26].includes(level)?(level===26?world73BubbleVents.filter(vent=>vent.taken).length:gems.filter(coin=>coin.redTen&&coin.taken).length):0;
 const sandyCoinsCollected=level===10?gems.filter(coin=>coin.sandyTen&&coin.taken).length:0;
 const world82CoinsCollected=level===29?gems.filter(coin=>coin.redTen&&coin.taken).length:0;
 const crabBossDefeated=level===27&&!enemies.some(e=>e.type==='world7CrabBoss'&&e.alive);
 const ratBossDefeated=level===31&&!enemies.some(e=>e.type==='world8RatBoss'&&e.alive);
 const world44RockMonstersRemaining=level===15?enemies.filter(e=>(e.type==='w4RockFloor'||e.type==='w4RockPlatform')&&e.alive).length:0;
  if(rockCounterEl){rockCounterEl.classList.toggle('hidden',level!==15);if(level===15)rockCounterEl.textContent='ROCK MONSTERS REMAINING · '+world44RockMonstersRemaining;}if(world82CoinCounterEl){world82CoinCounterEl.classList.toggle('hidden',level!==29);if(level===29)world82CoinCounterEl.textContent='BONUS COINS · '+world82CoinsCollected+'/10';}if(redCoinCounterEl){redCoinCounterEl.classList.toggle('hidden',![2,6,10,14,18,26].includes(level));redCoinCounterEl.classList.toggle('leaf-counter',level===2);redCoinCounterEl.classList.toggle('sandy-coin-counter',level===10);redCoinCounterEl.classList.toggle('emerald-crystal-counter',level===14);if(level===2)redCoinCounterEl.textContent='SPECIAL LEAVES · '+redCoinsCollected+'/10';else if(level===10)redCoinCounterEl.textContent='BONUS COINS · '+sandyCoinsCollected+'/10';else if(level===14)redCoinCounterEl.textContent='BONUS CRYSTALS · '+redCoinsCollected+'/10';else if(level===26)redCoinCounterEl.textContent='RISING BUBBLES · '+redCoinsCollected+'/10';else if([6,18].includes(level))redCoinCounterEl.textContent='BONUS COINS · '+redCoinsCollected+'/10';}if(greenCoinCounterEl){greenCoinCounterEl.classList.toggle('hidden',level!==22);if(level===22){const countLabel=greenCoinCounterEl.querySelector('#world63-green-count');if(countLabel)countLabel.textContent=greenCoinsCollected+'/10';const icons=greenCoinCounterEl.querySelectorAll('.green-coin-icon');icons.forEach((icon,index)=>icon.classList.toggle('collected',index<greenCoinsCollected));greenCoinCounterEl.setAttribute('aria-label',greenCoinsCollected+' of 10 green coins collected');}}
 const reachedLevelExit=level===23?harderMode&&player.x+player.w>=goal.x+80:level===29?(world82CoinsCollected>=10&&player.x+player.w>=goal.x+80):level===30?(player.x+player.w>=goal.x+80):level===20?world61TopPlatformReached&&player.x+player.w>=goal.x+80:level===31?(harderMode||ratBossDefeated)&&player.x+player.w>=goal.x+80:level===27?(harderMode||crabBossDefeated)&&player.x+player.w>=goal.x+80:level===22?world6TripBalloon?.mode==='landed'&&greenCoinsCollected>=10&&player.x+player.w>=goal.x+80:level===21?(player.x+player.w>=goal.x+80&&player.y+player.h<=goal.y+110):level===15?(harderMode||world44RockMonstersRemaining===0)&&player.x+player.w>=goal.x+80:[2,6,10,14,18,26].includes(level)?(level===10?sandyCoinsCollected>=10:redCoinsCollected>=10)&&player.x+player.w>=goal.x+80:player.x+player.w>=goal.x+80;
 if(level===15&&!harderMode&&world44RockMonstersRemaining===0&&!world4ExitUnlockedNotified){world4ExitUnlockedNotified=true;message.textContent='ALL ROCK MONSTERS DEFEATED — EXIT UNLOCKED!';}
 else if(level===15&&!harderMode&&player.x+player.w>=goal.x+80&&world44RockMonstersRemaining>0&&player.onGround){message.textContent='ELIMINATE ALL ROCK MONSTERS TO UNLOCK THE EXIT — '+world44RockMonstersRemaining+' REMAINING.';}
 if(level===22&&world6TripBalloon?.mode==='landed'&&greenCoinsCollected<10)message.textContent='COLLECT 10 GREEN COINS TO ACTIVATE THE FLAG — '+greenCoinsCollected+'/10';
 if(level===29&&player.x+player.w>=goal.x+80&&world82CoinsCollected<10)message.textContent='COLLECT ALL 10 BONUS COINS TO OPEN THE EXIT — '+world82CoinsCollected+'/10';
 if([2,6,14,18,26].includes(level)&&player.x+player.w>=goal.x+80&&redCoinsCollected<10)message.textContent=level===2?'COLLECT ALL 10 SPECIAL LEAVES TO OPEN THE EXIT — '+redCoinsCollected+'/10':level===14?'COLLECT ALL 10 BONUS CRYSTALS TO OPEN THE EXIT — '+redCoinsCollected+'/10':level===26?'CATCH ALL 10 RISING BUBBLES TO OPEN THE EXIT — '+redCoinsCollected+'/10':'COLLECT ALL 10 BONUS COINS TO OPEN THE EXIT — '+redCoinsCollected+'/10';
 if(level===10&&player.x+player.w>=goal.x+80&&sandyCoinsCollected<10)message.textContent='COLLECT ALL 10 BONUS COINS TO OPEN THE EXIT — '+sandyCoinsCollected+'/10';
 if((harderMode||(!(level===27&&enemies.some(e=>e.type==='world7CrabBoss'&&e.alive))&&!(level===3&&enemies.some(e=>e.type==='bossWasp'&&e.alive))&&!(level===7&&enemies.some(e=>e.type==='frostBoss'&&e.alive&&!e.defeated))&&!(level===11&&enemies.some(e=>e.type==='world3Boss'&&e.alive&&!e.defeated))&&!(level===19&&enemies.some(e=>e.type==='w5FinalBoar'&&e.alive))))&&reachedLevelExit&&((level>=24&&level<=27)||player.onGround)){won=true;saveCompletedLevel(level);playGameSound('finish');player.vx=420;player.face=1;message.textContent='Level complete!';}
 const activeFrostBoss=level===7?enemies.find(e=>e.type==='frostBoss'&&e.alive&&e.fightStarted):null;if(level===31&&player.x>=Math.max(0,levels[level].length-VIEW_W)+VIEW_W*.38){const ratBoss=enemies.find(e=>e.type==='world8RatBoss');if(ratBoss&&!ratBoss.fightStarted){ratBoss.fightStarted=true;camera=Math.max(0,levels[level].length-VIEW_W);player.x=Math.max(camera+24,player.x);if(!harderMode)hasFirepower=true;message.textContent=harderMode?'AVOID THE RAT AND REACH THE EXIT.':'RAT BOSS — JUMP ON ITS BACK TEN TIMES TO DEFEAT IT!';}}else if(level===27&&player.x>=Math.max(0,levels[level].length-VIEW_W)+VIEW_W*.38){const crabBoss=enemies.find(e=>e.type==='world7CrabBoss');if(crabBoss&&!crabBoss.fightStarted){crabBoss.fightStarted=true;camera=Math.max(0,levels[level].length-VIEW_W);player.x=Math.max(camera+24,player.x);if(!harderMode)hasFirepower=true;message.textContent=harderMode?'AVOID THE CRAB AND REACH THE EXIT.':'CRAB BOSS — WAIT FOR HIS CLAWS TO RISE, THEN FIRE! 5 HITS TO DEFEAT HIM.';}}else if(!harderMode&&level===11&&player.x>=Math.max(0,levels[level].length-VIEW_W)+VIEW_W*.34){if(!world3BossSceneLocked){enemies=enemies.filter(e=>e.type==='world3Boss');world3Vultures=[];}world3BossSceneLocked=true;camera=Math.max(0,levels[level].length-VIEW_W);const vulture=enemies.find(e=>e.type==='world3Boss');if(vulture&&!vulture.defeated)player.x=Math.max(camera+20,Math.min(goal.x-player.w-8,player.x));else player.x=Math.max(camera+20,player.x);}else if(!harderMode&&level===31&&enemies.some(e=>e.type==='world8RatBoss'&&e.fightStarted)){camera=Math.max(0,levels[level].length-VIEW_W);player.x=Math.max(camera+24,Math.min(goal.x-player.w-8,player.x));}else if(!harderMode&&world3BossSceneLocked&&level===11){camera=Math.max(0,levels[level].length-VIEW_W);const vulture=enemies.find(e=>e.type==='world3Boss');if(vulture&&!vulture.defeated)player.x=Math.max(camera+20,Math.min(goal.x-player.w-8,player.x));else player.x=Math.max(camera+20,player.x);}else if(!harderMode&&level===19&&world5FinaleSceneLocked){camera=Math.max(0,levels[level].length-VIEW_W);player.x=Math.max(camera+24,player.x);}else if(!harderMode&&level===27&&enemies.some(e=>e.type==='world7CrabBoss'&&e.fightStarted)){camera=Math.max(0,levels[level].length-VIEW_W);}else camera=activeFrostBoss?Math.max(0,levels[level].length-VIEW_W):Math.max(0,Math.min(levels[level].length-VIEW_W,player.x-VIEW_W*.38));cameraY=level===23?Math.max(-12600,Math.min(0,player.y-H*.5)):level===21?Math.max(-13200,Math.min(cameraY,player.y-H*.5)):level===22&&world6TripBalloon?Math.max(-H*4,Math.min(0,world6TripBalloon.y-H*.5)):level>=20&&level<=23?Math.max(-1320,Math.min(0,player.y-H*.5)):0;if(level===22&&world6TripBalloon){camera=Math.max(0,Math.min(levels[level].length-VIEW_W,world6TripBalloon.x-VIEW_W*.38));}
 checkBonusLifeReward();
}

let platformEditor=false,editorSelected=-1,editorDrag=null;
const EDITOR_LAYOUT_PREFIX='bazworld-platform-layout-v1-';
function editorLayoutKey(index){return index===0?'bazworld-platform-layout-world11-export2':index===1?'bazworld-platform-layout-daisyrun-export2':index===2?'bazworld-platform-layout-world13-oldmill-export1':index===3?'bazworld-platform-layout-world14-waspqueen-export1':index===18?'bazworld-platform-layout-world53-crystalriver-export2':index===19?'bazworld-platform-layout-world54-deepstonevault-export1':index===30?'bazworld-platform-layout-world83-nightfallbridge-export3':index===31?'bazworld-platform-layout-world84-lastbeacon-export2':EDITOR_LAYOUT_PREFIX+index;}
const editorToolbar=document.querySelector('#editor-toolbar');
const editorStatus=document.querySelector('#editor-status');
const editorExport=document.querySelector('#editor-export-data');
const editorShowTools=document.querySelector('#editor-show-tools');
const editorPlatformMeta=new WeakMap();
let editorDeletedIds=new Set(),editorAddedCounter=0;
function editorMeta(ref,id){
 let m=editorPlatformMeta.get(ref);
 if(!m){m={id,leftY:null,rightY:null,invisible:false};editorPlatformMeta.set(ref,m);}
 if(!m.id)m.id=id;
 const base=level>=12&&level<=15?ref.y:ref[1];
 if(!Number.isFinite(m.leftY))m.leftY=base;
 if(!Number.isFinite(m.rightY))m.rightY=base;
 return m;
}
function editorIsProtectedFloor(ref){
 if(level>=12&&level<=15)return false;
 const [x,y,w]=ref;
 if(level===22&&y===420)return true; // World 6.3 has a two-section ground walkway.
 if(level===31&&y===GROUND)return true; // World 8.4 has two protected ground-floor sections.
 return x===0&&y>=GROUND-1&&w>=levels[level].length*.6;
}
function editorPlatformList(){
 if(level>=12&&level<=15)return world4Platforms.map((p,i)=>{const m=editorMeta(p,'base-'+(i+1));return{x:p.x,y:Math.min(m.leftY,m.rightY),w:p.w,h:p.h,ref:p,index:i,kind:'wood',id:m.id,leftY:m.leftY,rightY:m.rightY,invisible:m.invisible};});
 return platforms.map((p,i)=>{if(editorIsProtectedFloor(p))return null;const m=editorMeta(p,'base-'+i);return{x:p[0],y:Math.min(m.leftY,m.rightY),w:p[2],h:p[3]||18,ref:p,index:i,kind:'standard',id:m.id,leftY:m.leftY,rightY:m.rightY,invisible:m.invisible};}).filter(Boolean);
}
function editorSurfaceY(ref,x){
 const m=editorPlatformMeta.get(ref);if(!m)return level>=12&&level<=15?ref.y:ref[1];
 const px=level>=12&&level<=15?ref.x:ref[0],w=level>=12&&level<=15?ref.w:ref[2],t=Math.max(0,Math.min(1,(x-px)/Math.max(1,w)));
 return m.leftY+(m.rightY-m.leftY)*t;
}
function editorIsInvisible(ref){return !!editorPlatformMeta.get(ref)?.invisible;}
function editorHasSlope(ref){const m=editorPlatformMeta.get(ref);return !!m&&Math.abs(m.leftY-m.rightY)>1;}
function editorSyncArtwork(before,after){
 if(level>=4&&level<=7){const p=frostPlatforms.find(q=>Math.abs(q.x-before.x)<3);if(p){p.x=after.x;p.y=after.y;p.w=after.w;}}
 else if(level>=8&&level<=11){const p=world3Platforms.find(q=>Math.abs(q.x-before.x)<3);if(p){p.x=after.x;p.y=after.y+50;p.w=after.w;}}
}
function editorApplyRecord(item){
 const p=item.ref,m=editorMeta(p,item.id),before=level>=12&&level<=15?{x:p.x,y:p.y,w:p.w}:{x:p[0],y:p[1],w:p[2]};
 if(level>=12&&level<=15){p.x=item.x;p.y=item.y;p.w=item.w;p.h=item.h;}
 else{p[0]=item.x;p[1]=item.y;p[2]=item.w;p[3]=item.h;}
 m.leftY=item.leftY;m.rightY=item.rightY;m.invisible=!!item.invisible;editorSyncArtwork(before,item);
}
function editorRemoveStandardRef(ref){
 const index=platforms.indexOf(ref);if(index<0)return;
 platforms.splice(index,1);
 world6PlatformStates=world6PlatformStates.filter(state=>state.index!==index);
 world6PlatformStates.forEach(state=>{if(state.index>index)state.index--;});
 if(world6StandingPlatformIndex===index)world6StandingPlatformIndex=null;
 else if(world6StandingPlatformIndex!==null&&world6StandingPlatformIndex>index)world6StandingPlatformIndex--;
}
function editorAddArtwork(x,y,w){
 if(level>=4&&level<=7)frostPlatforms.push({x,y,w,h:42*H/416,sprite:ice2PlatformSprite});
 if(level>=8&&level<=11)world3Platforms.push({x,y:y+50,w,h:50,sprite:desert4PlatformSprite});
}
function editorRemoveArtwork(item){
 if(level>=4&&level<=7)frostPlatforms=frostPlatforms.filter(q=>Math.abs(q.x-item.x)>3);
 if(level>=8&&level<=11)world3Platforms=world3Platforms.filter(q=>Math.abs(q.x-item.x)>3);
}
function applySavedEditorLayout(index){
 editorDeletedIds=new Set();editorAddedCounter=0;
 try{
  const saved=JSON.parse(localStorage.getItem(editorLayoutKey(index))||'null');if(!saved)return;
  const initial=editorPlatformList();
  if(Array.isArray(saved)){
   saved.forEach((v,i)=>{if(!v||!Number.isFinite(v.x)||!Number.isFinite(v.y)||!Number.isFinite(v.w))return;const item=initial[i];if(item)editorApplyRecord({...item,x:v.x,y:v.y,w:v.w,h:v.h||item.h,leftY:v.y,rightY:v.y});else{const ref=level>=12&&level<=15?{x:v.x,y:v.y,w:v.w,h:v.h||48}:[v.x,v.y,v.w,v.h||18];if(level>=12&&level<=15)world4Platforms.push(ref);else{platforms.push(ref);editorAddArtwork(v.x,v.y,v.w);}editorMeta(ref,'added-legacy-'+i);}});editorRefreshArtwork();return;
  }
  if(saved.version!==2||!Array.isArray(saved.records))return;
  editorDeletedIds=new Set(Array.isArray(saved.deleted)?saved.deleted:[]);
  for(const item of initial){if(editorDeletedIds.has(item.id)){editorRemoveArtwork(item);if(level>=12&&level<=15)world4Platforms=world4Platforms.filter(p=>p!==item.ref);else editorRemoveStandardRef(item.ref);}}
  const byId=new Map(editorPlatformList().map(p=>[p.id,p]));
  saved.records.forEach(v=>{
   if(!v||typeof v.id!=='string'||!Number.isFinite(v.x)||!Number.isFinite(v.y)||!Number.isFinite(v.w))return;
   const existing=byId.get(v.id);
   if(existing){editorApplyRecord({...existing,...v});return;}
   if(v.id.startsWith('added-')){
    const ref=level>=12&&level<=15?{x:v.x,y:v.y,w:v.w,h:v.h||48}:[v.x,v.y,v.w,v.h||18];
    if(level>=12&&level<=15)world4Platforms.push(ref);else{platforms.push(ref);editorAddArtwork(v.x,v.y,v.w);}
    const m=editorMeta(ref,v.id);m.leftY=v.leftY;m.rightY=v.rightY;m.invisible=!!v.invisible;
    const n=Number(v.id.slice(6));if(Number.isFinite(n))editorAddedCounter=Math.max(editorAddedCounter,n);
   }
  });
  editorRefreshArtwork();
 }catch(e){}
}
function editorRefreshArtwork(){
 if(level>=4&&level<=7){frostPlatforms.forEach(q=>{const p=platforms.slice(1).find(v=>Math.abs(v[0]-q.x)<4);if(p){q.x=p[0];q.y=editorPlatformMeta.get(p)?.leftY??p[1];q.w=p[2];}});}
 else if(level>=8&&level<=11){world3Platforms.forEach(q=>{const p=platforms.slice(1).find(v=>Math.abs(v[0]-q.x)<4);if(p){q.x=p[0];q.y=p[1]+50;q.w=p[2];}});}
}
function drawPlatformEditorOverlay(){
 if(!platformEditor)return;
 editorPlatformList().forEach((p,i)=>{
  const x=p.x-camera,y=p.y,w=p.w,selected=i===editorSelected;
  ctx.save();ctx.fillStyle=p.invisible?'rgba(170,170,170,.10)':selected?'rgba(255,224,94,.24)':'rgba(94,220,255,.15)';ctx.strokeStyle=selected?'#fff06a':'#8deaff';ctx.lineWidth=2;ctx.setLineDash([7,4]);
  ctx.beginPath();ctx.moveTo(x,p.leftY);ctx.lineTo(x+w,p.rightY);ctx.lineTo(x+w,p.rightY+p.h);ctx.lineTo(x,p.leftY+p.h);ctx.closePath();ctx.fill();ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='#ffcf45';ctx.beginPath();ctx.arc(x,p.leftY,8,0,Math.PI*2);ctx.arc(x+w,p.rightY,8,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#10233a';ctx.font='bold 12px sans-serif';ctx.fillText(String(i+1),x+7,y-10);ctx.restore();
 });
}
function drawEditorSlopePlatforms(){
 editorPlatformList().forEach(p=>{
  if(!editorHasSlope(p.ref)||p.invisible)return;
  const x=p.x-camera,y1=p.leftY,y2=p.rightY,w=p.w,bottom=Math.max(y1,y2)+p.h;
  ctx.save();ctx.beginPath();ctx.moveTo(x,y1);ctx.lineTo(x+w,y2);ctx.lineTo(x+w,y2+p.h);ctx.lineTo(x,y1+p.h);ctx.closePath();
  ctx.fillStyle=world.soil;ctx.fill();ctx.strokeStyle=world.ground;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x,y1);ctx.lineTo(x+w,y2);ctx.stroke();ctx.restore();
 });
}
function openPlatformEditor(){
 if(window.BazForegroundEditor?.active)window.BazForegroundEditor.close();if(window.BazInvisibleBoundaryEditor?.active)window.BazInvisibleBoundaryEditor.close();platformEditor=true;running=false;won=false;dead=false;editorSelected=-1;editorDrag=null;camera=Math.max(0,Math.min(levels[level].length-VIEW_W,player.x-VIEW_W*.35));canvas.classList.add('editor-active');editorToolbar.classList.remove('hidden');editorShowTools.classList.add('hidden');document.querySelector('.touch-controls').classList.add('hidden');message.textContent='EDITOR: drag a platform to move; drag either end handle to set its slope.';
}
function closePlatformEditor(){
 platformEditor=false;editorDrag=null;canvas.classList.remove('editor-active');editorToolbar.classList.add('hidden');editorShowTools.classList.add('hidden');document.querySelector('.touch-controls').classList.remove('hidden');running=true;message.textContent='Layout applied. Play the level to test the changes.';
}
function editorSave(){
 try{const layout={version:2,deleted:[...editorDeletedIds],records:editorPlatformList().map(p=>({id:p.id,x:Math.round(p.x),y:Math.round(p.y),w:Math.round(p.w),h:Math.round(p.h),leftY:Math.round(p.leftY),rightY:Math.round(p.rightY),invisible:p.invisible}))};localStorage.setItem(editorLayoutKey(level),JSON.stringify(layout));editorStatus.textContent='Saved on this device · Level '+(level+1);}
 catch(e){editorStatus.textContent='Could not save in this browser';}
}
function editorAddPlatform(invisible=false){
 const w=190,h=level>=12&&level<=15?48:18,x=Math.max(0,Math.min(levels[level].length-w,camera+W/(2*ZOOM)-w/2)),y=Math.max(90,Math.min(GROUND-35,player.y-90));
 const ref=level>=12&&level<=15?{x,y,w,h}:[x,y,w,h];if(level>=12&&level<=15)world4Platforms.push(ref);else{platforms.push(ref);if(!invisible)editorAddArtwork(x,y,w);}
 const m=editorMeta(ref,'added-'+(++editorAddedCounter));m.leftY=y;m.rightY=y;m.invisible=!!invisible;
 editorSelected=editorPlatformList().length-1;editorStatus.textContent=(invisible?'Added invisible platform ':'Added platform ')+(editorSelected+1)+' · drag to position it.';
}
function editorDeletePlatform(){
 const items=editorPlatformList(),item=items[editorSelected];if(!item){editorStatus.textContent='Select a raised platform to delete';return;}
 if(item.id.startsWith('base-'))editorDeletedIds.add(item.id);
 editorRemoveArtwork(item);
 if(level>=12&&level<=15)world4Platforms=world4Platforms.filter(p=>p!==item.ref);else editorRemoveStandardRef(item.ref);
 editorSelected=-1;editorDrag=null;editorStatus.textContent='Deleted platform '+(item.index+1);
}
function editorExportLayout(){
 const data=JSON.stringify({level:level+1,name:levels[level].name,platforms:editorPlatformList().map(p=>({x:Math.round(p.x),y:Math.round(p.y),width:Math.round(p.w),height:Math.round(p.h),leftHeight:Math.round(p.leftY),rightHeight:Math.round(p.rightY),invisible:p.invisible}))},null,2);
 editorExport.value=data;editorExport.classList.remove('hidden');editorStatus.textContent='Layout exported below.';
}
window.__bazCameraX=()=>camera;
window.__bazCameraY=()=>cameraY;
window.__bazPlayerY=()=>player.y;
window.__bazEditorWorldPoint=e=>editorWorldPoint(e);
window.__bazSetEditorCamera=(x,y)=>{camera=Math.max(0,Math.min(levels[level].length-VIEW_W,x));const minY=level===21||level===23?-13200:level===22?-H*4:level===20?-1320:0;cameraY=Math.max(minY,Math.min(0,y));};
window.__bazSpriteTargets=()=>[...enemies,...world6Crows,...world61CrowBridges,...world8Squirrels];
window.__bazCoinTargets=()=>gems;
window.__bazClosePlatformEditor=()=>{if(platformEditor)closePlatformEditor();};
window.__bazAddSpriteTarget=e=>{if(e?.type==='w6Crow')world6Crows.push(e);else if(e?.type==='w6BridgeCrow')world61CrowBridges.push(e);else if(e?.type==='world8Squirrel')world8Squirrels.push(e);else enemies.push(e);};
window.__bazSpriteRestartLevel=()=>startLevel(level);
window.__bazPauseGame=()=>{running=false;won=false;dead=false;camera=Math.max(0,Math.min(levels[level].length-VIEW_W,player.x-VIEW_W*.35));message.textContent='FOREGROUND EDITOR: add an image, then drag it in front of Baz.';};
window.__bazResumeGame=()=>{running=true;message.textContent='Foreground layout applied. Play the level to test the changes.';};
document.querySelector('#hitbox-toggle').addEventListener('click',()=>{debugHitboxesEnabled=!debugHitboxesEnabled;const b=document.querySelector('#hitbox-toggle');b.textContent=debugHitboxesEnabled?'HITBOXES ON':'HITBOXES OFF';b.setAttribute('aria-pressed',String(debugHitboxesEnabled));});
document.querySelector('#foreground-editor-button').addEventListener('click',()=>{if(platformEditor)closePlatformEditor();window.BazForegroundEditor?.open();window.__bazPauseGame();});
document.querySelector('#boundary-editor-button').addEventListener('click',()=>{if(platformEditor)closePlatformEditor();if(window.BazForegroundEditor?.active)window.BazForegroundEditor.close();if(window.BazSpriteEditor?.active)window.BazSpriteEditor.close();window.BazInvisibleBoundaryEditor?.open();window.__bazPauseGame();});
document.querySelector('#sprite-editor-button').addEventListener('click',()=>{if(platformEditor)closePlatformEditor();if(window.BazForegroundEditor?.active)window.BazForegroundEditor.close();if(window.BazInvisibleBoundaryEditor?.active)window.BazInvisibleBoundaryEditor.close();window.BazSpriteEditor?.open();window.__bazPauseGame();});
document.querySelector('#edit-level-button').addEventListener('click',openPlatformEditor);
document.querySelector('#editor-add').addEventListener('click',()=>editorAddPlatform(false));
document.querySelector('#editor-add-invisible').addEventListener('click',()=>editorAddPlatform(true));
document.querySelector('#editor-delete').addEventListener('click',editorDeletePlatform);
document.querySelector('#editor-save').addEventListener('click',editorSave);
document.querySelector('#editor-export').addEventListener('click',editorExportLayout);
document.querySelector('#editor-reset').addEventListener('click',()=>{localStorage.removeItem(editorLayoutKey(level));editorDeletedIds=new Set();editorAddedCounter=0;const current=level;startLevel(current);openPlatformEditor();editorStatus.textContent='Saved layout cleared · default platforms restored';});
document.querySelector('#editor-done').addEventListener('click',closePlatformEditor);
document.querySelector('#editor-left').addEventListener('click',()=>{camera=Math.max(0,camera-560);});
document.querySelector('#editor-right').addEventListener('click',()=>{camera=Math.min(levels[level].length-VIEW_W,camera+560);});
document.querySelector('#editor-hide').addEventListener('click',()=>{editorToolbar.classList.add('hidden');editorShowTools.classList.remove('hidden');});
editorShowTools.addEventListener('click',()=>{editorToolbar.classList.remove('hidden');editorShowTools.classList.add('hidden');});
function editorWorldPoint(e){
 const r=canvas.getBoundingClientRect(),sx=(e.clientX-r.left)*W/r.width,sy=(e.clientY-r.top)*H/r.height;
 return{x:(sx-W/2)/ZOOM+W/2+camera,y:(sy-H/2)/ZOOM+H/2+cameraY};
}
canvas.addEventListener('pointerdown',e=>{
 if(!platformEditor)return;e.preventDefault();const q=editorWorldPoint(e),items=editorPlatformList(),tol=24/ZOOM;let hit=-1,mode='move';
 for(let i=items.length-1;i>=0;i--){const p=items[i],lh=Math.hypot(q.x-p.x,q.y-p.leftY)<18/ZOOM,rh=Math.hypot(q.x-(p.x+p.w),q.y-p.rightY)<18/ZOOM;
  if(lh){hit=i;mode='resize-left';break;}if(rh){hit=i;mode='resize-right';break;}
  if(q.x>=p.x-tol&&q.x<=p.x+p.w+tol&&q.y>=Math.min(p.leftY,p.rightY)-tol&&q.y<=Math.max(p.leftY,p.rightY)+p.h+tol){hit=i;mode='move';break;}
 }
 if(hit<0){editorSelected=-1;editorStatus.textContent='Select a platform to move or adjust its ends';return;}
 editorSelected=hit;const p=items[hit];editorDrag={pointerId:e.pointerId,index:hit,mode,startX:q.x,startY:q.y,original:{x:p.x,y:p.y,w:p.w,h:p.h,leftY:p.leftY,rightY:p.rightY}};canvas.setPointerCapture(e.pointerId);editorStatus.textContent='Platform '+(hit+1)+' · left '+Math.round(p.leftY)+' · right '+Math.round(p.rightY);
});
canvas.addEventListener('pointermove',e=>{
 if(!platformEditor||!editorDrag||editorDrag.pointerId!==e.pointerId)return;
 const q=editorWorldPoint(e),d=editorDrag,items=editorPlatformList(),p=items[d.index];if(!p)return;
 const dx=q.x-d.startX,dy=q.y-d.startY,len=levels[level].length,next={x:p.x,y:p.y,w:p.w,h:p.h,leftY:d.original.leftY,rightY:d.original.rightY};
 if(d.mode==='resize-left'){
  const fixedRight=d.original.x+d.original.w;
  next.x=Math.max(0,Math.min(fixedRight-36,Math.round((d.original.x+dx)/5)*5));
  next.w=fixedRight-next.x;
  next.leftY=Math.max(65,Math.min(GROUND-12,Math.round((d.original.leftY+dy)/5)*5));
 }else if(d.mode==='resize-right'){
  next.w=Math.max(36,Math.min(len-d.original.x,Math.round((d.original.w+dx)/5)*5));
  next.rightY=Math.max(65,Math.min(GROUND-12,Math.round((d.original.rightY+dy)/5)*5));
 }else{
  next.x=Math.max(0,Math.min(len-d.original.w,Math.round((d.original.x+dx)/5)*5));
  next.y=Math.max(65,Math.min(GROUND-12,Math.round((d.original.y+dy)/5)*5));
  next.leftY=d.original.leftY+next.y-d.original.y;
  next.rightY=d.original.rightY+next.y-d.original.y;
 }
 next.y=Math.min(next.leftY,next.rightY);
 const m=editorMeta(p.ref,p.id);
 if(level>=12&&level<=15){p.ref.x=next.x;p.ref.y=next.y;p.ref.w=next.w;p.ref.h=next.h;}
 else{p.ref[0]=next.x;p.ref[1]=next.y;p.ref[2]=next.w;p.ref[3]=next.h;}
 m.leftY=next.leftY;m.rightY=next.rightY;
 editorSyncArtwork({x:d.original.x,y:d.original.y,w:d.original.w},next);
 editorStatus.textContent='Platform '+(d.index+1)+' · left '+Math.round(next.leftY)+' · right '+Math.round(next.rightY);
});
['pointerup','pointercancel','lostpointercapture'].forEach(type=>canvas.addEventListener(type,e=>{if(editorDrag&&editorDrag.pointerId===e.pointerId)editorDrag=null;}));
function ensureLevelCoinRewards(index){
 // Replace scattered ordinary coins with 50 coins in varied groups of 3, 4, and 5.
 gems=gems.filter(g=>g.green||g.blue||g.redTen||g.value===10||g.value===20);
 const len=levels[index].length,groupSizes=[5,4,3,5,4,4,5,3,4,5,4,4];
 const addGroup=(x,y,size,width=120)=>{const spread=Math.max(48,width-28);for(let n=0;n<size;n++){const offset=size===1?0:(n/(size-1)-.5)*spread;gems.push({x:x+offset,y,taken:false,value:1});}};
 if(index===21){
  // World 6.2: groups follow ten separate platforms through the vertical climb.
  const route=world6PlatformStates.map(s=>platforms[s.index]).filter(Boolean);
  for(let n=0;n<groupSizes.length;n++){
   const p=route[Math.round(n*(route.length-1)/(groupSizes.length-1))];
   if(p)addGroup(p[0]+p[2]/2,p[1]-38,groupSizes[n],p[2]);
  }
 }else if(index===22){
  // World 6.3: ten grouped clusters at staggered heights through the balloon route.
  for(let n=0;n<groupSizes.length;n++)addGroup(560+(len-1120)*(n+.5)/groupSizes.length,330-((n*137)%650),groupSizes[n]);
 }else if(index===23){
  // World 6.4: grouped coins descend in a staggered path down the shaft.
  for(let n=0;n<groupSizes.length;n++)addGroup(170+(n%2)*360,-12000+(n+.5)*1230,groupSizes[n]);
 }else if(index>=24&&index<=27){
  for(let n=0;n<groupSizes.length;n++)addGroup(140+(len-280)*(n+.5)/groupSizes.length,75+((n*137+index*43)%350),groupSizes[n]);
 }else{
  for(let n=0;n<groupSizes.length;n++){
   const x=140+(len-280)*(n+.5)/groupSizes.length;
   const p=platforms.filter(p=>p[0]>0&&x>=p[0]-90&&x<=p[0]+p[2]+90)
    .sort((a,b)=>Math.abs((a[0]+a[2]/2)-x)-Math.abs((b[0]+b[2]/2)-x))[0];
   const center=p?Math.max(p[0]+p[2]/2,Math.min(p[0]+p[2]/2,x)):x;
   const y=p?p[1]-38:GROUND-38;
   addGroup(center,y,groupSizes[n],p?p[2]:120);
  }
 }
 // Two optional red 10-point coins by default; selected challenge levels require all ten.
 const requiredRedCoinLevel=[2,6,10,14,18,26,29].includes(index);
 if(requiredRedCoinLevel)gems=gems.filter(g=>!g.redTen&&g.value!==10);
 const tenCoins=gems.filter(g=>g.redTen||g.value===10);
 const missingTen=Math.max(0,(requiredRedCoinLevel?10:2)-tenCoins.length);
 let chosen=[];
 if(index===10){
  // World 3.3: six coins sit on the six reachable desert steps; four are at ground level beneath the steps.
  // The ground coins are deliberately tucked under the platforms, but remain walk-up pickups.
  chosen=[
   {x:2991,y:338},{x:3206,y:288},{x:3371,y:238},
   {x:3586,y:178},{x:3876,y:148},{x:4096,y:208},
   {x:2991,y:430},{x:3371,y:430},{x:3876,y:430},{x:4096,y:430}
  ];
 }else if(index===14){
  // World 4.3 has a ground-level route: spread the ten crystal coins across the full path.
  for(let n=0;n<10;n++)chosen.push({x:Math.round(420+(len-840)*(n/9)),y:GROUND-39});
 }else if(index===18){
  // Ten distinct red coins on reachable platforms; the new raised shelf at x=3890 provides a step to the highest coin.
  chosen=[{x:1436,y:222},{x:2058,y:277},{x:2797,y:168},{x:3238,y:217},{x:3673,y:177},{x:3980,y:132},{x:4760,y:217},{x:4975,y:292},{x:5594,y:188},{x:5832,y:252}];
 }else if(index===20){
  chosen=[platforms[8],platforms[11]].filter(Boolean).map(p=>({x:p[0]+p[2]/2,y:p[1]-42}));
 }else if(index===21){
  const fixed=world6PlatformStates.filter(s=>!s.moving&&s.index>24&&s.index<105).map(s=>platforms[s.index]).filter(Boolean);
  if(fixed.length)chosen=[fixed[Math.floor(fixed.length*.28)],fixed[Math.floor(fixed.length*.72)]].filter(Boolean).map(p=>({x:p[0]+p[2]/2,y:p[1]-42}));
 }else if(index===29){
  // Ten separate red coins in fixed positions, selected deterministically
  // from the platforms in each lengthwise section.
  const sectionWidth=(len-400)/10;
  for(let n=0;n<10;n++){
   const sectionStart=200+n*sectionWidth,sectionEnd=sectionStart+sectionWidth;
   const candidates=platforms.slice(1).filter(p=>{
    const center=p[0]+p[2]/2;
    return center>=sectionStart&&center<sectionEnd&&p[2]>=60&&p[1]>45&&p[1]<GROUND;
   }).sort((a,b)=>(a[0]+a[2]/2)-(b[0]+b[2]/2));
   const pick=candidates.length?candidates[Math.floor((candidates.length-1)/2)]:null;
   const x=pick?pick[0]+pick[2]/2:(sectionStart+sectionEnd)/2;
   const meta=pick?editorPlatformMeta.get(pick):null;
   const surface=meta?Math.min(meta.leftY,meta.rightY):(pick?pick[1]:GROUND);
   const y=Math.max(85,Math.min(GROUND-90,surface-90));
   chosen.push({x,y});
  } }else if(index===26){
  // Ten non-overlapping red coins scattered through five underwater height bands, weighted toward the lower water.
  chosen=[{x:520,y:425},{x:1280,y:350},{x:2040,y:450},{x:2780,y:400},{x:3520,y:425},{x:4280,y:350},{x:5050,y:450},{x:5800,y:400},{x:6540,y:425},{x:7300,y:375}];
 }else if(index===15){
  // Place the red ten-point coins over the reachable Thornroot Hall shelves.
  chosen=[{x:4370,y:124},{x:2220,y:140}];
 }else if(requiredRedCoinLevel){
  // Spread ten required red coins across raised platforms, including some higher shelves.
  const fractions=[.08,.17,.26,.35,.44,.55,.64,.73,.82,.92];
  const shelves=platforms.filter(p=>p[0]>0&&p[2]>=48&&p[1]<GROUND-24).sort((a,b)=>a[0]-b[0]);
  fractions.forEach(fraction=>{const target=len*fraction;const shelf=shelves.filter(p=>chosen.every(c=>Math.abs(c.x-(p[0]+p[2]/2))>Math.max(210,len*.045))).sort((a,b)=>Math.abs(a[0]+a[2]/2-target)-Math.abs(b[0]+b[2]/2-target))[0];if(shelf)chosen.push({x:shelf[0]+shelf[2]/2,y:shelf[1]-48});});
 }else{
  const raised=platforms.filter(p=>p[0]>0&&p[2]>=45&&p[1]<GROUND-35).map(p=>({x:p[0]+p[2]/2,y:p[1]-100})).sort((a,b)=>a.y-b.y);
  for(const candidate of raised){if(chosen.every(p=>Math.abs(p.x-candidate.x)>Math.max(260,len*.12))){chosen.push(candidate);if(chosen.length>=missingTen)break;}}
 }
 while(chosen.length<missingTen){const slot=chosen.length;chosen.push({x:Math.round(len*(slot===0?.34:.72)),y:55});}
 chosen.slice(tenCoins.length,tenCoins.length+missingTen).forEach(p=>gems.push({x:Math.max(55,Math.min(len-55,p.x)),y:p.y,taken:false,value:10,redTen:index!==10,sandyTen:index===10}));
}
function startLevel(index){if(bonusLifePickup){pendingBonusLifeRewards++;bonusLifePickup=null;}bonusLifeAwardedThisRun=false;const enteringNewScene=index!==currentSceneLevel;if(enteringNewScene){currentSceneLevel=index;}if(rockCounterEl){rockCounterEl.classList.toggle('hidden',index!==15||harderMode);rockCounterEl.textContent='ROCK MONSTERS REMAINING · 12';}if(greenCoinCounterEl){greenCoinCounterEl.classList.toggle('hidden',index!==22);if(index===22){const countLabel=greenCoinCounterEl.querySelector('#world63-green-count');if(countLabel)countLabel.textContent='0/10';greenCoinCounterEl.querySelectorAll('.green-coin-icon').forEach(icon=>icon.classList.remove('collected'));greenCoinCounterEl.setAttribute('aria-label','0 of 10 green coins collected');}}if(world64BirdCounterEl){world64BirdCounterEl.classList.toggle('hidden',index!==23);world64BirdCounterEl.textContent='BIRDS LEFT · 10';}world4FinaleIntroOpen=enteringNewScene&&index===15;world13IntroOpen=index===2;world43IntroOpen=index===14;world33IntroOpen=index===10;world53IntroOpen=index===18;world23IntroOpen=index===6;world73IntroOpen=index===26;world82IntroOpen=index===29;world4ExitUnlockedNotified=false;document.querySelector('#world44-intro').classList.toggle('hidden',!world4FinaleIntroOpen);document.querySelector('#world44-intro p').textContent=harderMode?'JUMP OVER THE ROCK MONSTERS. LANDING ON TOP IS SAFE; BATS AND SIDE CONTACT STILL HURT. REACH THE EXIT.':'ELIMINATE EVERY ROCK MONSTER TO UNLOCK THE EXIT.';document.querySelector('#world13-intro').classList.toggle('hidden',!world13IntroOpen);document.querySelector('#world43-intro').classList.toggle('hidden',!world43IntroOpen);document.querySelector('#world33-intro').classList.toggle('hidden',!world33IntroOpen);document.querySelector('#world53-intro').classList.toggle('hidden',!world53IntroOpen);document.querySelector('#world23-intro').classList.toggle('hidden',!world23IntroOpen);document.querySelector('#world73-intro').classList.toggle('hidden',!world73IntroOpen);document.querySelector('#world82-intro').classList.toggle('hidden',!world82IntroOpen);buildLevel(index);if(bossArenaFirepowerLevels.includes(index)){const arenaLeft=Math.max(0,levels[index].length-VIEW_W);powerups.push({x:arenaLeft+82,y:index>=24?H/2:GROUND-34,taken:false,type:'firepower',bossApproach:true});}applySavedEditorLayout(index);window.BazForegroundEditor?.loadLevel(index);window.BazInvisibleBoundaryEditor?.loadLevel(index);window.BazSpriteEditor?.loadLevel(index);window.BazCoinEditor?.loadLevel(index);document.querySelector('#edit-level-button').classList.remove('hidden');document.querySelector('#win-eyebrow').textContent='LEVEL COMPLETE';document.querySelector('#win-title').textContent='LEVEL COMPLETE!';document.querySelector('#win-copy').textContent='You made it through the level.';document.querySelector('.advance-note').style.display='';if(index>=24&&index<=27){world7DecorFish=[];world7HeartPickups=[];world7HeartPickupsSpawned=0;world7BossSceneStarted=false;for(let i=0;i<58;i++)world7DecorFish.push({x:180+i*(levels[index].length-360)/58,y:50+(i*67)%390,layer:0,species:i%world7TropicalFishSprites.length,size:13+(i*7%10),direction:i%2?1:-1,phase:i*.7,fleeing:false,speed:0});for(let i=0;i<22;i++)world7DecorFish.push({x:300+i*(levels[index].length-520)/22,y:70+(i*83)%370,layer:1,species:(i*5+Math.floor(i/3))%world7TropicalFishSprites.length,size:(25+(i*11%13))*1.85,direction:i%2?1:-1,phase:i*1.1,fleeing:false,speed:0});const fishCount=7+Math.floor(Math.random()*4),len=levels[index].length,arenaLeft=Math.max(0,len-VIEW_W),species=['lionfish','crab','shark'];for(let i=0;i<fishCount;i++){const x=430+i*(len-700)/fishCount+Math.random()*170,size=43+Math.random()*30,direction=Math.random()<.5?-1:1,kind=species[i%species.length];if(kind==='crab'){const patrolCenter=Math.max(170,Math.min(len-170,x)),patrolHalf=85+Math.random()*65,crabY=GROUND-5;enemies.push({type:'world7Fish',species:kind,x:patrolCenter,y:crabY,baseY:crabY,v:direction*(34+Math.random()*24),phase:Math.random()*6.28,size:Math.max(48,size),min:Math.max(90,patrolCenter-patrolHalf),max:Math.min(len-90,patrolCenter+patrolHalf),alive:true});}else{const y=65+Math.random()*365;enemies.push({type:'world7Fish',species:kind,x,y,baseY:y,v:direction*(48+Math.random()*42),size,phase:Math.random()*6.28,wobble:1.1+Math.random()*1.5,amplitude:10+Math.random()*24,alive:true});}}if(index===27){const len=levels[index].length;enemies.push({type:'world7CrabBoss',x:len-365,y:GROUND-5,v:0,vy:0,size:240,hp:5,maxHp:5,shotsTaken:0,nextShotAllowedAt:0,alive:true,fightStarted:false,state:'walk',attackCooldown:1.8,phase:0,facing:-1,frameIndex:0,frameTimer:0,dashLoopCount:0,extraDashLoops:2,shotCountedThisCycle:false});}}if(index>=24&&index<=27){for(let n=0;n<24;n++){const x=480+n*(levels[index].length-900)/24+Math.random()*65,y=55+Math.random()*360;gems.push({x,y,taken:false,value:1});}}
 ensureLevelCoinRewards(index);if(index===26){gems=gems.filter(g=>!g.redTen&&g.value!==10);world73BubbleVents=Array.from({length:10},(_,n)=>({x:Math.round(520+(levels[index].length-1040)*(n/9)),bubbleY:H-31-(n%3)*46,taken:false}));}else{world73BubbleVents=[];}if(redCoinCounterEl){redCoinCounterEl.classList.toggle('hidden',![2,6,14,18,26,30].includes(index));redCoinCounterEl.classList.toggle('leaf-counter',index===2);redCoinCounterEl.classList.toggle('emerald-crystal-counter',index===14);redCoinCounterEl.textContent=index===2?'SPECIAL LEAVES · 0/10':index===14?'BONUS CRYSTALS · 0/10':index===26?'RISING BUBBLES · 0/10':'BONUS COINS · 0/10';}if(world82CoinCounterEl){world82CoinCounterEl.classList.toggle('hidden',index!==29);world82CoinCounterEl.textContent='BONUS COINS · 0/10';}const world63TouchControls=index===22,world7Controls=index>=24&&index<=27;document.querySelector('#game-shell').classList.toggle('world63-touch-controls',world63TouchControls);document.querySelector('#speak-touch-button').hidden=true;const jumpTouchButton=document.querySelector('#jump-touch-button'),fireTouchButton=document.querySelector('#fire-touch-button');jumpTouchButton.hidden=world63TouchControls;jumpTouchButton.textContent=world7Controls?'SWIM':'JUMP';fireTouchButton.hidden=(harderMode&&!bossArenaFirepowerLevels.includes(index))||world63TouchControls;jumpTouchButton.setAttribute('aria-label',world7Controls?'Swim':'Jump');fireTouchButton.textContent=world63TouchControls?'↑':'FIRE';fireTouchButton.setAttribute('aria-label',world63TouchControls?'Rise balloon':'Fire');world6StandingPlatformIndex=null;jumpBuffer=0;world5BoarBounceTimer=0;world5BoarBounceAway=1;hasFirepower=false;hasDoubleJump=false;doubleJumpAvailable=false;running=!(world13IntroOpen||world43IntroOpen||world33IntroOpen||world53IntroOpen||world23IntroOpen||world73IntroOpen||world82IntroOpen);won=dead=grabbed=false;grabTimer=0;levelTransitionTimer=0;levelTimeRemaining=(index===21||index===22)?180:120;updateLevelTimerDisplay();elapsed=0;invuln=0;fireCooldown=0;bullets.length=0;snowballs.length=0;world3BossSceneLocked=false;world5FinaleSceneLocked=false;world3FallingCacti.length=0;player.ducking=false;player.h=44;world7BoostTimer=0;world7BoostCooldown=0;world7BoostDirection=1;world83Entry=null;player.x=index===20?70:260;player.y=index===20?platforms[0][1]-player.h:index>=24&&index<=27?H/2-player.h/2:index>=21&&platforms.length?platforms[0][1]-player.h:index<=3?GROUND-player.h:index>=4&&index<=7?FROST_GROUND-player.h:GROUND-player.h;player.vx=player.vy=0;player.onGround=index===20||!(index>=24&&index<=27);player.face=1;player.iceRunup=0;scoreEl.textContent='0 / '+(gems.reduce((total,coin)=>total+(coin.value||1),0)+(level===26?10:0));updateLifeDisplay();message.textContent=index===2?'Old Mill Crossing: collect all 10 special leaves to open the exit.':index===14?'Crystal Caverns: collect all 10 bonus crystals to open the exit.':index===23?'HIT 10 BIRDS BEFORE REACHING THE WATER. Shoot them or stomp them; if you reach the water early, you return to the top.':index===20?'Cloudbreak Summit: watch for crows patrolling between cloud platforms. Jump onto their backs to stomp them; each stomp bounces Baz toward the next cloud. Reach the top. Falling means restarting the level.':index===7?'Icebound Gate: defeat the Frost King with 50 shots OR three stomps. Approach him, then jump onto his belly slide!':index===19?'Deepstone Vault: stomp the giant boar 4 times or hit it with 100 shots. Each stomp bounces Baz away; steer left or right. ':index===11?'Desert Vulture: climb the three sandstone steps, dodge its swoops, then land 5 stomps or use 50 fire shots.':'Explore '+levels[index].name+'. Reach the flag to finish.';startScreen.classList.add('hidden');winScreen.classList.add('hidden');gameOver.classList.add('hidden');mapScreen.classList.add('hidden')}
document.querySelector('#world44-intro-start').addEventListener('click',()=>{world4FinaleIntroOpen=false;document.querySelector('#world44-intro').classList.add('hidden');message.textContent=harderMode?'JUMP OVER THE ROCK MONSTERS — AVOID THE BATS.':'ELIMINATE EVERY ROCK MONSTER TO UNLOCK THE EXIT.';});
document.querySelector('#world13-intro-start').addEventListener('click',()=>{world13IntroOpen=false;document.querySelector('#world13-intro').classList.add('hidden');running=true;message.textContent='COLLECT ALL 10 SPECIAL LEAVES TO OPEN THE EXIT.';});
document.querySelector('#world43-intro-start').addEventListener('click',()=>{world43IntroOpen=false;document.querySelector('#world43-intro').classList.add('hidden');running=true;message.textContent='COLLECT ALL 10 BONUS CRYSTALS TO OPEN THE EXIT.';});
 document.querySelector('#world33-intro-start').addEventListener('click',()=>{world33IntroOpen=false;document.querySelector('#world33-intro').classList.add('hidden');running=true;message.textContent='COLLECT ALL 10 BONUS COINS TO OPEN THE EXIT.';});
document.querySelector('#world53-intro-start').addEventListener('click',()=>{world53IntroOpen=false;document.querySelector('#world53-intro').classList.add('hidden');running=true;message.textContent='COLLECT ALL 10 BONUS COINS TO OPEN THE EXIT.';});
 document.querySelector('#world23-intro-start').addEventListener('click',()=>{world23IntroOpen=false;document.querySelector('#world23-intro').classList.add('hidden');running=true;message.textContent='COLLECT ALL 10 BONUS COINS TO OPEN THE EXIT.';});
 document.querySelector('#world73-intro-start').addEventListener('click',()=>{world73IntroOpen=false;document.querySelector('#world73-intro').classList.add('hidden');running=true;message.textContent='CATCH ALL 10 RISING BUBBLES TO OPEN THE EXIT.';});
document.querySelector('#world82-intro-start').addEventListener('click',()=>{world82IntroOpen=false;document.querySelector('#world82-intro').classList.add('hidden');running=true;message.textContent='COLLECT ALL 10 BONUS COINS TO OPEN THE EXIT.';});
const hardModeLabel=document.querySelector('#hard-mode-label');
function showMap(worldIndex=Math.floor(level/4),advanceOnClose=false){
 if(hardModeLabel)hardModeLabel.hidden=!harderMode;
 if(greenCoinCounterEl)greenCoinCounterEl.classList.add('hidden');
 if(redCoinCounterEl)redCoinCounterEl.classList.add('hidden');
 if(world82CoinCounterEl)world82CoinCounterEl.classList.add('hidden');
 if(world64BirdCounterEl)world64BirdCounterEl.classList.add('hidden');
 running=false;mapAdvancePending=advanceOnClose;
 let targetLevel=LEVEL_COUNT-1;
 if(advanceOnClose&&completedLevels.has(level))targetLevel=Math.min(level+1,LEVEL_COUNT-1);
 else for(let i=0;i<LEVEL_COUNT;i++){if(!completedLevels.has(i)){targetLevel=i;break;}}
 mapWorld=Math.floor(targetLevel/4);
 try{localStorage.setItem(MAP_WORLD_KEY,String(mapWorld));}catch(e){}
 mapScreen.classList.remove('hidden');
 const grid=document.querySelector('#level-grid');grid.innerHTML='';grid.classList.add('overworld-map');
 const scene=document.createElement('div');scene.className='map-grand-scene';
 const markerPoints=[[217.50577706066562,405.86243386094367],[285.46684542944047,372.8521690839074],[359.9003866237785,399.3898131714591],[419.4472373564537,394.8590320214087],[490.6445273236729,422.691176543485],[560,387],[633.0391665154602,402.6261531454173],[698.4112220510701,424.6329568244871],[794.2039857899834,417.51311554695644],[865.4012757572027,439.51997848445774],[918,394],[826.5663795464741,365.7322981771611],[830.4498691675469,309.4206700280993],[904.8834399905595,292.59189771634226],[868.637556612996,233.69123906901623],[776.081014472527,269.2905343443167],[671.8740627261888,275.76315503380096],[609.0909607663947,251.81451181529755],[534.0101811781027,277.7049353148031],[473.8160920514735,272.52684468905886],[365.72562105538776,278.99943574932735],[296.47004627003054,288.06108693707586],[246.63194921871198,225.27686772774558],[342.4246833289507,195.5028836662358],[428.50869338650733,134.01317970603762],[468.6381256424927,104.23921045913568],[534,126],[605.8547391679504,135.9549748016476],[669.9323179156523,144.36934614291826],[735.3043734512622,155.3727776116689],[805.2071866305735,145.66387620665827],[870.5793014235325,137.2494752361719]];
 const levelLabel=index=>'START LEVEL '+(Math.floor(index/4)+1)+'.'+(index%4+1);
 const walker=document.createElement('div');walker.className='map-baz-walker';walker.setAttribute('role','img');walker.setAttribute('aria-label','Baz moving across the world map');
 const hasPrevious=completedLevels.has(mapLocation),startIndex=advanceOnClose&&completedLevels.has(level)?level:(hasPrevious?mapLocation:targetLevel);
 let walkerPositionIndex=startIndex,selectedLevel=targetLevel,walkDestination=startIndex,walkerMoving=false;
 const setWalkerPosition=index=>{
  walker.style.left=(markerPoints[index][0]/1193*100)+'%';
  walker.style.top=(markerPoints[index][1]/526*100)+'%';
  walkerPositionIndex=index;
 };
 const startButton=document.querySelector('#map-close');
 const updateStartButton=()=>{
  startButton.textContent=levelLabel(selectedLevel);
  startButton.dataset.levelIndex=String(selectedLevel);
  startButton.disabled=walkerPositionIndex!==selectedLevel;
 };
 let lastMapTapAt=0;
 const walkToLevel=(destination,doubleTap=false)=>{
  const moveSeq=++__mapDiag.moveSeq;
  const fromNode=walkerPositionIndex;
  const queued=walkerMoving;
  window.__bazMapDiag.record({kind:'movement-entry',moveSeq,tapSeq:__mapDiag.lastTapSeq,fromNode,toNode:destination,activeTimerId:__mapDiag.activeTimerId,activeTransitionId:__mapDiag.activeTransitionId,skipped:false,queued,guard:queued?'walkerMoving':null});
  walkDestination=destination;
  if(walkerMoving){window.__bazMapDiag.record({kind:'movement-queued',moveSeq,tapSeq:__mapDiag.lastTapSeq,fromNode,toNode:destination,guard:'walkerMoving'});return;}
  walkerMoving=true;
  walker.classList.add('is-walking');
  (async()=>{
   while(true){
    while(walkerPositionIndex!==walkDestination){
     const from=markerPoints[walkerPositionIndex],to=markerPoints[walkDestination];
     const next=walkDestination;
     const nextLeft=(to[0]/1193*100)+'%',nextTop=(to[1]/526*100)+'%';
     const distance=Math.hypot(to[0]-from[0],to[1]-from[1]);
     const duration=Math.max(650,Math.min(2400,distance*3.5));
     walker.style.transition='none';
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
     const transitionId=moveSeq+':'+walkerPositionIndex+'>'+next;
     let transitionEndFired=false;
     __mapDiag.activeTransitionId=transitionId;
     window.__bazMapDiag.record({kind:'transition-start',moveSeq,tapSeq:__mapDiag.lastTapSeq,transitionId,fromNode:walkerPositionIndex,toNode:next,duration,straightLine:true});
     walker.style.transition='left '+duration+'ms linear, top '+duration+'ms linear';
     walker.style.left=nextLeft;walker.style.top=nextTop;
     const onTransitionEnd=event=>{if(event.target!==walker||(event.propertyName!=='left'&&event.propertyName!=='top'))return;transitionEndFired=true;window.__bazMapDiag.record({kind:'transitionend',moveSeq,tapSeq:__mapDiag.lastTapSeq,transitionId,propertyName:event.propertyName,transitionEndFired:true,committedCurrentNode:walkerPositionIndex});};
     walker.addEventListener('transitionend',onTransitionEnd);
     await new Promise(resolve=>{
      const timerId=window.setTimeout(()=>{__mapDiag.activeTimerId=null;window.__bazMapDiag.record({kind:'movement-timeout-complete',moveSeq,tapSeq:__mapDiag.lastTapSeq,transitionId,timerId,transitionEndFired,committedCurrentNode:walkerPositionIndex});resolve();},duration+100);
      __mapDiag.activeTimerId=timerId;
     });
     walker.removeEventListener('transitionend',onTransitionEnd);
     walkerPositionIndex=next;
     window.__bazMapDiag.record({kind:'movement-node-committed',moveSeq,tapSeq:__mapDiag.lastTapSeq,transitionId,transitionEndFired,committedCurrentNode:walkerPositionIndex});
     if(__mapDiag.activeTransitionId===transitionId)__mapDiag.activeTransitionId=null;
    }
    await new Promise(resolve=>requestAnimationFrame(resolve));
    if(walkerPositionIndex===walkDestination)break;
   }
   walker.style.transition='none';
   walker.classList.remove('is-walking');
   walkerMoving=false;
   updateStartButton();
  })();
 };
 scene.__levelAvailability=markerPoints.map((point,index)=>completedLevels.has(index)||index===targetLevel);
 scene.__levelCompleted=markerPoints.map((point,index)=>completedLevels.has(index));
 scene.addEventListener('click',event=>{
  if(window.__bazMapEditing)return;
  const rect=scene.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const x=(event.clientX-rect.left)/rect.width*1193;
  const y=(event.clientY-rect.top)/rect.height*526;
  let nearest=-1,nearestScore=Infinity;
  const points=scene.__bazMapCoordinates||markerPoints;
  points.forEach((point,index)=>{
   if(!scene.__levelAvailability[index])return;
   const dx=(x-point[0])/(1193*0.043);
   const dy=(y-point[1])/(526*0.085);
   const score=dx*dx+dy*dy;
   if(score<=1&&score<nearestScore){nearest=index;nearestScore=score;}
  });
  if(nearest<0)return;
  window.__bazMapDiag.record({kind:'coordinate-hit-accepted',tapSeq:__mapDiag.lastTapSeq,levelIndex:nearest,hitScore:Number(nearestScore.toFixed(3))});
  const tapTime=performance.now(),doubleTap=tapTime-lastMapTapAt<=450;lastMapTapAt=tapTime;
  selectedLevel=nearest;updateStartButton();walkToLevel(nearest,doubleTap);
 });
   window.__bazMapControllerActions={
   move:delta=>{
    const direction=Math.sign(delta),step=Math.abs(delta)>=4?4:1;let candidate=selectedLevel;
    for(let n=0;n<LEVEL_COUNT;n++){candidate+=direction*step;if(candidate<0||candidate>=LEVEL_COUNT)break;if(completedLevels.has(candidate)||candidate===targetLevel){selectedLevel=candidate;updateStartButton();walkToLevel(candidate,false);break;}}
   },
   confirm:()=>{if(!startButton.disabled)startButton.click();}
  };
  if(completedLevels.has(31)){
  const windmillFlag=document.createElement('div');
  windmillFlag.className='map-windmill-flag';
  windmillFlag.setAttribute('role','img');
  windmillFlag.setAttribute('aria-label','World 8 completed flag raised on the windmill');
  windmillFlag.innerHTML='<span class="map-windmill-flag-pole"></span><span class="map-windmill-flag-cloth"></span>';
  windmillFlag.style.left=(markerPoints[31][0]/1193*100)+'%';
  windmillFlag.style.top=(markerPoints[31][1]/526*100)+'%';
  scene.appendChild(windmillFlag);
 }
 setWalkerPosition(startIndex);scene.appendChild(walker);grid.appendChild(scene);
 updateStartButton();
 if(targetLevel>startIndex&&(advanceOnClose||hasPrevious))requestAnimationFrame(()=>walkToLevel(targetLevel));
 window.dispatchEvent(new CustomEvent("bazworld-map-rendered",{detail:{scene,markerPoints}}));
 const title=document.querySelector('#map-screen .map-panel>h2');if(title)title.textContent='THE GREAT BAZWORLD MAP';
 const instructions=document.querySelector('#map-screen .map-panel>p');if(instructions)instructions.textContent='Select any completed level to travel there, or follow Baz to the next level.';
}function resetCurrent(){startLevel(level)}
function pollGamepad(dt){
 if(!('getGamepads' in navigator))return;
 const pads=navigator.getGamepads();let pad=null;
 for(let i=0;i<pads.length;i++){if(pads[i]&&pads[i].connected){pad=pads[i];break;}}
 const setPadKey=(code,value)=>{gamepadKeys[code]=!!value;keys[code]=!!(gamepadKeys[code]||keyboardKeys[code]);};
 if(!pad){Object.keys(gamepadKeys).forEach(code=>setPadKey(code,false));controllerPrevButtons=[];controllerMapRepeat=0;controllerMapDirection=0;return;}
 const pressed=index=>!!(pad.buttons[index]&&pad.buttons[index].pressed);
 const was=index=>!!controllerPrevButtons[index];
 const axisX=Math.abs(pad.axes[0]||0)>.28?(pad.axes[0]<0?-1:1):0;
 const axisY=Math.abs(pad.axes[1]||0)>.28?(pad.axes[1]<0?-1:1):0;
 const left=axisX<0||pressed(14),right=axisX>0||pressed(15),up=axisY<0||pressed(12),down=axisY>0||pressed(13);
 const onMap=!mapScreen.classList.contains('hidden');
 if(onMap){
  ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyF','KeyX'].forEach(code=>setPadKey(code,false));
  const direction=left?-1:right?1:up?-4:down?4:0;
  if(direction!==controllerMapDirection){controllerMapDirection=direction;controllerMapRepeat=0;if(direction&&window.__bazMapControllerActions)window.__bazMapControllerActions.move(direction);}
  else if(direction){controllerMapRepeat+=dt;if(controllerMapRepeat>=.32){controllerMapRepeat=0;if(window.__bazMapControllerActions)window.__bazMapControllerActions.move(direction);}}
  else controllerMapRepeat=0;
  if((pressed(0)&&!was(0))||(pressed(9)&&!was(9)))window.__bazMapControllerActions?.confirm();
 }else{
  setPadKey('ArrowLeft',left);setPadKey('ArrowRight',right);setPadKey('ArrowUp',up);setPadKey('ArrowDown',down);setPadKey('KeyAimUp',up);
  const jump=pressed(0);setPadKey('Space',jump);setPadKey('KeyF',pressed(2)||pressed(7));setPadKey('KeyX',pressed(1)||pressed(5));
  if(jump&&!was(0)){if(level>=8)requestJump();else jumpBuffer=.2;}
 }
 controllerPrevButtons=Array.from(pad.buttons,button=>!!button.pressed);
}
function frame(now){const dt=Math.min((now-last)/1000||0,.033);last=now;pollGamepad(dt);update(dt);draw();requestAnimationFrame(frame)}
const shell=document.querySelector('#game-shell');
async function enterFullscreen(){
 // Preserve the original working startup behaviour: request fullscreen on
 // the document root directly from the user's tap.
 shell.classList.add('phone-fullscreen');
 if(document.fullscreenElement)return;
 const fullscreenTarget=document.documentElement;
 if(fullscreenTarget.requestFullscreen){
  try{
   await fullscreenTarget.requestFullscreen();
   if(screen.orientation?.lock)await screen.orientation.lock('landscape').catch(()=>{});
  }catch(error){
   // Keep the CSS full-viewport fallback active when native fullscreen is denied.
  }
 }
}
const musicToggle=document.querySelector('#music-toggle'),soundToggle=document.querySelector('#sound-toggle');
function refreshAudioToggleLabels(){musicToggle.textContent='MUSIC '+(musicEnabled?'ON':'OFF');musicToggle.setAttribute('aria-pressed',String(musicEnabled));musicToggle.setAttribute('aria-label',musicEnabled?'Turn music off':'Turn music on');soundToggle.textContent='SFX '+(soundEffectsEnabled?'ON':'OFF');soundToggle.setAttribute('aria-pressed',String(soundEffectsEnabled));soundToggle.setAttribute('aria-label',soundEffectsEnabled?'Turn sound effects off':'Turn sound effects on');}
musicToggle.addEventListener('click',()=>{musicEnabled=!musicEnabled;refreshAudioToggleLabels();syncBackgroundMusic();});
soundToggle.addEventListener('click',()=>{soundEffectsEnabled=!soundEffectsEnabled;refreshAudioToggleLabels();});
refreshAudioToggleLabels();
const startButton=document.querySelector('#start-button');
let lastTouchStart=0;
function activateStart(e){
 if(e)e.preventDefault();
 enterFullscreen();
 try{if(completedLevels.size){mapWorld=firstIncompleteWorld();showMap(mapWorld,true);}else{startLevel(0);}}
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

document.querySelector('#retry-button').addEventListener('click',()=>{gameOver.classList.add('hidden');dead=false;won=false;running=false;gameLives=5;lives=3;cumulativeGoldCoins=0;nextHeartCoinMilestone=50;nextOneUpCoinMilestone=100;pendingBonusLifeRewards=0;bonusLifeAwardedThisRun=false;bonusLifePickup=null;updateTotalCoinDisplay();updateLifeDisplay();currentSceneLevel=-1;showMap(0);});
const speakTouchButton=document.querySelector('#speak-touch-button');
speakTouchButton.addEventListener('click',e=>{e.preventDefault();if((level!==0&&level!==28)||lisaScene.mode!=='idle'||Math.abs(player.x+player.w/2-lisaScene.x)>200)return;lisaScene.count++;
 if(level===28){
  if(lisaScene.count===1){lisaScene.dialogueSpeaker='lisa';lisaScene.dialogueText='The large rodent has been seen in the windmill.';}
  else if(lisaScene.count===2){lisaScene.dialogueSpeaker='baz';lisaScene.dialogueText="I'm on my way there now.";}
  else if(lisaScene.count===3){lisaScene.dialogueSpeaker='lisa';lisaScene.dialogueText="be careful, don't hurt the squirrels. They're also scared.";}
  else if(lisaScene.count===4){lisaScene.dialogueSpeaker='baz';lisaScene.dialogueText="I'll be careful.";}
  else if(lisaScene.count===5){lisaScene.dialogueSpeaker='lisa';lisaScene.dialogueText='Good luck Baz.';}
  else{lisaScene.dialogueHidden=true;lisaScene.dialogueText='';lisaScene.dialogueSpeaker='';lisaScene.mode='departing';lisaScene.timer=0;message.textContent='LISA · 6/6';return;}
 }else if(lisaScene.count===1){lisaScene.dialogueSpeaker='lisa';lisaScene.dialogueText='Hi Baz, have you heard about what’s happening in the town?';}
 else if(lisaScene.count===2){lisaScene.dialogueSpeaker='baz';lisaScene.dialogueText='Hi Lisa, no, what’s going on?';}
 else if(lisaScene.count===3){lisaScene.dialogueSpeaker='lisa';lisaScene.dialogueText='A large rodent has taken over the town. And all the animals are hiding away. The hedgehogs don’t know where to go. So don’t shoot them and don’t jump on them. They’re scared.';}
 else if(lisaScene.count===4){lisaScene.dialogueSpeaker='baz';lisaScene.dialogueText='I’ll see if I can find the rat.';}
 else if(lisaScene.count===5){lisaScene.dialogueSpeaker='lisa';lisaScene.dialogueText='Good luck Baz.';}
 else{lisaScene.dialogueHidden=true;lisaScene.dialogueText='';lisaScene.dialogueSpeaker='';lisaScene.mode='departing';lisaScene.timer=0;message.textContent='LISA · 6/6';return;}
 lisaScene.talkFrames=[1,2,3];lisaScene.mode='speaking';lisaScene.timer=0;message.textContent=(lisaScene.dialogueSpeaker==='lisa'?'LISA':'BAZ')+' · '+lisaScene.count+'/6';});
const controllerHelpButton=document.querySelector('#controller-help-button');controllerHelpButton.addEventListener('click',()=>{const help=document.querySelector('#controller-help');help.hidden=!help.hidden;});
const mapOptions=document.querySelector('#map-options'),mapOptionsTrigger=document.querySelector('#map-options-button'),mapOptionsBack=document.querySelector('#map-options-back'),resetChoices=document.querySelector('#reset-game-choices');
function refreshMapModeOptions(){
 const normal=document.querySelector('#mode-normal'),harder=document.querySelector('#mode-harder');
 normal.classList.toggle('mode-switch-highlight',harderMode);normal.classList.toggle('mode-current',!harderMode);normal.setAttribute('aria-pressed',String(!harderMode));
 harder.classList.toggle('mode-switch-highlight',!harderMode);harder.classList.toggle('mode-current',harderMode);harder.setAttribute('aria-pressed',String(harderMode));
}
function openMapOptions(){
 mapOptions.hidden=false;document.querySelector('#level-grid').hidden=true;document.querySelector('#map-close').hidden=true;
 document.querySelector('#map-screen .map-panel>p').hidden=true;
 document.querySelector('#map-screen .map-panel>h2').textContent='OPTIONS';
 mapOptionsTrigger.hidden=true;resetChoices.hidden=true;refreshMapModeOptions();
}
function closeMapOptions(){
 mapOptions.hidden=true;document.querySelector('#level-grid').hidden=false;document.querySelector('#map-close').hidden=false;
 document.querySelector('#map-screen .map-panel>p').hidden=false;
 document.querySelector('#map-screen .map-panel>h2').textContent='THE GREAT BAZWORLD MAP';
 mapOptionsTrigger.hidden=false;resetChoices.hidden=true;
}
mapOptionsTrigger.addEventListener('click',openMapOptions);mapOptionsBack.addEventListener('click',closeMapOptions);
document.querySelector('#mode-normal').addEventListener('click',()=>switchGameMode(false));
document.querySelector('#mode-harder').addEventListener('click',()=>switchGameMode(true));
document.querySelector('#reset-game-button').addEventListener('click',()=>{resetChoices.hidden=!resetChoices.hidden;});
document.querySelector('#reset-normal-progress').addEventListener('click',()=>{if(window.confirm('Reset all saved progress in the Normal World? Harder World progress will be kept.')){resetModeProgress(false);closeMapOptions();}});
document.querySelector('#reset-harder-progress').addEventListener('click',()=>{if(window.confirm('Reset all saved progress in the Harder World? Normal World progress will be kept.')){resetModeProgress(true);closeMapOptions();}});

const mapButton=document.querySelector('#map-button');
let lastTouchMap=0;
function activateMap(e){
 if(e)e.preventDefault();
 enterFullscreen();
 showMap();
}
mapButton.addEventListener('click',e=>{
 if(performance.now()-lastTouchMap<700)return;
 activateMap(e);
});
mapButton.addEventListener('pointerup',e=>{
 if(e.pointerType==='touch'){
  lastTouchMap=performance.now();
  activateMap(e);
 }
});
document.querySelector('#map-close').addEventListener('click',()=>{const button=document.querySelector('#map-close');window.__bazMapDiag.record({kind:'back-control-click-handler',tapSeq:__mapDiag.lastTapSeq,listenerSource:'game',disabled:button.disabled,ariaDisabled:button.getAttribute('aria-disabled'),pointerEvents:getComputedStyle(button).pointerEvents,selectedLevel:button.dataset.levelIndex});if(button.disabled)return;const selected=Number(button.dataset.levelIndex);if(!Number.isInteger(selected)||selected<0||selected>=LEVEL_COUNT)return;mapAdvancePending=false;window.__bazMapControllerActions=null;mapScreen.classList.add('hidden');startLevel(selected);});
function requestJump(){if(platformEditor)return;if(level>=24&&level<=27){return;}if(level>=8&&running&&!dead&&!won){jumpBuffer=.2;if(player.onGround){player.vy=-610;player.onGround=false;jumpBuffer=0;}}}
addEventListener('keydown',e=>{if(platformEditor){if(e.code==='Escape'){closePlatformEditor();e.preventDefault();return;}if(e.code==='ArrowLeft'||e.code==='ArrowRight'){camera=Math.max(0,Math.min(levels[level].length-VIEW_W,camera+(e.code==='ArrowLeft'?-420:420)));e.preventDefault();}return;}if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code))e.preventDefault();keyboardKeys[e.code]=true;keys[e.code]=true;if(level>=24&&level<=27&&(e.code==='ArrowUp'||e.code==='KeyW'))keys.KeyAimUp=true;if(!e.repeat&&['KeyF','KeyX'].includes(e.code))firePressed=true;if(!e.repeat&&['Space','ArrowUp','KeyW'].includes(e.code)){if(level>=24&&level<=27&&(e.code==='ArrowUp'||e.code==='KeyW')){/* Swim upward in World 7; do not trigger Boost. */}else if(level===22&&(e.code==='ArrowUp'||e.code==='KeyW')){/* Up is intentionally ignored in World 6.3. */}else if(level>=8)requestJump();else jumpBuffer=.2;}if(e.code==='KeyR')resetCurrent();if(e.code==='Escape')showMap()});
addEventListener('keyup',e=>{keyboardKeys[e.code]=false;keys[e.code]=!!gamepadKeys[e.code];if(level>=24&&level<=27&&(e.code==='ArrowUp'||e.code==='KeyW'))keys.KeyAimUp=false;});

const joystick=document.querySelector('#move-joystick'),stick=document.querySelector('#joystick-knob');let joystickPointer=null;function releaseJoystick(){joystickPointer=null;keys.ArrowLeft=keys.ArrowRight=keys.ArrowDown=keys.KeyAimUp=false;stick.style.setProperty('--stick-x','0px');stick.style.setProperty('--stick-y','0px');}function moveJoystick(e){if(e.pointerId!==joystickPointer)return;const r=joystick.getBoundingClientRect(),dx=(e.clientX-(r.left+r.width/2))/(r.width*.34),dy=(e.clientY-(r.top+r.height/2))/(r.height*.34);let x=Math.max(-1,Math.min(1,dx)),y=Math.max(-1,Math.min(1,dy));const deadZone=.24;if(Math.hypot(x,y)<deadZone){x=0;y=0;}const vertical=Math.abs(y)>.32&&Math.abs(y)>=Math.abs(x)*.8;const aimingUp=vertical&&y<0;const pressingDown=vertical&&y>0;keys.ArrowLeft=!vertical&&x<-.28;keys.ArrowRight=!vertical&&x>.28;keys.KeyAimUp=aimingUp;keys.ArrowDown=pressingDown;stick.style.setProperty('--stick-x',(x*r.width*.25)+'px');stick.style.setProperty('--stick-y',(y*r.height*.25)+'px');}joystick.addEventListener('pointerdown',e=>{e.preventDefault();joystickPointer=e.pointerId;joystick.setPointerCapture(e.pointerId);moveJoystick(e)});joystick.addEventListener('pointermove',moveJoystick);['pointerup','pointercancel','lostpointercapture'].forEach(type=>joystick.addEventListener(type,releaseJoystick));document.querySelectorAll('[data-key]').forEach(btn=>{const code=btn.dataset.key;btn.addEventListener('pointerdown',e=>{e.preventDefault();keys[code]=true;if(code==='KeyF'||code==='KeyX'){firePressed=true;fireButtonHeld=true;}if(code==='Space'){if(level>=8)requestJump();else jumpBuffer=.2;}btn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(type=>btn.addEventListener(type,()=>{keys[code]=false;if(code==='KeyF'||code==='KeyX')fireButtonHeld=false;}))});

document.querySelector('#loading').remove();
startLevel(0);running=false;shell.classList.add('phone-fullscreen');startScreen.classList.add('hidden');
const splashScreen=document.querySelector('#splash-screen');
let splashDismissed=false;
function dismissSplash(e){
 if(splashDismissed)return;
 if(e){e.preventDefault();e.stopPropagation();}
 splashDismissed=true;
 enterFullscreen();
 splashScreen.classList.add('hidden');
 mapWorld=firstIncompleteWorld();
 showMap(mapWorld,false);
}
let lastSplashTouch=0;
splashScreen.addEventListener('pointerup',e=>{
 if(e.pointerType==='touch'){
  lastSplashTouch=performance.now();
  dismissSplash(e);
 }
});
splashScreen.addEventListener('click',e=>{
 if(performance.now()-lastSplashTouch<700)return;
 dismissSplash(e);
});
splashScreen.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){dismissSplash(e);}});
requestAnimationFrame(frame);
})();