'use strict';
(() => {
  const KEY = 'fma-percy-ch2-v1';
  const $ = selector => document.querySelector(selector);
  const {phrases,tasks,events,scenes,finds}=window.RoadHomeData;
  let state = fresh();
  let savingFailed = false;
  const feedback = {};
  let orderFeedback = '';
  function fresh(){return {version:1,started:false,screen:0,answers:{},talk:[false,false,false,false,false],notes:['','','','',''],choices:[null,null,null,null,null],finds:[false,false,false],selectedFind:null,order:[],orderChecked:false,finished:false};}
  function orderRight(){return state.order.join(',')==='2,0,3,1';}
  function taskDone(id){return id==='order' ? state.orderChecked && orderRight() : id.startsWith('find') ? state.finds[Number(id.slice(4))]===true : state.answers[id]===tasks[id].c;}
  function sceneDone(n){return scenes[n].tasks.every(taskDone) && state.talk[n];}
  function unlocked(){let n=0;while(n<4 && sceneDone(n))n++;return n;}
  function count(){return Object.keys(tasks).filter(taskDone).length + (taskDone('order')?1:0) + state.finds.filter(Boolean).length + state.talk.filter(Boolean).length;}
  function allDone(){return scenes.every((_,i)=>sceneDone(i));}
  function normalise(raw){
    const next=fresh();if(!raw || typeof raw!=='object')return next;
    next.started=raw.started===true;
    for(const [id,t] of Object.entries(tasks)){const a=raw.answers?.[id];if(Number.isInteger(a)&&a>=0&&a<t.a.length)next.answers[id]=a;}
    for(let n=0;n<5;n++){
      next.talk[n]=raw.talk?.[n]===true;
      next.notes[n]=typeof raw.notes?.[n]==='string'?raw.notes[n].slice(0,20000):'';
      const choice=raw.choices?.[n];if(Number.isInteger(choice)&&choice>=0&&choice<3)next.choices[n]=choice;
    }
    next.finds=finds.map((_,i)=>raw.finds?.[i]===true);
    next.selectedFind=Number.isInteger(raw.selectedFind)&&raw.selectedFind>=0&&raw.selectedFind<3&&next.finds[raw.selectedFind]?raw.selectedFind:null;
    if(Array.isArray(raw.order)&&raw.order.length<=4&&new Set(raw.order).size===raw.order.length&&raw.order.every(v=>Number.isInteger(v)&&v>=0&&v<4))next.order=raw.order;
    next.orderChecked=raw.orderChecked===true && next.order.join(',')==='2,0,3,1';
    state=next;
    next.screen=Number.isInteger(raw.screen)?Math.max(0,Math.min(raw.screen,unlocked())):0;
    next.finished=raw.finished===true && allDone();
    return next;
  }
  function save(){
    try{localStorage.setItem(KEY,JSON.stringify(state));savingFailed=false;}catch{savingFailed=true;}
    updateSaveStatus();
  }
  function updateSaveStatus(){const el=$('#save-status');el.textContent=savingFailed?'This browser cannot save your journey. Keep this tab open and download notes before leaving.':'Progress saves on this browser.';el.classList.toggle('warning',savingFailed);}
  function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
  function button(text,cls,fn){const el=node('button',cls,text);el.type='button';el.addEventListener('click',fn);return el;}
  function scrollMain(){window.scrollTo({top:Math.max(0,$('#main').getBoundingClientRect().top+window.scrollY-16),behavior:'instant'});}
  function focusHeading(){const h=$('#ending:not([hidden]) h1')||$('#scene:not([hidden]) h1')||$('#welcome h1');h.tabIndex=-1;h.focus({preventScroll:true});}
  function refresh(){
    const total=count();$('#progress').value=total;$('#progress-text').textContent=`${total} of 18 steps`;
    const s=state.screen,done=sceneDone(s);$('#next').disabled=!done;$('#next').textContent=s===4?'Finish this chapter ✓':'Next stop →';$('#back').disabled=s===0;
    const left=scenes[s].tasks.filter(id=>!taskDone(id)).length;
    $('#gate-note').textContent=done?'Stop complete. You can continue.':left?`${left} clue${left===1?'':'s'} to check${!state.talk[s]?' + your spoken answer':''}.`:'Share your answer, then mark it spoken.';
    document.querySelectorAll('[data-nav]').forEach(el=>{const n=Number(el.dataset.nav);el.disabled=n>unlocked();el.classList.toggle('active',n===s&&!state.finished);el.setAttribute('aria-current',n===s&&!state.finished?'step':'false');el.querySelector('.nav-number').textContent=sceneDone(n)?'✓':String(n+1);});
    if(state.finished&&!allDone())state.finished=false;
  }
  function renderTask(id){
    if(id==='order')return renderOrder();
    const t=tasks[id],card=node('section','task');card.dataset.task=id;
    card.append(node('span','tag',t.tag),node('h3','',t.q));
    const options=node('div','options');
    t.a.forEach((text,a)=>{
      const b=button(text,'option',()=>{
        if(taskDone(id))return;
        state.answers[id]=a;feedback[id]=a===t.c?{text:t.ok,good:true}:{text:'Try again. '+t.hint,good:false};
        save();const active=document.activeElement;const wasFocused=active===b;const replacement=renderTask(id);card.replaceWith(replacement);if(wasFocused){if(taskDone(id)){replacement.tabIndex=-1;replacement.focus();}else replacement.querySelector(`[data-answer="${a}"]`).focus();}refresh();
      });
      b.dataset.answer=a;
      if(taskDone(id)){b.disabled=true;if(a===t.c)b.classList.add('correct');}
      else if(state.answers[id]===a)b.classList.add('wrong');
      options.append(b);
    });
    const f=feedback[id] || (taskDone(id)?{text:t.ok,good:true}:state.answers[id]!==undefined?{text:'Try again. '+t.hint,good:false}:null);
    const status=node('p','feedback'+(f?(f.good?' good':' bad'):''),f?f.text:'Choose a line to check this clue.');status.setAttribute('role','status');card.append(options,status);return card;
  }
  function renderOrder(){
    const card=node('section','task order-task');card.dataset.task='order';card.append(node('span','tag','The road behind you'),node('h3','','Rebuild the last part of the journey. Tap the events in order.'));
    const slots=node('div','order-slots');slots.setAttribute('aria-label','Your event order');
    state.order.forEach((id,i)=>slots.append(node('div','order-slot',`${i+1}. ${events[id]}`)));
    const bank=node('div','order-bank');
    events.forEach((text,id)=>{const b=button(text,'option',()=>{if(state.order.includes(id))return;state.order.push(id);state.orderChecked=false;state.finished=false;orderFeedback='';save();replaceOrder();refresh();const next=$('[data-order]:not(:disabled)')||$('#check-order');next.focus();});b.dataset.order=id;b.disabled=state.order.includes(id);bank.append(b);});
    const actions=node('div','actions');const check=button('Check the route','primary',()=>{state.orderChecked=orderRight();orderFeedback=state.orderChecked?'Route restored. That is the right order.':'Try again. First the bus stops. Percy sees the yarn being cut before the journey continues. The promise comes later.';save();replaceOrder();refresh();$('#check-order').focus();});check.id='check-order';check.disabled=state.order.length!==4;
    const clear=button('Clear this order','quiet',()=>{state.order=[];state.orderChecked=false;state.finished=false;orderFeedback='';save();replaceOrder();refresh();$('#clear-order').focus();});clear.id='clear-order';
    const status=node('p','feedback'+(taskDone('order')?' good':''),orderFeedback || (taskDone('order')?'Route restored. That is the right order.':`${state.order.length} of 4 events placed.`));status.id='order-feedback';status.setAttribute('role','status');actions.append(check,clear);card.append(slots,bank,actions,status);return card;
  }
  function replaceOrder(){const old=$('[data-task="order"]');if(old)old.replaceWith(renderOrder());}
  function renderFinds(){
    const section=node('section','road-search');section.append(node('p','section-kicker','LOOK AROUND / THREE ROADSIDE CLUES'),node('h2','','A pause in the journey'));
    section.append(node('p','small','Inspect the three numbered clues. You can see everything from this side of the highway.'));
    const board=node('div','search-board atlas road');board.setAttribute('role','group');board.setAttribute('aria-label','Roadside picture with three clues to inspect');
    const detail=node('div','find-details');detail.id='find-details';detail.setAttribute('role','status');
    const legend=node('div','search-legend');
    function update(){
      board.querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',String(state.finds[i]));b.classList.toggle('found',state.finds[i]);b.textContent=state.finds[i]?'✓':String(i+1);});
      detail.replaceChildren();const n=state.selectedFind;
      if(n!==null){const f=finds[n];detail.append(node('span','section-kicker',`CLUE ${n+1} / ${f.name}`),node('h3','',f.title),node('p','',f.text),node('p','clue-prompt',f.prompt));}
      else detail.append(node('p','','A noise, a colour, a reaction. Which detail will you inspect first?'));
      status.textContent=`${state.finds.filter(Boolean).length} of 3 roadside clues inspected.`;
    }
    finds.forEach((f,i)=>{const b=button(String(i+1),'hotspot',()=>{state.finds[i]=true;state.selectedFind=i;save();update();refresh();});b.dataset.find=i;b.setAttribute('aria-label',f.label);b.style.left=f.x+'%';b.style.top=f.y+'%';board.append(b);legend.append(node('span','',`${i+1} · ${f.name}`));});
    const status=node('p','small');status.id='find-status';status.setAttribute('role','status');section.append(board,legend,status,detail);update();return section;
  }
  function renderMove(scene){
    const section=node('section','your-move');section.append(node('p','section-kicker','YOUR MOVE / NO SINGLE RIGHT ANSWER'),node('h2','',scene.move));
    const choices=node('div','choices'),response=node('p','choice-response');response.setAttribute('role','status');
    scene.choices.forEach((text,n)=>{const b=button(text,'choice',()=>{state.choices[state.screen]=n;save();choices.querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===n)));response.textContent=scene.responses[n];});b.dataset.choice=n;b.setAttribute('aria-pressed',String(state.choices[state.screen]===n));choices.append(b);});
    response.textContent=state.choices[state.screen]===null?'Pick an idea to explore, or say your own.':scene.responses[state.choices[state.screen]];
    section.append(choices,response);return section;
  }
  function renderTalk(scene){
    const section=node('section','talk'),head=node('div','talk-header');head.append(node('span','','↗'),node('h2','','Your travel story'));
    const body=node('div','talk-content');body.append(node('p','talk-question',scene.question));
    const list=node('ul','followups');scene.follow.forEach(text=>list.append(node('li','',text)));body.append(list);
    const help=document.createElement('details');help.append(node('summary','','Need a starting line?'));const starters=node('div','sentence-starters');scene.starters.forEach(text=>starters.append(node('span','',text)));help.append(starters);body.append(help,node('p','small','Speak first. Use a real memory, an invented example or a character. There is no need to share anything private.'));
    const mark=button('','talk-done',()=>{state.talk[state.screen]=!state.talk[state.screen];if(!state.talk[state.screen])state.finished=false;save();updateTalkButton(mark);refresh();});mark.id='talk-done';updateTalkButton(mark);body.append(mark);
    const notebook=document.createElement('details');notebook.className='notebook';notebook.open=state.notes[state.screen].length>0;notebook.append(node('summary','','Optional travel journal / for class or home'));
    notebook.append(node('p','small','Writing is extra. An empty journal never blocks your journey. Your draft saves as you type.'));
    const label=node('label','',scene.note);label.htmlFor='note';const area=document.createElement('textarea');area.id='note';area.maxLength=20000;area.placeholder='Only if you feel like writing…';area.value=state.notes[state.screen];area.addEventListener('input',()=>{state.notes[state.screen]=area.value;save();});
    notebook.append(label,area,button('Download all my notes (.txt)','quiet',download));body.append(notebook);section.append(head,body);return section;
  }
  function updateTalkButton(b){const done=state.talk[state.screen];b.textContent=done?'✓ I shared my answer · Undo':'I shared my answer';b.setAttribute('aria-pressed',String(done));}
  function render(){
    $('#welcome').hidden=state.started;$('#scene').hidden=!state.started||state.finished;$('#case-nav').hidden=!state.started;$('#ending').hidden=!state.finished;$('#scene-footer').hidden=!state.started||state.finished;
    if(state.started){
      const s=scenes[state.screen],container=$('#scene');container.replaceChildren();
      const intro=node('div','scene-intro'),copy=node('div','scene-copy');copy.append(node('p','eyebrow',s.location),node('h1','',s.title),node('p','',s.intro));
      const art=node('div','scene-art atlas '+s.art);art.setAttribute('role','img');art.setAttribute('aria-label',s.alt);intro.append(copy,art);
      const body=node('div','scene-body'),story=node('div','story-note');story.append(node('span','','The story so far · a short retelling'),node('p','',s.story));
      const words=node('div','word-strip');s.words.forEach(i=>words.append(node('span','',phrases[i][0])));
      if(s.fragments){const fragments=node('div','fragment-list');s.fragments.forEach((text,i)=>{const f=node('div','fragment');f.append(node('span','',`FRAGMENT 0${i+1}`),node('p','',text));fragments.append(f);});body.append(story,fragments,words);}else body.append(story,words);
      if(s.tasks.includes('find0'))body.append(renderFinds());
      const grid=node('div','task-grid');s.tasks.filter(id=>!id.startsWith('find')).forEach(id=>grid.append(renderTask(id)));body.append(grid,renderMove(s),renderTalk(s));container.append(intro,body);
      if(s.tasks.includes('find0'))intro.classList.add('road-intro');
    }
    refresh();updateSaveStatus();
  }
  function navigate(n){if(n<0||n>unlocked())return;state.screen=n;state.finished=false;save();render();scrollMain();focusHeading();}
  function download(){
    const lines=['THE ROAD HOME — MY TRAVEL JOURNAL','The Lightning Thief / Chapter 2',''];
    scenes.forEach((s,i)=>{lines.push(`${i+1}. ${s.title}`,state.choices[i]===null?'My move: my own idea / not selected':'My move: '+s.choices[state.choices[i]],'My notes:',state.notes[i]||'(No written notes — speaking is enough.)','');});
    lines.push('MY PHRASE POCKET',...phrases.map(p=>`${p[0]} — ${p[1]}\n${p[2]}`));
    const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='chapter-2-my-travel-journal.txt';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function pocket(open){$('#phrases-panel').hidden=!open;$('#open-phrases').setAttribute('aria-expanded',String(open));if(open){$('#phrases-panel').scrollIntoView({block:'start',behavior:'instant'});$('#close-phrases').focus();}else $('#open-phrases').focus();}
  scenes.forEach((s,i)=>{const b=button('','',()=>navigate(i));b.dataset.nav=i;b.append(node('span','nav-number',String(i+1)),document.createTextNode(s.nav));$('#case-nav').append(b);});
  phrases.forEach(p=>{const item=node('div','phrase');item.append(node('strong','',p[0]),node('span','',p[1]),node('em','',p[2]));$('#phrase-list').append(item);});
  $('#start').addEventListener('click',()=>{state.started=true;save();render();scrollMain();focusHeading();});
  $('#back').addEventListener('click',()=>navigate(state.screen-1));
  $('#next').addEventListener('click',()=>{if(!sceneDone(state.screen))return;if(state.screen<4)navigate(state.screen+1);else {state.finished=true;save();render();scrollMain();focusHeading();}});
  $('#review').addEventListener('click',()=>navigate(0));
  $('#open-phrases').setAttribute('aria-controls','phrases-panel');$('#open-phrases').setAttribute('aria-expanded','false');
  $('#open-phrases').addEventListener('click',()=>pocket($('#phrases-panel').hidden));$('#close-phrases').addEventListener('click',()=>pocket(false));$('#ending-pocket').addEventListener('click',()=>pocket(true));$('#download-end').addEventListener('click',download);
  $('#reset').addEventListener('click',()=>{$('#reset-panel').hidden=false;$('#cancel-reset').focus();});
  $('#cancel-reset').addEventListener('click',()=>{$('#reset-panel').hidden=true;$('#reset').focus();});
  $('#confirm-reset').addEventListener('click',()=>{state=fresh();Object.keys(feedback).forEach(k=>delete feedback[k]);orderFeedback='';$('#reset-panel').hidden=true;$('#phrases-panel').hidden=true;$('#open-phrases').setAttribute('aria-expanded','false');save();render();scrollMain();focusHeading();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#reset-panel').hidden)$('#cancel-reset').click();else if(!$('#phrases-panel').hidden)pocket(false);}});
  try{state=normalise(JSON.parse(localStorage.getItem(KEY)));}catch{savingFailed=true;}
  render();
})();
