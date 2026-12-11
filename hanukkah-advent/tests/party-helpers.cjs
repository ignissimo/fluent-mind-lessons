function finishParty(a, {atPractice = false} = {}) {
 a.click('[data-party-action="start"]');
 for(const [id,feeling] of [['present','sad'],['box','scared'],['stars','angry']]){
  a.click(`[data-party-visit="${id}"]`);a.click(`[data-party-feeling="${feeling}"]`);
  if(id==='present'){
   for(const place of ['chair','box','door'])if(a.$(`[data-party-place="${place}"]`))a.click(`[data-party-place="${place}"]`);
   a.click('[data-party-gift="blue"]');
  }else if(id==='box'){a.click('[data-party-action="open-box"]');}
  else a.click('[data-party-decoration="moon"]');
  a.click('[data-party-action="confirm-story"]');
 }
 a.click('[data-party-action="practice"]');if(atPractice)return;
 for(let i=0;i<6;i++){
  a.click('[data-party-practice-feeling]');
  a.click('[data-party-action="confirm-feeling"]');
  a.click('[data-party-action="next-feeling"]');
 }
}
module.exports={finishParty};
