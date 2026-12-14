const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM,VirtualConsole}=require('jsdom');
const root='percy-road-home/',key='fma-percy-ch2-v1';
function app(saved,blocked=false){
  assert.ok(fs.existsSync(root+'index.html'),'Chapter 2 game exists');
  let html=fs.readFileSync(root+'index.html','utf8');
  for(const file of ['data.js','game.js'])html=html.replace('<script src="'+file+'"></script>',()=>'<script>'+fs.readFileSync(root+file,'utf8')+'</script>');
  const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
  const w=new JSDOM(html,{runScripts:'dangerously',url:'https://example.com/'+root,virtualConsole:vc,beforeParse(w){w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};if(saved)w.localStorage.setItem(key,JSON.stringify(saved));if(blocked)Object.defineProperty(w,'localStorage',{get(){throw Error('blocked')}});}}).window;
  return {w,d:w.document,errors};
}
function click(d,selector){const e=d.querySelector(selector);assert.ok(e,selector);e.click();}
function answer(d,id,n){click(d,`[data-task="${id}"] [data-answer="${n}"]`);}
function scene(d,n){
  const answers=[{pack1:1,pack2:0},{hall1:2,hall2:1},{bus1:0,bus2:2},{road1:1,road2:0},{final1:2}][n];
  if(n===3)for(let i=0;i<3;i++)click(d,`[data-find="${i}"]`);
  for(const [id,a] of Object.entries(answers))answer(d,id,a);
  if(n===4){for(const id of [2,0,3,1])click(d,`[data-order="${id}"]`);click(d,'#check-order');}
  click(d,'#talk-done');
}
function reach(d,n){click(d,'#start');for(let i=0;i<n;i++){scene(d,i);click(d,'#next');}}
test('Road Home retries language errors and restores the actual answer, travel choice and optional note',()=>{
  let {w,d,errors}=app();click(d,'#start');answer(d,'pack1',0);assert.match(d.querySelector('[data-task="pack1"] .feedback').textContent,/try again/i);answer(d,'pack1',1);answer(d,'pack1',1);assert.match(d.querySelector('#progress-text').textContent,/1 of 18/);
  click(d,'[data-choice="2"]');const note=d.querySelector('#note');note.value='<img src=x onerror=alert(1)> My summer plan';note.dispatchEvent(new w.Event('input'));
  const saved=JSON.parse(w.localStorage.getItem(key));w.close();({w,d,errors}=app(saved));assert.deepEqual(errors,[]);assert.equal(d.querySelector('#note').value,'<img src=x onerror=alert(1)> My summer plan');assert.equal(d.querySelector('[data-choice="2"]').getAttribute('aria-pressed'),'true');assert.equal(d.querySelectorAll('img[onerror]').length,0);assert.match(d.querySelector('#progress-text').textContent,/1 of 18/);w.close();
});
test('Road Home gates stops, finishes with blank notebooks, and oral undo revokes the final ticket',()=>{
  let {w,d}=app();click(d,'#start');click(d,'#next');assert.match(d.querySelector('#scene h1').textContent,/pack/i);assert.equal(d.querySelector('[data-nav="4"]').disabled,true);
  for(let n=0;n<5;n++){scene(d,n);click(d,'#next');}
  assert.equal(d.querySelector('#ending').hidden,false);assert.match(d.querySelector('#progress-text').textContent,/18 of 18/);let saved=JSON.parse(w.localStorage.getItem(key));assert.ok(saved.notes.every(x=>x===''));w.close();({w,d}=app(saved));assert.equal(d.querySelector('#ending').hidden,false);click(d,'[data-nav="4"]');click(d,'#talk-done');assert.equal(d.querySelector('#ending').hidden,true);assert.match(d.querySelector('#progress-text').textContent,/17 of 18/);w.close();
});
test('Road Home roadside clues restore individually and cannot be counted twice',()=>{
  let {w,d}=app();reach(d,3);click(d,'[data-find="1"]');click(d,'[data-find="1"]');assert.match(d.querySelector('#progress-text').textContent,/10 of 18/);let saved=JSON.parse(w.localStorage.getItem(key));w.close();({w,d}=app(saved));assert.equal(d.querySelector('[data-find="1"]').getAttribute('aria-pressed'),'true');assert.match(d.querySelector('#find-details').textContent,/yarn|blue/i);answer(d,'road1',1);answer(d,'road2',0);click(d,'#talk-done');assert.equal(d.querySelector('#next').disabled,true);click(d,'[data-find="0"]');click(d,'[data-find="2"]');assert.equal(d.querySelector('#next').disabled,false);w.close();
});
test('Road Home restores partial order and invalidates the final task when cleared',()=>{
  let {w,d}=app();reach(d,4);click(d,'[data-order="2"]');click(d,'[data-order="0"]');let saved=JSON.parse(w.localStorage.getItem(key));w.close();({w,d}=app(saved));assert.equal(d.querySelectorAll('.order-slot').length,2);click(d,'[data-order="3"]');click(d,'[data-order="1"]');click(d,'#check-order');answer(d,'final1',2);click(d,'#talk-done');assert.equal(d.querySelector('#next').disabled,false);click(d,'#clear-order');assert.match(d.querySelector('#progress-text').textContent,/17 of 18/);assert.equal(d.querySelector('#next').disabled,true);w.close();
});
test('Road Home handles malformed saves and blocked storage, and resets this chapter only',()=>{
  for(const saved of [{screen:90,answers:{pack1:42},finds:[true,'true',1],talk:'yes',notes:null,order:[2,2],finished:true},{screen:-5,answers:null,choices:[],order:null,started:true}]){const {w,d,errors}=app(saved);assert.deepEqual(errors,[]);assert.equal(d.querySelector('#ending').hidden,true);assert.equal(d.querySelector('[data-nav="4"]').disabled,true);w.close();}
  let {w,d,errors}=app(null,true);click(d,'#start');answer(d,'pack1',1);assert.match(d.querySelector('#save-status').textContent,/cannot save/i);assert.deepEqual(errors,[]);w.close();
  ({w,d}=app());click(d,'#start');answer(d,'pack1',1);w.localStorage.setItem('fma-percy-ch1-v1','keep');click(d,'#reset');click(d,'#cancel-reset');assert.match(d.querySelector('#progress-text').textContent,/1 of 18/);click(d,'#reset');click(d,'#confirm-reset');assert.equal(w.localStorage.getItem('fma-percy-ch1-v1'),'keep');assert.match(d.querySelector('#progress-text').textContent,/0 of 18/);assert.equal(d.querySelector('#welcome').hidden,false);w.close();
});
test('Road Home preserves keyboard position when answer and memory controls are replaced',()=>{
  const {w,d}=app();click(d,'#start');d.querySelector('[data-task="pack1"] [data-answer="1"]').focus();answer(d,'pack1',1);assert.equal(d.activeElement.closest('[data-task]').dataset.task,'pack1');assert.notEqual(d.activeElement.disabled,true);answer(d,'pack2',0);click(d,'#talk-done');click(d,'#next');for(let n=1;n<4;n++){scene(d,n);click(d,'#next');}
  for(const id of [2,0,3,1]){d.querySelector(`[data-order="${id}"]`).focus();click(d,`[data-order="${id}"]`);assert.equal(d.activeElement.closest('[data-task]').dataset.task,'order');assert.equal(d.activeElement.disabled,false);}assert.equal(d.activeElement.id,'check-order');w.close();
});
