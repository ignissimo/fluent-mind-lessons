const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const base = path.resolve(__dirname, '..');
const { finishParty } = require('./party-helpers.cjs');
const { finishDetectiveA1 } = require('./detective-a1-helpers.cjs');
const { finishMystery } = require('./mystery-a1-helpers.cjs');
const { finishJibber } = require('./jibber-a1-helpers.cjs');
const { finishLight } = require('./light-a1-helpers.cjs');
const { finishWordThief } = require('./word-thief-helpers.cjs');
const { finishBrokenStory } = require('./broken-story-helpers.cjs');
const { finishMuseum } = require('./museum-helpers.cjs');
function app(saved = {}) {
  const dom = new JSDOM(fs.readFileSync(path.join(base, 'index.html'), 'utf8'), { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true });
  const { window: w } = dom;
  w.matchMedia = () => ({ matches: true, addEventListener() {} });
  w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  w.HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new w.Event('close')); };
  for (const [key, value] of Object.entries(saved)) w.localStorage.setItem(key, value);
  for (const script of w.document.querySelectorAll('script[src]')) w.eval(fs.readFileSync(path.join(base, script.getAttribute('src').split('?')[0]), 'utf8'));
  const $ = selector => w.document.querySelector(selector);
  const click = selector => { assert.ok($(selector), selector); if(selector === '#start-button' && Object.keys(saved).length && $('[data-player-id]')) $('[data-player-id]').click(); else $(selector).click(); };
  $('#player-name').value = 'Test player';
  const confirm = () => { const input = $('#teacher-confirm'); input.checked = true; input.dispatchEvent(new w.Event('change')); click('#complete-button'); };
  return { dom, w, $, click, confirm };
}
function savedState(a) { const id=a.$('#players-button').dataset.playerId; return JSON.parse(a.w.localStorage.getItem('fluentmind:hanukkah-advent:player:v1:'+id)).progress; }
const tick = () => new Promise(resolve => setTimeout(resolve, 30));

test('A1 welcome leads to eight open candles and one helper; completion returns to hub', async t => {
  const a = app(); t.after(() => a.dom.window.close());
  assert.equal(a.$('#hub').hidden, true);
  a.click('#start-button');
  assert.match(a.$('#level-label').textContent, /A1/);
  assert.equal(a.$('#level-button'), null);
  assert.equal(a.w.document.querySelectorAll('[data-candle]').length, 8);
  assert.equal(a.w.document.querySelectorAll('[data-shamash]').length, 1);
  a.click('[data-candle="7"]');
  finishBrokenStory(a); a.click('[data-bs="light"]'); await tick();
  assert.equal(a.$('#activity').hidden, true);
  assert.equal(a.$('#hub').hidden, false);
  assert.match(a.$('[data-candle="7"]').getAttribute('aria-label'), /Completed/);
  assert.equal(a.$('#progress-meter').getAttribute('aria-valuenow'), '1');
  a.click('[data-candle="7"]');
  assert.ok(a.$('[data-bs="again"]'));
  a.click('#back-button');
  assert.match(a.$('[data-candle="7"]').getAttribute('aria-label'), /Completed/);
});

test('unfinished activity restarts, reload preserves candle states and ignition does not replay', async t => {
  const a = app(); t.after(() => a.dom.window.close()); a.click('#start-button');
  a.click('[data-candle="1"]'); finishParty(a); a.click('[data-party-action="light"]'); await tick();
  a.click('[data-candle="8"]');
  a.click('[data-mu="start"]');
  a.click('[data-mu="random"]');
  a.click('#back-button'); a.click('[data-candle="8"]');
  assert.ok(a.$('[data-mu="continue"]'));
  const saved = Object.fromEntries(Object.keys(a.w.localStorage).map(k => [k, a.w.localStorage.getItem(k)]));
  const b = app(saved); t.after(() => b.dom.window.close()); b.click('#start-button'); await tick();
  assert.equal(b.$('[data-candle="1"]').classList.contains('is-lit'), true);
  assert.equal(b.$('[data-candle="1"]').classList.contains('is-igniting'), false);
  assert.match(b.$('[data-candle="8"]').getAttribute('aria-label'), /Started/);
});

test('A2 opens existing progress and reset requires confirmation without changing legacy A1', async t => {
  const a2 = JSON.stringify({version:1,candles:['completed','not-started','not-started','not-started','not-started','not-started','not-started','not-started'],pendingIgnitions:[],finaleSeen:false});
  const a = app({'fluentmind:hanukkah-advent:v1:A2': a2, 'fluentmind:hanukkah-advent:v1:A1':'legacy'});
  t.after(() => a.dom.window.close()); a.click('#start-button');
  assert.equal(a.$('#progress-meter').getAttribute('aria-valuenow'), '1');
  a.click('[data-candle="8"]');
  assert.match(a.$('#activity-eyebrow').textContent, /A1/);
  finishMuseum(a);a.click('[data-mu="light"]'); await tick();
  a.click('#settings-button'); a.click('#reset-request'); a.click('#reset-cancel');
  assert.equal(a.$('#progress-meter').getAttribute('aria-valuenow'), '2');
  a.click('#reset-request'); a.click('#reset-confirm-button'); await tick();
  assert.equal(a.$('#progress-meter').getAttribute('aria-valuenow'), '0');
  assert.equal(a.w.localStorage.getItem('fluentmind:hanukkah-advent:v1:A1'), 'legacy');
});

test('eighth completed candle opens finale, which is also accessible through shamash', async t => {
  const a = app(); t.after(() => a.dom.window.close()); a.click('#start-button');
  for (const id of [8, 1, 3, 7, 2, 5, 4, 6]) { a.click(`[data-candle="${id}"]`); if (id === 1) { finishParty(a); a.click('[data-party-action="light"]'); } else if (id === 2) { finishDetectiveA1(a); a.click('[data-nd="light"]'); } else if (id === 3) { finishMystery(a); a.click('[data-mg="light"]'); } else if (id === 5) { finishJibber(a); a.click('[data-ja="light"]'); } else if (id === 4) { finishLight(a); a.click('[data-ml="light"]'); } else if (id === 6) { finishWordThief(a); a.click('[data-wt="light"]'); } else if (id === 7) { finishBrokenStory(a); a.click('[data-bs="light"]'); } else if (id === 8) { finishMuseum(a); a.click('[data-mu="light"]'); } await tick(); }
  assert.equal(a.$('#finale-dialog').open, true);
  assert.equal(a.$('#progress-meter').getAttribute('aria-valuenow'), '8');
  a.click('#finale-dialog [data-close]');
  a.click('[data-shamash]');
  assert.equal(a.$('#shamash-finale').hidden, false);
  a.click('#shamash-finale');
  assert.equal(a.$('#shamash-dialog').open, false);
  assert.equal(a.$('#finale-dialog').open, true);
});


test('first real activity completes only after reward, persists on reload, and replay preserves its light', async t => {
  const a = app(); t.after(() => a.dom.window.close()); a.click('#start-button');
  a.click('[data-candle="1"]');
  assert.equal(a.$('#activity-title').textContent, 'The Monsters’ Surprise Party');
  assert.equal(a.w.document.body.dataset.scene, 'monster-party');
  finishParty(a, { wrong: true, sentence: 'A serious cat used a fridge to heat dinner.' });
  let saved = savedState(a);
  assert.equal(saved.candles[0], 'started');
  a.click('[data-party-action="light"]'); await tick();
  assert.equal(a.$('#hub').hidden, false);
  assert.equal(a.$('[data-candle="1"]').classList.contains('is-lit'), true);
  saved = savedState(a);
  assert.equal(saved.candles[0], 'completed');
  assert.equal(a.w.document.body.dataset.scene, undefined);
  const b = app({'fluentmind:hanukkah-advent:v1:A2': JSON.stringify(saved)});
  t.after(() => b.dom.window.close()); b.click('#start-button'); await tick();
  assert.equal(b.$('[data-candle="1"]').classList.contains('is-igniting'), false);
  b.click('[data-candle="1"]'); b.click('[data-party-action="start"]');
  b.click('#back-button');
  assert.equal(b.w.document.body.dataset.scene, undefined);
  assert.equal(b.$('[data-candle="1"]').classList.contains('is-lit'), true);
  b.click('[data-candle="1"]');
  assert.ok(b.$('[data-party-action="start"]'), 'unfinished replay starts a fresh round');
  finishParty(b);
  b.click('[data-party-action="light"]'); await tick();
  assert.equal(b.$('[data-candle="1"]').classList.contains('is-lit'), true);
  assert.equal(b.$('[data-candle="1"]').classList.contains('is-igniting'), false);
  assert.deepEqual(savedState(b).pendingIgnitions, []);
});


test('second candle uses the A1 detective route, saves only after the reward and stays lit on replay', async t => {
  const a=app();t.after(()=>a.dom.window.close());a.click('#start-button');
  a.click('[data-candle="2"]');
  assert.equal(a.$('#activity-title').textContent,'Nonsense Detective');
  finishDetectiveA1(a,{wrong:true});
  let saved=savedState(a);
  assert.equal(saved.candles[1],'started');
  a.click('[data-nd="light"]');await tick();
  assert.equal(a.$('#hub').hidden,false);
  assert.equal(a.$('[data-candle="2"]').classList.contains('is-lit'),true);
  saved=savedState(a);
  const b=app({'fluentmind:hanukkah-advent:v1:A2':JSON.stringify(saved)});t.after(()=>b.dom.window.close());
  b.click('#start-button');await tick();
  assert.equal(b.$('[data-candle="2"]').classList.contains('is-igniting'),false);
  b.click('[data-candle="2"]');finishDetectiveA1(b);
  b.click('[data-nd="light"]');await tick();
  assert.equal(b.$('[data-candle="2"]').classList.contains('is-lit'),true);
  assert.equal(b.$('[data-candle="2"]').classList.contains('is-igniting'),false);
});


test('player screen isolates all five candles and resets only the selected player', async t=>{
 const a=app();t.after(()=>a.w.close());a.$('#player-name').value='Alex';a.$('#start-button').click();
 const first=a.$('#players-button').dataset.playerId;
 a.click('[data-candle="3"]');finishMystery(a);a.click('[data-mg="light"]');await tick();
 assert.equal(savedState(a).candles[2],'completed');
 a.click('[data-candle="5"]');finishJibber(a);a.click('[data-ja="light"]');await tick();
 assert.equal(savedState(a).candles[4],'completed');
 a.click('[data-candle="4"]');finishLight(a);a.click('[data-ml="light"]');await tick();
 assert.equal(savedState(a).candles[3],'completed');
 a.click('#players-button');a.$('#player-name').value='Alex';a.$('#start-button').click();
 const second=a.$('#players-button').dataset.playerId;assert.notEqual(first,second);
 assert.equal(a.$('#progress-meter').getAttribute('aria-valuenow'),'0');
 a.click('[data-candle="8"]');finishMuseum(a);a.click('[data-mu="light"]');await tick();
 a.click('#settings-button');a.click('#reset-request');a.click('#reset-confirm-button');await tick();
 assert.equal(savedState(a).candles.every(s=>s==='not-started'),true);
 a.click('#players-button');a.click(`[data-player-id="${first}"]`);
 assert.equal(a.$('#progress-meter').getAttribute('aria-valuenow'),'3');
 const snapshot=Object.fromEntries(Object.keys(a.w.localStorage).map(k=>[k,a.w.localStorage.getItem(k)]));
 const b=app(snapshot);t.after(()=>b.w.close());b.click(`[data-player-id="${first}"]`);await tick();
 assert.equal(b.$('[data-candle="3"]').classList.contains('is-lit'),true);
 assert.equal(b.$('[data-candle="4"]').classList.contains('is-lit'),true);
 assert.equal(b.$('[data-candle="5"]').classList.contains('is-lit'),true);
 b.click('[data-candle="5"]');finishJibber(b);b.click('[data-ja="light"]');await tick();
 assert.equal(b.$('[data-candle="4"]').classList.contains('is-igniting'),false);
});

test('detective round survives page reload, stays separate by player and reset clears only selected round',t=>{
 const a=app();t.after(()=>a.w.close());a.click('#start-button');const first=a.$('#players-button').dataset.playerId;
 a.click('[data-candle="2"]');a.click('[data-nd="start"]');const sentence=a.$('.nd-sentence').textContent;
 const record=a.w.localStorage.getItem('fluentmind:hanukkah-advent:player:v1:'+first);
 const b=app({['fluentmind:hanukkah-advent:player:v1:'+first]:record});t.after(()=>b.w.close());b.click('#start-button');b.click('[data-candle="2"]');b.click('[data-nd="continue"]');assert.equal(b.$('.nd-sentence').textContent,sentence);
 a.click('#players-button');a.$('#player-name').value='Second';a.click('#start-button');a.click('[data-candle="2"]');assert.ok(a.$('[data-nd="start"]'));assert.equal(a.$('[data-nd="continue"]'),null);
 a.click('#settings-button');a.click('#reset-request');a.click('#reset-confirm-button');
 assert.equal(JSON.parse(a.w.localStorage.getItem('fluentmind:hanukkah-advent:player:v1:'+first)).rounds['candle-2-a1'].active.ids.length,5);
 a.click('#players-button');a.click(`[data-player-id="${first}"]`);a.click('#settings-button');a.click('#reset-request');a.click('#reset-confirm-button');a.click('[data-candle="2"]');assert.ok(a.$('[data-nd="start"]'));
});

test('A1 Mystery keeps its journal on reload and completed third candle lit on replay',async t=>{
 const a=app();t.after(()=>a.w.close());a.click('#start-button');const id=a.$('#players-button').dataset.playerId;
 a.click('[data-candle="3"]');a.click('[data-mg="start"]');const input=a.$('#mg-question');input.value='Is she real';input.dispatchEvent(new a.w.Event('input',{bubbles:true}));a.click('[data-mg="prepare"]');a.click('[data-mg="ask"]');
 const key='fluentmind:hanukkah-advent:player:v1:'+id,record=a.w.localStorage.getItem(key),saved=JSON.parse(record).rounds['candle-3-a1'];
 const b=app({[key]:record});t.after(()=>b.w.close());b.click('#start-button');b.click('[data-candle="3"]');b.click('[data-mg="continue"]');assert.equal(b.$('.mg-journal li').textContent.includes('Is this character real?'),true);assert.equal(b.$('.mg-turn'),null);
 assert.deepEqual(JSON.parse(b.w.localStorage.getItem(key)).rounds['candle-3-a1'].active.ids,saved.active.ids);
 // Complete a separate fresh fixture through visible questions/answers.
 const c=app();t.after(()=>c.w.close());c.click('#start-button');c.click('[data-candle="3"]');finishMystery(c);assert.equal(savedState(c).candles[2],'started');c.click('[data-mg="light"]');await tick();assert.equal(c.$('[data-candle="3"]').classList.contains('is-lit'),true);c.click('[data-candle="3"]');assert.ok(c.$('[data-mg="again"]'));c.click('[data-mg="again"]');c.click('#back-button');assert.equal(c.$('[data-candle="3"]').classList.contains('is-lit'),true);
});

test('fourth-candle room state persists through reload and fifth candle is still Jibber',t=>{const a=app();t.after(()=>a.w.close());a.click('#start-button');a.click('[data-candle="4"]');a.click('[data-ml="start"]');a.click('[data-ml="ready"]');const id=a.$('#players-button').dataset.playerId,key='fluentmind:hanukkah-advent:player:v1:'+id,record=a.w.localStorage.getItem(key),sets=JSON.parse(record).rounds['candle-4-a1'].active.sets;a.click('#back-button');assert.equal(a.w.document.body.dataset.scene,undefined);a.click('[data-candle="5"]');assert.equal(a.$('#activity-title').textContent,'Jibber-Jabber');const b=app({[key]:record});t.after(()=>b.w.close());b.click('#start-button');b.click('[data-candle="4"]');b.click('[data-ml="continue"]');assert.ok(b.$('[data-ml="peek"]'));assert.deepEqual(JSON.parse(b.w.localStorage.getItem(key)).rounds['candle-4-a1'].active.sets,sets);});

test('Jibber A1 saves the current card phase and fifth candle stays lit on replay',async t=>{const a=app();t.after(()=>a.w.close());a.click('#start-button');a.click('[data-candle="5"]');a.click('[data-ja="start"]');a.click('[data-ja="faster"]');a.click('[data-ja-option]');const word=a.$('.ja-real-word').textContent,key='fluentmind:hanukkah-advent:player:v1:'+a.$('#players-button').dataset.playerId,record=a.w.localStorage.getItem(key);const b=app({[key]:record});t.after(()=>b.w.close());b.click('#start-button');b.click('[data-candle="5"]');b.click('[data-ja="continue"]');assert.equal(b.$('.ja-real-word').textContent,word);assert.ok(b.$('[data-ja="said"]'));assert.equal(b.$('[data-ja="next"]'),null);a.click('#back-button');const c=app();t.after(()=>c.w.close());c.click('#start-button');c.click('[data-candle="5"]');finishJibber(c);assert.equal(savedState(c).candles[4],'started');c.click('[data-ja="light"]');await tick();assert.equal(c.$('[data-candle="5"]').classList.contains('is-lit'),true);c.click('[data-candle="5"]');c.click('[data-ja="again"]');c.click('#back-button');assert.equal(c.$('[data-candle="5"]').classList.contains('is-lit'),true);});

test('Word Thief keeps private card hidden after reload, preserves decks and resets only current player',t=>{const a=app();t.after(()=>a.w.close());a.click('#start-button');const id=a.$('#players-button').dataset.playerId,key='fluentmind:hanukkah-advent:player:v1:'+id;a.click('[data-candle="6"]');a.click('[data-wt="start"]');a.click('[data-wt="show"]');const record=a.w.localStorage.getItem(key),decks=JSON.parse(record).rounds['candle-6-a1'].active.decks;const b=app({[key]:record});t.after(()=>b.w.close());b.click('#start-button');b.click('[data-candle="6"]');b.click('[data-wt="continue"]');assert.equal(b.$('.wt-secret'),null);assert.ok(b.$('[data-wt="show"]'));assert.deepEqual(JSON.parse(b.w.localStorage.getItem(key)).rounds['candle-6-a1'].active.decks,decks);a.click('#players-button');a.$('#player-name').value='Another';a.click('#start-button');a.click('[data-candle="6"]');assert.ok(a.$('[data-wt="start"]'));assert.equal(a.$('[data-wt="continue"]'),null);a.click('#settings-button');a.click('#reset-request');a.click('#reset-confirm-button');assert.ok(JSON.parse(a.w.localStorage.getItem(key)).rounds['candle-6-a1'].active);});
test('sixth candle completes only after six words and never goes dark on replay',async t=>{const a=app();t.after(()=>a.w.close());a.click('#start-button');a.click('[data-candle="6"]');finishWordThief(a);assert.equal(savedState(a).candles[5],'started');a.click('[data-wt="light"]');await tick();assert.equal(a.$('[data-candle="6"]').classList.contains('is-lit'),true);a.click('[data-candle="6"]');assert.ok(a.$('[data-wt="again"]'));a.click('[data-wt="again"]');a.click('#back-button');assert.equal(a.$('[data-candle="6"]').classList.contains('is-lit'),true);});

test('Broken Story keeps its oral book after completion and reopening it never completes again',async t=>{const a=app();t.after(()=>a.w.close());a.click('#start-button');a.click('[data-candle="7"]');finishBrokenStory(a);a.click('[data-bs="light"]');await tick();const key='fluentmind:hanukkah-advent:player:v1:'+a.$('#players-button').dataset.playerId,record=a.w.localStorage.getItem(key);const b=app({[key]:record});t.after(()=>b.w.close());b.click('#start-button');b.click('[data-candle="7"]');b.click('[data-bs="last"]');assert.ok(b.$('.bs-page'));assert.equal(b.$('[data-bs="light"]'),null);assert.equal(savedState(b).candles[6],'completed');assert.equal(b.$('#progress-meter').getAttribute('aria-valuenow'),'1');});
test('Museum finishes the eighth candle, opens eight-flame finale and keeps named exhibits on reload',async t=>{const key='fluentmind:hanukkah-advent:player:v1:almost',record={version:1,layoutVersion:2,id:'almost',name:'Almost',progress:{version:1,candles:[...Array(7).fill('completed'),'not-started'],pendingIgnitions:[],finaleSeen:false}};const a=app({[key]:JSON.stringify(record)});t.after(()=>a.w.close());a.click('#start-button');a.click('[data-candle="8"]');finishMuseum(a);a.click('[data-mu="light"]');await tick();assert.equal(a.$('#finale-dialog').open,true);assert.equal(a.w.document.querySelectorAll('[data-finale-candle]').length,8);assert.equal(a.w.document.querySelectorAll('[data-finale-shamash]').length,1);const saved=a.w.localStorage.getItem(key),exhibit=JSON.parse(saved).rounds['candle-8-a1'].lastExhibition;assert.equal(exhibit.length,3);const b=app({[key]:saved});t.after(()=>b.w.close());b.click('#start-button');await tick();assert.equal(b.$('#finale-dialog').open,false);b.click('[data-candle="8"]');b.click('[data-mu="last"]');assert.equal(b.w.document.querySelectorAll('.mu-exhibit').length,3);assert.deepEqual([...b.w.document.querySelectorAll('.mu-plaque bdi')].map(el=>el.textContent),exhibit.map(i=>i.name));assert.equal(b.$('[data-mu="light"]'),null);});

test('every game and the shell are English-only with no translation controls or text-click help',t=>{
 const a=app();t.after(()=>a.w.close());
 const check=()=>{assert.equal(a.$('#translation-button'),null);assert.equal(a.$('#help-dialog'),null);assert.equal(a.w.document.querySelector('button[data-mg="translate"],button[data-ml="translate"],button[data-ja="translate"],button[data-wt="translate"],button[data-bs="translate"],button[data-mu="translate"]'),null);assert.equal(a.w.document.querySelector('#module-root [lang="ru"],#module-root [lang="he"]'),null);};
 check();a.click('#start-button');
 for(const [id,prefix] of [[1,'party-action'],[2,'nd'],[3,'mg'],[4,'ml'],[5,'ja'],[6,'wt'],[7,'bs'],[8,'mu']]){
  a.click(`[data-candle="${id}"]`);check();a.click(`[data-${prefix}="start"]`);check();
  a.w.document.querySelector('#module-root p')?.click();check();assert.equal(a.w.document.querySelector('dialog[open]'),null);
  a.click('#back-button');
 }
});
