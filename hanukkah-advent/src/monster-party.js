(function(root){
 'use strict';
 function mount(container,{onComplete}){
  const data=root.HanukkahPartyContent;
  const previousScene=document.body.dataset.scene;
  document.body.dataset.scene='monster-party';
  const stories=Object.fromEntries(data.visits.map(v=>[v.id,{known:false,ready:false,done:false,searched:new Set(),gift:null,listened:false,friend:false,helper:null,decoration:null}]));
  const hidingPlace=data.places[Math.floor(Math.random()*data.places.length)].id;
  let phase='intro',visit=null,notice='',role=null,scenario=null,reveal=false,disposed=false,finished=false;
  const button=(action,text,style='primary',extra='')=>`<button type="button" class="${style}" data-party-action="${action}" ${extra}>${text}</button>`;
  const monster=id=>data.monsters.find(m=>m.id===id);
  const portrait=(id,small=false)=>{const m=monster(id);return `<figure class="party-portrait ${small?'party-small':''}"><span class="party-photo"><img src="${m.image}" alt="${m.alt}" loading="eager"></span><figcaption>${m.line}</figcaption></figure>`;};
  const count=()=>Object.values(stories).filter(s=>s.done).length;
  function render(focus=true){
   if(disposed)return;let html='';
   if(phase==='intro')html=`<p class="eyebrow">A1 · PLAY TOGETHER</p><h2 tabindex="-1">A party in the Box of Wonders!</h2><p>Our friends are here. But the party is not ready!</p><p>Find a present. Open a box. Make some lights.</p><div class="party-welcome-friends">${portrait('happy',true)}${portrait('love',true)}</div>${button('start','Let’s help!')}`;
   if(phase==='hall')html=`<h2 tabindex="-1">Let’s get ready!</h2><p class="party-progress" role="status">${count()} of 3 jobs done</p><div class="party-hall">${data.visits.map(v=>`<button type="button" class="party-door ${stories[v.id].done?'party-done':''}" data-party-visit="${v.id}"><span class="party-prop" aria-hidden="true">${v.icon}</span><strong>${v.title}</strong><span>${stories[v.id].done?'Done! Let’s look again.':'Who needs help?'}</span></button>`).join('')}</div>${count()===3?`<p>Our friends are ready. Now make a surprise!</p>${button('surprise','My turn!')}`:'<p>Choose a door.</p>'}`;
   if(phase==='story'){
    const episode=data.visits.find(v=>v.id===visit),state=stories[visit];
    html=`${button('hall','Back to the party','quiet')}<h2 tabindex="-1">${episode.title}</h2>`;
    if(!state.known){
     html+=`<div class="party-mystery-door" aria-hidden="true"><span>?</span></div><blockquote class="party-speech">${episode.clue}</blockquote><p>How does our friend feel?</p><div class="party-feelings">${episode.choices.map(id=>`<button type="button" class="secondary" data-party-feeling="${id}">${id}</button>`).join('')}</div>`;
    }else{
     html+=`<div class="party-story-layout">${portrait(episode.feeling)}<div class="party-task">`;
     if(state.done)html+=`<h3>We did it together!</h3><p>Thank you, my friend!</p>${button('hall','Back to the party')}`;
     else if(visit==='present'){
      if(!state.ready)html+=`<blockquote class="party-speech">I’m sad. Where is my present?</blockquote><p>Look for the present.</p><div class="party-search">${data.places.map(place=>`<button type="button" class="party-place" data-party-place="${place.id}" ${state.searched.has(place.id)?'disabled':''}><span aria-hidden="true">${place.icon}</span>${place.text}${state.searched.has(place.id)?'<small>No present here.</small>':''}</button>`).join('')}</div>`;
      else if(!state.gift)html+=`<div class="party-surprise" aria-label="The missing present">🎁</div><p>Here it is! ${data.places.find(p=>p.id===hidingPlace).text}.</p><p>Choose a ribbon.</p><div class="button-row">${['blue','yellow','pink'].map(color=>`<button type="button" class="secondary party-ribbon ribbon-${color}" data-party-gift="${color}">${color}</button>`).join('')}</div>`;
      else html+=`<div class="party-surprise ribbon-${state.gift}" aria-label="A present with a ${state.gift} ribbon">🎁</div><p>A ${state.gift} present. It’s for you!</p>${speech('Here you are!','Thank you!')}`;
     }else if(visit==='box'){
      if(state.ready)html+=`<div class="party-surprise" aria-label="A small cat in the box">🐈</div><p>A cat! It’s small.</p>${speech('Hello, cat!','Come and play!')}`;
      else html+=`<blockquote class="party-speech">I’m scared. Can you help?</blockquote><div class="party-surprise" aria-hidden="true">📦</div>${state.listened?'<p class="party-clue">Meow! Meow! It’s small.</p>':''}${state.helper?`<div class="party-helper">${portrait(state.helper,true)}<p>Come with me. We can try together.</p></div>`:''}<div class="party-actions">${button('open-box','Open it.','secondary')}${button('friend','Ask a friend.','secondary')}${button('listen','Listen again.','secondary')}</div>${state.friend&&!state.helper?`<p>Choose a friend.</p><div class="party-helper-picks">${['brave','love'].map(id=>`<button type="button" class="secondary" data-party-helper="${id}">${portrait(id,true)}Come with me.</button>`).join('')}</div>`:''}`;
     }else{
      if(!state.decoration)html+=`<blockquote class="party-speech">I’m angry. My stars are broken!</blockquote><div class="party-broken" aria-hidden="true">✦ · ✧ · ✦</div><p>Let’s make new lights. You choose!</p><div class="party-actions">${[['star','Stars','✦'],['moon','Moons','☾'],['heart','Hearts','♡']].map(([id,label,icon])=>`<button type="button" class="secondary" data-party-decoration="${id}"><span aria-hidden="true">${icon}</span> ${label}</button>`).join('')}</div>`;
      else html+=`<div class="party-garland" aria-label="New ${state.decoration} lights">${Array(5).fill({star:'✦',moon:'☾',heart:'♡'}[state.decoration]).join(' ')}</div><p>Our new lights! We made them together.</p>${speech('Can I help?','Yes, please. Thank you!')}`;
     }
     html+='</div></div>';
    }
    if(notice)html+=`<p class="detective-hint" role="status">${notice}</p>`;
   }
   if(phase==='role'){
    html=`<h2 tabindex="-1">Your surprise!</h2><p>Teacher, look away. Choose a monster.</p>${role&&!reveal?`<div class="party-hidden" aria-label="Your monster is hidden">?</div>${button('show-role','Show my monster','secondary')}`:`<div class="party-cast">${data.monsters.map(m=>`<button type="button" class="party-monster ${role===m.id?'party-selected':''}" data-party-role="${m.id}">${portrait(m.id)}<span>${m.id==='love'?'I love…':m.id}</span></button>`).join('')}</div>`}${role?`<p>What’s in your story?</p><div class="party-actions">${data.scenarios.map(s=>`<button type="button" class="secondary ${scenario===s.id?'party-selected':''}" data-party-scenario="${s.id}" aria-pressed="${scenario===s.id}"><span aria-hidden="true">${s.icon}</span> ${s.text}</button>`).join('')}</div><div class="party-role-words"><p>Teacher, guess!</p><p>Are you happy? Are you sad? Are you scared?</p><p>Can you help? Do you love cats?</p><p>Yes, I am. / No, I’m not.</p><p>I’m… / I can… / I love…</p></div><div class="teacher-panel"><p class="teacher-label">TEACHER CONFIRMATION</p><p>Has the child shared a story and answered your questions? A word or a short phrase is enough.</p>${button('confirm-role','We told our story!','primary',!scenario?'disabled':'')}</div>`:''}${button('hall','Back to the party','quiet')}`;
   }
   if(phase==='reward')html=`<p class="eyebrow">PARTY HELPER</p><h2 tabindex="-1">The party is ready!</h2><div class="party-garland" aria-hidden="true">✦ ♡ ☾ ♡ ✦</div><div class="party-finale">${data.monsters.map(m=>portrait(m.id,true)).join('')}</div><p>We found it. We tried. We helped.</p><p>All our friends can join the party!</p>${button('light','Light the first candle')}`;
   container.innerHTML=`<div class="monster-party detective" data-party-phase="${phase}">${html}</div>`;
   if(focus)container.querySelector('h2')?.focus();
  }
  function speech(first,second){return `<div class="party-say"><p>Say it together.</p><p><strong>${first}</strong></p><p>${second}</p></div><div class="teacher-panel"><p class="teacher-label">TEACHER CONFIRMATION</p><p>Has the child said the words or a short reply?</p>${button('confirm-story','We said it!')}</div>`;}
  function click(event){
   if(disposed||finished)return;
   const target=event.target.closest('button');if(!target||target.disabled)return;
   if(target.dataset.partyVisit){visit=target.dataset.partyVisit;phase='story';notice='';render();return;}
   const state=stories[visit];
   if(target.dataset.partyFeeling&&phase==='story'&&!state.known){
    const expected=data.visits.find(v=>v.id===visit).feeling;
    if(target.dataset.partyFeeling===expected){state.known=true;notice='';}else notice='Let’s look again. Your teacher can help.';
    render();return;
   }
   if(target.dataset.partyPlace&&phase==='story'&&visit==='present'&&state.known&&!state.ready){
    const place=target.dataset.partyPlace;state.searched.add(place);
    if(place===hidingPlace){state.ready=true;notice='';}else notice=place==='chair'?'A sock! No present here.':'A spoon! Let’s look somewhere else.';
    render();return;
   }
   if(target.dataset.partyGift&&phase==='story'&&visit==='present'&&state.ready){state.gift=target.dataset.partyGift;notice='';render();return;}
   if(target.dataset.partyHelper&&phase==='story'&&visit==='box'&&state.friend){state.helper=target.dataset.partyHelper;render();return;}
   if(target.dataset.partyDecoration&&phase==='story'&&visit==='stars'&&state.known){state.decoration=target.dataset.partyDecoration;state.ready=true;render();return;}
   if(target.dataset.partyRole&&phase==='role'){role=target.dataset.partyRole;scenario=null;reveal=false;render();return;}
   if(target.dataset.partyScenario&&phase==='role'&&role){scenario=target.dataset.partyScenario;render(false);container.querySelector(`[data-party-scenario="${scenario}"]`).focus();return;}
   const action=target.dataset.partyAction;
   if(action==='start'&&phase==='intro')phase='hall';
   else if(action==='hall'&&['story','role'].includes(phase)){phase='hall';notice='';}
   else if(phase==='story'&&visit==='box'&&state.known&&!state.ready){
    if(action==='listen')state.listened=true;else if(action==='friend')state.friend=true;else if(action==='open-box'){state.ready=true;notice='';}else return;
   }else if(action==='confirm-story'&&phase==='story'&&state.ready&&(visit!=='present'||state.gift)){state.done=true;phase='hall';notice='';}
   else if(action==='surprise'&&phase==='hall'&&count()===3)phase='role';
   else if(action==='show-role'&&phase==='role')reveal=true;
   else if(action==='confirm-role'&&phase==='role'&&role&&scenario&&count()===3)phase='reward';
   else if(action==='light'&&phase==='reward'){finished=true;onComplete(true);return;}
   else return;
   render();
  }
  container.addEventListener('click',click);render(false);
  return()=>{
   disposed=true;container.removeEventListener('click',click);container.replaceChildren();
   if(document.body.dataset.scene==='monster-party'){
    if(previousScene)document.body.dataset.scene=previousScene;else delete document.body.dataset.scene;
   }
  };
 }
 root.HanukkahParty={mount};
})(globalThis);
