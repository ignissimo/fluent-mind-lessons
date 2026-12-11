(function(root){
 'use strict';
 const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 function mount(container,{onComplete}){
  const data=root.HanukkahMysteryContent;
  let phase='intro',round=0,words=[],built=false,message='',secret=null,limit=7,guess=null,result='',roleChoice=null,roleHidden=false,disposed=false,complete=false;
  const asked=[],removed=new Set();
  const btn=(action,text,style='primary',extra='')=>`<button type="button" class="${style}" data-guest-action="${action}" ${extra}>${text}</button>`;
  const portrait=person=>`<span class="guest-portrait" style="--guest-color:${person.color}">${person.art?`<img src="${esc(person.art)}" alt="${esc(person.name)}">`:`<span aria-hidden="true">${person.symbol}</span>`}</span>`;
  function gallery(mode){return `<div class="guest-gallery">${data.characters.map(person=>{
   const out=removed.has(person.id);
   if(mode==='investigate')return `<div class="guest-card ${out?'guest-eliminated':''}">${portrait(person)}<strong>${person.name}</strong><button type="button" class="quiet" data-eliminate="${person.id}" aria-label="${out?'Bring back':'Remove'} ${person.name}">${out?'Bring back':'Remove'}</button></div>`;
   const key=mode==='role'?'data-role-guest':'data-guess';
   const selected=mode==='role'?roleChoice===person.id:guess===person.id;
   return `<button type="button" class="guest-card ${selected?'guest-picked':''}" ${key}="${person.id}" ${mode==='guess'&&out?'disabled':''} aria-pressed="${selected}">${portrait(person)}<strong>${person.name}</strong>${mode==='guess'&&out?'<span class="small">Removed · bring back to choose</span>':''}</button>`;
  }).join('')}</div>`;}
  function journal(){return asked.length?`<details class="guest-journal" open><summary>Our answers · ${asked.length} answers</summary><ol class="guest-log">${asked.map(q=>`<li><span>${data.questions[q]}</span><strong>${secret.answers[q]}</strong></li>`).join('')}</ol></details>`:'';}
  function render(focus=true){
   if(disposed)return;
   let html='';
   const step={intro:0,warmup:0,investigate:1,guess:2,roles:3,reward:3}[phase];
   if(phase==='intro')html=`<div class="guest-door" aria-hidden="true">?</div><h2 tabindex="-1">Who is at the door?</h2><p class="detective-intro">${data.intro}</p>${btn('begin','Meet our guest')}`;
   if(phase==='warmup'){
    const task=data.warmup[round];
    html=`<p class="question-count">Question ${round+1} of 3</p><h2 tabindex="-1">Build a question</h2><p>Choose the words in order. Then ask the question aloud.</p><div class="guest-built" aria-live="polite">${words.length?esc(words.map(i=>task.words[i]).join(' ').replace(/^./,c=>c.toUpperCase()))+'?':'Your question goes here.'}</div><div class="guest-words">${task.words.map((word,i)=>`<button type="button" class="secondary" data-word="${i}" ${words.includes(i)?'disabled':''}>${word}</button>`).join('')}</div><div class="button-row">${btn('undo','Undo','quiet',!words.length?'disabled':'')}${btn('clear','Start again','quiet')}${btn('check','Check my question','primary',words.length!==task.words.length?'disabled':'')}</div>${message?`<p class="detective-hint" role="status">${message}</p>`:''}${built?btn('next',round===2?'Let’s play!':'Next'):''}`;
   }
   if(phase==='investigate'){
    const last=asked[asked.length-1];
    html=`<h2 tabindex="-1">Ask and find!</h2><p>Say a question. Choose it below. Read the answer.</p><p class="small">Not sure? Keep the guest. You can ask more.</p>${asked.length?`<div class="guest-latest-answer" role="status"><span>${data.questions[last]}</span><strong>${secret.answers[last]}</strong></div>`:''}<p class="question-count">${Math.max(0,limit-asked.length)} questions available</p><div class="guest-questions">${data.questions.map((q,i)=>`<button type="button" class="secondary" data-guest-question="${i}" ${asked.includes(i)||asked.length>=limit?'disabled':''}>${q}${asked.includes(i)?' · Asked':''}</button>`).join('')}</div><div class="guest-board-heading"><h3>Who can it be?</h3>${btn('restore','Bring everyone back','quiet')}</div><p>You choose who to remove. You can bring them back.</p>${gallery('investigate')}${journal()}${btn('guess','I have a guess','primary',!asked.length?'disabled':'')}`;
   }
   if(phase==='guess'){
    html=`<h2 tabindex="-1">Who is our guest?</h2><p>Choose a guest. Tell your teacher why.</p>${gallery('guess')}${data.support.map(line=>`<p class="guest-support">${line}</p>`).join('')}${journal()}${result==='correct'?`<div class="detective-feedback" role="status"><p>You found me! I am the ${data.characters.find(p=>p.id===guess).name}.</p></div><div class="teacher-panel"><p class="teacher-label">TEACHER CONFIRMATION</p><p>Has the student explained their guess using the clues?</p>${btn('explanation','Explanation complete')}</div>`:result==='wrong'?`<p class="detective-hint" role="status">That is not me. Try another guest${asked.length<data.questions.length?', or ask one more question.':'. You have all the clues — your teacher can help.'}</p>${btn('more',asked.length<data.questions.length?'Ask another question':'Look at my clues','secondary')}`:btn('check-guess','Check my guess','primary',!guess?'disabled':'')}${result!=='correct'?btn('board','Back to the guests','quiet'):''}`;
   }
   if(phase==='roles'){
    html=`<h2 tabindex="-1">Now you are the mystery guest!</h2><p>Teacher, look away while the student chooses a guest.</p>${roleChoice&&roleHidden?`<div class="guest-door" aria-label="The student’s guest is hidden">?</div><p>Your guest is chosen. Teacher, ask your questions!</p>${btn('show-role','Show my guest','secondary')}`:gallery('role')}<p>Answer your teacher: <strong>Yes / No / Sometimes</strong>.</p>${btn('hide-role','Hide my guest','quiet',!roleChoice?'disabled':'')}<details class="guest-journal"><summary>Question ideas</summary><ul>${data.questions.map(q=>`<li>${q}</li>`).join('')}</ul></details><div class="teacher-panel"><p class="teacher-label">TEACHER CONFIRMATION</p><p>Has the student answered your questions as their chosen guest?</p>${btn('role-complete','Role swap complete','primary',!roleChoice?'disabled':'')}</div>`;
   }
   if(phase==='reward')html=`<div class="guest-door guest-door-open" aria-hidden="true">${secret.symbol}</div><h2 tabindex="-1">The door is open!</h2><p>The ${secret.name} steps into the Box of Wonders. Their name is back in the visitors’ book.</p><p class="eyebrow">MYSTERY GUEST GUIDE</p><p>You asked. You listened. Your guest can join the party!</p>${btn('light','Light the third candle')}`;
   container.innerHTML=`<div class="mystery-guest detective" data-guest-phase="${phase}"><ol class="detective-stages" aria-label="Four mystery rounds">${['Ask','Find','Guess','Your turn'].map((name,i)=>`<li ${i===step?'aria-current="step"':''} class="${i<step?'stage-done':''}">${name}</li>`).join('')}</ol>${html}</div>`;
   if(focus)container.querySelector('h2')?.focus();
  }
  function click(event){
   if(disposed||complete)return;
   const word=event.target.closest('[data-word]');
   if(word&&phase==='warmup'){
    const i=Number(word.dataset.word);if(!Number.isInteger(i)||!data.warmup[round].words[i]||words.includes(i))return;
    words.push(i);message='';built=false;render(false);(container.querySelector('[data-word]:not([disabled])')||container.querySelector('[data-guest-action="check"]')).focus();return;
   }
   const question=event.target.closest('[data-guest-question]');
   if(question&&phase==='investigate'){
    const i=Number(question.dataset.guestQuestion);if(!Number.isInteger(i)||!data.questions[i]||asked.includes(i)||asked.length>=limit)return;
    asked.push(i);render(false);container.querySelector('.guest-latest-answer').setAttribute('tabindex','-1');container.querySelector('.guest-latest-answer').focus();return;
   }
   const elimination=event.target.closest('[data-eliminate]');
   if(elimination&&phase==='investigate'){
    const id=elimination.dataset.eliminate;if(!data.characters.some(p=>p.id===id))return;
    if(removed.has(id))removed.delete(id);else removed.add(id);render(false);container.querySelector(`[data-eliminate="${id}"]`).focus();return;
   }
   const candidate=event.target.closest('[data-guess]');
   if(candidate&&phase==='guess'&&result!=='correct'&&!removed.has(candidate.dataset.guess)){
    guess=candidate.dataset.guess;result='';render(false);container.querySelector(`[data-guess="${guess}"]`).focus();return;
   }
   const role=event.target.closest('[data-role-guest]');
   if(role&&phase==='roles'){roleChoice=role.dataset.roleGuest;roleHidden=true;render();return;}
   const action=event.target.closest('[data-guest-action]')?.dataset.guestAction;
   if(action==='begin'&&phase==='intro')phase='warmup';
   else if(phase==='warmup'){
    if(action==='undo'){words.pop();built=false;message='';}
    else if(action==='clear'){words=[];built=false;message='';}
    else if(action==='check'&&words.length===data.warmup[round].words.length){built=words.every((i,n)=>i===data.warmup[round].order[n]);message=built?data.warmup[round].question+' · Ready to ask!':data.warmup[round].hint;}
    else if(action==='next'&&built){if(round<2){round++;words=[];built=false;message='';}else{phase='investigate';secret=data.characters[Math.floor(Math.random()*data.characters.length)];}}
    else return;
   }else if(action==='restore'&&phase==='investigate')removed.clear();
   else if(action==='guess'&&phase==='investigate'&&asked.length){phase='guess';guess=null;result='';}
   else if(action==='board'&&phase==='guess')phase='investigate';
   else if(action==='check-guess'&&phase==='guess'&&guess){result=guess===secret.id?'correct':'wrong';}
   else if(action==='more'&&phase==='guess'&&result==='wrong'){limit=Math.min(data.questions.length,Math.max(limit,asked.length+1));phase='investigate';}
   else if(action==='explanation'&&phase==='guess'&&result==='correct')phase='roles';
   else if(action==='show-role'&&phase==='roles')roleHidden=false;
   else if(action==='hide-role'&&phase==='roles'&&roleChoice)roleHidden=true;
   else if(action==='role-complete'&&phase==='roles'&&roleChoice)phase='reward';
   else if(action==='light'&&phase==='reward'){complete=true;onComplete(true);return;}
   else return;
   render();
  }
  container.addEventListener('click',click);render(false);
  return()=>{disposed=true;container.removeEventListener('click',click);container.replaceChildren();};
 }
 root.HanukkahMystery={mount};
})(globalThis);
