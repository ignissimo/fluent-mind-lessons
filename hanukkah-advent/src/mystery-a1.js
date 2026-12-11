(function(root){
 'use strict';
 function mount(container,{onComplete,roundStorage}){
  const d=root.HanukkahMysteryA1Data,e=root.HanukkahMysteryA1Engine,questions=new Map(d.questions.map(q=>[q.id,q])),characters=new Map(d.characters.map(c=>[c.id,c]));
  const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let state={version:1,previous:[],active:null,completed:false},view='menu',starter='student',book=false,translated=false,message=null,unknown=false,similar=null,warning=false,disposed=false,sent=false;
  function valid(a){return a&&Array.isArray(a.ids)&&a.ids.length===2&&a.ids[0]!==a.ids[1]&&a.ids.every(id=>characters.has(id))&&[0,1].includes(a.round)&&['student','teacher'].includes(a.first)&&['student','teacher'].includes(a.turn)&&['ask','guess','reveal','reward'].includes(a.phase)&&Array.isArray(a.journal)&&a.journal.length<=d.questions.length&&new Set(a.journal.map(row=>row.id)).size===a.journal.length&&a.journal.every(row=>questions.has(row.id)&&typeof row.answer==='boolean');}
  try{const saved=roundStorage?.load();if(saved?.version===1){state={version:1,previous:Array.isArray(saved.previous)?saved.previous.filter(id=>characters.has(id)):[],completed:!!saved.completed,active:valid(saved.active)?saved.active:null};if(state.active){const a=state.active;a.draft=typeof a.draft==='string'?a.draft.slice(0,200):'';a.pending=questions.has(a.pending)&&!a.journal.some(row=>row.id===a.pending)?a.pending:null;a.guess=characters.has(a.guess)?a.guess:null;}}}catch{warning=true;}
  const lang=()=>root.HanukkahHelp?.language?.()||'ru',t=key=>d.ui[key],opposite=who=>who==='student'?'teacher':'student';
  function save(){try{if(roundStorage?.save(JSON.parse(JSON.stringify(state)))===false)warning=true;}catch{warning=true;}}
  const hint=value=>`<span class="mg-translation" lang="${lang()}" dir="${lang()==='he'?'rtl':'ltr'}">${esc(value[lang()])}</span>`;
  const text=(value,cls='')=>`<p class="${cls}" lang="en" dir="ltr">${esc(value.en)}</p>${translated?hint(value):''}`;
  const btn=(action,key=action,disabled=false)=>`<button type="button" class="${['start','continue','again','ask','check','round2','reward','light'].includes(action)?'primary':'secondary'}" data-mg="${action}" ${disabled?'disabled':''}>${esc(t(key||action).en)}${translated&&action!=='translate'?hint(t(key||action)):''}</button>`;
  const qbutton=(q,used=false)=>`<button type="button" class="secondary mg-question" data-question="${q.id}" ${used?'disabled':''}><span lang="en" dir="ltr">${esc(q.en)}</span>${used?`<small> · ${esc(t('asked').en)}</small>`:''}${translated?hint(q):''}</button>`;
  const roundLabel=n=>d.tr(`Round ${n+1} of 2`,`Раунд ${n+1} из 2`,`סיבוב ${n+1} מתוך 2`);
  function journal(a){return a.journal.length?`<details class="mg-journal" open><summary>${esc(t('journal').en)}${translated?hint(t('journal')):''}</summary><ol>${a.journal.map(row=>`<li>${text(questions.get(row.id))}<strong>${t(row.answer?'yes':'no').en}</strong>${translated?hint(t(row.answer?'yes':'no')):''}</li>`).join('')}</ol></details>`:'';}
  function render(focus=false){
   if(disposed)return;const a=state.active;let html='';
   if(view==='menu'){
    html=`<div class="mg-secret" aria-hidden="true">?</div>${text(t('intro'),'mg-intro')}${!a?`<fieldset class="mg-first"><legend>${esc(t('first').en)}${translated?hint(t('first')):''}</legend>${['student','teacher'].map(who=>`<button type="button" class="secondary" data-starter="${who}" aria-pressed="${starter===who}">${esc(t(who).en)}${translated?hint(t(who)):''}</button>`).join('')}</fieldset>`:''}${btn(a?'continue':state.completed?'again':'start')}`;
   }else if(a.phase==='reward'){
    html=`<div class="mg-award" aria-hidden="true">✧</div><h2 tabindex="-1">${esc(t('award').en)}</h2>${translated?hint(t('award')):''}${text(t('done'),'mg-intro')}${btn('light')}`;
   }else if(a.phase==='reveal'){
    const c=characters.get(a.ids[a.round]);
    html=`${text(roundLabel(a.round),'eyebrow')}<div class="mg-revealed">${c.image?`<img src="${esc(c.image)}" alt="${esc(c.name)}"><span class="mg-neutral" hidden aria-hidden="true">◎</span>`:'<span class="mg-neutral" aria-hidden="true">◎</span>'}<h2 tabindex="-1">${esc(c.name)}</h2></div>${text(d.tr(`Yes! It’s ${c.name}!`,`Да! Это ${c.name}!`,`כן! זה ${c.name}!`),'mg-intro')}${c.facts.map(f=>text(f,'mg-fact')).join('')}${btn(a.round===0?'round2':'reward')}`;
   }else{
    html=`${text(roundLabel(a.round),'eyebrow')}<div class="mg-turn">${text(t(a.turn==='student'?'studentTurn':'teacherTurn'))}${btn('change')}</div><div class="mg-secret" aria-label="${esc(t('who').en)}">?</div><h2 tabindex="-1">${esc(t('who').en)}</h2>${translated?hint(t('who')):''}`;
    if(a.phase==='guess'){
     html+=`${text(t('think'),'mg-intro')}<div class="mg-guesses">${d.characters.map(c=>`<button type="button" class="secondary" data-guess="${c.id}" aria-pressed="${a.guess===c.id}">${esc(c.name)}</button>`).join('')}</div>${a.guess?text(d.tr(`I think it is ${characters.get(a.guess).name}.`,`Я думаю, это ${characters.get(a.guess).name}.`,`אני חושב/ת שזה ${characters.get(a.guess).name}.`),'mg-spoken'):''}${btn('check',null,!a.guess)}${btn('back')}`;
    }else{
     if(a.journal.length){const last=a.journal[a.journal.length-1];html+=`<div class="mg-answer" role="status">${text(questions.get(last.id))}<strong>${t(last.answer?'yes':'no').en}</strong>${translated?hint(t(last.answer?'yes':'no')):''}</div>`;}
     html+=`<form class="mg-form"><label for="mg-question">${esc(t('question').en)}${translated?hint(t('question')):''}</label><input id="mg-question" type="text" lang="en" dir="ltr" autocomplete="off" maxlength="200" value="${esc(a.draft||'')}" aria-controls="mg-autocomplete"><div id="mg-autocomplete" aria-live="polite"></div><button type="submit" class="secondary" data-mg="prepare">${esc(t('prepare').en)}${translated?hint(t('prepare')):''}</button></form>`;
     if(a.pending){const q=questions.get(a.pending);html+=`<div class="mg-oral">${text(q,'mg-spoken')}${text(t('say'))}${btn('ask')}${btn('edit')}</div>`;}
     if(unknown)html+=`<div class="mg-unknown" role="status">${text(t('unknown'))}${similar?`${text(t('mean'))}${text(similar)}${btn('use')}`:''}${btn('retry')}${btn('openBook')}</div>`;
     html+=`<div class="button-row">${btn('book')}${btn('guess')}</div>`;
     if(book)html+=`<section class="mg-book"><h3 tabindex="-1">${esc(t('bookTitle').en)}</h3>${translated?hint(t('bookTitle')):''}${btn('closeBook')}${d.groups.map((g,i)=>`<h4>${esc(g.en)}</h4>${translated?hint(g):''}${d.questions.filter(q=>q.group===i).map(q=>qbutton(q,a.journal.some(row=>row.id===q.id))).join('')}`).join('')}</section>`;
     else html+=`<section class="mg-recommend"><h3>${esc(t('try').en)}</h3>${translated?hint(t('try')):''}${e.recommendations(a.journal).map(q=>qbutton(q)).join('')}</section>`;
    }
    html+=journal(a);
   }
   container.innerHTML=`<div class="mg-game"><div class="mg-tools">${btn('translate',translated?'hide':'translate')}</div>${html}${message?`<div role="status">${text(message,'mg-message')}</div>`:''}${warning?text(t('save'),'warning'):''}</div>`;
   container.querySelectorAll('.mg-revealed img').forEach(img=>img.addEventListener('error',()=>{img.hidden=true;img.nextElementSibling.hidden=false;},{once:true}));
   if(focus){const el=container.querySelector('.mg-oral .mg-spoken,.mg-book h3,h2');if(el){el.tabIndex=-1;el.focus({preventScroll:true});}}
  }
  function begin(){state.active={ids:e.choose(state.previous),round:0,first:starter,turn:starter,phase:'ask',journal:[],draft:'',pending:null,guess:null};view='game';save();}
  function select(q){const a=state.active;unknown=false;similar=null;book=false;if(a.journal.some(row=>row.id===q.id)){a.pending=null;message=t('duplicate');}else{a.draft=q.en;a.pending=q.id;message=null;}save();render(true);}
  function prepare(){const a=state.active,q=e.parse(a.draft);a.pending=null;message=null;if(q)select(q);else{unknown=true;similar=e.suggest(a.draft,a.journal.map(row=>row.id))[0]||null;save();render();}}
  function action(event){
   if(disposed||sent)return;const b=event.target.closest('button');if(!b||!container.contains(b)||b.disabled||b.type==='submit')return;
   message=null;const key=b.dataset.mg,a=state.active;
   if(key==='translate'){translated=!translated;render();container.querySelector('[data-mg="translate"]').focus();return;}
   if(b.dataset.starter&&view==='menu'){starter=b.dataset.starter;render();container.querySelector(`[data-starter="${starter}"]`).focus();return;}
   if(['start','again'].includes(key)&&view==='menu'&&!a){begin();render(true);return;}
   if(key==='continue'&&a){view='game';render(true);return;}
   if(view!=='game'||!a)return;
   if(b.dataset.question&&a.phase==='ask'){const q=questions.get(b.dataset.question);if(q)select(q);return;}
   if(key==='change'&&['ask','guess'].includes(a.phase))a.turn=opposite(a.turn);
   else if(key==='ask'&&a.phase==='ask'&&a.pending){const q=questions.get(a.pending);if(a.journal.some(row=>row.id===q.id)){message=t('duplicate');a.pending=null;}else{a.journal.push({id:q.id,answer:characters.get(a.ids[a.round]).properties[q.property],player:a.turn});a.turn=opposite(a.turn);a.pending=null;a.draft='';unknown=false;}}
   else if(key==='edit'&&a.phase==='ask'){a.pending=null;}
   else if(['book','openBook'].includes(key)&&a.phase==='ask'){book=true;unknown=false;}
   else if(key==='closeBook'){book=false;}
   else if(key==='use'&&a.phase==='ask'&&unknown&&similar){select(similar);return;}
   else if(key==='retry'){unknown=false;similar=null;}
   else if(key==='guess'&&a.phase==='ask'){a.phase='guess';a.pending=null;a.guess=null;book=false;unknown=false;}
   else if(b.dataset.guess&&a.phase==='guess'&&characters.has(b.dataset.guess))a.guess=b.dataset.guess;
   else if(key==='check'&&a.phase==='guess'&&a.guess){
    if(a.guess===a.ids[a.round])a.phase='reveal';else{const name=characters.get(a.guess).name;message=d.tr(`No, it isn’t ${name}. Keep asking!`,`Нет, это не ${name}. Продолжайте спрашивать!`,`לא, זה לא ${name}. המשיכו לשאול!`);a.phase='ask';a.guess=null;}
   }else if(key==='back'&&a.phase==='guess'){a.phase='ask';a.guess=null;}
   else if(key==='round2'&&a.phase==='reveal'&&a.round===0){a.round=1;a.phase='ask';a.turn=opposite(a.first);a.journal=[];a.draft='';a.pending=null;a.guess=null;}
   else if(key==='reward'&&a.phase==='reveal'&&a.round===1)a.phase='reward';
   else if(key==='light'&&a.phase==='reward'){state.previous=[...a.ids];state.active=null;state.completed=true;save();sent=true;onComplete(true);return;}
   save();render(true);
   const target=container.querySelector(b.dataset.guess?`[data-guess="${b.dataset.guess}"]`:key?`[data-mg="${key}"]`:'.mg-spoken');target?.focus({preventScroll:true});
  }
  function submit(event){event.preventDefault();if(!disposed&&!sent&&view==='game'&&state.active?.phase==='ask')prepare();}
  function input(event){if(!event.target.matches('#mg-question')||view!=='game'||state.active?.phase!=='ask')return;const a=state.active;a.draft=event.target.value.slice(0,200);a.pending=null;unknown=false;similar=null;message=null;container.querySelector('.mg-unknown')?.remove();container.querySelector('.mg-message')?.parentElement.remove();save();container.querySelector('.mg-oral')?.remove();const list=container.querySelector('#mg-autocomplete');list.innerHTML=e.suggest(a.draft,a.journal.map(row=>row.id)).map(q=>qbutton(q)).join('');}
  const languageChanged=()=>render();container.addEventListener('click',action);container.addEventListener('submit',submit);container.addEventListener('input',input);document.addEventListener('help-language-change',languageChanged);render();
  return()=>{disposed=true;container.removeEventListener('click',action);container.removeEventListener('submit',submit);container.removeEventListener('input',input);document.removeEventListener('help-language-change',languageChanged);container.replaceChildren();};
 }
 root.HanukkahMysteryA1={mount};
})(globalThis);
