const {test}=require('node:test');
const assert=require('node:assert/strict');
const {JSDOM,VirtualConsole}=require('jsdom');
const html=require('fs').readFileSync('conditionals-lab/index.html','utf8');
const key='conditionals_lab_ru_v1';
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



test('Conditionals: Russian rules, two sets per type and balanced mixed practice',()=>{
 const g=lesson(),sections=g.w.eval('SECTIONS');
 assert.equal(g.d.documentElement.lang,'ru');
 assert.deepEqual(Array.from(sections,s=>s.items.length),[18,18,18,24]);
 for(let i=0;i<3;i++){assert.ok(sections[i].rules.includes('Present Simple')||sections[i].rules.includes('Past Simple'));assert.equal(sections[i].items.filter(q=>q.set===1).length,9);assert.equal(sections[i].items.filter(q=>q.set===2).length,9)}
 assert.match(sections[2].rules,/не означает прошлое/);
 for(let t=0;t<3;t++)assert.equal(sections[3].items.filter(q=>q.type===t).length,8);
 for(const s of sections)for(const q of s.items){assert.ok(q.opts[q.a]);assert.equal(new Set(q.opts).size,q.opts.length);assert.ok(q.hint&&q.why&&q.translation)}
 g.close();
});
test('Conditionals: all 78 questions support correction, explanation and final completion',()=>{
 const g=lesson(),answers=g.w.eval('SECTIONS.map(s=>s.items.map(q=>q.a))');let solved=0;
 for(let i=0;i<4;i++){g.click('[data-section="'+i+'"]');g.click('[data-action=start]');
 for(const a of answers[i]){g.click('[data-choice="'+((a+1)%3)+'"]');assert.match(g.d.querySelector('#feedback').textContent,/Подсказка/);g.click('[data-choice="'+a+'"]');assert.match(g.d.querySelector('#feedback').textContent,/Верно/);g.click('[data-action=next]');solved++}}
 assert.equal(solved,78);assert.match(g.d.querySelector('main h2').textContent,/Все задания разобраны/);g.close();
});
test('Conditionals: saved position, mistakes, rule return and repeat remain consistent',()=>{
 const g=lesson();g.click('[data-action=start]');g.click('[data-choice="1"]');const raw=g.w.localStorage.getItem(key);g.close();
 const h=lesson(raw);assert.match(h.d.querySelector('#feedback').textContent,/Подсказка/);
 h.click('[data-choice="0"]');h.click('[data-action=next]');h.click('[data-action=rule]');h.click('[data-action=start]');assert.match(h.d.querySelector('#question-label').textContent,/2 из 18/);
 h.click('[data-action=rule]');h.click('[data-action=repeat-section]');assert.equal(h.d.querySelector('#feedback').textContent,'');h.close();
});
test('Conditionals: incomplete summary, corrupt and blocked saves, absent speech never break practice',()=>{
 for(const raw of ['null','[]','bad','{"0-0":"yes","99-0":true}',undefined]){
 const g=lesson(raw,true);g.click('[data-section="3"]');g.click('[data-action=listen-rule]');
 assert.match(g.d.querySelector('#audio-status').textContent,/недоступно/);g.click('[data-action=start]');
 for(let i=0;i<24;i++)g.click('[data-action=next]');
 assert.match(g.d.querySelector('main h2').textContent,/Ещё есть задания/);g.click('[data-action=unfinished]');g.close();
 }
});
