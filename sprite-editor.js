/* Existing enemy-sprite editor: move, copy, paste and delete sprites per level. */
(function(){
 const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
 const toolbar=document.querySelector('#sprite-toolbar'),status=document.querySelector('#sprite-status'),showTools=document.querySelector('#sprite-show-tools');
 let active=false,levelIndex=0,selected=null,drag=null,clipboard=null;
 const keyFor=i=>'bazworld-sprite-layout-v1-'+i;
 const excluded=new Set(['world3Boss','bossWasp','frostBoss','w5FinalBoar','world7CrabBoss','world8RatBoss']);
 const all=()=>window.__bazSpriteTargets?.()||[];
 const add=e=>{if(window.__bazAddSpriteTarget)window.__bazAddSpriteTarget(e);else all().push(e);};
 const editable=()=>all().filter(e=>e&&typeof e.type==='string'&&!excluded.has(e.type)&&Number.isFinite(e.x)&&Number.isFinite(e.y));
 function box(e){
  // Match the artwork bounds; enemy types use different sprite anchors.
  const bounds={
   wasp:[-48,-48,96,96],w6Wasp:[-30,-30,60,60],
   w5Crow:[-64,-46,128,92],world8Raven:[-66,-58,132,116],world8Squirrel:[-50,-50,100,100],
   w4Bat:[-42,-38,84,76],snowOwl:[-88,-68,176,136],
   hedgehog:[-48,-82,96,92],coyote:[-76,-152,152,158],
   cactus:[-82,-194,164,198],penguin:[-42,-166,84,170],
   w5Boar:[-70,-126,140,130],w4Badger:[-64,-78,128,116],
   w4RockFloor:[-74,-118,148,122],w4RockPlatform:[-74,-118,148,122],
   snowmanWalker:[-58,-120,116,126],snowmanThrower:[-58,-120,116,126],
   world84PatrolRat:[-62,-92,124,98],w3Scorpion:[-54,-88,108,94],
   w5FinalBoar:[-132,-236,264,240],world7CrabBoss:[-180,-220,360,230],
   world8RatBoss:[-205,-235,410,255]
  };
  let b=bounds[e.type];
  if(e.type==='w6Crow'){const s=e.size||70;b=[-s*.62,-s*.52,s*1.24,s*1.04];}
  if(e.type==='w6BridgeCrow')b=[-70,-52,140,104];
  if(e.type==='world7Fish'){const s=e.size||58;b=[-(e.species==='shark'?s*3.5:s*1.6),-s*2.2,(e.species==='shark'?s*7:s*3.2),s*4.4];}
  if(!b)b=[-68,-112,136,120];
  return{x:e.x+b[0],y:e.y+b[1],w:b[2],h:b[3]};
 }
 function open(){active=true;toolbar.classList.remove('hidden');showTools.classList.add('hidden');canvas.classList.add('editor-active');document.querySelector('.touch-controls').classList.add('hidden');status.textContent='Tap an enemy sprite to select it, then drag to move. Use COPY and PASTE to duplicate it.';}
 function close(){active=false;drag=null;toolbar.classList.add('hidden');showTools.classList.add('hidden');canvas.classList.remove('editor-active');document.querySelector('.touch-controls').classList.remove('hidden');window.__bazResumeGame?.();}
 function point(e){return window.__bazEditorWorldPoint(e);}
 function draw(camera){if(!active||!selected)return;const b=box(selected);ctx.save();ctx.strokeStyle='#fff06a';ctx.lineWidth=3;ctx.setLineDash([7,4]);ctx.strokeRect(b.x-camera,b.y,b.w,b.h);ctx.setLineDash([]);ctx.fillStyle='#fff06a';ctx.fillRect(b.x-camera+b.w-6,b.y+b.h-6,12,12);ctx.restore();}
 function loadLevel(i){levelIndex=i;selected=null;drag=null;clipboard=null;try{const saved=JSON.parse(localStorage.getItem(keyFor(i))||'null');if(!saved||saved.version!==1)return;const list=all();(saved.items||[]).forEach(v=>{if(!v||!Number.isInteger(v.index)||!list[v.index])return;const e=list[v.index];if(Number.isFinite(v.x))e.x=v.x;if(Number.isFinite(v.y))e.y=v.y;if(e.type==='w6Crow'&&Number.isFinite(v.y))e.baseY=v.y;if(e.type==='w6BridgeCrow'&&Number.isFinite(v.y))e.surfaceY=v.y-22;if(Number.isFinite(v.editorHitboxOffsetY))e.editorHitboxOffsetY=v.editorHitboxOffsetY;if(typeof v.alive==='boolean')e.alive=v.alive;if(Number.isFinite(v.baseY))e.baseY=v.baseY;if(Number.isFinite(v.min))e.min=v.min;if(Number.isFinite(v.max))e.max=v.max;if(Number.isFinite(v.minX))e.minX=v.minX;if(Number.isFinite(v.maxX))e.maxX=v.maxX;});(saved.copies||[]).forEach(v=>{if(v&&typeof v.type==='string'&&Number.isFinite(v.x)&&Number.isFinite(v.y))add({...v,editorClone:true});});}catch(e){}}
 function save(){const list=all();const items=list.map((e,index)=>({e,index})).filter(v=>v.e&&!v.e.editorClone).map(({e,index})=>({index,x:e.x,y:e.y,editorHitboxOffsetY:e.editorHitboxOffsetY||0,alive:e.alive,baseY:e.baseY,min:e.min,max:e.max,minX:e.minX,maxX:e.maxX}));const copies=list.filter(e=>e&&e.editorClone).map(e=>JSON.parse(JSON.stringify(e)));try{localStorage.setItem(keyFor(levelIndex),JSON.stringify({version:1,items,copies}));status.textContent='Sprite layout saved on this device · Level '+(levelIndex+1);}catch(e){status.textContent='Could not save this sprite layout.';}}
 function moveTo(e,x,y){const dx=x-e.x,dy=y-e.y;e.x=x;e.y=y;e.editorHitboxOffsetY=(e.editorHitboxOffsetY||0)+dy;if(Number.isFinite(e.baseY))e.baseY+=dy;if(e.type==='w6BridgeCrow'){e.surfaceY+=dy;e.y=e.surfaceY+22;if(Number.isFinite(e.minX))e.minX+=dx;if(Number.isFinite(e.maxX))e.maxX+=dx;}if(Number.isFinite(e.min))e.min+=dx;if(Number.isFinite(e.max))e.max+=dx;if(Number.isFinite(e.minX))e.minX+=dx;if(Number.isFinite(e.maxX))e.maxX+=dx;}
 canvas.addEventListener('pointerdown',e=>{if(!active)return;e.preventDefault();const q=point(e),list=editable();let hit=null;for(let i=list.length-1;i>=0;i--){const b=box(list[i]);if(q.x>=b.x&&q.x<=b.x+b.w&&q.y>=b.y&&q.y<=b.y+b.h){hit=list[i];break;}}canvas.setPointerCapture(e.pointerId);if(!hit){selected=null;const r=canvas.getBoundingClientRect();drag={pan:true,pointerId:e.pointerId,startClientX:e.clientX,startClientY:e.clientY,startCameraX:window.__bazCameraX?.()||0,startCameraY:window.__bazCameraY?.()||0,...window.__bazEditorPanScale(r)};status.textContent='Drag the screen to scroll around the level. Sprites will not move.';return;}selected=hit;drag={pointerId:e.pointerId,x:q.x,y:q.y,startX:hit.x,startY:hit.y};status.textContent='Selected '+hit.type+' · drag to move.';});
 canvas.addEventListener('pointermove',e=>{if(!active||!drag||drag.pointerId!==e.pointerId)return;if(drag.pan){window.__bazSetEditorCamera?.(drag.startCameraX-(e.clientX-drag.startClientX)*drag.scaleX,drag.startCameraY-(e.clientY-drag.startClientY)*drag.scaleY);return;}const q=point(e);moveTo(selected,drag.startX+q.x-drag.x,drag.startY+q.y-drag.y);});
 ['pointerup','pointercancel','lostpointercapture'].forEach(t=>canvas.addEventListener(t,e=>{if(drag&&drag.pointerId===e.pointerId)drag=null;}));
 document.querySelector('#sprite-copy').addEventListener('click',()=>{if(!selected){status.textContent='Select a sprite first.';return;}clipboard=JSON.parse(JSON.stringify(selected));status.textContent='Sprite copied. Tap PASTE to place a duplicate.';});
 document.querySelector('#sprite-paste').addEventListener('click',()=>{if(!clipboard){status.textContent='Copy a sprite first.';return;}const copy={...JSON.parse(JSON.stringify(clipboard)),x:clipboard.x+70,y:clipboard.y+25,editorClone:true,alive:true};add(copy);selected=copy;status.textContent='Sprite pasted · drag it into position.';});
 document.querySelector('#sprite-delete').addEventListener('click',()=>{if(!selected){status.textContent='Select a sprite first.';return;}selected.alive=false;selected=null;status.textContent='Sprite deleted.';});
 document.querySelector('#sprite-save').addEventListener('click',save);
 function exportLayout(){
  save();
  const list=all();
  const items=list.map((e,index)=>({e,index})).filter(v=>v.e&&!v.e.editorClone).map(({e,index})=>({index,x:e.x,y:e.y,editorHitboxOffsetY:e.editorHitboxOffsetY||0,alive:e.alive,baseY:e.baseY,min:e.min,max:e.max,minX:e.minX,maxX:e.maxX}));
  const copies=list.filter(e=>e&&e.editorClone).map(e=>JSON.parse(JSON.stringify(e)));
  const data=JSON.stringify({format:'BAZWORLD sprite layout',version:1,level:levelIndex+1,items,copies},null,2);
  const area=document.querySelector('#sprite-export-data');
  area.value=data;area.classList.remove('hidden');area.focus();area.select();
  try{navigator.clipboard?.writeText(data);}catch(e){}
  try{const blob=new Blob([data],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='bazworld-sprite-layout-level-'+(levelIndex+1)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Exported Level '+(levelIndex+1)+' sprite layout. Send the downloaded JSON file or copy the text below.';}catch(e){status.textContent='Export text is ready below. Press and hold it to copy.';}
 }
 const exportButton=document.createElement('button');exportButton.type='button';exportButton.textContent='EXPORT';exportButton.addEventListener('click',exportLayout);
 document.querySelector('#sprite-save').insertAdjacentElement('afterend',exportButton);
 const exportArea=document.createElement('textarea');exportArea.id='sprite-export-data';exportArea.className='hidden';exportArea.readOnly=true;exportArea.rows=5;exportArea.setAttribute('aria-label','Exported sprite layout data');toolbar.appendChild(exportArea);

 document.querySelector('#sprite-reset').addEventListener('click',()=>{localStorage.removeItem(keyFor(levelIndex));window.__bazSpriteRestartLevel?.();selected=null;clipboard=null;window.__bazPauseGame?.();status.textContent='Saved sprite changes cleared for this level.';});
 document.querySelector('#sprite-done').addEventListener('click',()=>{save();close();});
 document.querySelector('#sprite-hide').addEventListener('click',()=>{toolbar.classList.add('hidden');showTools.classList.remove('hidden');});
 showTools.addEventListener('click',()=>{toolbar.classList.remove('hidden');showTools.classList.add('hidden');});
 window.BazSpriteEditor={open,close,draw,loadLevel,get active(){return active;}};
})();