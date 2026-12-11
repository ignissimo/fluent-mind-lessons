function finishJibber(a){
 a.click('[data-jj-action="start"]');
 a.click('[data-jj-option="ICE CREAM"]');a.click('[data-jj-action="next"]');
 for(let i=0;i<2;i++){a.click('[data-jj-action="confirm-test"]');a.click('[data-jj-action="next"]');}
 a.click('[data-jj-action="created"]');a.click('[data-jj-action="teacher-yes"]');
}
module.exports={finishJibber};
