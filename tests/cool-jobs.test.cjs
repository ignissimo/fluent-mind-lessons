const {test}=require('node:test');
const assert=require('node:assert/strict');
const {JSDOM,VirtualConsole}=require('jsdom');
const html=require('fs').readFileSync('cool-jobs-unit-2/index.html','utf8');
const key='cool_jobs_unit2_v1';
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


test('Cool Jobs: 74 questions cover all four grammar topics and sample vocabulary',()=>{
 const g=lesson(),sections=g.w.eval('SECTIONS');
 assert.equal(sections.length,7);assert.equal(sections.reduce((n,s)=>n+s.items.length,0),74);
 assert.match(sections[2].theory,/don.t/i);assert.match(sections[3].theory,/their/i);
 assert.match(g.d.body.textContent,/sample vocabulary/i);
 for(const s of sections)for(const q of s.items){assert.ok(q.opts[q.a]);assert.equal(new Set(q.opts).size,q.opts.length);assert.ok(q.say)}
 g.close();
});
test('Cool Jobs: full UI route, correction and finish require correct choices',()=>{
 const g=lesson(),answers=g.w.eval('SECTIONS.map(s=>s.items.map(q=>q.a))');let count=0;
 for(const section of answers){g.click('[data-action=start]');for(const a of section){
 g.click('[data-choice="'+((a+1)%3)+'"]');assert.match(g.d.querySelector('#feedback').textContent,/Try/);
 g.click('[data-choice="'+a+'"]');count++;assert.match(g.d.querySelector('#feedback').textContent,/Correct/);
 g.click('[data-action=next]');}}
 assert.equal(count,74);assert.match(g.d.querySelector('main h2').textContent,/Lesson complete/);g.close();
});
test('Cool Jobs: wrong answer, review, saved position, speech and repeat work',()=>{
 const g=lesson();g.click('[data-action=start]');g.click('[data-choice="1"]');
 const saved=g.w.localStorage.getItem(key);g.close();const h=lesson(saved);assert.match(h.d.querySelector('#feedback').textContent,/Try/);
 h.click('[data-choice="0"]');h.click('[data-action=question]');assert.ok(h.speech.length);
 h.click('[data-action=explanation]');h.click('[data-action=next]');h.click('[data-action=rule]');h.click('[data-action=start]');
 assert.match(h.d.querySelector('.tag').textContent,/Question 2/);h.click('[data-action=previous]');
 assert.match(h.d.querySelector('#feedback').textContent,/Correct/);
 h.click('[data-action=rule]');h.click('[data-action=repeat-section]');assert.equal(h.d.querySelector('#feedback').textContent,'');h.close();
});
test('Cool Jobs: malformed or blocked storage and unfinished final remain honest',()=>{
 for(const raw of ['null','[]','bad','{"0-0":true,"99-0":true}',undefined]){
 const g=lesson(raw,true);g.click('[data-section="6"]');g.click('[data-action=start]');g.click('[data-action=question]');
 assert.match(g.d.querySelector('#audio-status').textContent,/unavailable/);
 g.click('[data-action=notebook]');assert.equal(g.d.querySelector('#notebook').hidden,false);
 for(let i=0;i<8;i++)g.click('[data-action=next]');
 assert.match(g.d.querySelector('main h2').textContent,/Lesson review/);g.click('[data-action=unfinished]');g.close();
 }
});
