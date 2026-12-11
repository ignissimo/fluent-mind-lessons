function finishParty(a, {atRole = false} = {}) {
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
 a.click('[data-party-action="surprise"]');if(atRole)return;a.click('[data-party-role="brave"]');a.click('[data-party-scenario="noise"]');
 a.click('[data-party-action="confirm-role"]');
}
module.exports={finishParty};
