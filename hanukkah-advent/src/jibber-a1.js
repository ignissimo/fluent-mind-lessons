(function(root){
 'use strict';const shuffle=items=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 function mount(container,{onComplete,roundStorage}){
  const d=root.HanukkahJibberA1Data,byId=new Map(d.cards.map(c=>[c.id,c])),palette=[...new Set(d.creativeIds.flatMap(id=>byId.get(id).chunks))];
  const oldScene=document.body.dataset.scene;document.body.dataset.scene='jibber-a1';
  const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let state={version:1,previous:[],active:null,completed:false},view='menu',translated=false,message=null,disposed=false,sent=false,warning=false,playing=null,audioRun=0;
  function valid(a){return a&&Array.isArray(a.ids)&&a.ids.length===8&&new Set(a.ids).size===8&&a.ids.every(id=>byId.has(id))&&Number.isInteger(a.index)&&a.index>=0&&a.index<8&&['cards','create','reward'].includes(a.phase)&&['choose','repeat','ready'].includes(a.status)&&[0,1,2].includes(a.spacing)&&Array.isArray(a.built)&&a.built.length<=3&&new Set(a.built).size===a.built.length&&a.built.every(v=>palette.includes(v))&&(!a.goal||d.creativeIds.includes(a.goal));}
  try{const saved=roundStorage?.load();if(saved?.version===1){state={version:1,previous:Array.isArray(saved.previous)?saved.previous.filter(id=>byId.has(id)):[],completed:!!saved.completed,active:valid(saved.active)?saved.active:null};}}catch{warning=true;}
  if(state.active){const a=state.active;a.orders=a.orders&&typeof a.orders==='object'&&!Array.isArray(a.orders)?a.orders:{};for(const id of a.ids){const order=a.orders[id];if(!Array.isArray(order)||order.length!==3||new Set(order).size!==3||order.some(i=>![0,1,2].includes(i)))a.orders[id]=shuffle([0,1,2]);}if(!Array.isArray(a.palette)||a.palette.length!==palette.length||new Set(a.palette).size!==palette.length||a.palette.some(p=>!palette.includes(p)))a.palette=shuffle(palette);}
  const lang=()=>root.HanukkahHelp?.language?.()||'ru',t=key=>d.ui[key];
  const hint=value=>`<span class="ja-translation" lang="${lang()}" dir="${lang()==='he'?'rtl':'ltr'}">${esc(value[lang()])}</span>`;
  const text=(value,cls='')=>`<p class="${cls}" lang="en" dir="ltr">${esc(value.en)}</p>${translated?hint(value):''}`;
  const btn=(action,key=action,disabled=false)=>`<button type="button" class="${['start','continue','again','faster','said','next','created','light'].includes(action)?'primary':'secondary'}" data-ja="${action}" ${disabled?'disabled':''}>${esc(t(key||action).en)}${translated&&action!=='translate'?hint(t(key||action)):''}</button>`;
  function save(){try{if(roundStorage?.save(JSON.parse(JSON.stringify(state)))===false)warning=true;}catch{warning=true;}}
  function stopAudio(){audioRun++;if(playing){playing.pause();playing.removeAttribute?.('src');playing=null;}}
  const assembled=a=>a.goal&&a.built.length===byId.get(a.goal).chunks.length&&a.built.every((v,i)=>v===byId.get(a.goal).chunks[i]);
  const gap=s=>['clamp(.65rem,3vw,2.2rem)','.35rem','.05rem'][s];
  function render(focus=false,speedFrom=null){
   if(disposed)return;stopAudio();const a=state.active;let html='';
   if(view==='menu')html=`<div class="ja-intro-bubbles" aria-hidden="true"><span>?</span><span>!</span><span>?</span></div>${text(t('intro'),'ja-intro')}${btn(a?'continue':state.completed?'again':'start')}`;
   else if(a.phase==='reward')html=`<div class="ja-badge" aria-hidden="true">✧</div><h2 tabindex="-1">${esc(t('reward').en)}</h2>${translated?hint(t('reward')):''}${text(t('done'),'ja-intro')}${btn('light')}`;
   else if(a.phase==='create'){
    html=`<h2 tabindex="-1">${esc(t('create').en)}</h2>${translated?hint(t('create')):''}${text(t('goal'))}<div class="ja-goals">${d.creativeIds.map(id=>{const c=byId.get(id);return `<button type="button" class="secondary" data-ja-goal="${id}" aria-pressed="${a.goal===id}"><span lang="en" dir="ltr">${esc(c.answer.en)}</span>${hint(c.answer)}</button>`;}).join('')}</div>`;
    if(a.goal){const c=byId.get(a.goal);html+=`${text(t('build'))}<div class="ja-built" role="status" aria-label="${esc(t('yourParts').en)}" lang="en" dir="ltr">${a.built.length?esc(a.built.join(' — ').toUpperCase()):'…'}</div><div class="ja-palette">${a.palette.map(part=>`<button type="button" class="secondary" data-ja-part="${esc(part)}" ${a.built.includes(part)||a.built.length>=c.chunks.length?'disabled':''}><span lang="en" dir="ltr">${esc(part.toUpperCase())}</span></button>`).join('')}</div><div class="button-row">${btn('undo',null,!a.built.length)}${btn('clear')}${btn('model')}</div>${a.showModel?`<p class="ja-model" lang="en" dir="ltr">${esc(c.chunks.join(' — ').toUpperCase())}</p>`:''}${a.built.length===c.chunks.length&&!assembled(a)?text(t('try'),'ja-message'):''}${assembled(a)?`<div class="teacher-panel">${text(t('repeat'))}${btn('created')}</div>`:''}`;}
   }else{
    const c=byId.get(a.ids[a.index]),revealed=a.status!=='choose';
    html=`${text(d.tr(`Card ${a.index+1} of 8`,`Карточка ${a.index+1} из 8`,`כרטיס ${a.index+1} מתוך 8`),'eyebrow')}${text(t(a.spacing===0?'slow':'fast'),'ja-instruction')}${c.image?`<img class="ja-image" src="${esc(c.image)}" alt="Sound riddle">`:''}<div class="ja-parts ${speedFrom!==null?'ja-joining':''}" data-ja-spacing="${a.spacing}" style="--part-gap:${gap(a.spacing)};--old-gap:${gap(speedFrom??a.spacing)}" lang="en" dir="ltr" aria-label="${esc(c.chunks.join(' — '))}">${c.chunks.map((part,i)=>`${i?'<span class="ja-dash" aria-hidden="true">—</span>':''}<span>${esc(part.toUpperCase())}</span>`).join('')}</div><div class="button-row ja-speed-buttons">${btn('faster',null,a.spacing===2)}${a.spacing?btn('resetSpeed'):''}</div><div class="ja-audio">${[['slow','audioSlow'],['fast','audioFast'],['word','audioWord']].filter(([key,field])=>c[field]&&(key!=='word'||revealed)).map(([key,field])=>`<button type="button" class="secondary" data-ja-audio="${key}">${esc(t(field).en)}${translated?hint(t(field)):''}</button>`).join('')}</div>`;
    if(!revealed&&a.spacing>0)html+=`${text(t('choose'))}<div class="ja-options">${a.orders[c.id].map(i=>`<button type="button" class="secondary" data-ja-option="${esc(c.options[i].en)}"><span lang="en" dir="ltr">${esc(c.options[i].en)}</span>${translated?hint(c.options[i]):''}</button>`).join('')}</div>${btn('help')}`;
    if(revealed)html+=`<div class="ja-answer" role="status"><p class="ja-real-word" lang="en" dir="ltr">${esc(c.answer.en)}</p>${hint(c.answer)}</div>${a.status==='repeat'?`<div class="teacher-panel">${text(t('repeat'))}${btn('said')}</div>`:btn('next')}`;
   }
   container.innerHTML=`<div class="ja-game"><div class="ja-tools">${btn('translate',translated?'hide':'translate')}</div>${html}${message?`<div role="status">${text(message,'ja-message')}</div>`:''}${warning?text(t('save'),'warning'):''}</div>`;
   if(focus){const target=container.querySelector('.ja-real-word')||container.querySelector('h2,.ja-instruction');if(target){target.tabIndex=-1;target.focus({preventScroll:true});}}
  }
  function begin(){const pool=shuffle(d.cards.filter(c=>!state.previous.includes(c.id))).concat(shuffle(d.cards.filter(c=>state.previous.includes(c.id))));const ids=pool.slice(0,8).map(c=>c.id);state.active={ids,index:0,phase:'cards',status:'choose',spacing:0,orders:Object.fromEntries(ids.map(id=>[id,shuffle([0,1,2])])),goal:null,built:[],palette:shuffle(palette),showModel:false};view='game';save();}
  function play(key){const a=state.active;if(a?.phase!=='cards')return;const c=byId.get(a.ids[a.index]),field={slow:'audioSlow',fast:'audioFast',word:'audioWord'}[key];if(!field||!c[field]||(key==='word'&&a.status==='choose'))return;stopAudio();const token=audioRun;try{playing=new root.Audio(c[field]);const result=playing.play();result?.catch(()=>{if(!disposed&&token===audioRun){message=t('audioError');render();}});}catch{message=t('audioError');render();}}
  function click(event){
   if(disposed||sent)return;const b=event.target.closest('button');if(!b||!container.contains(b)||b.disabled)return;const key=b.dataset.ja,a=state.active;message=null;
   if(b.dataset.jaAudio){play(b.dataset.jaAudio);return;}
   if(key==='translate'){translated=!translated;render();container.querySelector('[data-ja="translate"]').focus();return;}
   if(view==='menu'){
    if(['start','again'].includes(key)&&!a)begin();else if(key==='continue'&&a)view='game';else return;render(true);return;
   }
   let speedFrom=null;
   if(a.phase==='cards'){
    const c=byId.get(a.ids[a.index]);
    if(key==='faster'){speedFrom=a.spacing;a.spacing=Math.min(2,a.spacing+1);}
    else if(key==='resetSpeed')a.spacing=0;
    else if(b.dataset.jaOption&&a.status==='choose'&&a.spacing>0&&c.options.some(o=>o.en===b.dataset.jaOption)){a.status='repeat';if(b.dataset.jaOption!==c.answer.en)message=t('together');}
    else if(key==='help'&&a.status==='choose'&&a.spacing>0){a.status='repeat';message=t('together');}
    else if(key==='said'&&a.status==='repeat')a.status='ready';
    else if(key==='next'&&a.status==='ready'){if(a.index===7)a.phase='create';else{a.index++;a.status='choose';a.spacing=0;}}
    else return;
   }else if(a.phase==='create'){
    if(b.dataset.jaGoal&&d.creativeIds.includes(b.dataset.jaGoal)){a.goal=b.dataset.jaGoal;a.built=[];a.showModel=false;}
    else if(b.dataset.jaPart&&a.goal&&a.palette.includes(b.dataset.jaPart)&&!a.built.includes(b.dataset.jaPart)&&a.built.length<byId.get(a.goal).chunks.length)a.built.push(b.dataset.jaPart);
    else if(key==='undo')a.built.pop();
    else if(key==='clear'){a.built=[];a.showModel=false;}
    else if(key==='model'&&a.goal)a.showModel=true;
    else if(key==='created'&&assembled(a))a.phase='reward';
    else return;
   }else if(key==='light'&&a.phase==='reward'){state.previous=[...a.ids];state.active=null;state.completed=true;save();sent=true;stopAudio();onComplete(true);return;}
   else return;
   save();render(true,speedFrom);
   let focusSelector=key==='said'?'[data-ja="next"]':key==='next'?'.ja-instruction':key==='faster'?'[data-ja="faster"]':key==='resetSpeed'?'[data-ja="faster"]':b.dataset.jaGoal?`[data-ja-goal="${b.dataset.jaGoal}"]`:b.dataset.jaPart?(assembled(a)?'[data-ja="created"]':'.ja-built'):key==='undo'||key==='clear'||key==='model'?`[data-ja="${key}"]`:null;
   if(focusSelector){const node=container.querySelector(focusSelector);if(node){if(!node.matches('button'))node.tabIndex=-1;node.focus({preventScroll:true});}}
  }
  const changed=()=>render();container.addEventListener('click',click);document.addEventListener('help-language-change',changed);render();
  return()=>{disposed=true;stopAudio();container.removeEventListener('click',click);document.removeEventListener('help-language-change',changed);container.replaceChildren();if(document.body.dataset.scene==='jibber-a1'){if(oldScene)document.body.dataset.scene=oldScene;else delete document.body.dataset.scene;}};
 }
 root.HanukkahJibberA1={mount};
})(globalThis);
