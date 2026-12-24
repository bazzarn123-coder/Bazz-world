/* Independent foreground-image editor. Its data and controls are separate from the platform editor. */
(function(){
 const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
 const toolbar=document.querySelector('#foreground-toolbar'),status=document.querySelector('#foreground-status');
 const exportArea=document.querySelector('#foreground-export-data');
 const showTools=document.querySelector('#foreground-show-tools');
 let active=false,selected=-1,drag=null,levelIndex=0,items=[],counter=0,repositoryPicker=null,repositoryImages=null;
 const images=new Map();
 const keyFor=i=>i===24?'bazworld-foreground-layout-v1-level25-seaweed-export1':'bazworld-foreground-layout-v1-'+i;
 function loadImage(item){let img=images.get(item.id);if(!img){img=new Image();img.onload=()=>{if(item.fitHeight){item.h=item.fitHeight;item.w=item.h*img.naturalWidth/img.naturalHeight;item.y=(item.baseY||468)-item.h;}};img.src=item.src;images.set(item.id,img);}else if(img.complete&&img.naturalWidth&&item.fitHeight){item.h=item.fitHeight;item.w=item.h*img.naturalWidth/img.naturalHeight;item.y=(item.baseY||468)-item.h;}return img;}
 function loadLevel(i){levelIndex=i;selected=-1;drag=null;items=[];counter=0;if(i===24){items=[{id:'world7-seaweed-24-1',name:'Seaweed',x:2250,y:278,w:122,h:190,src:'./seaweed.png?v=20261224-seaweed-visible1'},{id:'world7-seaweed-24-2',name:'Seaweed',x:4450,y:303,w:106,h:165,src:'./seaweed.png?v=20261224-seaweed-visible1'},{id:'fg-1',name:'seaweed.png',x:91,y:119,w:320,h:498,src:'https://raw.githubusercontent.com/bazzarn123-coder/Bazz-world/main/seaweed.png?v=183ea653a4b1'},{id:'fg-2',name:'seaweed.png',x:1718,y:112,w:320,h:498,src:'https://raw.githubusercontent.com/bazzarn123-coder/Bazz-world/main/seaweed.png?v=183ea653a4b1'},{id:'fg-3',name:'seaweed.png',x:3046,y:145,w:320,h:498,src:'https://raw.githubusercontent.com/bazzarn123-coder/Bazz-world/main/seaweed.png?v=183ea653a4b1'}];}else if(i>=25&&i<=27){const placements=[{x:360,height:150},{x:2250,height:190},{x:4450,height:165}];items=placements.map((p,n)=>({id:'world7-seaweed-'+i+'-'+n,name:'Seaweed',x:p.x,y:468-p.height,baseY:468,w:80,h:p.height,fitHeight:p.height,src:'./seaweed.png?v=20261224-seaweed-visible1'}));}try{const saved=JSON.parse(localStorage.getItem(keyFor(i))||'null');if(saved&&Array.isArray(saved.items)){const custom=saved.items.filter(v=>v&&typeof v.src==='string').map(v=>({...v}));items.push(...custom);counter=custom.length;custom.forEach(loadImage);}}catch(e){}items.forEach(loadImage);}
 function open(){active=true;selected=-1;drag=null;toolbar.classList.remove('hidden');showTools.classList.add('hidden');canvas.classList.add('editor-active');document.querySelector('.touch-controls').classList.add('hidden');status.textContent='Add a foreground image, then drag it or its corner handles. Images render in front of Baz.';}
 function close(){active=false;drag=null;toolbar.classList.add('hidden');showTools.classList.add('hidden');canvas.classList.remove('editor-active');document.querySelector('.touch-controls').classList.remove('hidden');window.__bazResumeGame?.();}
 function worldPoint(e){const r=canvas.getBoundingClientRect(),sx=(e.clientX-r.left)*960/r.width,sy=(e.clientY-r.top)*540/r.height;return{x:(sx-480)/1+480+window.__bazCameraX(),y:sy+window.__bazCameraY()};}
 function addImage(src,name){const img=new Image();img.onload=()=>{const w=Math.min(320,Math.max(80,img.naturalWidth)),h=w*img.naturalHeight/img.naturalWidth;const item={id:'fg-'+(++counter),name:name||'Foreground image',x:Math.max(0,window.__bazCameraX()+480-w/2),y:Math.max(30,window.__bazPlayerY()-h/2),w,h,src};items.push(item);images.set(item.id,img);selected=items.length-1;status.textContent='Image added · drag to position; use the corner handles to resize.';};img.onerror=()=>{status.textContent='Could not load that image.';};img.src=src;}
 function draw(camera){items.forEach((p,i)=>{const img=loadImage(p);if(img.complete&&img.naturalWidth)ctx.drawImage(img,p.x-camera,p.y,p.w,p.h);});if(active){items.forEach((p,i)=>{const x=p.x-camera;ctx.save();ctx.strokeStyle=i===selected?'#fff06a':'#8deaff';ctx.lineWidth=2;ctx.setLineDash([7,4]);ctx.strokeRect(x,p.y,p.w,p.h);ctx.setLineDash([]);ctx.fillStyle='#ffcf45';ctx.fillRect(x+p.w-7,p.y+p.h-7,14,14);ctx.fillStyle='#10233a';ctx.font='bold 12px sans-serif';ctx.fillText(String(i+1),x+5,p.y-8);ctx.restore();});}}
 function point(e){return window.__bazEditorWorldPoint(e);}
 canvas.addEventListener('pointerdown',e=>{if(!active)return;e.preventDefault();const q=point(e);let hit=-1,mode='move';for(let i=items.length-1;i>=0;i--){const p=items[i];if(Math.hypot(q.x-(p.x+p.w),q.y-(p.y+p.h))<22){hit=i;mode='resize';break;}if(q.x>=p.x&&q.x<=p.x+p.w&&q.y>=p.y&&q.y<=p.y+p.h){hit=i;break;}}if(hit<0){selected=-1;status.textContent='Select an image or use ADD IMAGE.';return;}selected=hit;const p=items[hit];drag={pointerId:e.pointerId,mode,sx:q.x,sy:q.y,original:{x:p.x,y:p.y,w:p.w,h:p.h}};canvas.setPointerCapture(e.pointerId);status.textContent='Selected image '+(hit+1)+' · drag to move or resize.';});
 canvas.addEventListener('pointermove',e=>{if(!active||!drag||drag.pointerId!==e.pointerId)return;const q=point(e),d=drag,p=items[selected],dx=q.x-d.sx,dy=q.y-d.sy;if(!p)return;if(d.mode==='resize'){const ratio=d.original.w/Math.max(1,d.original.h);p.w=Math.max(24,d.original.w+dx);p.h=Math.max(24,d.original.h+dy);if(Math.abs(dx)>Math.abs(dy))p.h=p.w/ratio;else p.w=p.h*ratio;}else{p.x=Math.max(0,d.original.x+dx);p.y=Math.max(0,d.original.y+dy);}});
 ['pointerup','pointercancel','lostpointercapture'].forEach(t=>canvas.addEventListener(t,e=>{if(drag&&drag.pointerId===e.pointerId)drag=null;}));
 // Foreground imports are restricted to image files committed in this repository.
 const oldFileInput=document.querySelector('#foreground-image-input');if(oldFileInput)oldFileInput.remove();
 async function getRepositoryImages(){
  if(repositoryImages)return repositoryImages;
  const response=await fetch('https://api.github.com/repos/bazzarn123-coder/Bazz-world/git/trees/main?recursive=1',{headers:{Accept:'application/vnd.github+json'}});
  if(!response.ok)throw new Error('GitHub returned '+response.status);
  const tree=await response.json();
  if(!Array.isArray(tree.tree))throw new Error('Repository file list was unavailable.');
  repositoryImages=tree.tree.filter(file=>file.type==='blob'&&/\.(png|jpe?g|gif|webp|svg)$/i.test(file.path)).sort((a,b)=>a.path.localeCompare(b.path));
  return repositoryImages;
 }
 function closeRepositoryPicker(){if(repositoryPicker){repositoryPicker.remove();repositoryPicker=null;}}
 async function openRepositoryPicker(){
  if(repositoryPicker){closeRepositoryPicker();return;}
  const row=document.createElement('div');row.className='editor-toolbar-row';row.style.gap='6px';row.style.padding='4px 0';
  const select=document.createElement('select');select.setAttribute('aria-label','Choose an image from the BAZWORLD repository');select.style.cssText='max-width:min(58vw,360px);min-width:150px;padding:8px;border:1px solid #a7d8ff;border-radius:6px;background:#fff;color:#123b52;font:11px sans-serif;';
  const importButton=document.createElement('button');importButton.type='button';importButton.textContent='IMPORT SELECTED';
  const cancelButton=document.createElement('button');cancelButton.type='button';cancelButton.className='editor-secondary';cancelButton.textContent='CANCEL';
  cancelButton.addEventListener('click',closeRepositoryPicker);
  importButton.addEventListener('click',()=>{
   const file=repositoryImages&&repositoryImages.find(entry=>entry.path===select.value);
   if(!file){status.textContent='Select an image from the repository first.';return;}
   const encodedPath=file.path.split('/').map(part=>encodeURIComponent(part)).join('/');
   const src='https://raw.githubusercontent.com/bazzarn123-coder/Bazz-world/main/'+encodedPath+'?v='+encodeURIComponent(file.sha.slice(0,12));
   closeRepositoryPicker();addImage(src,file.path.split('/').pop());
  });
  row.append(select,importButton,cancelButton);repositoryPicker=row;
  const statusRow=toolbar.querySelector('.editor-toolbar-row');if(statusRow)statusRow.after(row);else toolbar.append(row);
  select.disabled=true;select.add(new Option('Loading repository images…',''));
  status.textContent='Loading images from your BAZWORLD repository…';
  try{
   const files=await getRepositoryImages();
   if(!repositoryPicker)return;
   select.replaceChildren();
   if(!files.length){select.add(new Option('No repository images found',''));status.textContent='No image files were found in the repository.';return;}
   files.forEach(file=>select.add(new Option(file.path,file.path)));
   select.disabled=false;status.textContent=files.length+' repository images available. Choose one to import.';
  }catch(error){
   if(repositoryPicker){select.replaceChildren();select.add(new Option('Could not load repository images',''));status.textContent='Could not load images from your repository. Check your connection and try again.';}
   repositoryImages=null;
  }
 }
 document.querySelector('#foreground-add-image').textContent='IMPORT FROM REPOSITORY';
 document.querySelector('#foreground-add-image').addEventListener('click',openRepositoryPicker);
 document.querySelector('#foreground-delete').addEventListener('click',()=>{if(selected<0||!items[selected]){status.textContent='Select an image to delete.';return;}items.splice(selected,1);selected=-1;status.textContent='Selected foreground image deleted.';});
 document.querySelector('#foreground-save').addEventListener('click',()=>{try{localStorage.setItem(keyFor(levelIndex),JSON.stringify({version:1,items}));status.textContent='Foreground layout saved on this device · Level '+(levelIndex+1);}catch(e){status.textContent='Could not save. The image may be too large for browser storage.';}});
 document.querySelector('#foreground-export').addEventListener('click',async()=>{const data=JSON.stringify({level:levelIndex+1,images:items.map(({id,name,x,y,w,h,src})=>({id,name,x:Math.round(x),y:Math.round(y),width:Math.round(w),height:Math.round(h),src}))},null,2);exportArea.value=data;exportArea.classList.remove('hidden');exportArea.focus();exportArea.select();exportArea.setSelectionRange(0,exportArea.value.length);try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(data);status.textContent='Copied — ready to paste into ChatGPT.';return;}}catch(e){}try{const copied=document.execCommand('copy');status.textContent=copied?'Copied — ready to paste into ChatGPT.':'Exported below. Press and hold the text, then choose Copy.';}catch(e){status.textContent='Exported below. Press and hold the text, then choose Copy.';}});
 document.querySelector('#foreground-reset').addEventListener('click',()=>{localStorage.removeItem(keyFor(levelIndex));items=[];images.clear();selected=-1;counter=0;exportArea.classList.add('hidden');status.textContent='Saved foreground layout cleared for this level.';});
 document.querySelector('#foreground-done').addEventListener('click',close);
 document.querySelector('#foreground-hide').addEventListener('click',()=>{toolbar.classList.add('hidden');showTools.classList.remove('hidden');});
 showTools.addEventListener('click',()=>{toolbar.classList.remove('hidden');showTools.classList.add('hidden');});
 window.BazForegroundEditor={open,close,draw,loadLevel,get active(){return active;}};
})();