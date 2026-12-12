const{test}=require('node:test');const assert=require('node:assert/strict');const{JSDOM}=require('jsdom');const fs=require('node:fs');const path=require('node:path');const{finishParty}=require('./party-helpers.cjs');
function game(roundStorage){const dom=new JSDOM('<div id="root"></div>',{runScripts:'outside-only'}),w=dom.window;for(const f of ['party-data','monster-party'])w.eval(fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8'));const root=w.document.querySelector('#root'),completions=[];const cleanup=w.HanukkahParty.mount(root,{level:'A1',roundStorage,onComplete:v=>completions.push(v)});const $=s=>root.querySelector(s),click=s=>{assert.ok($(s),s);$(s).click();};return{dom,w,root,$,click,completions,cleanup};}
test('three different story actions and six feeling situations unlock the reward, not before teacher confirmation',t=>{const a=game();t.after(()=>a.w.close());finishParty(a);assert.deepEqual(a.completions,[]);assert.equal(a.root.querySelectorAll('.party-finale img').length,6);a.click('[data-party-action="light"]');a.click('[data-party-action="light"]');assert.deepEqual(a.completions,[true]);});
test('mistakes are reversible and the hidden present stays in the same place during one visit',t=>{const a=game();t.after(()=>a.w.close());a.click('[data-party-action="start"]');a.click('[data-party-visit="present"]');a.click('[data-party-feeling="happy"]');assert.ok(a.$('[data-party-feeling="sad"]'));a.click('[data-party-feeling="sad"]');a.click('[data-party-action="hall"]');a.click('[data-party-visit="present"]');assert.equal(a.$('[data-party-feeling]'),null);assert.equal(a.$('[data-party-action="confirm-story"]'),null);});
test('fear branch supports listening and asking a chosen friend; being brave need not erase fear',t=>{const a=game();t.after(()=>a.w.close());a.click('[data-party-action="start"]');a.click('[data-party-visit="box"]');a.click('[data-party-feeling="scared"]');a.click('[data-party-action="listen"]');assert.match(a.root.textContent,/Meow/);a.click('[data-party-action="friend"]');a.click('[data-party-helper="love"]');assert.match(a.root.textContent,/Come with me/);a.click('[data-party-action="open-box"]');assert.match(a.root.textContent,/cat/);assert.ok(a.$('[data-party-action="confirm-story"]'));a.click('[data-party-action="confirm-story"]');assert.match(a.$('.party-progress').textContent,/1 of 3/);});
test('disposed party reward actions do nothing',t=>{const a=game();t.after(()=>a.w.close());finishParty(a);const old=a.$('[data-party-action="light"]');a.cleanup();old.click();assert.deepEqual(a.completions,[]);});

test('six visible situations replace the secret role and require a spoken answer confirmed by the teacher',t=>{
 const a=game();t.after(()=>a.w.close());finishParty(a,{atPractice:true});
 assert.equal(a.$('[data-party-role]'),null);
 assert.equal(a.$('.party-hidden'),null);
 const seen=new Set();
 for(let i=0;i<6;i++){
  seen.add(a.$('.party-situation').textContent);
  assert.equal(a.$('[data-party-action="confirm-feeling"]').disabled,true);
  assert.equal(a.$('[data-party-action="next-feeling"]').disabled,true);
  // Even an unexpected reaction is accepted through teacher confirmation.
  const choices=a.root.querySelectorAll('[data-party-practice-feeling]');choices[choices.length-1].click();
  assert.equal(a.$('[data-party-action="next-feeling"]').disabled,true);
  a.click('[data-party-action="confirm-feeling"]');
  assert.equal(a.$('[data-party-action="next-feeling"]').disabled,false);
  a.click('[data-party-action="next-feeling"]');
 }
 assert.equal(seen.size,6);assert.ok(a.$('[data-party-action="light"]'));assert.deepEqual(a.completions,[]);
});
test('changing a feeling needs fresh teacher confirmation and returning to the hall keeps the situation',t=>{
 const a=game();t.after(()=>a.w.close());finishParty(a,{atPractice:true});
 a.click('[data-party-practice-feeling]');a.click('[data-party-action="confirm-feeling"]');
 a.click('[data-party-practice-feeling="own"]');assert.equal(a.$('[data-party-action="next-feeling"]').disabled,true);
 assert.match(a.root.textContent,/I feel/);
 const situation=a.$('.party-situation').textContent;
 a.click('[data-party-action="hall"]');a.click('[data-party-action="practice"]');
 assert.equal(a.$('.party-situation').textContent,situation);
 assert.equal(a.$('[data-party-action="next-feeling"]').disabled,true);
 a.click('[data-party-action="confirm-feeling"]');a.click('[data-party-action="next-feeling"]');
 assert.notEqual(a.$('.party-situation').textContent,situation);
});

test('party background is active throughout the game and removed on exit',t=>{
 const a=game();t.after(()=>a.w.close());
 assert.equal(a.w.document.body.dataset.scene,'monster-party');
 a.click('[data-party-action="start"]');
 assert.equal(a.w.document.body.dataset.scene,'monster-party');
 a.cleanup();
 assert.equal(a.w.document.body.dataset.scene,undefined);
});

test('all new situations and speaking controls have RU and HE hints',t=>{
 const a=game();t.after(()=>a.w.close());
 for(const f of ['help-data','translation-help'])a.w.eval(fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8'));
 const lines=[...a.w.HanukkahPartyContent.situations.map(s=>s.clue),'How do you feel?','Choose a feeling. Say it.','A different feeling','I feel…','I’m brave.','Next situation','Join the party!'];
 for(const en of lines)for(const lang of ['ru','he'])assert.ok(a.w.HanukkahHelp.translate(en,lang),`${lang}: ${en}`);
});

test('the broken stars show an angry face before the choice and never offer sad as a rejected alternative',t=>{
 const a=game();t.after(()=>a.w.close());a.click('[data-party-action="start"]');a.click('[data-party-visit="stars"]');
 const picture=a.$('.party-story-scene');assert.ok(picture);assert.match(picture.getAttribute('src'),/angry-stars/);
 assert.ok(fs.existsSync(path.join(__dirname,'..',picture.getAttribute('src'))));
 assert.equal(a.$('[data-party-feeling="sad"]'),null);
 assert.ok(a.$('[data-party-feeling="angry"]'));assert.equal(a.$('.party-mystery-door'),null);
 a.click('[data-party-feeling="angry"]');assert.ok(a.$('[data-party-decoration]'));
});

test('every starting story shows a real illustration before asking about feelings',t=>{
 const a=game();t.after(()=>a.w.close());a.click('[data-party-action="start"]');
 for(const episode of a.w.HanukkahPartyContent.visits){
  a.click(`[data-party-visit="${episode.id}"]`);
  const img=a.$('.party-story-scene');assert.ok(img,episode.id);
  assert.ok(fs.existsSync(path.join(__dirname,'..',img.getAttribute('src'))));
  assert.equal(a.$('.party-mystery-door'),null);a.click('[data-party-action="hall"]');
 }
});
test('the illustrated situation bank has twelve cards and completed sets do not repeat for the same player',t=>{
 let saved=null;const storage={load:()=>saved,save:s=>{saved=JSON.parse(JSON.stringify(s));}};
 const a=game(storage);t.after(()=>a.w.close());
 const bank=a.w.HanukkahPartyContent.situations;assert.equal(bank.length,12);assert.equal(new Set(bank.map(s=>s.id)).size,12);
 assert.equal(new Set(bank.map(s=>s.image)).size,12);
 for(const card of bank)assert.ok(fs.existsSync(path.join(__dirname,'..',card.image)),card.id);
 finishParty(a,{atPractice:true});const first=[];
 for(let i=0;i<6;i++){
  first.push(a.$('.party-situation blockquote').textContent);assert.ok(a.$('.party-situation img'));
  a.click('[data-party-practice-feeling]');a.click('[data-party-action="confirm-feeling"]');a.click('[data-party-action="next-feeling"]');
 }
 assert.equal(new Set(first).size,6);a.click('[data-party-action="light"]');
 const b=game(storage);t.after(()=>b.w.close());finishParty(b,{atPractice:true});
 for(let i=0;i<6;i++){
  assert.ok(!first.includes(b.$('.party-situation blockquote').textContent));
  b.click('[data-party-practice-feeling]');b.click('[data-party-action="confirm-feeling"]');b.click('[data-party-action="next-feeling"]');
 }
});
