const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync,existsSync}=require('node:fs');
const path=require('node:path');
const {JSDOM}=require('jsdom');
const root=path.join(__dirname,'..','silent-city');
const html=readFileSync(path.join(root,'index.html'),'utf8').replace('<script src="navigation.js?v=1"></script>', '<script>'+readFileSync(path.join(root,'navigation.js'),'utf8')+'</script>');
const key='quiet-city-ch1-v1';
function nameTraveller(d,name='Test traveller'){const field=d.getElementById('traveller-name');field.value=name;field.dispatchEvent(new d.defaultView.Event('input',{bubbles:true}))}
function walkToIvo(dom){
 const nav=dom.window.QuieterraNavigation,initial=dom.window.eval('s.navigation.position'),queue=[[initial]],seen=new Set([initial]);let found;
 while(queue.length){const route=queue.shift(),last=route[route.length-1];if(last==='school'){found=route;break}for(const next of nav.neighbours(last))if(!seen.has(next)){seen.add(next);queue.push([...route,next])}}
 assert.ok(found);
 for(const id of found.slice(1))dom.window.document.querySelector(`[data-node="${id}"]`).dispatchEvent(new dom.window.MouseEvent('click',{bubbles:true}));
}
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
 assert.match(d.querySelector('#story').textContent,/A teacher for newcomers/);
 assert.equal(d.querySelector('#notes'),null);assert.equal(JSON.parse(dom.window.localStorage.getItem(key)).notes,'Keep this note');
 assert.match(d.querySelector('#journal').textContent,/A clue/);
 assert.equal(d.querySelector('#traveller-panel').hidden,true);
 dom.window.close();
});
test('Quieterra character choice survives the rest of the chapter',()=>{
 const dom=open(),d=dom.window.document;
 d.querySelector('[data-character="woman-2"]').click();nameTraveller(d);
 for(const a of ['begin','city-walk','meet-canal-keeper','observe-resident','city-walk','meet-glass-gardener','observe-resident','wander','gate','careful','ivo-lesson','finish-lesson']){
  if(a==='ivo-lesson')walkToIvo(dom);const b=d.querySelector(`[data-act="${a}"]`);assert.ok(b,a);b.click();
 }
 assert.match(d.querySelector('#story').textContent,/One step into Quieterra/);
 const saved=JSON.parse(dom.window.localStorage.getItem(key));
 assert.equal(saved.character,'woman-2');assert.deepEqual(saved.progression.completed,[1]);assert.deepEqual(saved.visited,[]);
 dom.window.close();
});
test('Quieterra supports any two or three distinct encounters before finding Moren by chance',()=>{
 const ids=['canal-keeper','glass-gardener','silent-messenger'];
 for(const first of ids)for(const second of ids.filter(id=>id!==first))for(const full of [false,true]){
  const dom=open(),d=dom.window.document;
  const click=a=>{if(a==='ivo-lesson')walkToIvo(dom);const b=d.querySelector(`[data-act="${a}"]`);assert.ok(b,a);b.click()};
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
  assert.ok(d.querySelector('#walking-game .nav-svg'));
  click('ivo-lesson');assert.match(d.querySelector('#story').textContent,/I help newcomers/);
  click('finish-lesson');assert.equal(dom.window.eval('s.scene'),'end');assert.equal(dom.window.eval('earnedPoints()'),1);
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
test('Quieterra walking map has alternative crossings, loops and dead ends without a trivial route',()=>{
 const dom=open(),nav=dom.window.QuieterraNavigation;
 function findPath(exclude){const queue=[['arrivals']],seen=new Set(['arrivals']);while(queue.length){const route=queue.shift(),id=route.at(-1);if(id==='school')return route;for(const next of nav.neighbours(id)){if(exclude&&[id,next].sort().join('|')===exclude.slice().sort().join('|'))continue;if(!seen.has(next)){seen.add(next);queue.push([...route,next])}}}return null}
 assert.ok(findPath().length>=11);
 assert.ok(findPath(['northWest','northEast']));assert.ok(findPath(['southWest','southEast']));
 assert.ok(nav.edges.length>Object.keys(nav.nodes).length);
 assert.equal(nav.neighbours('bench').length,1);assert.equal(nav.neighbours('clockCourt').length,1);
 assert.equal(nav.canMove({position:'oldBridge'},'eastCorner'),false);
 for(const [a,b] of nav.edges)assert.ok(nav.nodes[a].x===nav.nodes[b].x||nav.nodes[a].y===nav.nodes[b].y);
 dom.window.close();
});
test('Quieterra moves the piece with pointer drag, rejects a jump and restores position',()=>{
 const dom=open(JSON.stringify({scene:'welcome',visited:[],clues:[],history:[],decisions:{identity:'Open visitor'}})),w=dom.window,d=w.document;
 const pointer=(type,target,x,y)=>{const e=new w.Event(type,{bubbles:true,cancelable:true});Object.assign(e,{clientX:x,clientY:y,pointerId:1,button:0});target.dispatchEvent(e)};
 function drag(x,y){const svg=d.querySelector('.nav-svg'),piece=d.querySelector('[data-piece]');svg.getBoundingClientRect=()=>({left:0,top:0,width:1000,height:800});pointer('pointerdown',piece,140,650);pointer('pointermove',svg,x,y);assert.equal(piece.getAttribute('transform'),`translate(${x} ${y})`);pointer('pointerup',svg,x,y)}
 assert.equal(d.querySelector('[data-act="ivo-lesson"]').disabled,true);
 drag(140,550);assert.equal(w.eval('s.navigation.position'),'steps');
 drag(900,150);assert.equal(w.eval('s.navigation.position'),'steps');assert.match(d.querySelector('.nav-feedback').textContent,/not directly connected/);
 const restored=open(w.localStorage.getItem(key));assert.equal(restored.window.eval('s.navigation.position'),'steps');assert.equal(restored.window.eval('s.navigation.moves'),1);
 walkToIvo(dom);assert.equal(d.querySelector('[data-act="ivo-lesson"]').disabled,false);
 d.querySelector('[data-act="ivo-lesson"]').click();assert.equal(w.eval('s.scene'),'ivo-lesson');assert.equal(w.eval('earnedPoints()'),0);
 restored.window.close();dom.window.close();
});
test('Quieterra keyboard movement works in the large interactive map and reset does not award points',()=>{
 const dom=open(JSON.stringify({scene:'welcome',visited:[],clues:[],history:[],decisions:{identity:'Open visitor'}})),w=dom.window,d=w.document;
 d.querySelector('[data-nav-action="expand"]').click();
 assert.ok(d.querySelector('.nav-expanded'));
 d.querySelector('[data-nav-focus]').dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowUp',bubbles:true}));
 assert.equal(w.eval('s.navigation.position'),'steps');assert.ok(d.querySelector('.nav-expanded'));
 d.querySelector('[data-nav-focus]').dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
 assert.equal(w.eval('s.navigation.position'),'lowLane');assert.equal(w.eval('s.navigation.facing'),'east');assert.match(d.querySelector('.nav-feedback').textContent,/turn right/);
 d.querySelector('[data-nav-focus]').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
 assert.equal(d.querySelector('.nav-expanded'),null);
 d.querySelector('[data-nav-action="reset"]').click();
 assert.equal(w.eval('s.navigation.position'),'arrivals');assert.equal(w.eval('s.navigation.moves'),0);assert.equal(w.eval('earnedPoints()'),0);
 dom.window.close();
});
test('Quieterra finishes Chapter One after Ivo’s lesson, awards one point and defers field practice',()=>{
 const dom=open(JSON.stringify({scene:'ivo-lesson',heroName:'Ada',character:'woman-1',navigation:{position:'school'},visited:[],clues:[],history:[],decisions:{identity:'Open visitor'}})),w=dom.window,d=w.document;
 const finish=d.querySelector('[data-act="finish-lesson"]');
 assert.ok(finish,'Ivo’s lesson needs a chapter-ending action rather than a field assignment');
 assert.equal(d.querySelector('[data-act="map"]'),null);
 finish.click();
 assert.equal(w.eval('s.scene'),'end');assert.equal(w.eval('earnedPoints()'),1);
 assert.deepEqual(JSON.parse(w.localStorage.getItem(key)).visited,[]);
 assert.equal(d.querySelector('[data-act="map"]'),null);
 assert.doesNotMatch(d.querySelector('#story').textContent,/Council meeting|public gallery|Open Circle/);
 d.querySelector('[data-act="review-lesson"]').click();d.querySelector('[data-act="finish-lesson"]').click();
 assert.equal(w.eval('earnedPoints()'),1);
 const restored=open(w.localStorage.getItem(key),w.localStorage.getItem('quieterra-student-saves-v1'));
 assert.equal(restored.window.eval('s.scene'),'end');assert.equal(restored.window.eval('availablePoints()'),1);
 restored.window.close();dom.window.close();
});
test('Quieterra preserves but defers a saved field assignment until the later chapter',()=>{
 const dom=open(JSON.stringify({scene:'market',heroName:'Ada',visited:['garden'],clues:['A saved clue'],history:[],decisions:{job:'Arrival guide'},notes:'A legacy note'})),w=dom.window;
 assert.equal(w.eval('s.scene'),'ivo-lesson');assert.equal(w.eval('s.deferredScene'),'market');
 const state=JSON.parse(w.localStorage.getItem(key));assert.deepEqual(state.visited,['garden']);assert.equal(state.decisions.job,'Arrival guide');assert.deepEqual(state.clues,['A saved clue']);assert.equal(state.notes,'A legacy note');
 dom.window.close();
});
