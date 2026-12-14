const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM,VirtualConsole}=require('jsdom');
const root='percy-missing-teacher/',key='fma-percy-ch1-v1';
function app(saved,blocked=false){
  assert.ok(fs.existsSync(root+'index.html'),'Chapter 1 game exists');
  const html=fs.readFileSync(root+'index.html','utf8').replace('<script src="game.js"></script>',()=>'<script>'+fs.readFileSync(root+'game.js','utf8')+'</script>');
  const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
  const w=new JSDOM(html,{runScripts:'dangerously',url:'https://example.com/'+root,virtualConsole:vc,beforeParse(w){w.scrollTo=()=>{};if(saved)w.localStorage.setItem(key,JSON.stringify(saved));if(blocked)Object.defineProperty(w,'localStorage',{get(){throw Error('blocked')}});}}).window;
  return {w,d:w.document,errors};
}
function click(d,sel){assert.ok(d.querySelector(sel),sel);d.querySelector(sel).click();}
function answer(d,id,n){click(d,'[data-task="'+id+'"] [data-answer="'+n+'"]');}
function completeScene(d,n){
  const correct=[{bus1:1,bus2:0},{museum1:2,museum2:1},{fountain1:0,fountain2:1,fountain3:2,fountain4:1},{gallery2:2},{final1:1,final2:0}][n];
  for(const [id,a] of Object.entries(correct))answer(d,id,a);
  if(n===3){for(const id of [2,0,3,1])click(d,'[data-order="'+id+'"]');click(d,'#check-order');}
  click(d,'#talk-done');
}
test('Chapter 1 retries errors, derives progress, and restores answers and optional drafts',()=>{
  let {w,d,errors}=app();click(d,'#start');answer(d,'bus1',0);assert.match(d.querySelector('[data-task="bus1"] .feedback').textContent,/try again/i);assert.equal(d.querySelector('[data-task="bus1"] [data-answer="1"]').disabled,false);
  answer(d,'bus1',1);answer(d,'bus1',1);assert.match(d.querySelector('#progress-text').textContent,/1 of 17/);
  const note=d.querySelector('#note');note.value='<b>My own bus story</b>';note.dispatchEvent(new w.Event('input',{bubbles:true}));click(d,'[data-choice="1"]');
  const saved=JSON.parse(w.localStorage.getItem(key));w.close();({w,d,errors}=app(saved));assert.deepEqual(errors,[]);assert.equal(d.querySelector('#note').value,'<b>My own bus story</b>');assert.equal(d.querySelector('[data-choice="1"]').getAttribute('aria-pressed'),'true');assert.match(d.querySelector('#progress-text').textContent,/1 of 17/);assert.equal(d.querySelectorAll('b').length,0);w.close();
});
test('Chapter 1 gates navigation, completes with no writing, and revokes finish after speech undo',()=>{
  let {w,d}=app();click(d,'#start');click(d,'#next');assert.match(d.querySelector('#scene h1').textContent,/bus/i);
  for(let n=0;n<5;n++){completeScene(d,n);click(d,'#next');}
  assert.equal(d.querySelector('#ending').hidden,false);assert.match(d.querySelector('#progress-text').textContent,/17 of 17/);
  let saved=JSON.parse(w.localStorage.getItem(key));w.close();({w,d}=app(saved));assert.equal(d.querySelector('#ending').hidden,false);click(d,'[data-nav="4"]');click(d,'#talk-done');assert.equal(d.querySelector('#ending').hidden,true);assert.match(d.querySelector('#progress-text').textContent,/16 of 17/);w.close();
});
test('Chapter 1 restores partial event order and changing it revokes completion',()=>{
  let {w,d}=app();click(d,'#start');for(let n=0;n<3;n++){completeScene(d,n);click(d,'#next');}
  click(d,'[data-order="2"]');click(d,'[data-order="0"]');let saved=JSON.parse(w.localStorage.getItem(key));w.close();({w,d}=app(saved));assert.equal(d.querySelectorAll('.order-slot').length,2);click(d,'[data-order="3"]');click(d,'[data-order="1"]');click(d,'#check-order');assert.match(d.querySelector('#order-feedback').textContent,/restored|correct|right order/i);click(d,'#clear-order');assert.match(d.querySelector('#progress-text').textContent,/11 of 17/);assert.equal(d.querySelector('#next').disabled,true);w.close();
});
test('Chapter 1 validates damaged saves and warns if storage is blocked',()=>{
  for(const saved of [{screen:999,answers:{bus1:99},talk:[true],notes:null,order:[2,2],finished:true},{screen:3,answers:{bus1:1},talk:'yes',notes:{0:'safe'},order:[2,0],started:true}]){const {w,d,errors}=app(saved);assert.deepEqual(errors,[]);assert.equal(d.querySelector('#ending').hidden,true);assert.equal(d.querySelector('[data-nav="4"]').disabled,true);w.close();}
  const {w,d,errors}=app(null,true);click(d,'#start');answer(d,'bus1',1);assert.match(d.querySelector('#save-status').textContent,/cannot save/i);assert.deepEqual(errors,[]);w.close();
});
test('Chapter 1 reset requires confirmation, preserves other games, and cancel preserves this game',()=>{
  const {w,d}=app();click(d,'#start');answer(d,'bus1',1);w.localStorage.setItem('pjQuest9v2','keep');click(d,'#reset');click(d,'#cancel-reset');assert.match(d.querySelector('#progress-text').textContent,/1 of 17/);click(d,'#reset');click(d,'#confirm-reset');assert.match(d.querySelector('#progress-text').textContent,/0 of 17/);assert.equal(w.localStorage.getItem('pjQuest9v2'),'keep');assert.equal(d.querySelector('#welcome').hidden,false);w.close();
});
test('Chapter 1 retains a useful keyboard focus after replacing answer and event controls',()=>{
  const {w,d}=app();click(d,'#start');d.querySelector('[data-task="bus1"] [data-answer="1"]').focus();answer(d,'bus1',1);assert.equal(d.activeElement.closest('[data-task]').dataset.task,'bus1');assert.notEqual(d.activeElement.disabled,true);
  answer(d,'bus2',0);click(d,'#talk-done');click(d,'#next');completeScene(d,1);click(d,'#next');completeScene(d,2);click(d,'#next');
  for(const id of [2,0,3,1]){d.querySelector('[data-order="'+id+'"]').focus();click(d,'[data-order="'+id+'"]');assert.equal(d.activeElement.closest('[data-task]').dataset.task,'order');assert.equal(d.activeElement.disabled,false);}
  assert.equal(d.activeElement.id,'check-order');w.close();
});
