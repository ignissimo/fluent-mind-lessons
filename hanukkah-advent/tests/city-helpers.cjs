const assert = require('node:assert/strict');
function finishCity(a, { wrong = false, stopAtFinal = false } = {}) {
  a.click('[data-city-action="enter"]');
  const counts = [1, 2, 2, 2, 3];
  const answers = [[1], [0, 1], [1, 0], [0, 1], [0, 1, 2]];
  for (let location = 0; location < 5; location++) {
    a.click(`[data-city-location="${location}"]`);
    for (let task = 0; task < counts[location]; task++) {
      const selector = `[data-city-answer="${wrong ? 0 : answers[location][task]}"]`;
      a.click(selector);
      a.click('[data-city-action="next"]');
    }
    if (location === 0 || location === 3) a.click('[data-city-action="oral"]');
    assert.ok(a.$(`[data-city-location="${location}"]`).classList.contains('city-restored'));
  }
  a.click('[data-city-action="final"]');
  if (stopAtFinal) return;
  a.click('[data-final-feeling]');
  a.click('[data-city-action="explain-final"]');
}
module.exports = { finishCity };
