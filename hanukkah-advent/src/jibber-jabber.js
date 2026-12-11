(function(root){
 'use strict';
 const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 function shuffle(items){const result=[...items];for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;}
 function mount(container,{onComplete}){
  const data=root.HanukkahJibberContent,config=data.config;
  const unique=[...new Map(data.cards.map(card=>[card.id,card])).values()].filter(card=>card.id&&Array.isArray(card.chunks)&&['multipleChoice','wordBuilder','teacherCheck'].includes(card.type));
  const cards=(config.shuffleCards?shuffle(unique):unique).slice(0,Math.max(1,config.cardsPerRound||unique.length));
  let phase='intro',index=0,spacing=0,attempts=0,solved=false,hint=false,revealed=false,notice='',confirming=false,disposed=false,finished=false;
  let real='',jibber='';
  const done=new Set(),options=new Map(cards.map(card=>[card.id,config.shuffleOptions?shuffle(card.options||[]):card.options||[]]));
  const btn=(action,text,style='primary',extra='')=>`<button type="button" class="${style}" data-jj-action="${action}" ${extra}>${text}</button>`;
  const image=(src,alt,cls)=>src?`<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}">`:'';
  function stopAudio(){container.querySelectorAll('audio').forEach(audio=>{if(!audio.paused)audio.pause();});}
  function render(focus=true){
   if(disposed)return;stopAudio();let html='';
   if(phase==='intro')html=`<h2 tabindex="-1">Find the hidden English</h2><p>Read the words aloud. Say them faster. What can you hear?</p><p class="small">Technical preview · Temporary cards only</p>${cards.length?btn('start','Start'):'<p role="status">No test cards are available yet.</p>'}`;
   if(phase==='cards'){
    const card=cards[index];
    const audio=[['Slow audio',card.audioSlow],['Fast audio',card.audioFast],['Audio',card.audio]].filter(([,src])=>src);
    html=`<div data-card-id="${esc(card.id)}"><p class="question-count">Message ${index+1} of ${cards.length}</p><h2 tabindex="-1">Read it aloud</h2><p class="small">Temporary test card · ${esc(card.type)}</p>${image(card.image,'This message','jj-card-image')}<div class="jj-chunks" data-spacing="${spacing}" aria-label="${esc(card.chunks.join(' '))}">${card.chunks.map(chunk=>`<span>${esc(chunk)}</span>`).join('')}</div><p class="small jj-speed" aria-live="polite">${['Slow','Faster','Together'][spacing]}</p>${btn('faster','Say it faster','secondary')}${audio.map(([label,src])=>`<label class="jj-audio">${label}<audio controls preload="none" src="${esc(src)}"></audio></label>`).join('')}`;
    if(card.type==='multipleChoice')html+=`<div class="answer-list" role="group" aria-label="Choose the hidden English">${options.get(card.id).map(option=>`<button type="button" class="secondary answer" data-jj-option="${esc(option)}" ${solved?'disabled':''}>${esc(option)}</button>`).join('')}</div><div class="button-row">${btn('hint','Show a hint','secondary',attempts<config.hintAfter?'disabled':'')}${btn('reveal','Reveal the answer','secondary',attempts<config.revealAfter||solved?'disabled':'')}</div><p class="small">A hint opens after one try. The answer opens after two tries.</p>${hint?`<p class="detective-hint" role="status">${esc(card.hint)}</p>`:''}${notice?`<p class="detective-feedback" role="status">${esc(notice)}</p>`:''}${revealed?`<p class="jj-answer">${esc(card.answer)}</p>`:''}`;
    else html+=`<div class="teacher-panel"><p class="teacher-label">TEST PLACEHOLDER · ${esc(card.type)}</p><p>This card type will be added later. Confirm this test step to continue.</p>${btn('confirm-test','Confirm test card','secondary',solved?'disabled':'')}</div>`;
    html+=`${btn('next','Next card','primary',!solved?'disabled':'')}</div>`;
   }
   if(phase==='create')html=`<h2 tabindex="-1">Create your own Jibber-Jabber</h2><p>You can write your idea or say it aloud.</p><label class="draft-label" for="jj-real">Real word or phrase (optional)</label><input id="jj-real" class="jj-input" autocomplete="off"><label class="draft-label" for="jj-jibber">Your Jibber-Jabber (optional)</label><input id="jj-jibber" class="jj-input" autocomplete="off">${btn('created','Jibber-Jabber created')}${confirming?`<div class="teacher-panel" role="group" aria-labelledby="jj-teacher"><p id="jj-teacher" tabindex="-1">Has the student created and said their own Jibber-Jabber aloud?</p><div class="button-row">${btn('teacher-yes','Yes, complete the game')}${btn('teacher-no','Not yet','secondary')}</div></div>`:''}`;
   if(phase==='reward')html=`<p class="eyebrow">Sound Decoder</p><h2 tabindex="-1">Message decoded!</h2><p>You said the words. You made your own message.</p><p class="small">Technical preview · Final cards and artwork are coming later.</p>${btn('light','Light the fourth candle')}`;
   container.innerHTML=`<div class="jibber-jabber detective" data-jj-phase="${phase}">${image(config.background,'','jj-background')}${image(config.character,'Sound machine','jj-character')}${html}</div>`;
   if(phase==='create'){container.querySelector('#jj-real').value=real;container.querySelector('#jj-jibber').value=jibber;}
   if(focus)container.querySelector('h2')?.focus();
  }
  function mark(){solved=true;done.add(cards[index].id);}
  function click(event){
   if(disposed||finished)return;
   const option=event.target.closest('[data-jj-option]');
   if(option&&phase==='cards'&&!solved&&cards[index].type==='multipleChoice'){
    if(option.dataset.jjOption===cards[index].answer){mark();notice='You found it! '+cards[index].answer;}
    else{attempts++;notice='Say the parts together. Try again.';}
    render(false);container.querySelector(solved?'[data-jj-action="next"]':'[data-jj-action="faster"]').focus();return;
   }
   const action=event.target.closest('[data-jj-action]')?.dataset.jjAction;
   if(action==='start'&&phase==='intro'&&cards.length)phase='cards';
   else if(phase==='cards'){
    if(action==='faster')spacing=(spacing+1)%3;
    else if(action==='hint'&&attempts>=config.hintAfter)hint=true;
    else if(action==='reveal'&&attempts>=config.revealAfter){revealed=true;notice='Read the answer aloud together.';mark();}
    else if(action==='confirm-test'&&cards[index].type!=='multipleChoice')mark();
    else if(action==='next'&&solved){
     if(index+1===cards.length){if(done.size!==cards.length)return;phase='create';}
     else{index++;spacing=0;attempts=0;solved=false;hint=false;revealed=false;notice='';}
    }else return;
   }else if(action==='created'&&phase==='create'){confirming=true;render(false);container.querySelector('#jj-teacher').focus();return;}
   else if(action==='teacher-no'&&phase==='create'){confirming=false;}
   else if(action==='teacher-yes'&&phase==='create'&&confirming&&done.size===cards.length)phase='reward';
   else if(action==='light'&&phase==='reward'){finished=true;onComplete(true);return;}
   else return;
   render();
  }
  function input(event){if(event.target.id==='jj-real')real=event.target.value;if(event.target.id==='jj-jibber')jibber=event.target.value;}
  container.addEventListener('click',click);container.addEventListener('input',input);render(false);
  return()=>{disposed=true;stopAudio();container.removeEventListener('click',click);container.removeEventListener('input',input);container.replaceChildren();};
 }
 root.HanukkahJibber={mount};
})(globalThis);
