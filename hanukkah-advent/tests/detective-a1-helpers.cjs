function finishDetectiveA1(a){
 const q=s=>a.$?a.$(s):a.root.querySelector(s);
 a.click(q('[data-nd="continue"]')?'[data-nd="continue"]':q('[data-nd="again"]')?'[data-nd="again"]':'[data-nd="start"]');
 for(let i=0;i<5;i++){
  a.click('[data-nd="ok"]');
  if(q('[data-nd="silly"]'))a.click('[data-nd="silly"]');
  if(q('[data-choice]')){a.click('[data-choice="0"]');a.click('[data-nd="confirm-choice"]');a.click('[data-nd="read"]');}
  a.click('[data-nd="next"]');
 }
 for(let i=0;i<3;i++)a.click(`[data-word-group="${i}"][data-word="0"]`);
 a.click('[data-nd="like"]');a.click('[data-nd="created"]');
}
module.exports={finishDetectiveA1};
