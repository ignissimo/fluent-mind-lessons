function finishDetectiveA1(a){
 const q=s=>a.$?a.$(s):a.root.querySelector(s);
 a.click(q('[data-nd="continue"]')?'[data-nd="continue"]':q('[data-nd="again"]')?'[data-nd="again"]':'[data-nd="start"]');
 for(let i=0;i<10;i++){
  a.click('[data-nd="ok"]');
  if(q('[data-nd="silly"]'))a.click('[data-nd="silly"]');
  if(q('[data-choice]')){for(let j=0;j<3&&q('[data-choice]');j++)a.click(`[data-choice="${j}"]`);a.click('[data-nd="read"]');}
  a.click('[data-nd="next"]');
 }
 for(let i=0;i<3;i++)a.click(`[data-word-group="${i}"][data-word="0"]`);
 a.click('[data-nd="like"]');a.click('[data-nd="created"]');
}
module.exports={finishDetectiveA1};
