'use strict';
(() => {
  const KEY = 'fma-percy-ch1-v1';
  const $ = selector => document.querySelector(selector);
  const phrases = [
    ['put up with', 'accept something annoying for a while', 'I can’t put up with that noise.'],
    ['get in trouble', 'have a problem because someone thinks you did something wrong', 'I don’t want to get in trouble.'],
    ['calm down', 'become less angry or worried', 'I need a minute to calm down.'],
    ['blow my mind', 'surprise or amaze me very much', 'That discovery blew my mind.'],
    ['rack my brain', 'think very hard to remember or find an answer', 'I racked my brain, but I couldn’t remember.'],
    ['my mind went blank', 'I suddenly could not think or remember', 'I knew the answer, but my mind went blank.'],
    ['stay cool', 'stay calm in a difficult moment', 'I tried to stay cool and explain.'],
    ['cover for someone', 'try to protect someone from blame or trouble', 'Grover tried to cover for Percy.'],
    ['my knees were jelly', 'my legs felt weak because I was scared or nervous', 'Before my first performance, my knees were jelly.'],
    ['get away with it', 'avoid trouble or punishment after doing something wrong', 'They broke the rules and got away with it.'],
    ['mess with someone', 'tease, trick or deliberately confuse someone', 'Are you messing with me?'],
    ['as far as I know', 'based on the information I have', 'As far as I know, the trip is tomorrow.']
  ];
  const tasks = {
    bus1: {tag:'Borrow the words',q:'“I put up with Nancy.” What does Percy mean?',a:['I helped Nancy stand up.','I accepted her annoying behaviour for a while.','I sat above Nancy.'],c:1,hint:'He wants to react, but he tries to stay in his seat.',ok:'Yes. You can put up with noise, delays or annoying behaviour. You can also ask for help.'},
    bus2: {tag:'Give Grover a voice',q:'Grover wants Percy to stay calm. Which line helps?',a:['“Let’s calm down and ask for help.”','“You always make everything worse.”','“Let’s throw something back.”'],c:0,hint:'Choose a line that lowers the tension without blaming Percy.',ok:'A useful line for a difficult moment. How else could you say it?'},
    museum1: {tag:'A phrase from the gallery',q:'Something “blew my mind”. It…',a:['made me forget my name.','was very boring.','amazed me.'],c:2,hint:'Percy is amazed that the museum objects survived for thousands of years.',ok:'Exactly. What has blown your mind recently — a fact, a game, a place or a skill?'},
    museum2: {tag:'Fix the voice message',q:'“Yesterday, I ___ my brain, but I couldn’t remember the answer.”',a:['rack','racked','was rack'],c:1,hint:'This is one finished moment yesterday: rack → racked.',ok:'“I racked my brain.” A useful way to explain that you really tried to remember.'},
    fountain1: {tag:'Evidence card A',q:'“Nancy was sitting in the fountain.” How strong is this clue?',a:['Observed: Percy sees this.','A guess about the cause.','Not supported by Chapter 1.'],c:0,hint:'We can see the result without knowing exactly how it happened.',ok:'Observed. Nancy is in the fountain. The cause is a separate question.'},
    fountain2: {tag:'Evidence card B',q:'“The water pulled Nancy in.” How strong is this clue?',a:['A fact Percy clearly remembers.','A possible explanation from the whispers.','Something the whole class proves.'],c:1,hint:'Some children whisper about the water, but Percy does not remember touching Nancy.',ok:'A possible explanation. In this chapter, Percy is unsure. A clue is not the same as proof.'},
    fountain3: {tag:'Evidence card C',q:'“Grover really pushed Nancy.” How strong is this clue?',a:['Percy sees Grover do it.','Mr Brunner confirms it.','Not supported: Grover says it to cover for Percy.'],c:2,hint:'A person can say “I did it” to protect a friend. Does Percy see Grover push Nancy?',ok:'Right. Grover takes the blame, but we have no evidence that he pushed her.'},
    fountain4: {tag:'Send a clear witness report',q:'“We ___ by the fountain when Nancy ___ over.”',a:['sat / was coming','were sitting / came','was sitting / come'],c:1,hint:'The longer background action: were sitting. Then a new event: came.',ok:'“We were sitting … when Nancy came over.” Try the same pattern with a surprising moment of your own.'},
    gallery2: {tag:'Decode the body clue',q:'“My knees were jelly.” Percy means…',a:['his knees turned into food.','he was feeling relaxed.','his legs felt weak with fear.'],c:2,hint:'His hands are shaking too. It is an expression for a frightened or nervous feeling.',ok:'Yes. You can use it for an exam, a performance or another nervous moment — no monster needed.'},
    final1: {tag:'What can you honestly say?',q:'You are Percy. Which report fits Chapter 1?',a:['“I know why everyone forgot her.”','“I remember Mrs Dodds, but the others say she wasn’t there.”','“Grover has explained everything to me.”'],c:1,hint:'Separate what Percy remembers from what he cannot yet explain.',ok:'You keep your experience and the uncertainty. You do not need answers from later chapters.'},
    final2: {tag:'Leave room for new information',q:'“As far as I know…” means…',a:['“This is what I know, but I may not know everything.”','“I know every fact for certain.”','“I don’t care about the answer.”'],c:0,hint:'Mr Brunner uses it when he talks about Mrs Dodds. It limits the claim.',ok:'A useful phrase when you want to be careful: “As far as I know, …”'}
  };
  const events = [
    'Percy catches the pen, which becomes a sword.',
    'Percy is alone with a ballpoint pen.',
    'Mrs Dodds changes into a winged creature.',
    'Percy swings the sword; Mrs Dodds turns to powder.'
  ];
  const scenes = [
    {nav:'The bus',title:'A seat on the bus',location:'01 / THE YELLOW SCHOOL BUS',art:'bus',alt:'Percy and Grover sit together on a school bus; Grover has sandwich pieces in his hair.',intro:'You want one normal school trip. Nancy has other plans. Before you reach the museum, you have a choice to make.',story:'Nancy throws bits of sandwich at Grover. Percy wants to stop her, but he is already on probation: another problem could mean more punishment. Grover pulls him back into his seat.',words:[0,1,2],tasks:['bus1','bus2'],move:'What is your first move?',choices:['Ask an adult for help.','Tell Nancy to stop.','Check that Grover is okay first.'],responses:['What exactly would you say? How could you explain what happened without shouting?','Try a firm sentence without an insult. What could you do if she didn’t stop?','What would you ask Grover? Would you stay with him, move seats or get help?'],question:'You are on that bus. How would you help without making things worse?',follow:['Choose one plan, or invent another. Explain one possible problem with it.','Think of a real or invented situation where staying calm helped. What happened?'],starters:['“I don’t want to get in trouble, but…”','“Please stop… / Let’s…”','“I can put up with…, but…”'],note:'Optional: write a two-line message asking for help on the bus.'},
    {nav:'The museum',title:'More than old pots',location:'02 / THE GREEK GALLERY',art:'museum',alt:'Percy and Mr Brunner in his wheelchair look at ancient Greek pottery and a tall stele.',intro:'An object has survived for thousands of years. Then Mr Brunner asks a question that feels strangely personal: why does any of this matter in real life?',story:'Percy recognises the story of Kronos and the gods. He tries hard to remember it, but cannot explain why it matters today. Mr Brunner expects his best, and Percy feels under pressure.',words:[3,4],tasks:['museum1','museum2'],move:'You can ask the museum for one impossible thing. Pick one.',choices:['Let me hear an ancient person speak.','Show me this object when it was new.','Let me ask the maker one question.'],responses:['Who would you listen to? What might surprise you about their everyday life?','What would look different? What would you want to see people doing?','What would you ask? Try making a question that cannot be answered with just yes or no.'],question:'What would make a museum trip interesting for you?',follow:['Invent one exhibit or activity that would blow your mind. Explain why.','Percy feels that Mr Brunner expects too much. What kind of help would make a difficult task easier for you or an invented student?'],starters:['“It would blow my mind to see…”','“I’d like to find out…”','“When I can’t remember, it helps if…”'],note:'Optional: write a label for your impossible exhibit, or a question for its maker.'},
    {nav:'The fountain',title:'Three clues. One splash.',location:'03 / OUTSIDE THE MUSEUM',art:'fountain',alt:'Nancy sits in the shallow fountain after a strange splash; Percy and Grover look surprised.',intro:'Nancy is wet. Percy is blamed. Grover says he did it. Before you choose a story, sort the evidence.',story:'Nancy drops food into Grover’s lap. Percy gets angry and his mind goes blank. Then Nancy is in the fountain. Some children whisper that the water grabbed her. Percy does not understand what they mean.',words:[5,6,7],tasks:['fountain1','fountain2','fountain3','fountain4'],move:'You can ask one person a question first.',choices:['Ask Nancy what she remembers.','Ask Grover why he took the blame.','Ask another child what they actually saw.'],responses:['What would you ask without starting another argument? Can a wet person still be mistaken about the cause?','What might his answer tell you about friendship? Is taking the blame always helpful?','Ask for what they saw, not what they heard later. Which detail would matter most?'],question:'You saw something strange, but you are not sure how it happened. What would you say?',follow:['Give a short witness report. Include one thing you saw and one thing you are unsure about.','Have you ever misunderstood a situation at first? Use a real example, a harmless mix-up or an invented one.'],starters:['“We were… when…”','“I saw…, but I’m not sure…”','“At first I thought… Then…”'],note:'Optional: leave a witness statement. Keep observations and guesses separate.'},
    {nav:'The pen',title:'A very unusual pen',location:'04 / THE EMPTY GALLERY',art:'pen',alt:'A ballpoint pen on a blank museum map, with the ghostly reflection of a bronze sword behind it.',intro:'An ordinary object becomes something impossible. Put Percy’s memories back in order, then imagine a different object with a secret.',story:'Mrs Dodds turns into a creature with wings and claws. Mr Brunner throws Percy a pen. It becomes a sword in his hand. Percy is terrified, but he swings it when she attacks. She disappears into yellow powder.',words:[8,9],tasks:['order','gallery2'],move:'Your ordinary object has one surprising power. Choose a starting idea.',choices:['A pencil can draw a safe exit.','A backpack can make a small shelter.','A watch can pause time for ten seconds.'],responses:['Where does your exit lead? What rule stops the pencil from solving every problem?','Who could fit inside? What must you do before the shelter works?','What would you do in those ten seconds? What happens when they end?'],question:'What ordinary object would you take on an impossible school trip?',follow:['Use one of the ideas above or create your own. Give it a power and a limit.','Think of a nervous moment — real or invented. What did your body do? What helped you act?'],starters:['“I’d take… because it could…”','“It would only work if…”','“My knees were jelly, but I…”'],note:'Optional: design an object card. Name, power, one limit. Or write about a nervous moment.'},
    {nav:'Your report',title:'Nobody remembers her',location:'05 / BACK ON THE MUSEUM STEPS',art:'pen',alt:'An ordinary pen is the only object left from the strange meeting in the empty gallery.',intro:'You return to the others. They talk about Mrs Kerr. Grover pauses before saying “Who?” Mr Brunner asks for his pen back. What can you say now?',story:'Percy remembers Mrs Dodds, but Nancy, Grover and Mr Brunner do not admit to knowing her. Grover’s pause makes Percy suspicious. The chapter ends without an explanation.',words:[10,11],tasks:['final1','final2'],move:'Who gets your first message?',choices:['Grover: “Can we talk privately?”','Mr Brunner: “Can I ask about your pen?”','Someone I trust: “Something strange happened.”'],responses:['What would you ask about his pause? Try a question that gives him a chance to explain.','How could you ask for more information without claiming you already know the answer?','How would you explain the story so they would take you seriously? What help would you ask for?'],question:'They say the teacher never existed. Give your side of the story.',follow:['Speak as Percy: what do you remember, what is still uncertain and what will you do next?','Now be yourself: when two people remember things differently, how could they work out what happened? Invent an example if you like.'],starters:['“Here’s what I remember…”','“As far as I know…”','“I might be wrong about…, but…”','“Next, I’m going to…”'],note:'Optional: send a message, write a case report or create a different ending. No later-chapter explanation needed.'}
  ];
  let state = fresh();
  let savingFailed = false;
  const feedback = {};
  let orderFeedback = '';
  function fresh(){return {version:1,started:false,screen:0,answers:{},talk:[false,false,false,false,false],notes:['','','','',''],choices:[null,null,null,null,null],order:[],orderChecked:false,finished:false};}
  function orderRight(){return state.order.join(',')==='2,0,3,1';}
  function taskDone(id){return id==='order' ? state.orderChecked && orderRight() : state.answers[id]===tasks[id].c;}
  function sceneDone(n){return scenes[n].tasks.every(taskDone) && state.talk[n];}
  function unlocked(){let n=0;while(n<4 && sceneDone(n))n++;return n;}
  function count(){return Object.keys(tasks).filter(taskDone).length + (taskDone('order')?1:0) + state.talk.filter(Boolean).length;}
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
  function updateSaveStatus(){const el=$('#save-status');el.textContent=savingFailed?'This browser cannot save your case. Keep this tab open and download notes before leaving.':'Progress saves on this browser.';el.classList.toggle('warning',savingFailed);}
  function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
  function button(text,cls,fn){const el=node('button',cls,text);el.type='button';el.addEventListener('click',fn);return el;}
  function scrollMain(){window.scrollTo({top:Math.max(0,$('#main').getBoundingClientRect().top+window.scrollY-16),behavior:'instant'});}
  function focusHeading(){const h=$('#ending:not([hidden]) h1')||$('#scene:not([hidden]) h1')||$('#welcome h1');h.tabIndex=-1;h.focus({preventScroll:true});}
  function refresh(){
    const total=count();$('#progress').value=total;$('#progress-text').textContent=`${total} of 17 steps`;
    const s=state.screen,done=sceneDone(s);$('#next').disabled=!done;$('#next').textContent=s===4?'Close my case ✓':'Next file →';$('#back').disabled=s===0;
    const left=scenes[s].tasks.filter(id=>!taskDone(id)).length;
    $('#gate-note').textContent=done?'File complete. You can continue.':left?`${left} clue${left===1?'':'s'} to check${!state.talk[s]?' + your spoken answer':''}.`:'Share your answer, then mark it spoken.';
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
    const card=node('section','task order-task');card.dataset.task='order';card.append(node('span','tag','Repair Percy’s memory'),node('h3','','Tap the four memories in the order they happen.'));
    const slots=node('div','order-slots');slots.setAttribute('aria-label','Your event order');
    state.order.forEach((id,i)=>slots.append(node('div','order-slot',`${i+1}. ${events[id]}`)));
    const bank=node('div','order-bank');
    events.forEach((text,id)=>{const b=button(text,'option',()=>{if(state.order.includes(id))return;state.order.push(id);state.orderChecked=false;state.finished=false;orderFeedback='';save();replaceOrder();refresh();const next=$('[data-order]:not(:disabled)')||$('#check-order');next.focus();});b.dataset.order=id;b.disabled=state.order.includes(id);bank.append(b);});
    const actions=node('div','actions');const check=button('Check the memories','primary',()=>{state.orderChecked=orderRight();orderFeedback=state.orderChecked?'Memories restored. That is the right order.':'Try again. First she changes. The pen becomes a sword before Percy swings it.';save();replaceOrder();refresh();$('#check-order').focus();});check.id='check-order';check.disabled=state.order.length!==4;
    const clear=button('Clear this order','quiet',()=>{state.order=[];state.orderChecked=false;state.finished=false;orderFeedback='';save();replaceOrder();refresh();$('#clear-order').focus();});clear.id='clear-order';
    const status=node('p','feedback'+(taskDone('order')?' good':''),orderFeedback || (taskDone('order')?'Memories restored. That is the right order.':`${state.order.length} of 4 memories placed.`));status.id='order-feedback';status.setAttribute('role','status');actions.append(check,clear);card.append(slots,bank,actions,status);return card;
  }
  function replaceOrder(){const old=$('[data-task="order"]');if(old)old.replaceWith(renderOrder());}
  function renderMove(scene){
    const section=node('section','your-move');section.append(node('p','section-kicker','YOUR MOVE / NO SINGLE RIGHT ANSWER'),node('h2','',scene.move));
    const choices=node('div','choices'),response=node('p','choice-response');response.setAttribute('role','status');
    scene.choices.forEach((text,n)=>{const b=button(text,'choice',()=>{state.choices[state.screen]=n;save();choices.querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===n)));response.textContent=scene.responses[n];});b.dataset.choice=n;b.setAttribute('aria-pressed',String(state.choices[state.screen]===n));choices.append(b);});
    response.textContent=state.choices[state.screen]===null?'Pick an idea to explore, or say your own.':scene.responses[state.choices[state.screen]];
    section.append(choices,response);return section;
  }
  function renderTalk(scene){
    const section=node('section','talk'),head=node('div','talk-header');head.append(node('span','','↗'),node('h2','','Your side of the story'));
    const body=node('div','talk-content');body.append(node('p','talk-question',scene.question));
    const list=node('ul','followups');scene.follow.forEach(text=>list.append(node('li','',text)));body.append(list);
    const help=document.createElement('details');help.append(node('summary','','Need a starting line?'));const starters=node('div','sentence-starters');scene.starters.forEach(text=>starters.append(node('span','',text)));help.append(starters);body.append(help,node('p','small','Speak first. Use a real memory, an invented example or a character. There is no need to share anything private.'));
    const mark=button('','talk-done',()=>{state.talk[state.screen]=!state.talk[state.screen];if(!state.talk[state.screen])state.finished=false;save();updateTalkButton(mark);refresh();});mark.id='talk-done';updateTalkButton(mark);body.append(mark);
    const notebook=document.createElement('details');notebook.className='notebook';notebook.open=state.notes[state.screen].length>0;notebook.append(node('summary','','Optional notebook / for class or home'));
    notebook.append(node('p','small','Writing is extra. An empty notebook never blocks your case. Your draft saves as you type.'));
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
      const grid=node('div','task-grid');s.tasks.forEach(id=>grid.append(renderTask(id)));body.append(story,words,grid,renderMove(s),renderTalk(s));container.append(intro,body);
    }
    refresh();updateSaveStatus();
  }
  function navigate(n){if(n<0||n>unlocked())return;state.screen=n;state.finished=false;save();render();scrollMain();focusHeading();}
  function download(){
    const lines=['THE MISSING TEACHER — MY CASE NOTEBOOK','The Lightning Thief / Chapter 1',''];
    scenes.forEach((s,i)=>{lines.push(`${i+1}. ${s.title}`,state.choices[i]===null?'My move: my own idea / not selected':'My move: '+s.choices[state.choices[i]],'My notes:',state.notes[i]||'(No written notes — speaking is enough.)','');});
    lines.push('MY PHRASE POCKET',...phrases.map(p=>`${p[0]} — ${p[1]}\n${p[2]}`));
    const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='chapter-1-my-case-notebook.txt';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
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
