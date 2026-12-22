'use strict';
(() => {
  const D=window.LESSON, $=id=>document.getElementById(id), total=22;
  const quiz=D.stages.flatMap(s=>s.questions||[]);
  const blank=()=>({v:1,page:0,answers:{},oral:{},notes:{},position:null,order:[],orderChecked:false,finished:false});
  const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
  const correctOrder=order=>order.length===4&&order.every((n,i)=>n===i);
  function normalize(raw){const s=blank();if(!object(raw))return s;
    if(Number.isInteger(raw.page)&&raw.page>=0&&raw.page<5)s.page=raw.page;
    quiz.forEach(q=>{const a=raw.answers?.[q.id];if(Number.isInteger(a)&&a>=0&&a<q.o.length)s.answers[q.id]=a});
    D.stages.forEach((_,i)=>{s.oral[i]=raw.oral?.[i]===true;if(typeof raw.notes?.[i]==='string')s.notes[i]=raw.notes[i]});
    if(Number.isInteger(raw.position)&&raw.position>=0&&raw.position<3)s.position=raw.position;
    if(Array.isArray(raw.order))s.order=[...new Set(raw.order.filter(n=>Number.isInteger(n)&&n>=0&&n<4))];
    s.orderChecked=raw.orderChecked===true&&correctOrder(s.order);
    s.finished=raw.finished===true&&count(s)===total;return s;
  }
  function count(s){return quiz.filter(q=>s.answers[q.id]===q.a).length+D.stages.filter((_,i)=>s.oral[i]).length+(s.orderChecked&&correctOrder(s.order)?1:0)}
  let state=blank(),saveOK=true;
  try{state=normalize(JSON.parse(localStorage.getItem(D.key)||'null'))}catch{saveOK=false}
  function persist(){if(state.finished&&count(state)!==total)state.finished=false;try{localStorage.setItem(D.key,JSON.stringify(state))}catch{saveOK=false}saveStatus()}
  function saveStatus(){$('saveStatus').textContent=saveOK?'Saved on this device.':'Saving unavailable. Export your notes before closing.'}
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function stageDone(i){return (D.stages[i].questions||[]).every(q=>state.answers[q.id]===q.a)&&!!state.oral[i]&&(i!==4||state.orderChecked)}
  function update(){const n=count(state);$('progressText').textContent=n+' / '+total+' activities complete';$('position').textContent='Stage '+(state.page+1)+' of 5';$('progress').setAttribute('aria-valuenow',n);$('fill').style.width=n/total*100+'%';
    $('nav').querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('active',i===state.page);b.classList.toggle('done',stageDone(i));if(i===state.page)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
    $('back').disabled=state.page===0;$('next').textContent=state.page===4?(state.finished?'Review from the beginning':'Finish Part 1'):'Next stage →';
    $('result').hidden=!state.finished||state.page!==4;saveStatus();
  }
  function paintQuiz(){quiz.forEach(q=>{const root=document.querySelector('[data-question="'+q.id+'"]');if(!root)return;const selected=state.answers[q.id];root.querySelectorAll('button').forEach((b,j)=>{const sel=selected===j;b.classList.toggle('selected',sel);b.classList.toggle('correct',sel&&j===q.a);b.classList.toggle('incorrect',sel&&j!==q.a);b.setAttribute('aria-pressed',String(sel))});const f=root.querySelector('.feedback');f.className='feedback '+(selected===undefined?'':selected===q.a?'good':'try');f.textContent=selected===undefined?'':selected===q.a?'✓ '+q.why:'Not yet. Read the story or rule again, then try another answer.'})}
  function questionHTML(q,i){return `<article class="question" data-question="${q.id}"><h3>${i+1}. ${esc(q.q)}</h3><div class="options">${q.o.map((o,j)=>`<button type="button" data-answer="${q.id}" data-choice="${j}" aria-pressed="false">${esc(o)}</button>`).join('')}</div><p class="feedback" role="status"></p></article>`}
  function render(){const s=D.stages[state.page];
    $('stage').innerHTML=`<div class="stage-head"><div class="stage-copy"><p class="kicker">Stage ${state.page+1} · ${esc(s.time)}</p><h2 id="stageHeading">${esc(s.title)}</h2><p class="lead">${esc(s.lead)}</p></div><figure><img src="assets/${s.image}.jpg" alt="${esc(s.alt)}"><figcaption>${esc(s.caption)} · © Netflix</figcaption></figure></div>`+
      (s.reading?`<div class="reading">${s.reading.map(([h,p])=>`<article><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join('')}</div>`:'')+
      (s.rules?`<div class="rules">${s.rules.map(([h,p,n])=>`<article class="rule"><h3>${esc(h)}</h3><p>${esc(p)}</p><small>${esc(n)}</small></article>`).join('')}</div>`:'')+
      `<div class="questions">${(s.questions||[]).map(questionHTML).join('')}</div>`+
      (s.choice?`<section class="choice-card"><h3>${esc(s.choice.label)}</h3><p>No automatic right answer. You can change your mind.</p><div class="options">${s.choice.options.map((o,j)=>`<button data-position="${j}" aria-pressed="${state.position===j}" class="${state.position===j?'selected':''}">${esc(o)}</button>`).join('')}</div></section>`:'')+
      (s.order?`<section class="order"><h3>Put the rescue route in order</h3><p>Choose the events from first to last. This follows Katara and Sokka’s route.</p><ol id="orderList"></ol><div id="orderPool" class="options"></div><div class="actions"><button id="undoOrder">Undo last</button><button id="clearOrder">Clear order</button><button id="checkOrder" class="primary">Check order</button></div><p id="orderFeedback" class="feedback" role="status"></p></section>`:'')+
      `<section class="speaking"><p class="kicker">Your turn · speak</p><h3>${esc(s.speak.title)}</h3><p>${esc(s.speak.prompt)}</p><details><summary>Give me a starting point</summary><p class="model">${esc(s.speak.help)}</p></details><label class="oral"><input type="checkbox" data-oral="${state.page}" ${state.oral[state.page]?'checked':''}><span>${esc(s.speak.mark)}</span></label></section><details class="notebook"><summary>Optional notes · for class or homework</summary><p>Write if it helps you. Blank notes never block the lesson.</p><label for="note">My notes for Stage ${state.page+1}</label><textarea id="note" placeholder="A useful phrase, your question, or your idea…">${esc(state.notes[state.page]||'')}</textarea></details>`;
    paintQuiz();if(s.order)paintOrder();update();
  }
  function paintOrder(message=''){
    const items=D.stages[4].order;$('orderList').innerHTML=state.order.map(i=>`<li>${esc(items[i])}</li>`).join('');
    // Deliberately mixed source order; no drag-and-drop is needed.
    $('orderPool').innerHTML=[2,0,3,1].map(i=>`<button data-order="${i}" ${state.order.includes(i)?'disabled':''}>${esc(items[i])}</button>`).join('');
    $('undoOrder').disabled=state.order.length===0;$('clearOrder').disabled=state.order.length===0;$('checkOrder').disabled=state.order.length!==4;
    $('orderFeedback').textContent=state.orderChecked?'✓ The rescue route is ready.':message;
    $('orderFeedback').className='feedback '+(state.orderChecked?'good':message?'try':'');
  }
  function go(p,focus=true){state.page=Math.max(0,Math.min(4,p));$('finishStatus').textContent='';$('resetPanel').hidden=true;persist();render();if(focus){$('stageHeading').tabIndex=-1;$('stageHeading').focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})}}
  function finish(){const missing=D.stages.map((_,i)=>stageDone(i)?null:'Stage '+(i+1)).filter(Boolean);if(missing.length){$('finishStatus').textContent='Still to do: '+missing.join(', ')+'. Check the answers, speaking marks and final route. Use the stage buttons to return.';return}state.finished=true;persist();update();$('finishStatus').textContent='';$('result').scrollIntoView({block:'nearest'})}
  function exportWork(){const lines=['Fluent Mind Adventures',D.title,'Netflix live-action (2024) · S1E4 · Part 1','Scope: opening to entering the dark tunnel after the musicians.','Status: '+(state.finished?'complete':'in progress'),''];
    D.stages.forEach((s,i)=>{lines.push('STAGE '+(i+1)+' — '+s.title);(s.questions||[]).forEach(q=>{const a=state.answers[q.id];lines.push(q.q,'My answer: '+(a===undefined?'Not answered':q.o[a]),'Check: '+(a===undefined?'Not answered':a===q.a?'Correct':'Try again'),'')});if(s.choice)lines.push('My position: '+(s.choice.options[state.position]||'Not selected'));if(s.order)lines.push('My route:',...state.order.map((n,j)=>(j+1)+'. '+s.order[n]),'Route checked: '+(state.orderChecked?'yes':'not yet'));lines.push('Speaking: '+(state.oral[i]?'confirmed':'not confirmed'),'Optional notes:',state.notes[i]||'Not written','')});
    const u=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='into_the_dark_part_1_notes.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);
  }
  D.stages.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.textContent=(i+1)+'. '+s.short;b.onclick=()=>go(i);$('nav').append(b)});
  D.words.forEach(([word,meaning,example])=>{const group=document.createElement('div');group.className='word';const term=document.createElement('dt'),definition=document.createElement('dd'),ex=document.createElement('em');term.textContent=word;definition.textContent=meaning;ex.textContent=example;definition.append(ex);group.append(term,definition);$('wordList').append(group)});
  $('stage').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.answer){const q=quiz.find(q=>q.id===b.dataset.answer),choice=Number(b.dataset.choice);if(!q||!Number.isInteger(choice)||choice<0||choice>=q.o.length)return;state.answers[q.id]=choice;persist();paintQuiz();update()}
    if(b.dataset.position!==undefined){state.position=Number(b.dataset.position);persist();document.querySelectorAll('[data-position]').forEach(button=>{const selected=Number(button.dataset.position)===state.position;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected))})}
    if(b.dataset.order!==undefined){const n=Number(b.dataset.order);if(state.page!==4||state.order.includes(n)||n<0||n>3)return;state.order.push(n);state.orderChecked=false;persist();paintOrder();update();const next=$('orderPool').querySelector('button:not(:disabled)');(next||$('checkOrder')).focus()}
    if(b.id==='undoOrder'||b.id==='clearOrder'){if(b.id==='clearOrder')state.order=[];else state.order.pop();state.orderChecked=false;persist();paintOrder();update();const target=document.getElementById(b.id);if(!target.disabled)target.focus();else $('orderPool').querySelector('button:not(:disabled)').focus()}
    if(b.id==='checkOrder'){state.orderChecked=correctOrder(state.order);persist();paintOrder(state.orderChecked?'':'Not yet. First find out where Aang is, then plan a way to reach him. Use Undo last or Clear order.');update();$('checkOrder').focus()}
  });
  $('stage').addEventListener('change',e=>{if(e.target.matches('[data-oral]')){state.oral[state.page]=e.target.checked;persist();update()}});
  $('stage').addEventListener('input',e=>{if(e.target.id==='note'){state.notes[state.page]=e.target.value;persist()}});
  $('back').onclick=()=>go(state.page-1);$('next').onclick=()=>{if(state.page<4)go(state.page+1);else if(state.finished)go(0);else finish()};$('review').onclick=()=>go(0);
  $('words').onclick=()=>{const open=$('phrasePocket').hidden;$('phrasePocket').hidden=!open;$('words').setAttribute('aria-expanded',String(open))};
  $('export').onclick=exportWork;$('exportResult').onclick=exportWork;
  $('reset').onclick=()=>{$('resetPanel').hidden=false;$('cancelReset').focus()};$('cancelReset').onclick=()=>{$('resetPanel').hidden=true;$('reset').focus()};$('confirmReset').onclick=()=>{state=blank();$('resetPanel').hidden=true;go(0)};
  render();saveStatus();
})();
