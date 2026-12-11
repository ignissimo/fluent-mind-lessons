function finishLight(a){
 a.click('[data-light-action="start"]');a.click('[data-light-action="ready"]');
 for(const id of ['book','cup']){a.click(`[data-room-object="${id}"]`);a.click('[data-light-action="confirm"]');}
}
module.exports={finishLight};
