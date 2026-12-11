(function(root){
 'use strict';
 const shuffle=items=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 function selectRound(cards,previous=[],history=[]){
  const ids=[];
  for(const type of ['normal','silly']){
   const pool=cards.filter(c=>c.type===type),fresh=shuffle(pool.filter(c=>!previous.includes(c.id)));
   const old=shuffle(pool.filter(c=>previous.includes(c.id))).sort((a,b)=>history.lastIndexOf(a.id)-history.lastIndexOf(b.id));
   ids.push(...fresh.concat(old).slice(0,5).map(c=>c.id));
  }
  return shuffle(ids);
 }
 function mount(container,{onComplete,roundStorage}){
  const d=root.HanukkahDetectiveA1Data,byId=new Map(d.cards.map(c=>[c.id,c]));
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let disposed=false,sent=false,warning=false,translated=false,feedback='',view='menu';
  let state={version:1,previous:[],history:[],active:null,completed:false};
  try{const saved=roundStorage?.load();if(saved?.version===1){state={...state,...saved};state.previous=Array.isArray(saved.previous)?saved.previous.filter(id=>byId.has(id)):[];state.history=Array.isArray(saved.history)?saved.history.filter(id=>byId.has(id)):[];const a=state.active;if(a&&(!Array.isArray(a.ids)||a.ids.length!==10||new Set(a.ids).size!==10||a.ids.some(id=>!byId.has(id))||a.ids.filter(id=>byId.get(id).type==='normal').length!==5||!Number.isInteger(a.index)||a.index<0||a.index>10||!['classify','fix','read','ready','create','reward'].includes(a.stage)||!Array.isArray(a.words)||a.words.length!==3||a.words.some(n=>n!==null&&(!Number.isInteger(n)||n<0||n>3))))state.active=null;}}catch{warning=true;}
  const lang=()=>root.HanukkahHelp?.language?.()||'ru';
  const t=key=>d.ui[key];
  function save(){try{if(roundStorage?.save(JSON.parse(JSON.stringify(state)))===false)warning=true;}catch{warning=true;}}
  const button=(action,key,disabled=false)=>`<button type="button" class="${['start','continue','again','next','light','created'].includes(action)?'primary':'secondary'}" data-nd="${action}" ${disabled?'disabled':''}>${esc(t(key||action).en)}</button>`;
  const hint=value=>`<span class="nd-translation" lang="${lang()}" dir="${lang()==='he'?'rtl':'ltr'}">${esc(value[lang()])}</span>`;
  const text=(value,cls='')=>`<p class="${cls}" lang="en" dir="ltr">${esc(value.en)}</p>${translated?hint(value):''}`;
  const translation=()=>button('translate',translated?'hide':'translate');
  function render(){
   if(disposed)return;
   let html='';const a=state.active;
   if(view==='menu'){
    html=`<img class="nd-art" src="assets/detective/detective.png" alt="">${text(t('intro'),'nd-instruction')}${translation()}<div class="button-row">${a?button('continue'):state.completed?button('again'):button('start')}</div>`;
   }else if(a.stage==='reward'){
    html=`<img class="nd-art" src="assets/detective/nonsense.png" alt=""><h3>${esc(t('reward').en)}</h3>${text(t('done'),'nd-instruction')}${translation()}${button('light')}`;
   }else if(a.stage==='create'){
    const selected=a.words.every(n=>n!==null),sentence=selected?d.words.map((group,i)=>group[a.words[i]].en).join(' '):'';
    html=`<h3>${esc(t('creative').en)}</h3>${text(t('make'),'nd-instruction')}${translation()}<div class="nd-word-groups">${d.words.map((group,i)=>`<fieldset><legend>${esc(t(['who','verb','what'][i]).en)}${translated?hint(t(['who','verb','what'][i])):''}</legend>${group.map((word,j)=>`<button type="button" class="secondary" data-word-group="${i}" data-word="${j}" aria-pressed="${a.words[i]===j}"><span lang="en" dir="ltr">${esc(word.en)}</span>${translated?hint(word):''}</button>`).join('')}</fieldset>`).join('')}</div>${selected?`<p class="nd-sentence" lang="en" dir="ltr">${esc(sentence[0].toUpperCase()+sentence.slice(1)+'.')}</p>`:''}<div class="button-row">${button('new')}${button('like',null,!selected)}</div>${a.liked?`<div class="teacher-panel">${text(t('teacher'))}${button('created')}</div>`:''}`;
   }else{
    const c=byId.get(a.ids[a.index]),corrected=['read','ready'].includes(a.stage)&&c.type==='silly';
    const progress=d.tr(`Case ${a.index+1} of 10`,`Дело ${a.index+1} из 10`,`מקרה ${a.index+1} מתוך 10`);
    html=`${text(progress,'eyebrow')}${c.image?`<img class="nd-art" src="${esc(c.image)}" alt="">`:''}${c.audio?`<audio controls src="${esc(c.audio)}"></audio>`:''}${text(corrected?c.correction.correctSentence:c.sentence,'nd-sentence')}${translation()}`;
    if(a.stage==='classify')html+=`<div class="nd-answers">${button('ok')}${button('silly')}</div>`;
    if(a.stage==='fix'){
     html+=`${text(t('fix'),'nd-instruction')}<p class="nd-replace" lang="en" dir="ltr"><mark>${esc(c.correction.replace)}</mark> → …</p><div class="nd-options">${a.orders[c.id].map(j=>`<button type="button" class="secondary" data-choice="${j}"><span lang="en" dir="ltr">${esc(c.correction.options[j].en)}</span>${translated?hint(c.correction.options[j]):''}</button>`).join('')}</div>`;
    }
    if(a.stage==='read')html+=`<div class="teacher-panel">${text(t('teacher'))}${button('read')}</div>`;
    if(a.stage==='ready')html+=`${c.type==='normal'?text(t('yes'),'nd-feedback'):''}${button('next')}`;
   }
   container.innerHTML=`<div class="nd-game">${html}${feedback?`<div role="status">${text(t(feedback),'nd-feedback')}</div>`:''}${warning?text(t('save'),'warning'):''}</div>`;
  }
  function begin(){state.active={ids:selectRound(d.cards,state.previous,state.history),index:0,stage:'classify',words:[null,null,null],liked:false,orders:Object.fromEntries(d.cards.filter(c=>c.type==='silly').map(c=>[c.id,shuffle([0,1,2])]))};view='game';save();}
  function handle(event){
   if(disposed||sent)return;const target=event.target.closest('button');if(!target||!container.contains(target)||target.disabled)return;
   const action=target.dataset.nd,a=state.active;feedback='';
   if(action==='translate'){translated=!translated;render();container.querySelector('[data-nd="translate"]')?.focus();return;}
   if(['start','again'].includes(action)){if(!a)begin();else view='game';}
   else if(action==='continue'&&a){view='game';}
   else if(view==='game'&&a){
    const c=byId.get(a.ids[a.index]);
    if(['ok','silly'].includes(action)&&a.stage==='classify'){
     if((action==='ok')===(c.type==='normal'))a.stage=c.type==='normal'?'ready':'fix';else feedback=c.type==='normal'?'retryNormal':'retrySilly';
    }else if(target.dataset.choice!==undefined&&a.stage==='fix'){
     const option=c.correction.options[Number(target.dataset.choice)];if(option?.correct)a.stage='read';else feedback='retry';
    }else if(action==='read'&&a.stage==='read')a.stage='ready';
    else if(action==='next'&&a.stage==='ready'){a.index++;a.stage=a.index===10?'create':'classify';translated=false;}
    else if(target.dataset.wordGroup!==undefined&&a.stage==='create'){
     const group=Number(target.dataset.wordGroup),word=Number(target.dataset.word);if(d.words[group]?.[word]){a.words[group]=word;a.liked=false;}
    }else if(action==='new'&&a.stage==='create'){a.words=[null,null,null];a.liked=false;}
    else if(action==='like'&&a.stage==='create'&&a.words.every(n=>n!==null))a.liked=true;
    else if(action==='created'&&a.stage==='create'&&a.liked)a.stage='reward';
    else if(action==='light'&&a.stage==='reward'){
     state.previous=[...a.ids];state.history=state.history.filter(id=>!a.ids.includes(id)).concat(a.ids);state.active=null;state.completed=true;save();sent=true;onComplete(true);return;
    }
    save();
   }
   render();
   const focusTarget=container.querySelector(target.dataset.wordGroup!==undefined?`[data-word-group="${target.dataset.wordGroup}"][data-word="${target.dataset.word}"]`:action?`[data-nd="${action}"]`:feedback?`[data-choice="${target.dataset.choice}"]`:'.nd-sentence,h3');
   const nextFocus=focusTarget||container.querySelector('.nd-sentence,h3');
   if(nextFocus){if(!nextFocus.matches('button'))nextFocus.tabIndex=-1;nextFocus.focus({preventScroll:true});}
   if(action==='next')container.querySelector('.nd-sentence,h3')?.scrollIntoView?.({block:'nearest',behavior:'instant'});
  }
  // Old records may lack option order. Recover it without changing the case set.
  if(state.active){state.active.orders=state.active.orders||{};for(const c of d.cards.filter(c=>c.type==='silly')){const order=state.active.orders[c.id];if(!Array.isArray(order)||order.length!==3||new Set(order).size!==3||order.some(n=>![0,1,2].includes(n)))state.active.orders[c.id]=shuffle([0,1,2]);}}
  const languageChanged=()=>render();container.addEventListener('click',handle);document.addEventListener('help-language-change',languageChanged);render();
  return()=>{disposed=true;container.removeEventListener('click',handle);document.removeEventListener('help-language-change',languageChanged);container.replaceChildren();};
 }
 root.HanukkahDetectiveA1={mount,selectRound};
})(globalThis);
