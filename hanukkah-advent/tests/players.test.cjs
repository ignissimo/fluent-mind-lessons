const { test } = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const fs = require('node:fs');
const { createStore } = require('../src/state.js');
function setup() {
  const w = new JSDOM('', { url:'http://localhost', runScripts:'outside-only' }).window;
  w.eval(fs.readFileSync(require('node:path').join(__dirname,'../src/players.js'),'utf8'));
  return w;
}
test('players with the same name have independent saves that restore after reopening', t=>{
  const w=setup();t.after(()=>w.close());const p=w.HanukkahPlayers.create(w.localStorage);
  const a=p.add('Alex'),b=p.add('Alex');assert.notEqual(a.id,b.id);
  createStore(p.adapter(a.id)).complete('A2',1,true);
  createStore(p.adapter(b.id)).start('A2',3);
  const restored=w.HanukkahPlayers.create(w.localStorage);
  assert.equal(createStore(restored.adapter(a.id)).get('A2').candles[0],'completed');
  assert.equal(createStore(restored.adapter(b.id)).get('A2').candles[0],'not-started');
  assert.equal(createStore(restored.adapter(b.id)).get('A2').candles[2],'started');
  createStore(restored.adapter(a.id)).resetAll();
  assert.equal(createStore(restored.adapter(b.id)).get('A2').candles[2],'started');
});
test('legacy progress becomes a separate Guest save without changing the original', t=>{
  const w=setup();t.after(()=>w.close());createStore(w.localStorage).complete('A2',2,true);
  const original=w.localStorage.getItem('fluentmind:hanukkah-advent:v1:A2');
  const p=w.HanukkahPlayers.create(w.localStorage);assert.equal(p.list()[0].name,'Guest');
  const fresh=p.add('Maya');assert.equal(createStore(p.adapter(fresh.id)).get('A2').candles[1],'not-started');
  assert.equal(createStore(p.adapter('guest')).get('A2').candles[1],'completed');
  assert.equal(w.localStorage.getItem('fluentmind:hanukkah-advent:v1:A2'),original);
});
test('write failure keeps dirty progress when switching players instead of reading an older save', t=>{
  const w=setup();t.after(()=>w.close());const p=w.HanukkahPlayers.create(w.localStorage);
  const a=p.add('Sam');const b=p.add('Jo');
  w.Storage.prototype.setItem=function(){throw Error('quota');};
  createStore(p.adapter(a.id)).complete('A2',3,true);
  createStore(p.adapter(b.id)).start('A2',1);
  assert.equal(createStore(p.adapter(a.id)).get('A2').candles[2],'completed');
  assert.equal(p.saveFailed(),true);
});
test('activity rounds persist per player and reset independently without changing candles',t=>{
 const w=setup();t.after(()=>w.close());const p=w.HanukkahPlayers.create(w.localStorage),a=p.add('A'),b=p.add('B');
 p.roundStorage(a.id,'detective-a1').save({version:1,active:{ids:['case1']}});
 assert.equal(p.roundStorage(b.id,'detective-a1').load(),null);
 const restored=w.HanukkahPlayers.create(w.localStorage);assert.deepEqual(JSON.parse(JSON.stringify(restored.roundStorage(a.id,'detective-a1').load())),{version:1,active:{ids:['case1']}});
 restored.clearRounds(a.id);assert.equal(restored.roundStorage(a.id,'detective-a1').load(),null);
});
test('layout migration swaps old Light/Jibber candles, pending ignition and rounds exactly once',t=>{const w=setup();t.after(()=>w.close());const key='fluentmind:hanukkah-advent:player:v1:old';w.localStorage.setItem(key,JSON.stringify({version:1,id:'old',name:'Old',progress:{version:1,candles:['completed','started','not-started','completed','started','not-started','not-started','not-started'],pendingIgnitions:[4],finaleSeen:false},rounds:{'candle-4-a1':{game:'jibber'},'candle-5-a1':{game:'light'}}}));const p=w.HanukkahPlayers.create(w.localStorage),r=p.list()[0];assert.equal(r.progress.candles[3],'started');assert.equal(r.progress.candles[4],'completed');assert.deepEqual([...r.progress.pendingIgnitions],[5]);assert.equal(r.rounds['candle-5-a1'].game,'jibber');assert.deepEqual(JSON.parse(JSON.stringify(w.HanukkahPlayers.create(w.localStorage).list()[0])),JSON.parse(JSON.stringify(r)));});
