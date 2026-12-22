const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync,existsSync}=require('node:fs');
const path=require('node:path');
const {JSDOM}=require('jsdom');
const root=path.join(__dirname,'..','silent-city');
const html=readFileSync(path.join(root,'index.html'),'utf8');
const key='quiet-city-ch1-v1';
function nameTraveller(d,name='Test traveller'){const field=d.getElementById('traveller-name');field.value=name;field.dispatchEvent(new d.defaultView.Event('input',{bubbles:true}))}
function open(saved,book){
 return new JSDOM(html,{url:'https://ignissimo.github.io/fluent-mind-lessons/silent-city/',runScripts:'dangerously',beforeParse(w){w.scrollTo=()=>{};w.confirm=()=>false;if(book)w.localStorage.setItem('quieterra-student-saves-v1',book);w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','')};w.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open')};if(saved)w.localStorage.setItem(key,saved)}});
}
test('Quieterra lets each of six illustrated travellers reach the station and keeps their choice after reload',()=>{
 for(const id of ['woman-1','woman-2','woman-3','man-1','man-2','man-3']){
  const dom=open(),d=dom.window.document;
  assert.equal(d.querySelectorAll('[data-character]').length,6);
  assert.equal(d.querySelector('[data-act="begin"]').disabled,true);
  for(const img of d.querySelectorAll('[data-character] img'))assert.ok(existsSync(path.join(root,img.getAttribute('src'))));
  d.querySelector(`[data-character="${id}"]`).click();nameTraveller(d);
  assert.equal(d.querySelectorAll('[data-character][aria-pressed="true"]').length,1);
  assert.equal(d.querySelector('[data-act="begin"]').disabled,false);
  d.querySelector('[data-act="begin"]').click();
  assert.match(d.querySelector('#story').textContent,/station archway/);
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
 assert.equal(d.querySelector('#notes'),null);assert.equal(JSON.parse(dom.window.localStorage.getItem(key)).notes,'Keep this note');
 assert.match(d.querySelector('#journal').textContent,/A clue/);
 assert.equal(d.querySelector('#traveller-panel').hidden,true);
 dom.window.close();
});
test('Quieterra character choice survives the rest of the chapter',()=>{
 const dom=open(),d=dom.window.document;
 d.querySelector('[data-character="woman-2"]').click();nameTraveller(d);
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
  d.querySelector('[data-character="man-3"]').click();nameTraveller(d);click('begin');
  assert.match(d.querySelector('#story').textContent,/name Moren/);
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
test('Quieterra keeps the school curriculum hidden before Ivo and does not allow early upgrades',()=>{
 const dom=open(),d=dom.window.document;
 d.getElementById('hero-open').click();
 assert.equal(d.querySelectorAll('[data-upgrade]').length,0);
 assert.doesNotMatch(d.getElementById('hero-content').textContent,/telepath|Thought language/i);
 assert.equal(dom.window.eval("upgradeSkill('telepathy')"),false);
 d.getElementById('hero-close').click();
 assert.equal(JSON.parse(dom.window.localStorage.getItem(key)).progression.completed.length,0);
 dom.window.close();
});
test('Quieterra awards one chapter point once and preserves an investment after reload',()=>{
 for(const skill of ['telepathy','eloquence','mechanisms','weapons','observation']){
  const dom=open(JSON.stringify({scene:'end',character:'woman-1',visited:[],decisions:{route:'Independent'},history:[],clues:[],notes:''})),d=dom.window.document;
  assert.equal(dom.window.eval('availablePoints()'),1);
  d.getElementById('hero-open').click();
  d.querySelector(`[data-upgrade="${skill}"]`).click();
  assert.equal(dom.window.eval('availablePoints()'),0);
  assert.equal(dom.window.eval(`skillRank('${skill}')`),1);
  assert.equal(dom.window.eval("upgradeSkill('telepathy')"),false);
  const name=d.getElementById('hero-name');name.value='Sky';name.dispatchEvent(new dom.window.Event('input',{bubbles:true}));
  const saved=dom.window.localStorage.getItem(key),restored=open(saved);
  assert.equal(restored.window.eval('availablePoints()'),0);
  assert.equal(restored.window.eval(`skillRank('${skill}')`),1);
  assert.equal(JSON.parse(restored.window.localStorage.getItem(key)).heroName,'Sky');
  assert.equal(restored.window.eval('earnedPoints()'),1);
  restored.window.eval("go('map');go('end')");
  assert.equal(restored.window.eval('earnedPoints()'),1);
  assert.equal(restored.window.eval('availablePoints()'),0);
  restored.window.close();dom.window.close();
 }
});
test('Quieterra requires chapter milestones and previous ranks even when points are available',()=>{
 const dom=open(JSON.stringify({scene:'end',visited:[],decisions:{},history:[],clues:[],notes:'',schoolIntroduced:true,progression:{completed:[1,3],skills:{telepathy:1}}}));
 assert.equal(dom.window.eval("upgradeSkill('telepathy')"),true);
 assert.equal(dom.window.eval("skillRank('telepathy')"),2);
 assert.equal(dom.window.eval("upgradeSkill('telepathy')"),false);
 dom.window.close();
});
test('Quieterra restores the narrative introduction, requires a name and removes Field notes',()=>{
 const dom=open(),d=dom.window.document;
 assert.match(d.querySelector('#story').textContent,/The train stops at a white-stone station/);
 assert.match(d.querySelector('#story').textContent,/FIND MOREN/);
 assert.doesNotMatch(d.querySelector('#story').textContent,/Six travellers|Who will you become/);
 assert.equal(d.getElementById('notes'),null);
 assert.match(d.querySelector('.support').textContent,/I’d describe myself as/);
 assert.match(d.querySelector('.support').textContent,/What stands out about me/);
 d.querySelector('[data-character="woman-1"]').click();
 assert.equal(d.querySelector('[data-act="begin"]').disabled,true);
 nameTraveller(d,'   ');assert.equal(d.querySelector('[data-act="begin"]').disabled,true);
 nameTraveller(d,'Ada');assert.equal(d.querySelector('[data-act="begin"]').disabled,false);
 d.querySelector('[data-act="begin"]').click();
 assert.match(d.getElementById('status').textContent,/Saved as Ada/);
 dom.window.close();
});
test('Quieterra keeps two named student adventures independent across switches and reloads',()=>{
 const dom=open(),d=dom.window.document;
 d.querySelector('[data-character="woman-1"]').click();nameTraveller(d,'Ada');d.querySelector('[data-act="begin"]').click();
 dom.window.eval("s.decisions.identity='Open visitor';go('end');upgradeSkill('observation')");
 const adaId=dom.window.eval('profileBook.activeId');
 dom.window.eval('newAdventure()');
 d.querySelector('[data-character="man-2"]').click();nameTraveller(d,'Ben');d.querySelector('[data-act="begin"]').click();
 const benId=dom.window.eval('profileBook.activeId');
 assert.notEqual(adaId,benId);assert.equal(dom.window.eval('earnedPoints()'),0);
 d.getElementById('saves-open').click();d.querySelector(`[data-load-profile="${adaId}"]`).click();
 assert.equal(dom.window.eval('s.heroName'),'Ada');assert.equal(dom.window.eval('s.character'),'woman-1');
 assert.equal(dom.window.eval("skillRank('observation')"),1);assert.equal(dom.window.eval('availablePoints()'),0);
 d.getElementById('saves-open').click();d.querySelector(`[data-load-profile="${benId}"]`).click();
 assert.equal(dom.window.eval('s.heroName'),'Ben');assert.equal(dom.window.eval('s.character'),'man-2');
 assert.equal(dom.window.eval('earnedPoints()'),0);assert.equal(dom.window.eval('s.scene'),'station');
 const restored=open(dom.window.localStorage.getItem(key),dom.window.localStorage.getItem('quieterra-student-saves-v1'));
 assert.equal(restored.window.eval('profileBook.profiles.length'),2);
 restored.window.eval(`loadProfile(${JSON.stringify(adaId)})`);
 assert.equal(restored.window.eval("skillRank('observation')"),1);
 restored.window.close();dom.window.close();
});
test('Quieterra prevents a duplicate save name from overwriting an existing adventure',()=>{
 const dom=open(),d=dom.window.document;
 d.querySelector('[data-character="woman-2"]').click();nameTraveller(d,'Ada');d.querySelector('[data-act="begin"]').click();
 const id=dom.window.eval('profileBook.activeId');
 dom.window.eval("go('city-walk');newAdventure()");
 d.querySelector('[data-character="man-3"]').click();nameTraveller(d,' ada ');d.querySelector('[data-act="begin"]').click();
 assert.equal(dom.window.eval('profileBook.profiles.length'),1);
 assert.equal(dom.window.eval('s.scene'),'start');
 assert.equal(dom.window.eval('profileBook.profiles[0].state.character'),'woman-2');
 dom.window.confirm=()=>true;d.querySelector('[data-act="begin"]').click();
 assert.equal(dom.window.eval('s.scene'),'city-walk');assert.equal(dom.window.eval('profileBook.activeId'),id);
 dom.window.close();
});
