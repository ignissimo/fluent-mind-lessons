const {test}=require('node:test');
const assert=require('node:assert/strict');
const {JSDOM,VirtualConsole}=require('jsdom');
const html=require('fs').readFileSync('karni-present-simple/index.html','utf8');
const key='karni_present_simple_v1';
function lesson(save,blocked=false){
 const errors=[], speech=[], vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
 const w=new JSDOM(html,{url:'https://example.test',runScripts:'dangerously',virtualConsole:vc,beforeParse(w){
 if(save!==undefined)w.localStorage.setItem(key,save);
 if(blocked)Object.defineProperty(w,'localStorage',{get(){throw Error('blocked')}});
 else {w.SpeechSynthesisUtterance=function(text){this.text=text};w.speechSynthesis={cancel(){},speak(u){speech.push(u.text)}}}
 }}).window;
 const d=w.document, click=s=>{const b=d.querySelector(s);assert.ok(b,s);assert.equal(b.disabled,false);b.click()};
 return {w,d,speech,click,close(){assert.deepEqual(errors,[]);w.close()}};
}

test('Present Simple: all 80 questions finish only through correct work',()=>{
 const g=lesson();const answers=g.w.eval('SECTIONS.map(s=>s.items.map(q=>q.a))');let count=0;
 assert.equal(answers.length,8);
 answers.forEach(section=>{g.click('[data-action=start]');section.forEach(a=>{const wrong=(a+1)%g.w.eval('current().opts.length');g.click('[data-choice="'+wrong+'"]');assert.match(g.d.querySelector('#feedback').textContent,/Try/);g.click('[data-choice="'+a+'"]');assert.match(g.d.querySelector('#status').textContent,new RegExp('^'+ ++count+' / 80'));g.click('[data-action=next]')})});
 assert.equal(count,80);assert.match(g.d.querySelector('main h2').textContent,/Lesson complete/);g.close();
});
test('Present Simple: mistakes, position and correct feedback restore on reload; replay clears one section',()=>{
 const g=lesson();g.click('[data-action=start]');g.click('[data-choice="1"]');
 let save=g.w.localStorage.getItem(key);g.close();const h=lesson(save);assert.match(h.d.querySelector('#feedback').textContent,/Try/);
 h.click('[data-choice="0"]');h.click('[data-action=next]');h.click('[data-action=rule]');h.click('[data-action=start]');assert.match(h.d.querySelector('.question').textContent,/cats/);
 h.click('[data-action=previous]');assert.match(h.d.querySelector('#feedback').textContent,/Correct/);
 h.click('[data-action=rule]');h.click('[data-action=repeat-section]');assert.equal(h.d.querySelector('#feedback').textContent,'');h.close();
});
test('Present Simple: corrupt storage, skip, summary, return, audio fallback and notebook are usable',()=>{
 for(const raw of ['null','[]','{"0-0":true,"99-0":true}',undefined]){
 const g=lesson(raw,true);g.click('[data-section="7"]');g.click('[data-action=start]');g.click('[data-action=question]');assert.match(g.d.querySelector('#audio-status').textContent,/unavailable/);
 g.click('[data-action=notebook]');assert.equal(g.d.querySelector('#notebook').hidden,false);
 for(let i=0;i<6;i++)g.click('[data-action=next]');assert.match(g.d.querySelector('main h2').textContent,/Lesson review/);
 g.click('[data-action=unfinished]');assert.match(g.d.querySelector('.question').textContent,/cat/);g.close();
 }
});
test('Present Simple: only five phrases and no other tense exercises',()=>{
 const g=lesson(),sections=g.w.eval('SECTIONS');
 assert.equal(sections[3].items.length,10);
 assert.deepEqual([...new Set(sections[3].items.map(q=>q.phrase))].sort(),['depend on','get off the bus','get on the bus','listen to','wait for'].sort());
 assert.equal(sections.flatMap(s=>s.items).length,80);
 for(const q of sections.flatMap(s=>s.items)){assert.ok(q.opts[q.a]);assert.equal(new Set(q.opts).size,q.opts.length)}
 assert.doesNotMatch(sections.map(s=>s.title+' '+s.theory+' '+s.items.map(q=>q.q).join(' ')).join(' '),/yesterday|tomorrow|present perfect|past simple|going to|will /i);
 g.close();
});
