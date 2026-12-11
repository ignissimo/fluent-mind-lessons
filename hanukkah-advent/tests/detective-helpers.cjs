const assert = require('node:assert/strict');

function finishDetective(a, { wrong = false, sentence = '' } = {}) {
  const click = action => a.click(`[data-action="${action}"]`);
  click('begin');
  for (let i = 0; i < 6; i++) {
    a.click('[data-answer="sense"]');
    click('next');
  }
  click('continue');
  for (let i = 0; i < 4; i++) {
    a.click(`[data-answer="${wrong ? 1 : 0}"]`);
    click('next');
  }
  click('continue');
  for (let i = 0; i < 2; i++) { click('explain'); click('teacher-yes'); }
  if (sentence) {
    a.$('#nonsense-sentence').value = sentence;
    a.$('#nonsense-sentence').dispatchEvent(new a.w.Event('input', { bubbles: true }));
  }
  click('created');
  assert.ok(a.$('[data-action="light"]'), 'reward is available after all required stages');
}
module.exports = { finishDetective };
