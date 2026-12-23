/* Independent invisible-boundary editor. Boundaries hide Baz inside their area and never affect physics. */
(function(){
 const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
 const toolbar=document.querySelector('#boundary-toolbar'),status=document.querySelector('#boundary-status');
 const exportArea=document.querySelector('#boundary-export-data'),showTools=document.querySelector('#boundary-show-tools');
 let active=false,selected=-1,drag=null,levelIndex=0,items=[],counter=0;
 const keyFor=i=>'bazworld-invisible-boundary-layout-v1-'+i;
 function loadLevel(i){
  levelIndex=i;selected=-1;drag=null;items=[];counter=0;
  try{
   const saved=JSON.parse(localStorage.getItem(keyFor(i))||'null');
   if(saved&&Array.isArray(saved.items)){
    items=saved.items.filter(v=>v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&Number.isFinite(v.w)&&Number.isFinite(v.h)).map(v=>({...v}));
    if(i===16&&items.length===1&&items[0].id==='boundary-1'&&items[0].x===3135&&items[0].y===286&&items[0].w===219&&items[0].h===158){
     items[0]={id:'boundary-1',x:3141,y:332,w:218,h:99};
     try{localStorage.setItem(keyFor(i),JSON.stringify({version:1,items}));}catch(e){}
    }
   }else if(i===16){
    items=[{id:'boundary-1',x:3141,y:332,w:218,h:99}];
   }else if(i===18){
    items=[{id:'boundary-1',x:3130,y:312,w:231,h:143}];
   }else if(i===30){
    items=[{id:'boundary-1',x:4107,y:148,w:170,h:293}];
   }
  }catch(e){
   items=i===16?[{id:'boundary-1',x:3141,y:332,w:218,h:99}]:i===18?[{id:'boundary-1',x:3130,y:312,w:231,h:143}]:i===30?[{id:'boundary-1',x:4107,y:148,w:170,h:293}]:[];
  }
  counter=items.length;
 }
 function open(){active=true;selected=-1;drag=null;toolbar.classList.remove('hidden');showTools.classList.add('hidden');canvas.classList.add('editor-active');document.querySelector('.touch-controls').classList.add('hidden');status.textContent='Add a boundary, then drag it or its corner handle. Baz disappears inside each boundary during play.';}
 function close(){active=false;drag=null;toolbar.classList.add('hidden');showTools.classList.add('hidden');canvas.classList.remove('editor-active');document.querySelector('.touch-controls').classList.remove('hidden');window.__bazResumeGame?.();}
 function point(e){return window.__bazEditorWorldPoint(e);}
 function add(){const x=Math.max(0,window.__bazCameraX()+390),y=Math.max(0,window.__bazPlayerY()-45);items.push({id:'boundary-'+(++counter),x,y,w:160,h:110});selected=items.length-1;status.textContent='Boundary added · drag to position; use the corner handle to resize.';}
 function hidesPlayer(p){if(!p)return false;const px=p.x,py=p.y,pw=p.w||0,ph=p.h||0;return items.some(b=>px<b.x+b.w&&px+pw>b.x&&py<b.y+b.h&&py+ph>b.y);}
 function draw(camera){if(active){items.forEach((b,i)=>{const x=b.x-camera;ctx.save();ctx.strokeStyle=i===selected?'#ffdf55':'#ff69a8';ctx.lineWidth=2;ctx.setLineDash([8,5]);ctx.strokeRect(x,b.y,b.w,b.h);ctx.setLineDash([]);ctx.fillStyle='#ff69a8';ctx.fillRect(x+b.w-7,b.y+b.h-7,14,14);ctx.fillStyle='#fff';ctx.font='bold 12px sans-serif';ctx.fillText('HIDE '+(i+1),x+5,b.y+15);ctx.restore();});}}
 canvas.addEventListener('pointerdown',e=>{if(!active)return;e.preventDefault();const q=point(e);let hit=-1,mode='move';for(let i=items.length-1;i>=0;i--){const b=items[i];if(Math.hypot(q.x-(b.x+b.w),q.y-(b.y+b.h))<22){hit=i;mode='resize';break;}if(q.x>=b.x&&q.x<=b.x+b.w&&q.y>=b.y&&q.y<=b.y+b.h){hit=i;break;}}if(hit<0){selected=-1;status.textContent='Select a boundary or use ADD BOUNDARY.';return;}selected=hit;const b=items[hit];drag={pointerId:e.pointerId,mode,sx:q.x,sy:q.y,original:{x:b.x,y:b.y,w:b.w,h:b.h}};canvas.setPointerCapture(e.pointerId);status.textContent='Boundary '+(hit+1)+' selected.';});
 canvas.addEventListener('pointermove',e=>{if(!active||!drag||drag.pointerId!==e.pointerId)return;const q=point(e),d=drag,b=items[selected],dx=q.x-d.sx,dy=q.y-d.sy;if(!b)return;if(d.mode==='resize'){b.w=Math.max(24,d.original.w+dx);b.h=Math.max(24,d.original.h+dy);}else{b.x=Math.max(0,d.original.x+dx);b.y=Math.max(0,d.original.y+dy);}});
 ['pointerup','pointercancel','lostpointercapture'].forEach(t=>canvas.addEventListener(t,e=>{if(drag&&drag.pointerId===e.pointerId)drag=null;}));
 document.querySelector('#boundary-add').addEventListener('click',add);
 document.querySelector('#boundary-delete').addEventListener('click',()=>{if(selected<0||!items[selected]){status.textContent='Select a boundary to delete.';return;}items.splice(selected,1);selected=-1;status.textContent='Selected boundary deleted.';});
 document.querySelector('#boundary-save').addEventListener('click',()=>{try{localStorage.setItem(keyFor(levelIndex),JSON.stringify({version:1,items}));status.textContent='Boundary layout saved on this device · Level '+(levelIndex+1);}catch(e){status.textContent='Could not save the boundary layout.';}});
 document.querySelector('#boundary-export').addEventListener('click',()=>{exportArea.value=JSON.stringify({level:levelIndex+1,boundaries:items.map(b=>({id:b.id,x:Math.round(b.x),y:Math.round(b.y),width:Math.round(b.w),height:Math.round(b.h)}))},null,2);exportArea.classList.remove('hidden');status.textContent='Boundary data exported below.';});
 document.querySelector('#boundary-reset').addEventListener('click',()=>{localStorage.removeItem(keyFor(levelIndex));items=[];selected=-1;counter=0;exportArea.classList.add('hidden');status.textContent='Saved boundaries cleared for this level.';});
 document.querySelector('#boundary-done').addEventListener('click',()=>{try{localStorage.setItem(keyFor(levelIndex),JSON.stringify({version:1,items}));close();}catch(e){status.textContent='Could not save the boundary layout. Please use SAVE LAYOUT and try again.';}});
 document.querySelector('#boundary-hide').addEventListener('click',()=>{toolbar.classList.add('hidden');showTools.classList.remove('hidden');});
 showTools.addEventListener('click',()=>{toolbar.classList.remove('hidden');showTools.classList.add('hidden');});
 window.BazInvisibleBoundaryEditor={open,close,draw,loadLevel,hidesPlayer,get active(){return active;}};
})();