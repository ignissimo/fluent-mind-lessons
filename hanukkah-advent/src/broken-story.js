(function(root){
 'use strict';
 function mount(container,{onComplete,roundStorage}){
  const d=root.HanukkahBrokenStoryData,all=new Map(Object.values(d.banks).flat().map(c=>[c.id,c])),links=new Map(d.connectors.map(c=>[c.id,c])),ends=new Map(d.endings.map(c=>[c.id,c]));
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const oldScene=document.body.dataset.scene;document.body.dataset.scene='broken-story';
  let state={version:1,previous:{},active:null,lastStory:null,completed:false},view='menu',swapping=false,translated=false,warning=false,disposed=false,sent=false;
  function validCards(cards){return cards&&d.keys.every(key=>d.banks[key].some(c=>c.id===cards[key]));}
  function validLines(lines){return Array.isArray(lines)&&lines.every((s,i)=>s&&s.player===(i%2?'teacher':'student')&&links.has(s.connector)&&Array.isArray(s.cards)&&s.cards.length>0&&s.cards.every(k=>d.keys.includes(k))&&typeof s.text==='string'&&s.text.length<=280);}
  function validStory(s){return s&&validCards(s.cards)&&validLines(s.sentences)&&ends.has(s.ending);}
  function validActive(a){return a&&validCards(a.cards)&&validLines(a.sentences)&&['build','ending','page'].includes(a.phase)&&typeof a.swapped==='boolean'&&Array.isArray(a.selected)&&new Set(a.selected).size===a.selected.length&&a.selected.every(k=>d.keys.includes(k))&&(!a.connector||links.has(a.connector))&&typeof a.draft==='string'&&a.draft.length<=280&&(!a.ending||ends.has(a.ending));}
  try{const saved=roundStorage?.load();if(saved?.version===1){state={version:1,previous:validCards(saved.previous)?saved.previous:{},active:validActive(saved.active)?saved.active:null,lastStory:validStory(saved.lastStory)?saved.lastStory:null,completed:!!saved.completed};}}catch{warning=true;}
  const lang=()=>root.HanukkahHelp?.language?.()||'ru',t=key=>d.ui[key];
  const hint=v=>`<span class="bs-translation" lang="${lang()}" dir="${lang()==='he'?'rtl':'ltr'}">${esc(v[lang()])}</span>`;
  const text=(v,cls='')=>`<p class="${cls}" lang="en" dir="ltr">${esc(v.en)}</p>${translated?hint(v):''}`;
  const btn=(action,key=action,disabled=false)=>`<button type="button" class="${['start','continue','again','confirm','ending','finish','light'].includes(action)?'primary':'secondary'}" data-bs="${action}" ${disabled?'disabled':''}>${esc(t(key).en)}${translated&&action!=='translate'?hint(t(key)):''}</button>`;
  const picture=c=>`<span class="bs-picture" role="img" aria-label="${esc(c.word.en)}" style="background-position:${c.sprite%6*20}% ${Math.floor(c.sprite/6)*100/3}%"></span>`;
  const used=a=>new Set(a.sentences.flatMap(s=>s.cards));
  const canEnd=a=>used(a).size===4&&a.sentences.length>=2;
  if(state.active&&state.active.phase==='page'&&!state.active.ending)state.active.phase='ending';
  if(state.active&&state.active.phase!=='build'&&!canEnd(state.active))state.active.phase='build';
  const connectorOptions=a=>a.sentences.length?d.connectors.slice(2):d.connectors.slice(0,2);
  function save(){try{if(roundStorage?.save(JSON.parse(JSON.stringify(state)))===false)warning=true;}catch{warning=true;}}
  function cards(a,interactive){const done=used(a);return `<div class="bs-cards">${d.keys.map(key=>{const c=all.get(a.cards[key]),label=d.categories[key];return interactive?`<button type="button" class="bs-card ${done.has(key)?'bs-used':''}" data-bs-use="${key}" aria-pressed="${a.selected.includes(key)}"><b>${esc(label.en)}</b>${picture(c)}<span lang="en" dir="ltr">${esc(c.word.en)}</span>${hint(c.word)}${done.has(key)?`<small>${esc(t('used').en)}</small>`:''}</button>`:`<div class="bs-card"><b>${esc(label.en)}</b>${picture(c)}<span lang="en" dir="ltr">${esc(c.word.en)}</span>${hint(c.word)}</div>`;}).join('')}</div>`;}
  function page(story){const hasWriting=story.sentences.some(s=>s.text.trim());return `<article class="bs-page"><h2 tabindex="-1">${esc(t('page').en)}</h2>${cards(story,false)}${hasWriting?`<ol class="bs-book-lines">${story.sentences.map(s=>`<li>${text(links.get(s.connector).word,'bs-book-link')}${s.text.trim()?`<p class="bs-written" lang="en" dir="ltr">${esc(s.text)}</p>`:text(t('oralLine'),'bs-oral-line')}</li>`).join('')}</ol>`:text(t('oralPage'),'bs-oral-page')}${text(ends.get(story.ending).word,'bs-ending-line')}</article>`;}
  function render(focus=false){
   if(disposed)return;const a=state.active;let html='';
   if(view==='menu')html=`<div class="bs-book-icon" aria-hidden="true">✦</div>${text(t('intro'),'bs-intro')}${btn(a?'continue':state.completed?'again':'start')}${state.lastStory?btn('last'):''}`;
   else if(view==='archive')html=`${page(state.lastStory)}${btn('menu')}`;
   else if(a.phase==='page')html=`${page(a)}<h2 tabindex="-1">${esc(t('reward').en)}</h2>${translated?hint(t('reward')):''}${text(t('done'))}${btn('light')}`;
   else if(a.phase==='ending')html=`<h2 tabindex="-1">${esc(t('ending').en)}</h2>${translated?hint(t('ending')):''}${cards(a,false)}<div class="bs-endings">${d.endings.map(end=>`<button type="button" class="secondary" data-bs-end="${end.id}" aria-pressed="${a.ending===end.id}"><span lang="en" dir="ltr">${esc(end.word.en)}</span>${hint(end.word)}</button>`).join('')}</div>${text(t('sayEnd'))}${btn('finish','finish',!a.ending)}${btn('back')}`;
   else{
    const done=used(a),player=a.sentences.length%2?'teacher':'student';
    html=`<div class="bs-turn" data-player="${player}">${text(t(player))}</div>${text(t('select'))}${cards(a,true)}${btn('change','change',a.swapped||done.size===4)}${a.swapped?text(t('changed'),'small'):''}${swapping?`<section class="bs-swap"><p>${esc(t('swapHint').en)}</p>${translated?hint(t('swapHint')):''}<div class="button-row">${d.keys.map(key=>`<button type="button" class="secondary" data-bs-swap="${key}" ${done.has(key)?'disabled':''}>${esc(d.categories[key].en)}${translated?hint(d.categories[key]):''}</button>`).join('')}${btn('cancel')}</div></section>`:''}<div class="bs-sentence-panel">${text(t('link'))}<div class="bs-links">${connectorOptions(a).map(c=>`<button type="button" class="secondary" data-bs-link="${c.id}" aria-pressed="${a.connector===c.id}"><span lang="en" dir="ltr">${esc(c.word.en)}</span>${hint(c.word)}</button>`).join('')}</div>${support()}<label for="bs-draft">${esc(t('optional').en)}${translated?hint(t('optional')):''}</label><textarea id="bs-draft" lang="en" dir="ltr" rows="2" maxlength="280">${esc(a.draft)}</textarea>${text(t('oral'),'small')}${btn('confirm','confirm',!a.selected.length||!connectorOptions(a).some(c=>c.id===a.connector))}</div>${text(d.tr(`${done.size} of 4 cards used`,`${done.size} из 4 карточек использовано`,`${done.size} מתוך 4 קלפים בשימוש`),'bs-progress')}${btn('ending','ending',!canEnd(a))}${!canEnd(a)?text(t('endingHint'),'small'):''}${a.sentences.length?`<details class="bs-told"><summary>${esc(t('page').en)} · ${a.sentences.length}</summary><ol>${a.sentences.map(s=>`<li><b>${esc(t(s.player).en)}</b> · <span lang="en" dir="ltr">${esc(s.text||links.get(s.connector).word.en)}</span></li>`).join('')}</ol></details>`:''}`;
   }
   container.innerHTML=`<div class="bs-game"><div class="bs-tools">${btn('translate',translated?'hide':'translate')}</div>${html}${warning?text(t('save'),'warning'):''}</div>`;
   if(focus){const node=container.querySelector('.bs-turn,h2');if(node){node.tabIndex=-1;node.focus({preventScroll:true});}}
  }
  function support(){return `<details class="bs-support" open><summary>${esc(t('support').en)}</summary><div>${d.support.map(v=>`<span><b lang="en" dir="ltr">${esc(v.en)}</b>${hint(v)}</span>`).join('')}</div></details>`;}
  function begin(){state.active={cards:Object.fromEntries(d.keys.map(key=>{const pool=d.banks[key].filter(c=>c.id!==state.previous[key]);return[key,pool[Math.floor(Math.random()*pool.length)].id];})),phase:'build',sentences:[],selected:[],connector:null,draft:'',ending:null,swapped:false};view='game';save();}
  function action(event){
   if(disposed||sent)return;const b=event.target.closest('button');if(!b||!container.contains(b)||b.disabled)return;const key=b.dataset.bs,a=state.active;
   if(key==='translate'){translated=!translated;render();container.querySelector('[data-bs="translate"]').focus();return;}
   if(key==='last'&&view==='menu'&&state.lastStory){view='archive';render(true);return;}
   if(key==='menu'&&view==='archive'){view='menu';render(true);return;}
   if(view==='menu'){if(['start','again'].includes(key)&&!a)begin();else if(key==='continue'&&a)view='game';else return;render(true);return;}
   if(view!=='game'||!a)return;
   if(a.phase==='build'){
    if(b.dataset.bsUse&&d.keys.includes(b.dataset.bsUse)){const kind=b.dataset.bsUse;a.selected=a.selected.includes(kind)?a.selected.filter(k=>k!==kind):[...a.selected,kind];}
    else if(b.dataset.bsLink&&connectorOptions(a).some(c=>c.id===b.dataset.bsLink))a.connector=b.dataset.bsLink;
    else if(key==='change'&&!a.swapped&&used(a).size<4)swapping=true;
    else if(key==='cancel')swapping=false;
    else if(b.dataset.bsSwap&&swapping&&!a.swapped&&d.keys.includes(b.dataset.bsSwap)&&!used(a).has(b.dataset.bsSwap)){const kind=b.dataset.bsSwap,pool=d.banks[kind].filter(c=>c.id!==a.cards[kind]);a.cards[kind]=pool[Math.floor(Math.random()*pool.length)].id;a.swapped=true;a.selected=[];swapping=false;}
    else if(key==='confirm'&&a.selected.length&&connectorOptions(a).some(c=>c.id===a.connector)){a.sentences.push({player:a.sentences.length%2?'teacher':'student',connector:a.connector,cards:[...a.selected],text:a.draft.trim()});a.selected=[];a.connector=null;a.draft='';swapping=false;}
    else if(key==='ending'&&canEnd(a))a.phase='ending';
    else return;
   }else if(a.phase==='ending'){
    if(b.dataset.bsEnd&&ends.has(b.dataset.bsEnd))a.ending=b.dataset.bsEnd;
    else if(key==='back')a.phase='build';
    else if(key==='finish'&&a.ending&&canEnd(a))a.phase='page';
    else return;
   }else if(key==='light'&&a.phase==='page'&&a.ending&&canEnd(a)){state.previous={...a.cards};state.lastStory={cards:{...a.cards},sentences:JSON.parse(JSON.stringify(a.sentences)),ending:a.ending};state.active=null;state.completed=true;save();sent=true;onComplete(true);return;}
   else return;
   save();render(key==='confirm'||key==='ending'||key==='finish'||key==='back');
   const selector=b.dataset.bsUse?`[data-bs-use="${b.dataset.bsUse}"]`:b.dataset.bsLink?`[data-bs-link="${b.dataset.bsLink}"]`:b.dataset.bsEnd?`[data-bs-end="${b.dataset.bsEnd}"]`:key==='change'?'.bs-swap p':key==='cancel'?'[data-bs="change"]':b.dataset.bsSwap?'[data-bs="change"]':null;
   if(selector){const node=container.querySelector(selector);if(node){if(!node.matches('button'))node.tabIndex=-1;node.focus({preventScroll:true});}}
  }
  function input(event){if(!disposed&&!sent&&view==='game'&&state.active?.phase==='build'&&event.target.id==='bs-draft'){state.active.draft=event.target.value.slice(0,280);save();}}
  const changed=()=>render();container.addEventListener('click',action);container.addEventListener('input',input);document.addEventListener('help-language-change',changed);render();
  return()=>{disposed=true;container.removeEventListener('click',action);container.removeEventListener('input',input);document.removeEventListener('help-language-change',changed);container.replaceChildren();if(document.body.dataset.scene==='broken-story'){if(oldScene)document.body.dataset.scene=oldScene;else delete document.body.dataset.scene;}};
 }
 root.HanukkahBrokenStory={mount};
})(globalThis);
