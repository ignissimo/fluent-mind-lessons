const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const key = 'pj8short';
function app(saved, blocked = false) {
 const errors=[];const console=new VirtualConsole();console.on('jsdomError',e=>errors.push(e.message));
 const w=new JSDOM(fs.readFileSync('percy-capture-the-flag/index.html','utf8'),{url:'https://test.example',runScripts:'dangerously',virtualConsole:console,beforeParse(w){
  w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
  if(saved!==undefined)w.localStorage.setItem(key,JSON.stringify(saved));
  if(blocked)Object.defineProperty(w,'localStorage',{get(){throw Error('blocked')}});
 }}).window;
 return {w,d:w.document,errors};
}
function quiz(w,id){[1,0,1].forEach((a,i)=>w.document.querySelectorAll('#'+id+' .card')[i].querySelectorAll('.choice')[a].click());}
function order(w){
 for(let id=0;id<6;id++){
  let el=w.document.querySelector(`[data-event="${id}"]`);
  while([...el.parentElement.children].indexOf(el)>id){el.querySelector('[data-direction="-1"]').click();el=w.document.querySelector(`[data-event="${id}"]`);}
 }
 w.checkTimeline();
}
function myths(w){['the sky','the sea','the Underworld','the protective pine tree'].forEach((v,i)=>{const el=w.document.getElementById('m'+i);el.value=v;el.dispatchEvent(new w.Event('change'));});w.checkMyths();}
test('Capture the Flag buttons retry and restore actual answers without duplicate points',()=>{
 let {w,d,errors}=app();w.start();d.querySelector('#quiz1 .choice').click();assert.match(d.getElementById('a0f').textContent,/Try again/);
 quiz(w,'quiz1');quiz(w,'quiz1');assert.equal(d.getElementById('score').textContent,'3');
 let saved=JSON.parse(w.localStorage.getItem(key));w.close();({w,d,errors}=app(saved));assert.deepEqual(errors,[]);
 assert.equal(d.querySelectorAll('#quiz1 .choice[aria-pressed="true"]').length,3);assert.equal(d.getElementById('score').textContent,'3');w.close();
});
test('Capture the Flag timeline supplies a useful hint, persists, and invalidates after edits',()=>{
 let {w,d}=app();w.start();w.checkTimeline();assert.match(d.getElementById('timefb').textContent,/before|after/);
 order(w);myths(w);let saved=JSON.parse(w.localStorage.getItem(key));w.close();({w,d}=app(saved));
 assert.match(d.getElementById('timefb').textContent,/restored/);assert.equal(d.getElementById('m0').value,'the sky');
 d.querySelector('[data-event="1"] [data-direction="-1"]').click();const select=d.getElementById('m0');select.value='the sea';select.dispatchEvent(new w.Event('change'));
 assert.equal(d.getElementById('score').textContent,'0');w.close();
});
test('Capture the Flag validates damaged saves, migrates old earned points and works without storage',()=>{
 const variants=[[{n:1.5,score:99,pts:{a0:1,talk2:1,timeline:1,myth:1,unknown:1},done:null},false,11],[{n:99,pts:null,done:null,answers:null,order:[2,2]},false,0],[undefined,true,0]];
 for(const [saved,blocked,score] of variants){const {w,d,errors}=app(saved,blocked);assert.deepEqual(errors,[]);assert.equal(d.getElementById('score').textContent,String(score));w.start();quiz(w,'quiz1');
 if(blocked)assert.match(d.getElementById('saveStatus').textContent,/could not save/);w.close();}
});
test('Capture the Flag completes at 20, restores the finale and optional film choices, and supports safe reset',()=>{
 let {w,d}=app();w.start();w.next(1);assert.equal(d.querySelector('.panel.on').dataset.n,'1');
 quiz(w,'quiz1');w.next(1);quiz(w,'quiz2');w.teacher('talk2',2);w.next(2);order(w);w.next(3);w.finish();assert.equal(d.getElementById('end').classList.contains('hidden'),true);
 myths(w);w.teacher('talk4',4);w.finish();assert.equal(d.getElementById('final').textContent,'20');
 const cb=d.querySelector('.checks input');cb.click();let saved=JSON.parse(w.localStorage.getItem(key));w.close();({w,d}=app(saved));
 assert.equal(d.getElementById('end').classList.contains('hidden'),false);assert.equal(d.querySelector('.checks input').checked,true);
 d.querySelector('[data-go="2"]').click();w.teacher('talk2',2);assert.equal(d.getElementById('score').textContent,'18');assert.equal(d.getElementById('end').classList.contains('hidden'),true);
 d.getElementById('reset').click();d.getElementById('cancelReset').click();assert.equal(d.getElementById('score').textContent,'18');
 w.teacher('talk2',2);w.show(4);w.finish();assert.equal(d.querySelectorAll('#steps .done').length,3);
 w.localStorage.setItem('other-lesson','keep');d.getElementById('reset').click();d.getElementById('confirmReset').click();assert.equal(d.getElementById('score').textContent,'0');assert.equal(w.localStorage.getItem('other-lesson'),'keep');w.close();
});
