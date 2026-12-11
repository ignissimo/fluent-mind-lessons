function warmup(a) {
  a.click('[data-guest-action="begin"]');
  for(const order of [[2,1,0],[1,3,0,2],[1,2,0]]) {
    for(const token of order)a.click(`[data-word="${token}"]`);
    a.click('[data-guest-action="check"]');a.click('[data-guest-action="next"]');
  }
}
function identify(a) {
  // Literal logical filtering of the computer's visible Yes/No answers, never hidden round state.
  let candidates=[...a.w.HanukkahMysteryContent.characters];
  for(let q=0;q<7;q++) {
    a.click(`[data-guest-question="${q}"]`);
    const answer=a.$('.guest-latest-answer strong').textContent;
    candidates=candidates.filter(person=>person.answers[q]===answer);
  }
  a.click('[data-guest-action="guess"]');
  for(const person of candidates) {
    a.click(`[data-guess="${person.id}"]`);a.click('[data-guest-action="check-guess"]');
    if(a.$('[data-guest-action="explanation"]'))break;
  }
}
function finishMystery(a) {
  warmup(a);identify(a);
  a.click('[data-guest-action="explanation"]');
  a.click('[data-role-guest="moon-gardener"]');
  a.click('[data-guest-action="role-complete"]');
}
module.exports={warmup,identify,finishMystery};
