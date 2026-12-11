const{test}=require('node:test');const assert=require('node:assert/strict');
const{JSDOM}=require('jsdom');const fs=require('node:fs');const path=require('node:path');
const{finishJibber}=require('./jibber-helpers.cjs');
function game(configure=()=>{}){
 const dom=new JSDOM('<div id="root"></div>',{runScripts:'outside-only'}),w=dom.window;
 for(const f of ['jibber-data','jibber-jabber'])w.eval(fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8'));
 configure(w.HanukkahJibberContent);const root=w.document.querySelector('#root'),completions=[];
 const cleanup=w.HanukkahJibber.mount(root,{onComplete:v=>completions.push(v)});
 const $=s=>root.querySelector(s),click=s=>{assert.ok($(s),s);$(s).click();};
 return{dom,w,root,$,click,cleanup,completions};
}
test('three configured test cards, oral-only creation and reward complete only on Light',t=>{
 const a=game();t.after(()=>a.w.close());finishJibber(a);
 assert.deepEqual(a.completions,[]);assert.match(a.root.textContent,/Sound Decoder/);
 a.click('[data-jj-action="light"]');a.click('[data-jj-action="light"]');assert.deepEqual(a.completions,[true]);
});
test('wrong answers allow hint and reveal after attempts; a revealed card counts as completed',t=>{
 const a=game();t.after(()=>a.w.close());a.click('[data-jj-action="start"]');
 assert.equal(a.$('[data-jj-action="next"]').disabled,true);
 assert.equal(a.$('[data-jj-action="reveal"]').disabled,true);
 a.click('[data-jj-option="A DREAM"]');a.click('[data-jj-action="hint"]');assert.match(a.root.textContent,/cold food/);
 a.click('[data-jj-option="A SCREEN"]');a.click('[data-jj-action="reveal"]');
 assert.equal(a.$('[data-jj-action="next"]').disabled,false);a.click('[data-jj-action="next"]');assert.match(a.root.textContent,/Message 2 of 3/);
});
test('spacing cycles three states without checking pronunciation; absent art/audio produce no media',t=>{
 const a=game();t.after(()=>a.w.close());a.click('[data-jj-action="start"]');
 const modes=[];for(let i=0;i<3;i++){modes.push(a.$('.jj-chunks').dataset.spacing);a.click('[data-jj-action="faster"]');}
 assert.equal(new Set(modes).size,3);assert.equal(a.$('.jj-chunks').dataset.spacing,modes[0]);
 assert.equal(a.root.querySelectorAll('audio,img').length,0);
 assert.equal(a.$('[data-jj-action="next"]').disabled,true);
});
test('random selection deduplicates card IDs and uses configured count',t=>{
 const a=game(c=>{c.cards.push({...c.cards[0]});c.config.cardsPerRound=2;c.config.shuffleCards=true;});t.after(()=>a.w.close());
 a.click('[data-jj-action="start"]');const seen=[];
 for(let i=0;i<2;i++){
  seen.push(a.$('[data-card-id]').dataset.cardId);
  if(a.$('[data-jj-option="ICE CREAM"]'))a.click('[data-jj-option="ICE CREAM"]');else a.click('[data-jj-action="confirm-test"]');
  a.click('[data-jj-action="next"]');
 }
 assert.equal(new Set(seen).size,2);assert.ok(a.$('#jj-real'));
});
test('creative drafts survive Not yet, confirmation is required, and disposed modules cannot complete',t=>{
 const a=game();t.after(()=>a.w.close());a.click('[data-jj-action="start"]');
 a.click('[data-jj-option="ICE CREAM"]');a.click('[data-jj-action="next"]');
 for(let i=0;i<2;i++){a.click('[data-jj-action="confirm-test"]');a.click('[data-jj-action="next"]');}
 a.$('#jj-real').value='ICE CREAM';a.$('#jj-real').dispatchEvent(new a.w.Event('input',{bubbles:true}));
 a.click('[data-jj-action="created"]');a.click('[data-jj-action="teacher-no"]');assert.equal(a.$('#jj-real').value,'ICE CREAM');
 a.click('[data-jj-action="created"]');a.click('[data-jj-action="teacher-yes"]');
 const old=a.$('[data-jj-action="light"]');a.cleanup();old.click();assert.deepEqual(a.completions,[]);
});
