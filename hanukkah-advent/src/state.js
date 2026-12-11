(function (root) {
  'use strict';
  const LEVELS = ['A2'];
  const KEY = 'fluentmind:hanukkah-advent:v1:';
  const blank = () => ({ version: 1, candles: Array(8).fill('not-started'), pendingIgnitions: [], finaleSeen: false });
  const clone = value => JSON.parse(JSON.stringify(value));

  function normalize(raw) {
    const state = blank();
    if (!raw || raw.version !== 1 || !Array.isArray(raw.candles)) return state;
    state.candles = state.candles.map((_, i) => ['started', 'completed'].includes(raw.candles[i]) ? raw.candles[i] : 'not-started');
    state.pendingIgnitions = [...new Set(Array.isArray(raw.pendingIgnitions) ? raw.pendingIgnitions : [])]
      .filter(id => Number.isInteger(id) && id >= 1 && id <= 8 && state.candles[id - 1] === 'completed');
    state.finaleSeen = state.candles.every(s => s === 'completed') && raw.finaleSeen === true;
    return state;
  }

  function createStore(storage) {
    const states = {};
    const failures = new Set();
    for (const level of LEVELS) {
      try { states[level] = normalize(JSON.parse(storage.getItem(KEY + level))); }
      catch { states[level] = blank(); failures.add(level); }
    }
    function check(level, id) {
      if (!LEVELS.includes(level)) throw new RangeError('Unknown level');
      if (id !== undefined && (!Number.isInteger(id) || id < 1 || id > 8)) throw new RangeError('Unknown candle');
    }
    function save(level) {
      try { storage.setItem(KEY + level, JSON.stringify(states[level])); failures.delete(level); }
      catch { failures.add(level); }
    }
    return {
      get(level) { check(level); return clone(states[level]); },
      start(level, id) {
        check(level, id);
        if (states[level].candles[id - 1] === 'not-started') {
          states[level].candles[id - 1] = 'started';
          save(level);
        }
      },
      complete(level, id, teacherConfirmed) {
        check(level, id);
        if (teacherConfirmed !== true || states[level].candles[id - 1] === 'completed') return false;
        states[level].candles[id - 1] = 'completed';
        states[level].pendingIgnitions.push(id);
        save(level);
        return true;
      },
      takeIgnition(level) {
        check(level);
        const id = states[level].pendingIgnitions.shift() ?? null;
        if (id !== null) save(level);
        return id;
      },
      needsFinale(level) {
        check(level);
        return states[level].candles.every(s => s === 'completed') && !states[level].finaleSeen;
      },
      markFinaleSeen(level) { check(level); if (this.needsFinale(level)) { states[level].finaleSeen = true; save(level); } },
      resetAll() { for (const level of LEVELS) { states[level] = blank(); save(level); } },
      saveFailed() { return failures.size > 0; },
    };
  }
  const api = { createStore };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HanukkahState = api;
})(globalThis);
