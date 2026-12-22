const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {JSDOM}=require('jsdom');
const root=path.join(__dirname,'..','silent-city');
const currentKey='quiet-city-ch1-v1',bookKey='quieterra-student-saves-v1';
function gameState(name,scene='welcome'){return {scene,heroName:name,character:'woman-3',visited:[],clues:[],history:[],decisions:{identity:'Cover story'},progression:{completed:[],skills:{}}}}
function openMap(current,book){
 const page=path.join(root,'map.html');assert.ok(fs.existsSync(page),'The old image link needs a playable map destination');
 let html=fs.readFileSync(page,'utf8');
 for(const file of ['navigation.js','map-page.js'])html=html.replace(new RegExp('<script src="'+file.replace('.','\\.')+'[^\"]*"><\\/script>'),'<script>'+fs.readFileSync(path.join(root,file),'utf8')+'</script>');
 return new JSDOM(html,{url:'https://ignissimo.github.io/fluent-mind-lessons/silent-city/map.html',runScripts:'dangerously',beforeParse(w){if(current)w.localStorage.setItem(currentKey,JSON.stringify(current));if(book)w.localStorage.setItem(bookKey,JSON.stringify(book))}});
}
test('opening the old SVG map URL navigates to the playable map instead of leaving an inert piece',()=>{
 const svg=fs.readFileSync(path.join(root,'assets','quieterra-map.svg'),'utf8');
 const dom=new JSDOM(svg,{contentType:'image/svg+xml'});let destination;
 const pageWindow={};pageWindow.top=pageWindow;
 const context={window:pageWindow,URL,location:{href:'https://ignissimo.github.io/fluent-mind-lessons/silent-city/assets/quieterra-map.svg',replace(url){destination=url}}};
 for(const script of dom.window.document.querySelectorAll('script'))vm.runInNewContext(script.textContent,context);
 assert.equal(destination,'https://ignissimo.github.io/fluent-mind-lessons/silent-city/map.html?v=playable-map-1');
 dom.window.close();
});
test('the standalone map moves the piece and saves into the current student’s existing adventure',()=>{
 const current=gameState('Ada'),other=gameState('Ben');
 const dom=openMap(current,{activeId:'a',profiles:[{id:'a',name:'Ada',state:current},{id:'b',name:'Ben',state:other}]}),w=dom.window,d=w.document;
 assert.match(d.getElementById('map-student').textContent,/Ada/);
 d.querySelector('[data-nav-direction="north"]').click();
 assert.match(d.querySelector('.nav-top').textContent,/White Steps/);
 const restored=JSON.parse(w.localStorage.getItem(currentKey)),book=JSON.parse(w.localStorage.getItem(bookKey));
 assert.equal(restored.navigation.position,'steps');assert.equal(restored.scene,'welcome');assert.equal(restored.heroName,'Ada');
 assert.deepEqual(restored.decisions,{identity:'Cover story'});assert.equal(book.profiles[0].state.navigation.position,'steps');assert.deepEqual(book.profiles[1].state,other);
 dom.window.close();
});
test('opening a practice map after the school does not replace the student’s story progress',()=>{
 const current=gameState('Ada','end'),book={activeId:'a',profiles:[{id:'a',name:'Ada',state:current}]};
 const dom=openMap(current,book),w=dom.window,d=w.document;
 d.querySelector('[data-nav-direction="north"]').click();
 assert.deepEqual(JSON.parse(w.localStorage.getItem(currentKey)),current);assert.deepEqual(JSON.parse(w.localStorage.getItem(bookKey)),book);
 assert.match(d.getElementById('map-save-status').textContent,/practice/i);
 dom.window.close();
});
