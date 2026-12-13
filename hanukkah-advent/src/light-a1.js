(function(root){
 'use strict';const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
 function mount(container,{onComplete,roundStorage}){
  const previousScene=document.body.dataset.scene;document.body.dataset.scene='light-a1';
  const d=root.HanukkahLightA1Data;let state={version:2,previous:[],previousRooms:[],active:null,completed:false},view='menu',peek=false,message=null,disposed=false,sent=false,timer=null,warning=false;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const counts=[2,3,4],required=[2,3,3];
  const validOrder=order=>Array.isArray(order)&&order.length===3&&new Set(order).size===3&&order.every(i=>Number.isInteger(i)&&i>=0&&i<d.rooms.length);
  function valid(a){return a&&validOrder(a.order)&&Number.isInteger(a.room)&&a.room>=0&&a.room<3&&['before','after','room-done','reward'].includes(a.phase)&&Array.isArray(a.sets)&&a.sets.length===3&&a.sets.every((ids,i)=>Array.isArray(ids)&&ids.length===counts[i]&&new Set(ids).size===ids.length&&ids.every(id=>d.rooms[a.order[i]].objects.some(o=>o.id===id)))&&Array.isArray(a.found)&&new Set(a.found).size===a.found.length&&a.found.every(id=>a.sets[a.room].includes(id));}
  try{const saved=roundStorage?.load();if(saved&&[1,2].includes(saved.version)){
   const active=saved.active&&{...saved.active,order:saved.version===1?[0,1,2]:saved.active.order};
   state={version:2,previous:d.rooms.map((room,i)=>Array.isArray(saved.previous?.[i])?saved.previous[i].filter(id=>room.objects.some(o=>o.id===id)):[]),previousRooms:saved.version===1&&(saved.completed||saved.previous?.length)?[0,1,2]:validOrder(saved.previousRooms)?saved.previousRooms:[],completed:!!saved.completed,active:valid(active)?active:null};
   if(state.active&&!state.active.sets[state.active.room].includes(state.active.pending))state.active.pending=null;
  }}catch{warning=true;}
  const lang=()=>root.HanukkahHelp?.language?.()||'ru',t=key=>d.ui[key];
  const translated=false;
  const hint=()=>'';
  const text=(v,cls='')=>`<p class="${cls}" lang="en" dir="ltr">${esc(v.en)}</p>${translated?hint(v):''}`;
  const btn=(action,key=action)=>`<button type="button" class="${['start','continue','again','ready','next','confirm','light'].includes(action)?'primary':'secondary'}" data-ml="${action}">${esc(t(key).en)}${translated&&action!=='translate'?hint(t(key)):''}</button>`;
  function save(){try{if(roundStorage?.save(JSON.parse(JSON.stringify(state)))===false)warning=true;}catch{warning=true;}}
  const reduced=()=>document.documentElement.dataset.reduceMotion==='true'||root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const flame=cls=>`<span class="ml-flame ${cls||''}" aria-hidden="true"><i></i></span>`;
  function scene(a,room){
   const after=a.phase==='after'&&!peek;return `<div class="ml-scene ${a.phase==='transition'?'ml-changing':''}" role="group" aria-label="${esc(room.name.en)} ${after?'After':'Before'}"><img class="ml-room" src="${room.image}" alt="${esc(room.name.en)}"><div class="ml-objects">${room.objects.map(o=>{
    const changed=a.sets[a.room].includes(o.id),s=after&&changed?o.after:o.before,found=a.found.includes(o.id),cols=4,col=s.sprite%cols,row=Math.floor(s.sprite/cols);
    const sprite=`<span class="ml-prop" ${s.visible?'':'hidden'} style="background-position:${col*100/3}% ${row*50}%;filter:hue-rotate(${s.hue}deg);transform:scale(${s.size})" aria-hidden="true"></span>`;
    const button=(x,y,visual)=>`<button type="button" class="ml-object ${found?'ml-found':''}" data-ml-object="${o.id}" aria-label="${esc(o.label.en)}${found?' ✓':''}" style="left:${x}%;top:${y}%" ${!after?'disabled':''}>${visual?sprite:''}${found&&visual?'<span class="ml-tick" aria-hidden="true">✓</span>':''}</button>`;
    return button(s.x,s.y,true)+(after&&changed&&(o.before.x!==s.x||o.before.y!==s.y)?button(o.before.x,o.before.y,false):'');
   }).join('')}</div>${a.phase==='transition'?`<div class="ml-flash" aria-hidden="true"></div>${flame('ml-flying')}`:''}</div>`;
  }
  function render(focus=false){
   if(disposed)return;const a=state.active;let html='';
   if(view==='menu')html=`${flame('ml-intro-flame')}<h2 tabindex="-1">What Changed?</h2>${text(t('intro'),'ml-intro')}${btn(a?'continue':state.completed?'again':'start')}`;
   else if(a.phase==='reward')html=`<div class="ml-homecoming">${flame('ml-returning')}<span aria-hidden="true">✧</span></div><h2 tabindex="-1">${esc(t('reward').en)}</h2>${translated?hint(t('reward')):''}${text(t('home'))}${btn('light')}`;
   else if(a.phase==='room-done')html=`${flame('ml-intro-flame')}<h2 tabindex="-1">${esc(t('roomDone').en)}</h2>${translated?hint(t('roomDone')):''}${btn('next')}`;
   else{
    const room=d.rooms[a.order[a.room]],before=a.phase==='before'||peek;
    html=`${text(d.tr(`Room ${a.room+1} of 3`,`Комната ${a.room+1} из 3`,`חדר ${a.room+1} מתוך 3`),'eyebrow')}<h2 tabindex="-1">${esc(room.name.en)}</h2>${translated?hint(room.name):''}<div class="ml-label">${text(t(before?'before':'after'))}</div>${text(t(a.phase==='before'?'look':'find'))}${scene(a,room)}`;
    if(a.phase==='before')html+=btn('ready');
    if(a.phase==='after'){
     html+=`${text(d.tr(`${a.found.length} of ${required[a.room]} changes described`,`${a.found.length} из ${required[a.room]} изменений описано`,`${a.found.length} מתוך ${required[a.room]} שינויים תוארו`),'ml-count')}${btn('peek',peek?'return':'peek')}`;
     if(a.pending&&!peek){const o=room.objects.find(o=>o.id===a.pending);html+=`<section class="teacher-panel ml-description" aria-label="Describe the change">${text(t('say'))}${o.lines.map(v=>text(v,'ml-sentence')).join('')}${btn('confirm')}${btn('cancel')}</section>`;}
    }
   }
   container.innerHTML=`<div class="ml-game">${html}${message?`<div role="status">${text(message,'ml-message')}</div>`:''}${warning?text(t('save'),'warning'):''}</div>`;
   if(focus){const node=container.querySelector('.ml-description .ml-sentence')||container.querySelector('h2');if(node){node.tabIndex=-1;node.focus({preventScroll:true});}if(a?.pending)container.querySelector('.ml-description')?.scrollIntoView?.({block:'nearest',behavior:'instant'});}
  }
  function begin(){const order=shuffle(d.rooms.map((_,i)=>i).filter(i=>!state.previousRooms.includes(i))).slice(0,3);state.active={order,room:0,phase:'before',sets:order.map((roomIndex,stage)=>{const room=d.rooms[roomIndex],old=state.previous[roomIndex]||[];return shuffle(room.objects.filter(o=>!old.includes(o.id))).concat(shuffle(room.objects.filter(o=>old.includes(o.id)))).slice(0,counts[stage]).map(o=>o.id);}),found:[],pending:null};view='game';save();}
  function click(event){
   if(disposed||sent)return;const b=event.target.closest('button');if(!b||!container.contains(b)||b.disabled)return;const key=b.dataset.ml,a=state.active;message=null;
   if(view==='menu'){
    if(['start','again'].includes(key)&&!a)begin();else if(key==='continue'&&a)view='game';else return;render(true);return;
   }
   if(b.dataset.mlObject&&a.phase==='after'&&!peek){const id=b.dataset.mlObject;if(a.found.includes(id)){a.pending=null;message=t('already');}else if(!a.sets[a.room].includes(id)){a.pending=null;message=t('same');}else a.pending=id;save();render(true);if(!a.pending)container.querySelector(`[data-ml-object="${id}"]`)?.focus({preventScroll:true});return;}
   if(key==='ready'&&a.phase==='before'){
    a.phase='after';save();
    if(!reduced()){a.phase='transition';render();timer=setTimeout(()=>{timer=null;if(disposed)return;a.phase='after';render(true);},650);return;}
   }else if(key==='peek'&&a.phase==='after'){peek=!peek;}
   else if(key==='cancel'&&a.phase==='after'){a.pending=null;}
   else if(key==='confirm'&&a.phase==='after'&&a.pending&&!peek){if(!a.found.includes(a.pending))a.found.push(a.pending);a.pending=null;if(a.found.length>=required[a.room])a.phase=a.room===2?'reward':'room-done';}
   else if(key==='next'&&a.phase==='room-done'){a.room++;a.phase='before';a.found=[];a.pending=null;peek=false;}
   else if(key==='light'&&a.phase==='reward'){a.order.forEach((room,i)=>{state.previous[room]=a.sets[i];});state.previousRooms=[...a.order];state.active=null;state.completed=true;save();sent=true;onComplete(true);return;}
   else return;
   if(a.phase!=='transition')save();render(true);if(['peek','cancel'].includes(key))container.querySelector(`[data-ml="${key==='cancel'?'peek':key}"]`)?.focus({preventScroll:true});
  }
  const languageChanged=()=>render();container.addEventListener('click',click);document.addEventListener('help-language-change',languageChanged);render();
  return()=>{disposed=true;clearTimeout(timer);container.removeEventListener('click',click);document.removeEventListener('help-language-change',languageChanged);container.replaceChildren();if(document.body.dataset.scene==='light-a1'){if(previousScene)document.body.dataset.scene=previousScene;else delete document.body.dataset.scene;}};
 }
 root.HanukkahLightA1={mount};
})(globalThis);
