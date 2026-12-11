(function(root){
 'use strict';const shuffle=items=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 function mount(container,{onComplete,roundStorage}){
  const d=root.HanukkahWordThiefData,byId=new Map(d.cards.map(c=>[c.id,c]));
  const previousScene=document.body.dataset.scene;document.body.dataset.scene='word-thief';
  let state={version:1,mode:'relaxed',previous:[],active:null,completed:false},view='menu',translated=false,message=null,warning=false,disposed=false,sent=false,secretTimer=null,quickTimer=null,deadline=null;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function valid(a){return a&&Array.isArray(a.ids)&&a.ids.length===6&&new Set(a.ids).size===6&&a.ids.every(id=>byId.has(id))&&Number.isInteger(a.index)&&a.index>=0&&a.index<6&&['setup','secret','explain','saved','reward'].includes(a.phase)&&['relaxed','quick'].includes(a.mode)&&Number.isFinite(a.remaining)&&a.remaining>=0&&a.remaining<=d.quickDuration&&Array.isArray(a.decks)&&a.decks.length===6&&a.decks.every((deck,i)=>Array.isArray(deck)&&deck.length===6&&new Set(deck).size===6&&deck.includes(a.ids[i])&&deck.every(id=>byId.has(id)));}
  try{const saved=roundStorage?.load();if(saved?.version===1){state={version:1,mode:['relaxed','quick'].includes(saved.mode)?saved.mode:'relaxed',previous:Array.isArray(saved.previous)?saved.previous.filter(id=>byId.has(id)):[],completed:!!saved.completed,active:valid(saved.active)?saved.active:null};if(state.active?.phase==='secret')state.active.phase='setup';}}catch{warning=true;}
  const lang=()=>root.HanukkahHelp?.language?.()||'ru',t=key=>d.ui[key],student=a=>a.index%2===0;
  const hint=v=>`<span class="wt-translation" lang="${lang()}" dir="${lang()==='he'?'rtl':'ltr'}">${esc(v[lang()])}</span>`;
  const text=(v,cls='')=>`<p class="${cls}" lang="en" dir="ltr">${esc(v.en)}</p>${translated?hint(v):''}`;
  const btn=(action,key=action)=>`<button type="button" class="${['start','continue','again','show','hide','next','light'].includes(action)?'primary':'secondary'}" data-wt="${action}">${esc(t(key).en)}${translated&&action!=='translate'?hint(t(key)):''}</button>`;
  const picture=c=>`<span class="wt-picture" role="img" aria-label="${esc(c.word.en)}" style="background-position:${(c.sprite%6)*20}% ${Math.floor(c.sprite/6)*25}%"></span>`;
  function save(){try{if(roundStorage?.save(JSON.parse(JSON.stringify(state)))===false)warning=true;}catch{warning=true;}}
  function stopSecret(){root.clearTimeout(secretTimer);secretTimer=null;}
  function stopQuick(){if(deadline&&state.active)state.active.remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));root.clearInterval(quickTimer);quickTimer=null;deadline=null;}
  function clock(){const a=state.active;if(!a)return'';return a.remaining?`<span data-wt-seconds>${a.remaining}</span> s`:`${esc(t('timeout').en)}${translated?hint(t('timeout')):''}`;}
  function ensureQuick(){const a=state.active;if(disposed||sent||view!=='game'||a?.phase!=='explain'||a.mode!=='quick'||a.remaining<=0||quickTimer||document.hidden)return;deadline=Date.now()+a.remaining*1000;quickTimer=root.setInterval(()=>{if(disposed)return;const remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));a.remaining=remaining;const node=container.querySelector('.wt-clock');if(node)node.innerHTML=clock();save();if(!remaining){root.clearInterval(quickTimer);quickTimer=null;deadline=null;}},1000);}
  function savedBook(a){const count=a.phase==='reward'?6:a.index+(a.phase==='saved'?1:0);if(!count)return'';return `<section class="wt-book" aria-label="Saved words">${a.ids.slice(0,count).map(id=>{const c=byId.get(id);return `<span class="wt-saved-word">${picture(c)}<span lang="en" dir="ltr">${esc(c.word.en)}</span></span>`;}).join('')}</section>`;}
  function supports(){return `<details class="wt-support" open><summary>${esc(t('support').en)}</summary><div class="wt-support-grid">${d.support.map(v=>`<div><span lang="en" dir="ltr">${esc(v.en)}</span>${hint(v)}</div>`).join('')}</div></details>`;}
  function render(focus=false){
   if(disposed)return;const a=state.active;let html='';
   if(view==='menu')html=`<div class="wt-book-icon" aria-hidden="true">✧</div>${text(t('intro'),'wt-intro')}${!a?`<div class="button-row wt-modes">${['relaxed','quick'].map(mode=>`<button type="button" class="secondary" data-wt-mode="${mode}" aria-pressed="${state.mode===mode}">${esc(t(mode).en)}${translated?hint(t(mode)):''}</button>`).join('')}</div>`:''}${btn(a?'continue':state.completed?'again':'start')}`;
   else if(a.phase==='reward')html=`<h2 tabindex="-1">${esc(t('reward').en)}</h2>${translated?hint(t('reward')):''}${text(t('done'),'wt-intro')}${savedBook(a)}${btn('light')}`;
   else{
    const c=byId.get(a.ids[a.index]);
    html=`${text(d.tr(`Round ${a.index+1} of 6`,`Раунд ${a.index+1} из 6`,`סיבוב ${a.index+1} מתוך 6`),'eyebrow')}<div class="wt-role" data-explainer="${student(a)?'student':'teacher'}">${text(t(student(a)?'studentRole':'teacherRole'),'wt-role-text')}</div>`;
    if(a.phase==='secret'){
     // Private content uses only spans/divs: the shared help modal must not cache a secret after Hide.
     html+=`<div class="button-row wt-private-controls">${btn('hide')}${btn('more')}</div><section class="wt-secret" aria-label="Secret card"><div class="wt-secret-label"><span lang="en" dir="ltr">${esc(t('secret').en)}</span>${hint(t('secret'))}</div>${picture(c)}<span class="wt-secret-word" lang="en" dir="ltr">${esc(c.word.en)}</span>${hint(c.word)}<div class="wt-ban-heading"><span lang="en" dir="ltr">${esc(t('ban').en)}</span>${hint(t('ban'))}</div><div class="wt-bans">${c.banned.map(v=>`<div class="wt-banned-word"><span lang="en" dir="ltr">${esc(v.en)}</span>${hint(v)}</div>`).join('')}</div><div><span lang="en" dir="ltr">${esc(t('orSecret').en)}</span>${hint(t('orSecret'))}</div></section>`;
    }else if(a.phase==='saved')html=`${html}<h2 tabindex="-1">${esc(t('saved').en)}</h2>${translated?hint(t('saved')):''}<div class="wt-recovered">${picture(c)}<p lang="en" dir="ltr">${esc(c.word.en)}</p>${hint(c.word)}</div>${savedBook(a)}${btn('next',a.index===5?'finish':'next')}`;
    else{
     html+=`${text(t(a.phase==='setup'?(student(a)?'closeTeacher':'closeStudent'):(student(a)?'openTeacher':'openStudent')),'wt-eyes')}${a.phase==='setup'?btn('show'):text(t('explain'))}${a.phase==='explain'&&a.mode==='quick'?`<div class="wt-clock" role="timer" aria-live="off">${clock()}</div>`:''}${message?`<div role="status">${text(message,'wt-message')}</div>`:''}<div class="wt-deck">${a.decks[a.index].map(id=>{const card=byId.get(id);return `<button type="button" class="wt-choice" data-wt-guess="${id}" aria-label="${esc(card.word.en)}" ${a.phase!=='explain'?'disabled':''}>${picture(card)}<span lang="en" dir="ltr">${esc(card.word.en)}</span>${translated?hint(card.word):''}</button>`;}).join('')}</div>${a.phase==='explain'?`${btn('peek')}${supports()}`:''}${savedBook(a)}`;
    }
   }
   container.innerHTML=`<div class="wt-game"><div class="wt-tools">${btn('translate',translated?'hideTranslation':'translate')}</div>${html}${warning?text(t('save'),'warning'):''}</div>`;
   if(focus){const node=container.querySelector('.wt-eyes,.wt-secret-word,h2');if(node){node.tabIndex=-1;node.focus({preventScroll:true});if(a?.phase==='secret')container.querySelector('.wt-secret')?.scrollIntoView?.({block:'nearest',behavior:'instant'});}}
   ensureQuick();
  }
  function begin(){const eligible=d.cards.filter(c=>!state.previous.includes(c.id)),pool=eligible.length>=6?eligible:d.cards;const ids=shuffle(pool).slice(0,6).map(c=>c.id);state.active={ids,decks:ids.map(id=>shuffle([id,...shuffle(pool.filter(c=>c.id!==id)).slice(0,5).map(c=>c.id)])),index:0,phase:'setup',mode:state.mode,remaining:d.quickDuration};view='game';save();}
  function hideSecret(){if(disposed||view!=='game'||state.active?.phase!=='secret')return;stopSecret();state.active.phase='explain';save();render(true);}
  function armSecret(){stopSecret();secretTimer=root.setTimeout(hideSecret,d.secretDuration);}
  function action(event){
   if(disposed||sent)return;const b=event.target.closest('button');if(!b||!container.contains(b)||b.disabled)return;const key=b.dataset.wt,a=state.active;message=null;
   if(key==='translate'){translated=!translated;render();container.querySelector('[data-wt="translate"]').focus();return;}
   if(view==='menu'){
    if(b.dataset.wtMode&&!a){state.mode=b.dataset.wtMode;save();render();container.querySelector(`[data-wt-mode="${state.mode}"]`).focus();return;}
    if(['start','again'].includes(key)&&!a)begin();else if(key==='continue'&&a){view='game';save();}else return;render(true);return;
   }
   stopQuick();
   if(key==='show'&&a.phase==='setup'){a.phase='secret';save();render(true);armSecret();return;}
   if(key==='hide'&&a.phase==='secret'){hideSecret();return;}
   if(key==='more'&&a.phase==='secret'){armSecret();container.querySelector('[data-wt="more"]').focus();return;}
   if(key==='peek'&&a.phase==='explain')a.phase='setup';
   else if(b.dataset.wtGuess&&a.phase==='explain'&&a.decks[a.index].includes(b.dataset.wtGuess)){if(b.dataset.wtGuess===a.ids[a.index])a.phase='saved';else message=t('wrong');}
   else if(key==='next'&&a.phase==='saved'){if(a.index===5)a.phase='reward';else{a.index++;a.phase='setup';a.remaining=d.quickDuration;}}
   else if(key==='light'&&a.phase==='reward'){state.previous=[...a.ids];state.active=null;state.completed=true;save();sent=true;stopSecret();onComplete(true);return;}
   else return;
   save();render(true);
   if(b.dataset.wtGuess&&a.phase==='explain')container.querySelector(`[data-wt-guess="${b.dataset.wtGuess}"]`)?.focus({preventScroll:true});
  }
  function visibility(){if(document.hidden){stopQuick();if(state.active?.phase==='secret'){stopSecret();state.active.phase='setup';render();}save();}else ensureQuick();}
  const changed=()=>render();container.addEventListener('click',action);document.addEventListener('help-language-change',changed);document.addEventListener('visibilitychange',visibility);render();
  return()=>{disposed=true;stopSecret();stopQuick();container.removeEventListener('click',action);document.removeEventListener('help-language-change',changed);document.removeEventListener('visibilitychange',visibility);container.replaceChildren();if(document.body.dataset.scene==='word-thief'){if(previousScene)document.body.dataset.scene=previousScene;else delete document.body.dataset.scene;}};
 }
 root.HanukkahWordThief={mount};
})(globalThis);
