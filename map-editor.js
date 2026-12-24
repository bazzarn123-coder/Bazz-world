(() => {
'use strict';
const KEY='bazworld-overworld-coordinates-v1';
const MAP_W=1193,MAP_H=526;
const defaults=[[235,434],[314,435],[378,397],[400,349],[492,416],[560,387],[575,450],[652,419],[826,400],[840,362],[918,394],[965,350],[812,266],[879,253],[899,221],[968,261],[525,266],[594,300],[614,221],[680,257],[204,250],[281,296],[324,195],[345,214],[402,170],[464,120],[534,126],[582,151],[684,161],[731,131],[808,181],[782,201]];
let saved=null,scene=null,markers=[],worldPins=[],selected=null,drag=null,editing=false,controls=null;
try{saved=JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){}
function cloneDefaults(){return{levels:defaults.map(p=>p.slice()),worlds:Array.from({length:8},(_,w)=>{const group=defaults.slice(w*4,w*4+4);return[Math.round(group.reduce((s,p)=>s+p[0],0)/4),Math.round(group.reduce((s,p)=>s+p[1],0)/4)];})};}
function validPoint(p){return Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1]);}
function layout(){const d=cloneDefaults();if(saved&&Array.isArray(saved.levels))saved.levels.forEach((p,i)=>{if(i<32&&validPoint(p))d.levels[i]=[Math.max(0,Math.min(MAP_W,p[0])),Math.max(0,Math.min(MAP_H,p[1]))];});if(saved&&Array.isArray(saved.worlds))saved.worlds.forEach((p,i)=>{if(i<8&&validPoint(p))d.worlds[i]=[Math.max(0,Math.min(MAP_W,p[0])),Math.max(0,Math.min(MAP_H,p[1]))];});return d;}
let coords=layout();
function setPosition(el,p){el.style.left=(p[0]/MAP_W*100)+'%';el.style.top=(p[1]/MAP_H*100)+'%';}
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
 scene=detail.scene;markers=Array.from(scene.querySelectorAll('.map-level-marker'));markers.forEach((m,i)=>{m.dataset.mapIndex=String(i);m.textContent=String(i+1);m.setAttribute('aria-label','Level marker '+(i+1));setPosition(m,coords.levels[i]);});
 worldPins.forEach(p=>p.remove());worldPins=[];
 coords.worlds.forEach((p,i)=>{const pin=document.createElement('button');pin.type='button';pin.className='map-world-marker';pin.textContent='WORLD '+(i+1);pin.dataset.worldIndex=String(i);pin.setAttribute('aria-label','World '+(i+1)+' map coordinate');setPosition(pin,p);pin.addEventListener('pointerdown',startDrag);pin.addEventListener('click',()=>select({type:'world',index:i,el:pin}));scene.appendChild(pin);worldPins.push(pin);});
 markers.forEach(m=>{m.addEventListener('pointerdown',startDrag);m.addEventListener('click',()=>{if(editing)select({type:'level',index:Number(m.dataset.mapIndex),el:m});});});
 applyMode();
}
function select(item){if(!editing)return;if(selected?.el)selected.el.classList.remove('map-editor-selected');selected=item;item.el.classList.add('map-editor-selected');const p=item.type==='level'?coords.levels[item.index]:coords.worlds[item.index];controls.querySelector('#map-edit-x').value=Math.round(p[0]);controls.querySelector('#map-edit-y').value=Math.round(p[1]);status((item.type==='world'?'World '+(item.index+1):'Level '+(item.index+1))+' selected · drag the pin or edit X/Y.');}
function startDrag(e){if(!editing)return;e.preventDefault();const el=e.currentTarget,type=el.classList.contains('map-world-marker')?'world':'level',index=Number(type==='world'?el.dataset.worldIndex:el.dataset.mapIndex);select({type,index,el});drag={pointerId:e.pointerId};el.setPointerCapture?.(e.pointerId);}
scene?.addEventListener('pointermove',()=>{});
function moveDrag(e){if(!editing||!drag||drag.pointerId!==e.pointerId||!selected)return;const p=pointFromEvent(e),arr=selected.type==='level'?coords.levels:coords.worlds;arr[selected.index]=p;setPosition(selected.el,p);controls.querySelector('#map-edit-x').value=Math.round(p[0]);controls.querySelector('#map-edit-y').value=Math.round(p[1]);}
function endDrag(e){if(drag&&drag.pointerId===e.pointerId)drag=null;}
function numericMove(axis){if(!editing||!selected)return;const input=controls.querySelector(axis===0?'#map-edit-x':'#map-edit-y'),p=selected.type==='level'?coords.levels[selected.index]:coords.worlds[selected.index];p[axis]=Math.max(0,Math.min(axis===0?MAP_W:MAP_H,Number(input.value)||0));setPosition(selected.el,p);status('Coordinate updated. Press SAVE to keep it.');}
function applyMode(){if(!scene)return;scene.classList.toggle('map-editing',editing);worldPins.forEach(p=>p.hidden=!editing);markers.forEach(m=>{m.style.pointerEvents=editing?'auto':'';m.disabled=editing?false:!m.classList.contains('completed');});const b=controls?.querySelector('#map-edit-toggle');if(b){b.textContent=editing?'DONE EDITING':'EDIT MAP';b.classList.toggle('active',editing);}if(!editing&&selected?.el)selected.el.classList.remove('map-editor-selected');if(!editing){selected=null;drag=null;}}
function toggle(){editing=!editing;window.__bazMapEditing=editing;applyMode();status(editing?'Drag any level marker or WORLD pin. Use X/Y for exact coordinates.':'Map editing closed. Save before leaving if you changed positions.');}
function save(){try{localStorage.setItem(KEY,JSON.stringify(coords));saved=JSON.parse(JSON.stringify(coords));status('Saved all 40 map positions in this browser.');}catch(e){status('Could not save map coordinates in browser storage.');}}
function exportData(){const text=JSON.stringify({mapWidth:MAP_W,mapHeight:MAP_H,worlds:coords.worlds,levels:coords.levels},null,2);const area=document.createElement('textarea');area.value=text;area.style.cssText='width:100%;min-height:160px;margin-top:6px;font:11px monospace';controls.appendChild(area);area.focus();area.select();status('Coordinates exported below. Copy the JSON to make these positions part of the game source.');}
window.addEventListener('bazworld-map-rendered',e=>{ensureControls();decorate(e.detail);});
const existingScene=document.querySelector('#level-grid .map-grand-scene');
if(existingScene){ensureControls();const points=Array.from(existingScene.querySelectorAll('.map-level-marker')).map(m=>[parseFloat(m.style.left)*MAP_W/100,parseFloat(m.style.top)*MAP_H/100]);decorate({scene:existingScene,markerPoints:points});}
window.addEventListener('pointermove',moveDrag);window.addEventListener('pointerup',endDrag);window.addEventListener('pointercancel',endDrag);
})();