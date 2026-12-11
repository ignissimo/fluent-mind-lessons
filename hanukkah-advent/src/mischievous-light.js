(function(root){
 'use strict';
 const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 function mount(container,{onComplete}){
  const data=root.HanukkahLightContent;
  let phase='intro',index=0,pending=null,notice='',timer=null,disposed=false,complete=false;
  const found=new Set();
  const btn=(action,text,style='primary')=>`<button type="button" class="${style}" data-light-action="${action}">${text}</button>`;
  const reduced=()=>document.documentElement.dataset.reduceMotion==='true'||root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  function scene(){
   const room=data.rooms[index],state=phase==='after'?'after':'before',src=state==='before'?room.beforeImage:room.afterImage;
   return `<div class="light-scene ${src?'has-room-image':''}" aria-label="${esc(room.name)} ${state}">${src?`<img src="${esc(src)}" alt="${esc(room.name)} ${state}">`:'<span class="room-window" aria-hidden="true"></span><span class="room-table" aria-hidden="true"></span><span class="room-chair" aria-hidden="true"></span>'}${room.objects.map(object=>{
    const appearance=object[state];
    return `<button type="button" class="room-object ${found.has(object.id)?'room-found':''}" data-room-object="${object.id}" aria-label="${esc(object.label)}${found.has(object.id)?': described':''}" style="left:${appearance.x}%;top:${appearance.y}%;--object-color:${appearance.color};--object-scale:${appearance.size||1}" ${phase!=='after'?'disabled':''}><span class="room-shape kind-${object.kind}" ${appearance.visible===false?'hidden':''}>${esc(object.symbol)}</span></button>`;
   }).join('')}${phase==='transition'?'<div class="room-curtain" aria-hidden="true"></div>':''}</div>`;
  }
  function render(focus=true){
   if(disposed)return;let html='';const room=data.rooms[index];
   if(phase==='intro')html=`<h2 tabindex="-1">Find the little light</h2><p>A little light is in the house. Look! Some things are different. Find the light!</p><p class="small">Technical preview · One test room, two versions. Real rooms will be added later.</p>${btn('start','Enter the test room')}`;
   if(['before','transition','after'].includes(phase)){
    html=`<p class="question-count">Room ${index+1} of ${data.rooms.length}</p><h2 tabindex="-1">${esc(room.name)}</h2><p>${phase==='before'?'Look around for about 15–20 seconds. Take your time, then choose I’m ready.':phase==='transition'?'The little light is moving…':'What changed? Choose an object or the place where it was.'}</p>${scene()}`;
    if(phase==='before')html+=btn('ready','I’m ready');
    if(phase==='after')html+=`<p class="light-count" role="status">${found.size} of ${room.requiredChanges} changes described</p>${notice?`<p class="detective-hint" role="status">${notice}</p>`:''}${pending?`<div class="teacher-panel"><h3 tabindex="-1">Describe this change</h3><p>It was…, but now it is…</p><p>There was… / There wasn’t…</p><p>The… was on / under / next to…</p><p class="teacher-label">TEACHER CONFIRMATION</p><p>Has the student described what changed?</p><div class="button-row">${btn('confirm','Change described')}${btn('cancel','Keep looking','secondary')}</div></div>`:''}`;
   }
   if(phase==='room-done')html=`<h2 tabindex="-1">The light moved again!</h2><p>You found and described the changes. Follow the light into the next room.</p>${btn('next-room','Follow the light')}`;
   if(phase==='reward')html=`<div class="light-prize" aria-hidden="true">✦</div><h2 tabindex="-1">You found the Mischievous Light!</h2><p>The little light is going back to the hanukkiah.</p>${btn('light','Light the fifth candle')}`;
   container.innerHTML=`<div class="mischievous-light detective" data-light-phase="${phase}">${html}</div>`;
   if(focus)container.querySelector('h2')?.focus();
  }
  function click(event){
   if(disposed||complete)return;
   const objectButton=event.target.closest('[data-room-object]');
   if(objectButton&&phase==='after'){
    const object=data.rooms[index].objects.find(o=>o.id===objectButton.dataset.roomObject);
    if(!object)return;
    if(found.has(object.id)){notice='You have already described that change.';pending=null;}
    else if(!object.changed){notice='That part looks the same. Keep looking.';pending=null;}
    else{pending=object.id;notice='You found a change! Tell your teacher about it.';}
    render(false);if(pending)container.querySelector('.teacher-panel h3').focus();else container.querySelector(`[data-room-object="${object.id}"]`).focus();return;
   }
   const action=event.target.closest('[data-light-action]')?.dataset.lightAction;
   if(action==='start'&&phase==='intro')phase='before';
   else if(action==='ready'&&phase==='before'){
    if(reduced())phase='after';
    else{phase='transition';render(false);timer=setTimeout(()=>{timer=null;phase='after';render();},350);return;}
   }else if(action==='cancel'&&phase==='after'){pending=null;notice='Take another look.';}
   else if(action==='confirm'&&phase==='after'&&pending){
    found.add(pending);pending=null;notice='Change described!';
    if(found.size>=data.rooms[index].requiredChanges)phase=index+1<data.rooms.length?'room-done':'reward';
   }else if(action==='next-room'&&phase==='room-done'){index++;found.clear();pending=null;notice='';phase='before';}
   else if(action==='light'&&phase==='reward'){complete=true;onComplete(true);return;}
   else return;
   render();
  }
  container.addEventListener('click',click);render(false);
  return()=>{disposed=true;clearTimeout(timer);container.removeEventListener('click',click);container.replaceChildren();};
 }
 root.HanukkahLight={mount};
})(globalThis);
