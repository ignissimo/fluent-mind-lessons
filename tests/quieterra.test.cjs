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
test('Quieterra lets each of six illustrated travellers reach the station and keeps their choice after reload',()=>{
 for(const id of ['woman-1','woman-2','woman-3','man-1','man-2','man-3']){
  const dom=open(),d=dom.window.document;
  assert.equal(d.querySelectorAll('[data-character]').length,6);
  assert.equal(d.querySelector('[data-act="begin"]').disabled,true);
  for(const img of d.querySelectorAll('[data-character] img'))assert.ok(existsSync(path.join(root,img.getAttribute('src'))));
  d.querySelector(`[data-character="${id}"]`).click();
  assert.equal(d.querySelectorAll('[data-character][aria-pressed="true"]').length,1);
  assert.equal(d.querySelector('[data-act="begin"]').disabled,false);
  d.querySelector('[data-act="begin"]').click();
  assert.match(d.querySelector('#story').textContent,/white-stone station/);
  assert.doesNotMatch(d.querySelector('#story').textContent,/Introduce your character|You introduce yourself/i);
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
 assert.match(d.querySelector('#story').textContent,/Your first field assignment/);
 assert.equal(d.querySelector('#notes').value,'Keep this note');
 assert.match(d.querySelector('#journal').textContent,/A clue/);
 assert.equal(d.querySelector('#traveller-panel').hidden,true);
 dom.window.close();
});
test('Quieterra character choice survives the rest of the chapter',()=>{
 const dom=open(),d=dom.window.document;
 d.querySelector('[data-character="woman-2"]').click();
 for(const a of ['begin','city-walk','meet-canal-keeper','observe-resident','city-walk','meet-glass-gardener','observe-resident','wander','gate','careful','ivo-lesson','map','garden','gardenAsk','map','archive','archivePublic','map','theory','theoryUnknown','final','routeIndependent']){
  const b=d.querySelector(`[data-act="${a}"]`);assert.ok(b,a);b.click();
 }
 assert.match(d.querySelector('#story').textContent,/An answer of your own/);
 const saved=JSON.parse(dom.window.localStorage.getItem(key));
 assert.equal(saved.character,'woman-2');assert.equal(saved.decisions.route,'Independent');
 dom.window.close();
});
test('Quieterra supports any two or three distinct encounters before finding Moren by chance',()=>{
 const ids=['canal-keeper','glass-gardener','silent-messenger'];
 for(const first of ids)for(const second of ids.filter(id=>id!==first))for(const full of [false,true]){
  const dom=open(),d=dom.window.document;
  const click=a=>{const b=d.querySelector(`[data-act="${a}"]`);assert.ok(b,a);b.click()};
  d.querySelector('[data-character="man-3"]').click();click('begin');
  assert.match(d.querySelector('#story').textContent,/FIND MOREN/);
  click('city-walk');
  assert.equal(d.querySelector('[data-act="wander"]'),null);
  const order=full?[first,second,ids.find(id=>id!==first&&id!==second)]:[first,second];
  for(const id of order){
   click('meet-'+id);
   assert.doesNotMatch(d.querySelector('#story').textContent,/telepath/i);
   const image=d.querySelector('.resident-art img');assert.ok(existsSync(path.join(root,image.getAttribute('src'))));
   click('observe-resident');
   assert.doesNotMatch(d.querySelector('#story').textContent,/telepath/i);
   click('city-walk');
   assert.equal(d.querySelector(`[data-act="meet-${id}"]`),null);
  }
  const saved=dom.window.localStorage.getItem(key),restored=open(saved);
  assert.equal(JSON.parse(restored.window.localStorage.getItem(key)).arrivalMet.length,order.length);
  restored.window.close();
  click('wander');assert.match(d.querySelector('#story').textContent,/by chance/);
  click('gate');assert.match(d.querySelector('#story').textContent,/I learned to speak with travellers/);
  assert.match(d.querySelector('#journal').textContent,/No city map yet/);
  click('open');assert.match(d.querySelector('#story').textContent,/first usable map/);
  assert.ok(d.querySelector('.route-map img'));
  click('ivo-lesson');assert.match(d.querySelector('#story').textContent,/I help newcomers/);
  click('map');assert.ok(d.querySelector('[data-act="garden"]'));
  dom.window.close();
 }
});
