(function () {
  'use strict';
  const CURRENT='quiet-city-ch1-v1', BOOK='quieterra-student-saves-v1', PRACTICE='quieterra-map-practice-v1';
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))||fallback}catch(error){return fallback}};
  const initialBook=read(BOOK,{activeId:null,profiles:[]}), initialCurrent=read(CURRENT,null);
  const boundId=initialBook.activeId;
  const initialProfile=(initialBook.profiles||[]).find(profile=>profile.id===boundId);
  const profileRoute=!!initialProfile&&initialProfile.state.scene==='welcome';
  const legacyRoute=!boundId&&!!initialCurrent&&initialCurrent.scene==='welcome';
  const activeRoute=profileRoute||legacyRoute;
  const initialGame=profileRoute?initialProfile.state:initialCurrent;
  const studentName=profileRoute?initialProfile.name:legacyRoute?(initialCurrent.heroName||'Your traveller'):null;
  document.getElementById('map-student').textContent=studentName?'Walking with '+studentName:'Quieterra · Practice map';
  function status(text){document.getElementById('map-save-status').textContent=text}
  function writePosition(position) {
    try {
      const book=read(BOOK,{activeId:null,profiles:[]});
      if(profileRoute){
        const profile=(book.profiles||[]).find(item=>item.id===boundId);
        if(!profile||profile.state.scene!=='welcome'){status('Practice route — your story progress has been kept.');return}
        profile.state.navigation=position;profile.updated=new Date().toISOString();
        localStorage.setItem(BOOK,JSON.stringify(book));
        const current=read(CURRENT,null);
        if(book.activeId===boundId&&current&&current.scene==='welcome'&&current.heroName===profile.name){current.navigation=position;localStorage.setItem(CURRENT,JSON.stringify(current))}
        status('Position saved for '+profile.name+' on this device.');return;
      }
      const current=read(CURRENT,null);
      if(legacyRoute&&!book.activeId&&current&&current.scene==='welcome'&&current.heroName===initialCurrent.heroName){current.navigation=position;localStorage.setItem(CURRENT,JSON.stringify(current));status('Position saved in your current adventure.');return}
      localStorage.setItem(PRACTICE,JSON.stringify(position));
      status('Practice route saved separately; your story progress has not changed.');
    } catch(error) {status('You can play, but this browser could not save the position.');}
  }
  const saved=activeRoute?initialGame.navigation:read(PRACTICE,null);
  status(activeRoute?'Moves here are saved in your current adventure.':'Practice map — your story progress will not be changed.');
  document.getElementById('map-arrived').hidden=!QuieterraNavigation.isAtSchool(saved);
  QuieterraNavigation.mount(document.getElementById('map-game'),saved,next=>{
    writePosition(next);
    document.getElementById('map-arrived').hidden=!QuieterraNavigation.isAtSchool(next);
  });
})();
