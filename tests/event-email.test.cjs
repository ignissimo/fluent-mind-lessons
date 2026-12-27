const {test}=require('node:test');
const assert=require('node:assert/strict');
const {JSDOM,VirtualConsole}=require('jsdom');
const html=require('fs').readFileSync('event-email-exam/index.html','utf8');
const key='event_email_exam_v1';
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



test('Event email: all 41 practice choices correct, exact 17 supplied words',()=>{
 const g=lesson();assert.equal(g.w.eval('WORDS.length'),17);const answers=g.w.eval('SECTIONS.slice(0,4).map(s=>s.items.map(q=>q.a))');
 let count=0;for(let section=0;section<4;section++){g.click('[data-section="'+section+'"]');g.click('[data-action=start]');for(const a of answers[section]){g.click('[data-choice="'+((a+1)%3)+'"]');assert.match(g.d.querySelector('#feedback').textContent,/Try/);g.click('[data-choice="'+a+'"]');count++;g.click('[data-action=next]')}}
 assert.equal(count,41);assert.match(g.d.querySelector('main h2').textContent,/Plan/);g.close();
});
function write(g,id,text){const t=g.d.getElementById(id);assert.ok(t,id);t.value=text;t.dispatchEvent(new g.w.Event('input',{bubbles:true}))}
test('Event email: drafts, reading answers, literal characters and teacher checks persist and edits invalidate completion',()=>{
 const g=lesson();g.click('[data-section="1"]');g.click('[data-action=start]');write(g,'reading-0','They go to the park.');write(g,'reading-1','It is free.');
 g.click('[data-section="4"]');for(let i=0;i<6;i++)write(g,'plan-'+i,'Idea '+i);
 assert.match(g.d.querySelector('#status').textContent,/6\/6 plan notes/);g.click('[data-section="5"]');write(g,'email','Hi Alex,\nI usually go to a school concert.\nI feel happy.\nBye, Mark <&>');
 g.click('[data-section="6"]');for(const box of g.d.querySelectorAll('[data-check]')){box.checked=true;box.dispatchEvent(new g.w.Event('change',{bubbles:true}))}
 const save=g.w.localStorage.getItem(key);g.close();const h=lesson(save);assert.ok(h.d.querySelector('[data-check="0"]').checked);
 h.click('[data-section="5"]');assert.match(h.d.querySelector('#email').value,/Mark <&>/);write(h,'email','New draft');h.click('[data-section="6"]');assert.ok([...h.d.querySelectorAll('[data-check]')].every(b=>!b.checked));h.close();
});
test('Event email: early finish stays honest; complete route finishes; edit reopens review; export works',()=>{
 const g=lesson();g.click('[data-section="6"]');g.click('[data-action=finish]');assert.doesNotMatch(g.d.querySelector('#review-status').textContent,/Preparation complete/);
 g.w.eval('for(const k of ids)saved[k]=true');g.click('[data-section="1"]');g.click('[data-action=start]');write(g,'reading-0','A complete answer.');write(g,'reading-1','Another complete answer.');
 g.click('[data-section="4"]');for(let i=0;i<6;i++)write(g,'plan-'+i,'My idea');
 assert.match(g.d.querySelector('#status').textContent,/6\/6 plan notes/);g.click('[data-section="5"]');write(g,'email','Hi Alex, I go to a race. I like it. I go with Dad. It is in the park. I watch. I feel happy. Bye, Mark.');
 g.click('[data-section="6"]');for(const box of g.d.querySelectorAll('[data-check]')){box.checked=true;box.dispatchEvent(new g.w.Event('change',{bubbles:true}))}
 g.click('[data-action=finish]');assert.match(g.d.querySelector('#status').textContent,/Writing reviewed/);assert.match(g.d.querySelector('#review-status').textContent,/Preparation complete/);
 let blob;g.w.URL.createObjectURL=b=>(blob=b,'blob:test');g.w.URL.revokeObjectURL=()=>{};g.w.HTMLAnchorElement.prototype.click=()=>{};g.click('[data-action=export]');assert.ok(blob instanceof g.w.Blob);
 g.click('[data-section="4"]');write(g,'plan-0','Changed event');g.click('[data-section="6"]');assert.doesNotMatch(g.d.querySelector('#review-status').textContent,/Preparation complete/);g.close();
});
test('Event email: malformed and blocked storage never break navigation, speech or writing',()=>{
 for(const raw of ['null','[]','bad','{"draft":null,"plan":4,"checks":null,"position":{"sec":99}}',undefined]){
 const g=lesson(raw,true);g.click('[data-section="5"]');write(g,'email','Hello');g.click('[data-section="0"]');g.click('[data-action=start]');g.click('[data-action=question]');
 assert.match(g.d.querySelector('#audio-status').textContent,/unavailable/);g.close();
 }
});
