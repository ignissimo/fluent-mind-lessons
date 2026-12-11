const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createStore } = require('../src/state.js');

function memoryStorage() {
  const entries = new Map();
  return {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
  };
}

test('any candle can start; unfinished status survives a reload', () => {
  const storage = memoryStorage();
  const store = createStore(storage);
  assert.equal(store.get('A2').candles.length, 8);
  store.start('A2', 7);
  assert.equal(createStore(storage).get('A2').candles[6], 'started');
  assert.equal(store.get('A2').candles[0], 'not-started');
  assert.throws(() => store.start('A2', 9));
  assert.throws(() => store.start('B1', 1));
});

test('completion requires explicit teacher confirmation', () => {
  const store = createStore(memoryStorage());
  store.start('A2', 3);
  assert.equal(store.complete('A2', 3, false), false);
  assert.equal(store.complete('A2', 3, 'yes'), false);
  assert.equal(store.get('A2').candles[2], 'started');
  assert.equal(store.complete('A2', 3, true), true);
  assert.equal(store.get('A2').candles[2], 'completed');
});

test('existing A2 progress restores without touching legacy A1', () => {
  const storage = memoryStorage();
  const legacy = '{"version":1,"candles":["completed"]}';
  storage.setItem('fluentmind:hanukkah-advent:v1:A1', legacy);
  const store = createStore(storage);
  store.complete('A2', 1, true);
  const restored = createStore(storage);
  assert.equal(restored.get('A2').candles[0], 'completed');
  assert.equal(storage.getItem('fluentmind:hanukkah-advent:v1:A1'), legacy);
  assert.throws(() => restored.start('A1', 1));
});

test('first ignition is queued durably and acknowledged only once', () => {
  const storage = memoryStorage();
  const store = createStore(storage);
  store.complete('A2', 4, true);
  const restored = createStore(storage);
  assert.deepEqual(restored.get('A2').pendingIgnitions, [4]);
  assert.equal(restored.takeIgnition('A2'), 4);
  assert.equal(createStore(storage).takeIgnition('A2'), null);
  assert.equal(restored.complete('A2', 4, true), false);
  assert.equal(restored.takeIgnition('A2'), null);
});

test('replaying never extinguishes a completed candle', () => {
  const store = createStore(memoryStorage());
  store.complete('A2', 2, true);
  store.takeIgnition('A2');
  store.start('A2', 2);
  assert.equal(store.get('A2').candles[1], 'completed');
  assert.equal(store.complete('A2', 2, true), false);
});

test('finale becomes available after all eight and stays seen across reload', () => {
  const storage = memoryStorage();
  const store = createStore(storage);
  for (const id of [8, 2, 6, 4, 1, 7, 3]) store.complete('A2', id, true);
  assert.equal(store.needsFinale('A2'), false);
  store.complete('A2', 5, true);
  assert.equal(store.needsFinale('A2'), true);
  store.markFinaleSeen('A2');
  assert.equal(createStore(storage).needsFinale('A2'), false);
});

test('blocked reads/writes do not prevent play or lose dirty in-memory progress', () => {
  const storage = { getItem() { throw Error('blocked'); }, setItem() { throw Error('quota'); } };
  const store = createStore(storage);
  store.complete('A2', 1, true);
  store.start('A2', 2);
  assert.deepEqual(store.get('A2').candles.slice(0, 2), ['completed', 'started']);
  assert.equal(store.saveFailed(), true);
});

test('write-only failure does not reread stale storage over current progress', () => {
  const storage = memoryStorage();
  createStore(storage).start('A2', 8);
  storage.setItem = () => { throw Error('quota'); };
  const store = createStore(storage);
  store.complete('A2', 8, true);
  store.start('A2', 1);
  assert.equal(store.get('A2').candles[7], 'completed');
  assert.equal(store.saveFailed(), true);
});

test('malformed records are validated without trusting bogus completion or queues', () => {
  const storage = memoryStorage();
  const store = createStore(storage);
  store.start('A2', 1);
  storage.setItem('fluentmind:hanukkah-advent:v1:A2', JSON.stringify({
    version: 1, candles: ['completed', 'started', 'bogus', null, false, 9, {}, 'not-started'],
    pendingIgnitions: [1, 1, 2, 9, '1'], finaleSeen: true,
  }));
  const restored = createStore(storage);
  assert.deepEqual(restored.get('A2').pendingIgnitions, [1]);
  assert.equal(restored.get('A2').candles[2], 'not-started');
  assert.equal(restored.get('A2').finaleSeen, false);
  storage.setItem('fluentmind:hanukkah-advent:v1:A2', '{broken');
  assert.equal(createStore(storage).get('A2').candles.every(s => s === 'not-started'), true);
});

test('reset clears A2 only and preserves legacy A1 and unrelated browser data', () => {
  const storage = memoryStorage();
  storage.setItem('other-quest', 'keep');
  storage.setItem('fluentmind:hanukkah-advent:v1:A1', 'legacy-record');
  const store = createStore(storage);
  store.complete('A2', 8, true);
  store.resetAll();
  const restored = createStore(storage);
  assert.equal(restored.get('A2').candles.every(s => s === 'not-started'), true);
  assert.deepEqual(restored.get('A2').pendingIgnitions, []);
  assert.equal(storage.getItem('other-quest'), 'keep');
  assert.equal(storage.getItem('fluentmind:hanukkah-advent:v1:A1'), 'legacy-record');
});
