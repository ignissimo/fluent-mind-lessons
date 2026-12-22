const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync,existsSync}=require('node:fs');
const path=require('node:path');
const {JSDOM}=require('jsdom');
const root=path.join(__dirname,'..','silent-city');
const html=readFileSync(path.join(root,'index.html'),'utf8');
const key='quiet-city-ch1-v1';
function open(saved){
 return new JSDOM(html,{url:'https://ignissimo.github.io/fluent-mind-lessons/silent-city/',runScripts:'dangerously',beforeParse(w){w.scrollTo=()=>{};if(saved)w.localStorage.setItem(key,saved)}});
}
test('Quieterra lets each of six illustrated travellers reach the gates and keeps their choice after reload',()=>{
 for(const id of ['woman-1','woman-2','woman-3','man-1','man-2','man-3']){
  const dom=open(),d=dom.window.document;
  assert.equal(d.querySelectorAll('[data-character]').length,6);
  assert.equal(d.querySelector('[data-act="begin"]').disabled,true);
  for(const img of d.querySelectorAll('[data-character] img'))assert.ok(existsSync(path.join(root,img.getAttribute('src'))));
  d.querySelector(`[data-character="${id}"]`).click();
  assert.equal(d.querySelectorAll('[data-character][aria-pressed="true"]').length,1);
  assert.equal(d.querySelector('[data-act="begin"]').disabled,false);
  d.querySelector('[data-act="begin"]').click();
  assert.match(d.querySelector('#story').textContent,/white stone gates of Quieterra/);
  assert.doesNotMatch(d.querySelector('#story').textContent,/Introduce your character|You introduce yourself|station|train/i);
  const stored=dom.window.localStorage.getItem(key);
  const restored=open(stored);
  assert.equal(JSON.parse(restored.window.localStorage.getItem(key)).character,id);
  assert.equal(restored.window.document.querySelector('#traveller-panel').hidden,false);
  assert.match(restored.window.document.querySelector('#traveller-panel img').src,new RegExp(id+'.jpg$'));
  restored.window.close();dom.window.close();
 }
});
test('Quieterra preserves a legacy in-progress story without forcing character selection',()=>{
 const dom=open(JSON.stringify({scene:'map',decisions:{identity:'Cautious visitor'},visited:['garden'],clues:['A clue'],notes:'Keep this note',history:[]}));
 const d=dom.window.document;
 assert.match(d.querySelector('#story').textContent,/Three doors/);
 assert.equal(d.querySelector('#notes').value,'Keep this note');
 assert.match(d.querySelector('#journal').textContent,/A clue/);
 assert.equal(d.querySelector('#traveller-panel').hidden,true);
 dom.window.close();
});
test('Quieterra character choice survives the rest of the chapter',()=>{
 const dom=open(),d=dom.window.document;
 d.querySelector('[data-character="woman-2"]').click();
 for(const a of ['begin','careful','map','garden','gardenAsk','map','archive','archivePublic','map','theory','theoryUnknown','final','routeIndependent']){
  const b=d.querySelector(`[data-act="${a}"]`);assert.ok(b,a);b.click();
 }
 assert.match(d.querySelector('#story').textContent,/An answer of your own/);
 const saved=JSON.parse(dom.window.localStorage.getItem(key));
 assert.equal(saved.character,'woman-2');assert.equal(saved.decisions.route,'Independent');
 dom.window.close();
});
