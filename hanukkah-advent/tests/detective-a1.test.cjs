const {test}=require('node:test');const assert=require('node:assert/strict');const {JSDOM}=require('jsdom');const fs=require('node:fs');
function game(saved=null){const dom=new JSDOM('<div id="root"></div>',{url:'http://localhost',runScripts:'outside-only'}),w=dom.window;for(const f of ['detective-a1-data','detective-a1'])w.eval(fs.readFileSync(`${__dirname}/../src/${f}.js`,'utf8'));let value=saved,done=[];const root=w.document.querySelector('#root');const mount=()=>w.HanukkahDetectiveA1.mount(root,{roundStorage:{load:()=>value,save:v=>{value=JSON.parse(JSON.stringify(v));}},onComplete:v=>done.push(v)});let cleanup=mount();const click=s=>{assert.ok(root.querySelector(s),s);root.querySelector(s).click();};return{w,root,click,done,get saved(){return value;},remount(){cleanup();cleanup=mount();}};}
function finish(a){a.click(a.root.querySelector('[data-nd="continue"]')?'[data-nd="continue"]':a.root.querySelector('[data-nd="again"]')?'[data-nd="again"]':'[data-nd="start"]');for(let i=0;i<5;i++){const c=a.w.HanukkahDetectiveA1Data.cards.find(c=>c.id===a.saved.active.ids[i]);a.click(`[data-nd="${c.type==='normal'?'ok':'silly'}"]`);if(c.type==='silly'){a.click(`[data-choice="${c.correction.options.findIndex(o=>o.correct)}"]`);a.click('[data-nd="confirm-choice"]');a.click('[data-nd="read"]');}a.click('[data-nd="next"]');}}
module.exports={game,finish};
test('bank has five normal and five silly cards and each repair changes one element',()=>{const a=game();try{const d=a.w.HanukkahDetectiveA1Data;assert.equal(d.cards.length,10);for(const type of ['normal','silly'])assert.equal(d.cards.filter(c=>c.type===type).length,5);for(const c of d.cards){assert.ok(c.sentence.ru&&c.sentence.he);assert.ok(c.sentence.en.split(' ').length<=7);if(c.type==='silly'){assert.equal(c.correction.options.filter(o=>o.correct).length,1);assert.equal(c.correction.options.length,3);for(const o of c.correction.options){assert.ok(o.image);assert.ok(fs.existsSync(`${__dirname}/../${o.image.src}`));}}}}finally{a.w.close();}});
test('balanced persisted round resumes exact card and phase, retry has no penalty, next round avoids previous five',()=>{const a=game();try{a.click('[data-nd="start"]');const ids=[...a.saved.active.ids];assert.equal(new Set(ids).size,5);assert.ok([2,3].includes(ids.filter(id=>id.startsWith('normal')).length));a.remount();a.click('[data-nd="continue"]');assert.deepEqual([...a.saved.active.ids],ids);const c=a.w.HanukkahDetectiveA1Data.cards.find(c=>c.id===ids[0]);a.click(`[data-nd="${c.type==='normal'?'silly':'ok'}"]`);assert.equal(a.saved.active.index,0);a.remount();finish(a);assert.equal(a.root.querySelector('[data-nd="light"]')!==null,true);assert.equal(a.done.length,0);a.click('[data-nd="light"]');assert.deepEqual(a.done,[true]);a.remount();a.click('[data-nd="again"]');assert.ok(a.saved.active.ids.every(id=>!ids.includes(id)));}finally{a.w.close();}});
test('Translate and inline translations are absent from the introduction and every game stage',()=>{
 const a=game();try{
  const check=()=>{assert.equal(a.root.querySelector('[data-nd="translate"]'),null);assert.equal(a.root.querySelector('.nd-translation'),null);};
  check();a.click('[data-nd="start"]');
  for(let i=0;i<5;i++){
   check();assert.equal(a.root.querySelector('.nd-sentence').dir,'ltr');
   const c=a.w.HanukkahDetectiveA1Data.cards.find(c=>c.id===a.saved.active.ids[i]);
   a.click(`[data-nd="${c.type==='normal'?'ok':'silly'}"]`);check();
   if(c.type==='silly'){a.click(`[data-choice="${c.correction.options.findIndex(o=>o.correct)}"]`);check();a.click('[data-nd="confirm-choice"]');a.click('[data-nd="read"]');}
   check();a.click('[data-nd="next"]');
  }
  check();assert.ok(a.root.querySelector('[data-nd="light"]'));assert.equal(a.root.querySelector('[data-word-group]'),null);
  a.w.document.dispatchEvent(new a.w.Event('help-language-change'));check();
 }finally{a.w.close();}
});
test('mid-round card index, correction and oral gate survive remount',()=>{
 const a=game();try{a.click('[data-nd="start"]');
 while(a.w.HanukkahDetectiveA1Data.cards.find(c=>c.id===a.saved.active.ids[a.saved.active.index]).type==='normal'){a.click('[data-nd="ok"]');a.click('[data-nd="next"]');}
 const index=a.saved.active.index;a.click('[data-nd="silly"]');a.remount();a.click('[data-nd="continue"]');assert.equal(a.saved.active.index,index);assert.ok(a.root.querySelector('[data-choice]'));
 a.click('[data-choice="1"]');assert.equal(a.saved.active.stage,'fix');a.click('[data-choice="0"]');assert.equal(a.saved.active.stage,'fix');a.click('[data-nd="confirm-choice"]');assert.equal(a.saved.active.stage,'read');a.remount();a.click('[data-nd="continue"]');assert.ok(a.root.querySelector('[data-nd="read"]'));assert.equal(a.root.querySelector('[data-nd="next"]'),null);
 }finally{a.w.close();}
});
test('five cases lead directly to reward, which persists until Light',()=>{
 const a=game();try{finish(a);a.remount();a.click('[data-nd="continue"]');assert.ok(a.root.querySelector('[data-nd="light"]'));a.click('[data-nd="light"]');a.remount();finish(a);
 assert.equal(a.saved.active.stage,'reward');assert.equal(a.root.querySelector('[data-word-group]'),null);assert.doesNotMatch(a.root.textContent,/Make Your Own Nonsense/);
 }finally{a.w.close();}
});

test('every normal, silly and corrected sentence has a separate real illustrated scene',()=>{
 const a=game();try{
  const d=a.w.HanukkahDetectiveA1Data;
  const scenes=d.cards.flatMap(c=>[c.image,...(c.correctedImage?[c.correctedImage]:[])]);
  assert.equal(new Set(scenes.map(img=>`${img?.src}:${img?.index}`)).size,15);
  for(const c of d.cards){
   assert.ok(c.image,c.id);assert.ok(fs.existsSync(`${__dirname}/../${c.image.src}`),c.id);
   assert.ok(Number.isInteger(c.image.index)&&c.image.index>=0&&c.image.index<15);
   if(c.type==='silly'){
    assert.ok(c.correctedImage,c.id);assert.ok(fs.existsSync(`${__dirname}/../${c.correctedImage.src}`));
    assert.notEqual(c.image.src,c.correctedImage.src);
   }
  }
  a.click('[data-nd="start"]');
  for(let i=0;i<5;i++){
   const c=d.cards.find(c=>c.id===a.saved.active.ids[i]),art=a.root.querySelector('.nd-case-art');
   assert.ok(art,c.id);assert.equal(art.getAttribute('aria-label'),c.sentence.en);assert.equal(art.dataset.ndArtState,'original');
   a.click(`[data-nd="${c.type==='normal'?'ok':'silly'}"]`);
   if(c.type==='silly'){
    assert.equal(a.root.querySelector('.nd-case-art').dataset.ndArtState,'original','keep the absurd picture during Fix it');
    a.click(`[data-choice="${c.correction.options.findIndex(o=>o.correct)}"]`);
    const fixed=a.root.querySelector('.nd-case-art');assert.equal(fixed.dataset.ndArtState,'corrected');
    assert.equal(fixed.getAttribute('aria-label'),c.correction.correctSentence.en);
    assert.match(fixed.getAttribute('style'),/corrected-cases/);a.click('[data-nd="confirm-choice"]');a.click('[data-nd="read"]');
   }
   a.click('[data-nd="next"]');
  }
 }finally{a.w.close();}
});

test('all correction variants can be previewed as full illustrated sentences before confirming',()=>{
 const a=game();try{
  a.click('[data-nd="start"]');while(a.w.HanukkahDetectiveA1Data.cards.find(c=>c.id===a.saved.active.ids[a.saved.active.index]).type==='normal'){a.click('[data-nd="ok"]');a.click('[data-nd="next"]');}
  const c=a.w.HanukkahDetectiveA1Data.cards.find(c=>c.id===a.saved.active.ids[a.saved.active.index]);a.click('[data-nd="silly"]');
  assert.equal(a.root.querySelector('[data-nd="confirm-choice"]').disabled,true);
  for(const j of [0,1,2]){
   a.click(`[data-choice="${j}"]`);assert.equal(a.saved.active.stage,'fix');
   const line=c.sentence.en.replace(c.correction.replace,c.correction.options[j].en);
   assert.equal(a.root.querySelector('.nd-sentence').textContent,line);
   assert.equal(a.root.querySelector('.nd-case-art').getAttribute('aria-label'),line);
   assert.ok(c.correction.options[j].image);
   if(j>0){a.click('[data-nd="confirm-choice"]');assert.equal(a.saved.active.stage,'fix');assert.equal(a.root.querySelectorAll('[data-choice]').length,3);}
  }
  a.remount();a.click('[data-nd="continue"]');assert.equal(a.saved.active.previewChoice,2);
  a.click('[data-choice="0"]');a.click('[data-nd="confirm-choice"]');assert.equal(a.saved.active.stage,'read');
 }finally{a.w.close();}
});
test('legacy ten-case saves restart safely without firing completion',()=>{
 const a=game({version:1,completed:true,previous:[],active:{ids:['normal-1'],index:0,stage:'fix'}});
 try{assert.ok(a.root.querySelector('[data-nd="again"]'));a.click('[data-nd="again"]');assert.equal(a.saved.active.ids.length,5);assert.equal(a.saved.version,2);assert.deepEqual(a.done,[]);}finally{a.w.close();}
});

test('a saved removed creative stage resumes at reward without automatically lighting the candle',()=>{
 const a=game();let saved;try{finish(a);saved=JSON.parse(JSON.stringify(a.saved));saved.active.stage='create';saved.active.words=[0,1,2];}finally{a.w.close();}
 const b=game(saved);try{b.click('[data-nd="continue"]');assert.ok(b.root.querySelector('[data-nd="light"]'));assert.equal(b.root.querySelector('[data-word-group]'),null);assert.deepEqual(b.done,[]);b.click('[data-nd="light"]');assert.deepEqual(b.done,[true]);}finally{b.w.close();}
});
