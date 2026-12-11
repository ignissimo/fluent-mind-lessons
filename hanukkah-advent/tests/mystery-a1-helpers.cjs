function finishMystery(a){
 const data=a.w.HanukkahMysteryA1Data;
 a.click(a.$('[data-mg="continue"]')?'[data-mg="continue"]':a.$('[data-mg="again"]')?'[data-mg="again"]':'[data-mg="start"]');
 for(let round=0;round<2;round++){
  let candidates=[...data.characters];
  for(const q of data.questions){
   const input=a.$('#mg-question');input.value=q.en;input.dispatchEvent(new a.w.Event('input',{bubbles:true}));
   a.click('[data-mg="prepare"]');a.click('[data-mg="ask"]');
   const yes=a.$('.mg-answer strong').textContent==='YES';candidates=candidates.filter(c=>c.properties[q.property]===yes);
   if(candidates.length===1)break;
  }
  if(candidates.length!==1)throw new Error('Guests must be distinguishable by public answers');
  a.click('[data-mg="guess"]');a.click(`[data-guess="${candidates[0].id}"]`);a.click('[data-mg="check"]');a.click(round===0?'[data-mg="round2"]':'[data-mg="reward"]');
 }
}
module.exports={finishMystery};
