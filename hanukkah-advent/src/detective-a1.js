(function(root){
 'use strict';
 const shuffle=items=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 function selectRound(cards,previous=[]){
  const rest=cards.filter(c=>!previous.includes(c.id));
  if(previous.length===5&&new Set(previous).size===5&&rest.length===5)return shuffle(rest).map(c=>c.id);
  const normalCount=Math.random()<.5?2:3;
  return shuffle([...shuffle(cards.filter(c=>c.type==='normal')).slice(0,normalCount),...shuffle(cards.filter(c=>c.type==='silly')).slice(0,5-normalCount)]).map(c=>c.id);
 }
 function mount(container,{onComplete,roundStorage}){
  const d=root.HanukkahDetectiveA1Data,byId=new Map(d.cards.map(c=>[c.id,c]));
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let disposed=false,sent=false,warning=false,feedback='',view='menu';
  let state={version:2,previous:[],history:[],active:null,completed:false};
  try{const saved=roundStorage?.load();if(saved?.version===1){state.completed=saved.completed===true;}else if(saved?.version===2){state={...state,...saved};state.previous=Array.isArray(saved.previous)?saved.previous.filter(id=>byId.has(id)):[];state.history=Array.isArray(saved.history)?saved.history.filter(id=>byId.has(id)):[];const a=state.active;if(a&&(!Array.isArray(a.ids)||a.ids.length!==5||new Set(a.ids).size!==5||a.ids.some(id=>!byId.has(id))||![2,3].includes(a.ids.filter(id=>byId.get(id).type==='normal').length)||!Number.isInteger(a.index)||a.index<0||a.index>5||!['classify','fix','read','ready','create','reward'].includes(a.stage)||!Array.isArray(a.words)||a.words.length!==3||a.words.some(n=>n!==null&&(!Number.isInteger(n)||n<0||n>3))))state.active=null;}}catch{warning=true;}
  const t=key=>d.ui[key];
  function save(){try{if(roundStorage?.save(JSON.parse(JSON.stringify(state)))===false)warning=true;}catch{warning=true;}}
  const button=(action,key,disabled=false)=>`<button type="button" class="${['start','continue','again','next','light','created','confirm-choice'].includes(action)?'primary':'secondary'}" data-nd="${action}" ${disabled?'disabled':''}>${esc(t(key||action).en)}</button>`;
  const text=(value,cls='')=>`<p class="${cls}" lang="en" dir="ltr">${esc(value.en)}</p>`;
  function caseArt(card,corrected,preview){
   const image=preview?.image||(corrected?card.correctedImage:card.image);
   const caption=preview?card.sentence.en.replace(card.correction.replace,preview.en):corrected?card.correction.correctSentence.en:card.sentence.en;
   const cols=image.columns||3,rows=image.rows||5,pad=.02;
   const x=(image.index%cols+pad)/(cols-1+2*pad)*100,y=(Math.floor(image.index/cols)+pad)/(rows-1+2*pad)*100;
   return `<div class="nd-case-frame"><div class="nd-case-art" role="img" aria-label="${esc(caption)}" data-nd-art="${card.id}" data-nd-art-state="${preview?(preview.correct?'corrected':'preview'):corrected?'corrected':'original'}" style="--nd-x:${x}%;--nd-y:${y}%;--nd-size:${cols*100/(1-2*pad)}% ${rows*100/(1-2*pad)}%;--nd-ratio:${1024*rows/(1536*cols)};--nd-sheet:url('${esc(image.src)}')"></div></div>`;
  }
  function render(){
   if(disposed)return;
   let html='';const a=state.active;
   if(view==='menu'){
    html=`<img class="nd-art" src="assets/detective/detective.png" alt="">${text(t('intro'),'nd-instruction')}<div class="button-row">${a?button('continue'):state.completed?button('again'):button('start')}</div>`;
   }else if(a.stage==='reward'){
    html=`<img class="nd-art" src="assets/detective/nonsense.png" alt=""><h3>${esc(t('reward').en)}</h3>${text(t('done'),'nd-instruction')}${button('light')}`;
   }else if(a.stage==='create'){
    const selected=a.words.every(n=>n!==null),sentence=selected?d.words.map((group,i)=>group[a.words[i]].en).join(' '):'';
    html=`<h3>${esc(t('creative').en)}</h3>${text(t('make'),'nd-instruction')}<div class="nd-word-groups">${d.words.map((group,i)=>`<fieldset><legend>${esc(t(['who','verb','what'][i]).en)}</legend>${group.map((word,j)=>`<button type="button" class="secondary" data-word-group="${i}" data-word="${j}" aria-pressed="${a.words[i]===j}"><span lang="en" dir="ltr">${esc(word.en)}</span></button>`).join('')}</fieldset>`).join('')}</div>${selected?`<p class="nd-sentence" lang="en" dir="ltr">${esc(sentence[0].toUpperCase()+sentence.slice(1)+'.')}</p>`:''}<div class="button-row">${button('new')}${button('like',null,!selected)}</div>${a.liked?`<div class="teacher-panel">${text(t('teacher'))}${button('created')}</div>`:''}`;
   }else{
    const c=byId.get(a.ids[a.index]),corrected=['read','ready'].includes(a.stage)&&c.type==='silly';
    const preview=a.stage==='fix'&&Number.isInteger(a.previewChoice)?c.correction.options[a.previewChoice]:null;
    const shown=preview?{en:c.sentence.en.replace(c.correction.replace,preview.en)}:corrected?c.correction.correctSentence:c.sentence;
    const progress=d.tr(`Case ${a.index+1} of 5`,`Дело ${a.index+1} из 5`,`מקרה ${a.index+1} מתוך 5`);
    html=`${text(progress,'eyebrow')}${caseArt(c,corrected,preview)}${c.audio?`<audio controls src="${esc(c.audio)}"></audio>`:''}${text(shown,'nd-sentence')}`;
    if(a.stage==='classify')html+=`<div class="nd-answers">${button('ok')}${button('silly')}</div>`;
    if(a.stage==='fix'){
     html+=`${text(t('fix'),'nd-instruction')}${text(t('preview'),'small')}<p class="nd-replace" lang="en" dir="ltr"><mark>${esc(c.correction.replace)}</mark> → …</p><div class="nd-options">${a.orders[c.id].map(j=>`<button type="button" class="secondary" data-choice="${j}" aria-pressed="${a.previewChoice===j}"><span lang="en" dir="ltr">${esc(c.correction.options[j].en)}</span></button>`).join('')}</div>${button('confirm-choice','confirmChoice',!preview)}`;
    }
    if(a.stage==='read')html+=`<div class="teacher-panel">${text(t('teacher'))}${button('read')}</div>`;
    if(a.stage==='ready')html+=`${c.type==='normal'?text(t('yes'),'nd-feedback'):''}${button('next')}`;
   }
   container.innerHTML=`<div class="nd-game">${html}${feedback?`<div role="status">${text(t(feedback),'nd-feedback')}</div>`:''}${warning?text(t('save'),'warning'):''}</div>`;
  }
  function begin(){state.active={ids:selectRound(d.cards,state.previous,state.history),index:0,stage:'classify',previewChoice:null,words:[null,null,null],liked:false,orders:Object.fromEntries(d.cards.filter(c=>c.type==='silly').map(c=>[c.id,shuffle([0,1,2])]))};view='game';save();}
  function handle(event){
   if(disposed||sent)return;const target=event.target.closest('button');if(!target||!container.contains(target)||target.disabled)return;
   const action=target.dataset.nd,a=state.active;feedback='';
   if(['start','again'].includes(action)){if(!a)begin();else view='game';}
   else if(action==='continue'&&a){view='game';}
   else if(view==='game'&&a){
    const c=byId.get(a.ids[a.index]);
    if(['ok','silly'].includes(action)&&a.stage==='classify'){
     if((action==='ok')===(c.type==='normal'))a.stage=c.type==='normal'?'ready':'fix';else feedback=c.type==='normal'?'retryNormal':'retrySilly';
    }else if(target.dataset.choice!==undefined&&a.stage==='fix'){
     const j=Number(target.dataset.choice);if(Number.isInteger(j)&&c.correction.options[j])a.previewChoice=j;
    }else if(action==='confirm-choice'&&a.stage==='fix'&&Number.isInteger(a.previewChoice)){
     if(c.correction.options[a.previewChoice]?.correct)a.stage='read';else feedback='stillSilly';
    }else if(action==='read'&&a.stage==='read')a.stage='ready';
    else if(action==='next'&&a.stage==='ready'){a.index++;a.stage=a.index===5?'create':'classify';a.previewChoice=null;}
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
  if(state.active&&!([0,1,2].includes(state.active.previewChoice)))state.active.previewChoice=null;
  // Old records may lack option order. Recover it without changing the case set.
  if(state.active){state.active.orders=state.active.orders||{};for(const c of d.cards.filter(c=>c.type==='silly')){const order=state.active.orders[c.id];if(!Array.isArray(order)||order.length!==3||new Set(order).size!==3||order.some(n=>![0,1,2].includes(n)))state.active.orders[c.id]=shuffle([0,1,2]);}}
  container.addEventListener('click',handle);render();
  return()=>{disposed=true;container.removeEventListener('click',handle);container.replaceChildren();};
 }
 root.HanukkahDetectiveA1={mount,selectRound};
})(globalThis);
