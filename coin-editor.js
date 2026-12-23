/* Separate coin-placement editor. Placed coins are saved per level on this device. */
(function(){
 const canvas=document.querySelector('#game');
 const toolbar=document.querySelector('#coin-toolbar');
 const status=document.querySelector('#coin-status');
 const launcher=document.querySelector('#coin-editor-button');
 const showTools=document.querySelector('#coin-show-tools');
 const keyFor=i=>'bazworld-coin-layout-v1-'+i;
 let active=false,levelIndex=0,selectedType='gold',placed=[];
 const types={
  gold:{label:'GOLD · 1',data:{}},
  ten:{label:'LARGE · 10',data:{value:10,redTen:true}},
  twenty:{label:'LARGE · 20',data:{value:20}}
 };
 function setType(type){
  selectedType=type;
  toolbar.querySelectorAll('[data-coin-type]').forEach(b=>b.classList.toggle('selected',b.dataset.coinType===type));
  status.textContent=types[type].label+' selected · tap the level to place coins.';
 }
 function save(){
  try{localStorage.setItem(keyFor(levelIndex),JSON.stringify(placed));}
  catch(e){status.textContent='Could not save coin layout on this device.';}
 }
 function loadLevel(i){
  levelIndex=i;placed=[];
  try{
   const saved=JSON.parse(localStorage.getItem(keyFor(i))||'[]');
   if(Array.isArray(saved))placed=saved.filter(c=>c&&Number.isFinite(c.x)&&Number.isFinite(c.y)).map(c=>({...c,taken:false,editorCoin:true}));
  }catch(e){}
  const coins=window.__bazCoinTargets?.();
  if(coins)coins.push(...placed.map(c=>({...c})));
 }
 function open(){
  active=true;toolbar.classList.remove('hidden');showTools.classList.add('hidden');
  canvas.classList.add('editor-active');
  document.querySelector('.touch-controls').classList.add('hidden');
  setType(selectedType);
 }
 function close(){
  active=false;toolbar.classList.add('hidden');showTools.classList.add('hidden');
  canvas.classList.remove('editor-active');
  document.querySelector('.touch-controls').classList.remove('hidden');
  window.__bazResumeGame?.();
 }
 toolbar.querySelectorAll('[data-coin-type]').forEach(b=>b.addEventListener('click',()=>setType(b.dataset.coinType)));
 canvas.addEventListener('pointerdown',e=>{
  if(!active)return;
  e.preventDefault();e.stopImmediatePropagation();
  const p=window.__bazEditorWorldPoint?.(e);
  if(!p)return;
  const coin={x:p.x,y:p.y,taken:false,editorCoin:true,...types[selectedType].data};
  window.__bazCoinTargets?.().push(coin);
  placed.push({...coin});
  save();
  status.textContent=types[selectedType].label+' placed · saved automatically.';
 },true);
 document.querySelector('#coin-undo').addEventListener('click',()=>{
  if(!placed.length){status.textContent='No placed coins to undo.';return;}
  const coins=window.__bazCoinTargets?.();
  const last=placed.pop();
  if(coins){let i=-1;for(let n=coins.length-1;n>=0;n--){const c=coins[n];if(c.editorCoin&&c.x===last.x&&c.y===last.y&&c.value===last.value&&c.redTen===last.redTen){i=n;break;}}if(i>=0)coins.splice(i,1);}
  save();status.textContent='Last placed coin removed.';
 });
 document.querySelector('#coin-clear').addEventListener('click',()=>{
  const coins=window.__bazCoinTargets?.();
  if(coins)for(let i=coins.length-1;i>=0;i--)if(coins[i].editorCoin)coins.splice(i,1);
  placed=[];save();status.textContent='All coins placed with this editor cleared from this level.';
 });
 document.querySelector('#coin-done').addEventListener('click',close);
 document.querySelector('#coin-hide').addEventListener('click',()=>{toolbar.classList.add('hidden');showTools.classList.remove('hidden');});
 showTools.addEventListener('click',()=>{toolbar.classList.remove('hidden');showTools.classList.add('hidden');});
 launcher.addEventListener('click',()=>{
  window.__bazClosePlatformEditor?.();
  if(window.BazSpriteEditor?.active)window.BazSpriteEditor.close();
  if(window.BazForegroundEditor?.active)window.BazForegroundEditor.close();
  if(window.BazInvisibleBoundaryEditor?.active)window.BazInvisibleBoundaryEditor.close();
  window.__bazPauseGame?.();open();
 });
 window.BazCoinEditor={open,close,loadLevel,get active(){return active;}};
})();