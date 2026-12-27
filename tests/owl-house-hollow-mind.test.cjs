const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {JSDOM, VirtualConsole} = require('jsdom');
const dir = 'owl-house-hollow-mind/';
const key = 'fm-owl-hollow-mind-v1';
function app(saved, blocked = false) {
  const errors = [], console = new VirtualConsole();
  console.on('jsdomError', e => errors.push(e.message));
  const w = new JSDOM(fs.readFileSync(dir + 'index.html', 'utf8'), {
    url: 'https://lessons.example/', runScripts: 'dangerously', virtualConsole: console,
    beforeParse(w) {
      w.scrollTo = () => {};
      w.localStorage.setItem('another-lesson', 'keep me');
      if (saved !== undefined) w.localStorage.setItem(key, typeof saved === 'string' ? saved : JSON.stringify(saved));
      if (blocked) Object.defineProperty(w, 'localStorage', {get() { throw Error('blocked'); }});
    }
  }).window;
  w.eval(fs.readFileSync(dir + 'data.js', 'utf8'));
  w.eval(fs.readFileSync(dir + 'app.js', 'utf8'));
  return {w, d: w.document, errors};
}
function nav(d, n) { d.querySelectorAll('#tabs button')[n].click(); }
function count(d) { return Number(d.querySelector('[role=progressbar]').getAttribute('aria-valuenow')); }
function finish(d) { nav(d, 4); d.getElementById('finish').click(); }
function write(w, i, value) { const n = w.document.getElementById('note' + i); n.value = value; n.dispatchEvent(new w.Event('input')); }
function complete(w, d) {
  for (let i = 0; i < 4; i++) {
    d.querySelector(`[data-term="${i}"]`).click();
    d.querySelector(`[data-definition="${i}"]`).click();
  }
  for (const group of ['evidence', 'language']) w.HollowLesson[group].forEach((q, i) => d.querySelectorAll('#' + group + ' .q')[i].querySelectorAll('button')[q.answer].click());
  d.querySelector('#choices button').click();
  d.querySelectorAll('[data-oral] input').forEach(n => n.click());
}
test('Hollow Mind completes with blank notes, restores the true finale and revokes stale completion', () => {
  const a = app(); finish(a.d); assert.equal(a.d.getElementById('result').hidden, true);
  complete(a.w, a.d); assert.equal(count(a.d), 18); finish(a.d);
  assert.equal(a.d.getElementById('result').hidden, false);
  assert.ok([...a.d.querySelectorAll('textarea')].every(n => n.value === ''));
  const b = app(a.w.localStorage.getItem(key));
  assert.equal(b.d.getElementById('s4').hidden, false); assert.equal(count(b.d), 18);
  assert.equal(b.d.getElementById('result').hidden, false);
  b.d.querySelector('#oral2').click(); assert.equal(count(b.d), 17); assert.equal(b.d.getElementById('result').hidden, true);
  b.d.querySelector('#oral2').click(); finish(b.d); assert.equal(b.d.getElementById('result').hidden, false);
  b.d.querySelector('#evidence .q button').click(); assert.equal(count(b.d), 17); assert.equal(b.d.getElementById('result').hidden, true);
  assert.deepEqual(a.errors, []); assert.deepEqual(b.errors, []); a.w.close(); b.w.close();
});
test('Hollow Mind wrong answers retry and stale matching callbacks cannot duplicate progress', () => {
  const {w, d, errors} = app(); nav(d, 1);
  const term = d.querySelector('[data-term="0"]'), definition = d.querySelector('[data-definition="0"]');
  term.click(); d.querySelector('[data-definition="1"]').click(); assert.match(d.getElementById('matchFeedback').textContent, /Try another/);
  definition.click(); term.onclick(); definition.onclick(); assert.equal(count(d), 1);
  assert.ok(d.activeElement !== d.body);
  d.querySelector('#language .q button').click(); assert.match(d.querySelector('#language .feedback').textContent, /Try again/);
  d.querySelectorAll('#language .q button')[1].click(); assert.equal(count(d), 2);
  assert.deepEqual(errors, []); w.close();
});
test('Hollow Mind preserves independent drafts, partial pairs, question choices and support choice', () => {
  const {w, d} = app();
  for (let i = 0; i < 5; i++) write(w, i, `  Draft ${i} < > &\nline two  `);
  d.querySelector('[data-term="2"]').click(); d.querySelector('[data-definition="2"]').click();
  d.querySelector('#evidence .q button').click(); d.querySelectorAll('#choices button')[2].click(); d.querySelector('#oral4').click(); nav(d, 3);
  const restored = app(w.localStorage.getItem(key));
  assert.equal(restored.d.getElementById('s3').hidden, false);
  assert.equal(restored.d.querySelector('[data-term="2"]').disabled, true);
  assert.equal(restored.d.querySelector('#evidence .q button').getAttribute('aria-pressed'), 'true');
  assert.equal(restored.d.querySelectorAll('#choices button')[2].getAttribute('aria-pressed'), 'true');
  for (let i = 0; i < 5; i++) assert.equal(restored.d.getElementById('note' + i).value, `  Draft ${i} < > &\nline two  `);
  restored.d.querySelector('#choices button').click(); assert.equal(restored.d.getElementById('oral4').checked, false);
  assert.deepEqual(restored.errors, []); w.close(); restored.w.close();
});
test('Hollow Mind rejects damaged state, retains valid siblings and works without storage', () => {
  for (const saved of ['{', null, [], {page: 2.5, match: {}, evidence: null, language: ['bad'], oral: 'yes', choice: 99, notes: {2: 'keep this'}, finished: true}, {page: 99, match: [0, 0, -1, 9], oral: [0, 0, 4], choice: null, order: [1, 1, 2, 3], evidence: {0: 77}, notes: {1: 'keep this', 2: 18}, finished: true}]) {
    const {w, d, errors} = app(saved); finish(d); assert.equal(d.getElementById('result').hidden, true);
    assert.ok(count(d) < 18); assert.deepEqual(errors, []);
    if (typeof saved === 'object' && saved?.notes?.[2] === 'keep this') assert.equal(d.getElementById('note2').value, 'keep this');
    w.close();
  }
  const {w, d, errors} = app(undefined, true); complete(w, d); finish(d);
  assert.match(d.getElementById('storageStatus').textContent, /cannot save/); assert.equal(d.getElementById('result').hidden, false);
  write(w, 4, 'In-memory draft'); assert.equal(d.getElementById('note4').value, 'In-memory draft'); assert.deepEqual(errors, []); w.close();
});
test('Hollow Mind confirmed reset clears only this lesson and cancel preserves all work', () => {
  const {w, d} = app(); complete(w, d); finish(d); write(w, 4, 'My message');
  d.getElementById('resetOpen').click(); assert.equal(d.getElementById('resetBox').hidden, false);
  d.getElementById('resetCancel').click(); assert.equal(count(d), 18); assert.equal(d.getElementById('note4').value, 'My message');
  d.getElementById('resetOpen').click(); d.getElementById('resetConfirm').click();
  assert.equal(count(d), 0); assert.equal(d.getElementById('s0').hidden, false); assert.equal(d.getElementById('note4').value, '');
  assert.equal(d.getElementById('result').hidden, true); assert.equal(w.localStorage.getItem('another-lesson'), 'keep me');
  d.querySelector('[data-term="1"]').click(); d.querySelector('[data-definition="1"]').click(); assert.equal(count(d), 1); w.close();
});
test('Hollow Mind TXT download contains actual answers, speaking marks, choice and all optional drafts', async () => {
  const {w, d} = app(); complete(w, d); finish(d); write(w, 4, 'My message < > &');
  let blob; w.URL.createObjectURL = b => (blob = b, 'blob:test'); w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () { assert.equal(this.download, 'Hollow_Mind_My_Work.txt'); };
  d.getElementById('download').click(); assert.ok(blob);
  const text = await new Promise(resolve => { const reader = new w.FileReader(); reader.onload = () => resolve(reader.result); reader.readAsText(blob); });
  assert.match(text, /18 \/ 18/); assert.match(text, /Lesson finished: yes/); assert.match(text, /Philip and Belos are the same person\. \(correct\)/);
  assert.match(text, /My message < > &/); assert.match(text, /Give him time/); assert.match(text, /\[x\]/); assert.match(text, /does not assess speech/); w.close();
});
