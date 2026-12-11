const { test } = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const fs = require('node:fs');
const path = require('node:path');
const { finishDetective } = require('./detective-helpers.cjs');

function detective() {
  const dom = new JSDOM('<div id="root"></div>', { runScripts: 'outside-only' });
  const w = dom.window;
  for (const name of ['nonsense-data', 'nonsense-detective']) w.eval(fs.readFileSync(path.join(__dirname, '../src', name + '.js'), 'utf8'));
  const root = w.document.querySelector('#root');
  const completions = [];
  const cleanup = w.HanukkahDetective.mount(root, { level: 'A2', onComplete: confirmed => completions.push(confirmed) });
  const $ = selector => root.querySelector(selector);
  const click = selector => { assert.ok($(selector), selector); $(selector).click(); };
  return { dom, w, $, click, cleanup, completions, root };
}

test('wrong answers in both question stages still permit the full required route and oral creation', t => {
  const a = detective(); t.after(() => a.dom.window.close());
  assert.equal(a.$('[data-action="next"]'), null);
  assert.equal(a.$('[data-action="light"]'), null);
  finishDetective(a, { wrong: true });
  assert.deepEqual(a.completions, []);
  a.click('[data-action="light"]');
  assert.deepEqual(a.completions, [true]);
  a.click('[data-action="light"]');
  assert.deepEqual(a.completions, [true], 'double click must not complete twice');
});

test('questions cannot be skipped unanswered and wrong repairs support repeated retries', t => {
  const a = detective(); t.after(() => a.dom.window.close());
  a.click('[data-action="begin"]');
  for (let i = 0; i < 6; i++) {
    assert.equal(a.$('[data-action="next"]'), null);
    a.click('[data-answer="sense"]'); a.click('[data-action="next"]');
  }
  a.click('[data-action="continue"]');
  a.click('[data-answer="1"]');
  assert.match(a.$('[role="status"]').textContent, /think|help/i);
  a.click('[data-answer="1"]');
  assert.ok(a.$('[data-action="next"]'));
  a.click('[data-action="retry"]');
  assert.equal(a.$('[data-action="next"]'), null);
  a.click('[data-answer="0"]');
  assert.match(a.$('[role="status"]').textContent, /drink can help/);
});

test('each oral explanation requires its own teacher confirmation; hints and retry do not advance', t => {
  const a = detective(); t.after(() => a.dom.window.close());
  a.click('[data-action="begin"]');
  for (let i = 0; i < 6; i++) { a.click('[data-answer="sense"]'); a.click('[data-action="next"]'); }
  a.click('[data-action="continue"]');
  for (let i = 0; i < 4; i++) { a.click('[data-answer="0"]'); a.click('[data-action="next"]'); }
  a.click('[data-action="continue"]');
  a.click('[data-action="hint"]'); assert.match(a.root.textContent, /What did she use/);
  a.click('[data-action="explain"]');
  a.click('[data-action="teacher-no"]'); assert.match(a.root.textContent, /Chloe/);
  a.click('[data-action="retry"]'); assert.equal(a.$('[data-action="teacher-yes"]'), null);
  a.click('[data-action="explain"]'); a.click('[data-action="teacher-yes"]');
  assert.match(a.root.textContent, /Ben was late/);
  assert.equal(a.$('[data-action="teacher-yes"]'), null);
  a.click('[data-action="explain"]'); a.click('[data-action="teacher-yes"]');
  assert.ok(a.$('#nonsense-sentence'));
});

test('shuffle gives a new prompt and preserves the typed draft; reward renders it as plain text', t => {
  const a = detective(); t.after(() => a.dom.window.close());
  finishDetectiveCreation(a);
  const draft = '<img src=x onerror=alert(1)> A sleepy dragon bought ice cream.';
  a.$('#nonsense-sentence').value = draft;
  a.$('#nonsense-sentence').dispatchEvent(new a.w.Event('input', { bubbles: true }));
  const before = a.$('.word-prompt').textContent;
  a.click('[data-action="shuffle"]');
  assert.notEqual(a.$('.word-prompt').textContent, before);
  assert.equal(a.$('#nonsense-sentence').value, draft);
  a.click('[data-action="created"]');
  assert.equal(a.$('.created-sentence').textContent, draft);
  assert.equal(a.$('img'), null);
  const detached = a.$('[data-action="light"]');
  a.cleanup(); detached.click();
  assert.deepEqual(a.completions, [], 'disposed module cannot complete');
});

function finishDetectiveCreation(a) {
  a.click('[data-action="begin"]');
  for (let i = 0; i < 6; i++) { a.click('[data-answer="sense"]'); a.click('[data-action="next"]'); }
  a.click('[data-action="continue"]');
  for (let i = 0; i < 4; i++) { a.click('[data-answer="0"]'); a.click('[data-action="next"]'); }
  a.click('[data-action="continue"]');
  for (let i = 0; i < 2; i++) { a.click('[data-action="explain"]'); a.click('[data-action="teacher-yes"]'); }
}
