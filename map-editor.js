(() => {
'use strict';
const KEY='bazworld-overworld-coordinates-v2';
const MAP_W=1193,MAP_H=526;
const __mapEditorDiag=window.__bazMapDiag=window.__bazMapDiag||{tapSeq:0};
function markerDiagnostic(action,marker,reason){if(!marker)return;marker.dataset.mapDiagId=marker.dataset.mapDiagId||('editor-level-'+marker.dataset.mapIndex+'-'+Date.now());console.log('[BAZ MAP DIAG]',{kind:'map-editor-marker-'+action,listenerSource:'map-editor',markerId:marker.dataset.mapDiagId,levelIndex:marker.dataset.mapIndex,reason,disabled:!!marker.disabled,ariaDisabled:marker.getAttribute('aria-disabled'),pointerEvents:getComputedStyle(marker).pointerEvents,stack:new Error().stack});}
const defaults=[[217.50577706066562,405.86243386094367],[285.46684542944047,372.8521690839074],[359.9003866237785,399.3898131714591],[419.4472373564537,394.8590320214087],[490.6445273236729,422.691176543485],[560,387],[633.0391665154602,402.6261531454173],[698.4112220510701,424.6329568244871],[794.2039857899834,417.51311554695644],[865.4012757572027,439.51997848445774],[918,394],[826.5663795464741,365.7322981771611],[830.4498691675469,309.4206700280993],[904.8834399905595,292.59189771634226],[868.637556612996,233.69123906901623],[776.081014472527,269.2905343443167],[671.8740627261888,275.76315503380096],[609.0909607663947,251.81451181529755],[534.0101811781027,277.7049353148031],[473.8160920514735,272.52684468905886],[365.72562105538776,278.99943574932735],[296.47004627003054,288.06108693707586],[246.63194921871198,225.27686772774558],[342.4246833289507,195.5028836662358],[428.50869338650733,134.01317970603762],[468.6381256424927,104.23921045913568],[534,126],[605.8547391679504,135.9549748016476],[669.9323179156523,144.36934614291826],[735.3043734512622,155.3727776116689],[805.2071866305735,145.66387620665827],[870.5793014235325,137.2494752361719]];
const worldDefaults=[[244.04293638554708,480.9445849735489],[451.80963111294443,494.53704694056376],[952.1325834660622,477.70830425802245],[948.8963026102689,189.6775428232294],[677.0520291351695,326.24944233985633],[244.04293638554708,142.42756586191615],[369.6091106764606,71.22894568209948],[923.0064113080159,67.34538512009522]];
let saved=null,scene=null,markers=[],worldPins=[],stars=[],selected=null,drag=null,editing=false,controls=null;
try{saved=JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){}
function cloneDefaults(){return{levels:defaults.map(p=>p.slice()),worlds:worldDefaults.map(p=>p.slice())};}
function validPoint(p){return Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1]);}
function layout(){const d=cloneDefaults();if(saved&&Array.isArray(saved.levels))saved.levels.forEach((p,i)=>{if(i<32&&validPoint(p))d.levels[i]=[Math.max(0,Math.min(MAP_W,p[0])),Math.max(0,Math.min(MAP_H,p[1]))];});if(saved&&Array.isArray(saved.worlds))saved.worlds.forEach((p,i)=>{if(i<8&&validPoint(p))d.worlds[i]=[Math.max(0,Math.min(MAP_W,p[0])),Math.max(0,Math.min(MAP_H,p[1]))];});return d;}
let coords=layout();
function setPosition(el,p){el.style.left=(p[0]/MAP_W*100)+'%';el.style.top=(p[1]/MAP_H*100)+'%';if(el.classList?.contains('map-level-marker'))markerDiagnostic('positioned',el,'setPosition called from '+(new Error().stack.split('\n')[2]||'unknown'));}
function pointFromEvent(e){const r=scene.getBoundingClientRect();return[Math.max(0,Math.min(MAP_W,(e.clientX-r.left)/r.width*MAP_W)),Math.max(0,Math.min(MAP_H,(e.clientY-r.top)/r.height*MAP_H))];}
function ensureControls(){
 if(controls)return;
 controls=document.createElement('div');controls.className='map-editor-controls';
 controls.innerHTML='<button type="button" id="map-edit-toggle">EDIT MAP</button><label>X <input id="map-edit-x" type="number" min="0" max="1193" step="1"></label><label>Y <input id="map-edit-y" type="number" min="0" max="526" step="1"></label><button type="button" id="map-edit-save">SAVE</button><button type="button" id="map-edit-export">EXPORT COORDINATES</button><span class="map-editor-status" id="map-edit-status">Map positions are unchanged. Select EDIT MAP to move world and level pins.</span>';
 const panel=document.querySelector('#map-screen .map-panel');const close=document.querySelector('#map-close');panel.insertBefore(controls,close);
 controls.querySelector('#map-edit-toggle').addEventListener('click',toggle);
 controls.querySelector('#map-edit-save').addEventListener('click',save);
 controls.querySelector('#map-edit-export').addEventListener('click',exportData);
 controls.querySelector('#map-edit-x').addEventListener('change',()=>numericMove(0));
 controls.querySelector('#map-edit-y').addEventListener('change',()=>numericMove(1));
}
function status(s){const el=controls?.querySelector('#map-edit-status');if(el)el.textContent=s;}
function decorate(detail){
 scene=detail.scene;markers=Array.from(scene.querySelectorAll('.map-level-marker'));console.log('[BAZ MAP DIAG]',{kind:'map-editor-rerender',listenerSource:'map-editor',markerCount:markers.length,reason:'decorate(bazworld-map-rendered or existingScene)',stack:new Error().stack});markers.forEach((m,i)=>{m.dataset.mapIndex=String(i);markerDiagnostic('modified',m,'decorate: assign map index, clear marker text, set aria-label, save disabled state and position');m.textContent='';m.setAttribute('aria-label','Level marker '+(i+1));m.dataset.mapDisabled=String(m.disabled);setPosition(m,coords.levels[i]);});
 scene.querySelectorAll('.map-completion-star,.map-ready-ring').forEach(s=>s.remove());
 stars=[];markers.forEach((m,i)=>{
  if(m.classList.contains('completed')){
   const star=document.createElement('span');star.className='map-completion-star';star.textContent='★';star.setAttribute('aria-label','Level '+(i+1)+' completed');setPosition(star,coords.levels[i]);scene.appendChild(star);stars[i]=star;
  }else if(m.classList.contains('current')){
   const ring=document.createElement('span');ring.className='map-ready-ring';ring.setAttribute('aria-label','Level '+(i+1)+' ready to play');setPosition(ring,coords.levels[i]);scene.appendChild(ring);
  }
 });
 worldPins.forEach(p=>p.remove());worldPins=[];
 coords.worlds.forEach((p,i)=>{const pin=document.createElement('button');pin.type='button';pin.className='map-world-marker';pin.textContent='WORLD '+(i+1);pin.dataset.worldIndex=String(i);pin.setAttribute('aria-label','World '+(i+1)+' map coordinate');setPosition(pin,p);pin.addEventListener('pointerdown',startDrag);pin.addEventListener('click',()=>select({type:'world',index:i,el:pin}));scene.appendChild(pin);worldPins.push(pin);});
 markers.forEach(m=>{markerDiagnostic('rebound',m,'decorate: add map-editor pointerdown and click listeners');m.addEventListener('pointerdown',startDrag);m.addEventListener('click',()=>{console.log('[BAZ MAP DIAG]',{kind:'map-editor-marker-click-handler',tapSeq:__mapEditorDiag.lastTapSeq??__mapEditorDiag.tapSeq,listenerSource:'map-editor',markerId:m.dataset.mapDiagId,levelIndex:m.dataset.mapIndex,editing,disabled:m.disabled,ariaDisabled:m.getAttribute('aria-disabled'),pointerEvents:getComputedStyle(m).pointerEvents});if(editing)select({type:'level',index:Number(m.dataset.mapIndex),el:m});});});
 applyMode();
}
function select(item){if(!editing)return;if(selected?.el)selected.el.classList.remove('map-editor-selected');selected=item;item.el.classList.add('map-editor-selected');const p=item.type==='level'?coords.levels[item.index]:coords.worlds[item.index];controls.querySelector('#map-edit-x').value=Math.round(p[0]);controls.querySelector('#map-edit-y').value=Math.round(p[1]);status((item.type==='world'?'World '+(item.index+1):'Level '+(item.index+1))+' selected · drag the pin or edit X/Y.');}
function startDrag(e){if(!editing)return;e.preventDefault();const el=e.currentTarget,type=el.classList.contains('map-world-marker')?'world':'level',index=Number(type==='world'?el.dataset.worldIndex:el.dataset.mapIndex);select({type,index,el});drag={pointerId:e.pointerId};el.setPointerCapture?.(e.pointerId);}
scene?.addEventListener('pointermove',()=>{});
function moveDrag(e){if(!editing||!drag||drag.pointerId!==e.pointerId||!selected)return;const p=pointFromEvent(e),arr=selected.type==='level'?coords.levels:coords.worlds;arr[selected.index]=p;setPosition(selected.el,p);if(selected.type==='level'&&stars[selected.index])setPosition(stars[selected.index],p);controls.querySelector('#map-edit-x').value=Math.round(p[0]);controls.querySelector('#map-edit-y').value=Math.round(p[1]);}
function endDrag(e){if(drag&&drag.pointerId===e.pointerId)drag=null;}
function numericMove(axis){if(!editing||!selected)return;const input=controls.querySelector(axis===0?'#map-edit-x':'#map-edit-y'),p=selected.type==='level'?coords.levels[selected.index]:coords.worlds[selected.index];p[axis]=Math.max(0,Math.min(axis===0?MAP_W:MAP_H,Number(input.value)||0));setPosition(selected.el,p);if(selected.type==='level'&&stars[selected.index])setPosition(stars[selected.index],p);status('Coordinate updated. Press SAVE to keep it.');}
function applyMode(){if(!scene)return;scene.classList.toggle('map-editing',editing);worldPins.forEach(p=>{p.hidden=!editing;});markers.forEach(m=>{const oldState={disabled:m.disabled,pointerEvents:m.style.pointerEvents,hidden:m.hidden};m.hidden=false;m.disabled=editing?false:m.dataset.mapDisabled==='true';m.style.pointerEvents=m.disabled?'none':'auto';if(oldState.disabled!==m.disabled||oldState.pointerEvents!==m.style.pointerEvents||oldState.hidden!==m.hidden)markerDiagnostic('modified',m,'applyMode: editor mode changed disabled/pointer-events/hidden state');});const b=controls?.querySelector('#map-edit-toggle');if(b){b.textContent=editing?'DONE EDITING':'EDIT MAP';b.classList.toggle('active',editing);}if(!editing&&selected?.el)selected.el.classList.remove('map-editor-selected');if(!editing){selected=null;drag=null;}}
function toggle(){editing=!editing;window.__bazMapEditing=editing;applyMode();status(editing?'Drag any level marker or WORLD pin. Use X/Y for exact coordinates.':'Map editing closed. Save before leaving if you changed positions.');}
function save(){try{localStorage.setItem(KEY,JSON.stringify(coords));saved=JSON.parse(JSON.stringify(coords));status('Saved all 40 map positions in this browser.');}catch(e){status('Could not save map coordinates in browser storage.');}}
function exportData(){const text=JSON.stringify({mapWidth:MAP_W,mapHeight:MAP_H,worlds:coords.worlds,levels:coords.levels},null,2);const area=document.createElement('textarea');area.value=text;area.style.cssText='width:100%;min-height:160px;margin-top:6px;font:11px monospace';controls.appendChild(area);area.focus();area.select();status('Coordinates exported below. Copy the JSON to make these positions part of the game source.');}
window.addEventListener('bazworld-map-rendered',e=>{decorate(e.detail);});
const existingScene=document.querySelector('#level-grid .map-grand-scene');
if(existingScene){const points=Array.from(existingScene.querySelectorAll('.map-level-marker')).map(m=>[parseFloat(m.style.left)*MAP_W/100,parseFloat(m.style.top)*MAP_H/100]);decorate({scene:existingScene,markerPoints:points});}
window.addEventListener('pointermove',moveDrag);window.addEventListener('pointerup',endDrag);window.addEventListener('pointercancel',endDrag);
})();