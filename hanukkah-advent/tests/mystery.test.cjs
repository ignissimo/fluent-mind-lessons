const {test}=require('node:test');const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');const fs=require('node:fs');const path=require('node:path');
const {warmup,identify,finishMystery}=require('./mystery-helpers.cjs');
function game() {
 const dom=new JSDOM('<div id="root"></div>',{runScripts:'outside-only'});const w=dom.window;
 for(const f of ['mystery-data','mystery-guest'])w.eval(fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8'));
 const root=w.document.querySelector('#root'),completions=[];
 const cleanup=w.HanukkahMystery.mount(root,{onComplete:value=>completions.push(value)});
 const $=s=>root.querySelector(s),click=s=>{assert.ok($(s),s);$(s).click();};
 return {dom,w,root,$,click,cleanup,completions};
}
test('all eight guests can be identified from their answers and complete the full teacher route',t=>{
 for(let pick=0;pick<8;pick++){
  const a=game();t.after(()=>a.dom.window.close());
  // Guest is selected at the start of investigation, after warmup.
  a.w.Math.random=()=> (pick+.1)/8;
  finishMystery(a);assert.deepEqual(a.completions,[]);
  assert.ok(a.$('[data-guest-action="light"]'));
  a.click('[data-guest-action="light"]');a.click('[data-guest-action="light"]');
  assert.deepEqual(a.completions,[true]);
 }
});
test('warmup supports corrections and cannot be advanced before building each question',t=>{
 const a=game();t.after(()=>a.dom.window.close());a.click('[data-guest-action="begin"]');
 assert.equal(a.$('[data-guest-action="check"]').disabled,true);
 for(const i of [0,1,2])a.click(`[data-word="${i}"]`);
 a.click('[data-guest-action="check"]');assert.equal(a.$('[data-guest-action="next"]'),null);
 a.click('[data-guest-action="clear"]');
 for(const i of [2,1,0])a.click(`[data-word="${i}"]`);
 a.click('[data-guest-action="check"]');assert.match(a.root.textContent,/Can you fly\?/);
});
test('questions never remove candidates; manual removal and restore are reversible',t=>{
 const a=game();t.after(()=>a.dom.window.close());warmup(a);
 a.click('[data-guest-question="0"]');
 assert.equal(a.root.querySelectorAll('.guest-eliminated').length,0);
 a.click('[data-eliminate="cat-detective"]');assert.equal(a.root.querySelectorAll('.guest-eliminated').length,1);
 a.click('[data-eliminate="cat-detective"]');assert.equal(a.root.querySelectorAll('.guest-eliminated').length,0);
});
test('seven-question limit allows guessing; incorrect guesses open one additional unused question',t=>{
 const a=game();t.after(()=>a.dom.window.close());a.w.Math.random=()=>0;warmup(a);
 for(let q=0;q<7;q++)a.click(`[data-guest-question="${q}"]`);
 assert.equal(a.$('[data-guest-question="7"]').disabled,true);
 a.click('[data-guest-action="guess"]');a.click('[data-guess="robot-chef"]');a.click('[data-guest-action="check-guess"]');
 a.click('[data-guest-action="more"]');assert.equal(a.$('[data-guest-question="7"]').disabled,false);
 a.click('[data-guest-question="7"]');assert.equal(a.$('[data-guest-question="8"]').disabled,true);
 assert.equal(a.root.querySelectorAll('.guest-log li').length,8);
});
test('role swap needs a selection and teacher confirmation; cleanup rejects stale actions',t=>{
 const a=game();t.after(()=>a.dom.window.close());warmup(a);identify(a);
 a.click('[data-guest-action="explanation"]');
 assert.equal(a.$('[data-guest-action="role-complete"]').disabled,true);
 a.click('[data-role-guest="ghost-librarian"]');
 assert.equal(a.$('[data-guest-action="role-complete"]').disabled,false);
 a.click('[data-guest-action="role-complete"]');const old=a.$('[data-guest-action="light"]');a.cleanup();old.click();
 assert.deepEqual(a.completions,[]);
});
