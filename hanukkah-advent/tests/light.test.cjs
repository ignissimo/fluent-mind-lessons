const{test}=require('node:test');const assert=require('node:assert/strict');
const{JSDOM}=require('jsdom');const fs=require('node:fs');const path=require('node:path');
const{finishLight}=require('./light-helpers.cjs');
function game(configure=()=>{}){
 const dom=new JSDOM('<div id="root"></div>',{runScripts:'outside-only'}),w=dom.window;
 w.matchMedia=()=>({matches:true});
 for(const f of ['light-data','mischievous-light'])w.eval(fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8'));
 configure(w.HanukkahLightContent);const root=w.document.querySelector('#root'),completions=[];
 const cleanup=w.HanukkahLight.mount(root,{onComplete:v=>completions.push(v)});
 const $=s=>root.querySelector(s),click=s=>{assert.ok($(s),s);$(s).click();};return{dom,w,root,$,click,cleanup,completions};
}
test('a test room requires finding and teacher-confirming changes, then lights only from reward',t=>{
 const a=game();t.after(()=>a.w.close());finishLight(a);assert.deepEqual(a.completions,[]);
 assert.match(a.root.textContent,/You found the Mischievous Light!/);a.click('[data-light-action="light"]');a.click('[data-light-action="light"]');assert.deepEqual(a.completions,[true]);
});
test('unchanged objects and repeated clicks never earn findings; oral confirmation is required',t=>{
 const a=game();t.after(()=>a.w.close());a.click('[data-light-action="start"]');a.click('[data-light-action="ready"]');
 a.click('[data-room-object="plant"]');assert.equal(a.$('[data-light-action="confirm"]'),null);
 a.click('[data-room-object="book"]');a.click('[data-room-object="book"]');assert.match(a.$('.light-count').textContent,/0 of 2/);
 a.click('[data-light-action="confirm"]');a.click('[data-room-object="book"]');assert.match(a.$('.light-count').textContent,/1 of 2/);
});
test('required count is configured and any changed objects can meet it; future room data does not change logic',t=>{
 const a=game(c=>{c.rooms[0].requiredChanges=1;});t.after(()=>a.w.close());a.click('[data-light-action="start"]');a.click('[data-light-action="ready"]');
 a.click('[data-room-object="star"]');a.click('[data-light-action="confirm"]');assert.ok(a.$('[data-light-action="light"]'));
});
test('each added room starts with observation; disposing prevents stale reward completion',t=>{
 const a=game(c=>{c.rooms.push({...c.rooms[0],id:'test-room-2',name:'Another test room',requiredChanges:1});});t.after(()=>a.w.close());
 finishLight(a);assert.ok(a.$('[data-light-action="next-room"]'));a.click('[data-light-action="next-room"]');assert.ok(a.$('[data-light-action="ready"]'));
 a.click('[data-light-action="ready"]');a.click('[data-room-object="star"]');a.click('[data-light-action="confirm"]');
 const old=a.$('[data-light-action="light"]');a.cleanup();old.click();assert.deepEqual(a.completions,[]);
});
