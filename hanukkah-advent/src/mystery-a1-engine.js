(function(root){
 'use strict';
 const data=root.HanukkahMysteryA1Data;
 function normalize(value){return String(value).toLowerCase().replace(/[?.,!]/g,'').replace(/[’']/g,"'").replace(/\s+/g,' ').trim();}
 function canonical(value){return normalize(value).replace(/\b(this character|the character|character|he|she|it)\b/g,'x').replace(/\b(a|an|the)\b/g,'').replace(/\s+/g,' ').trim();}
 const forms=new Map();
 const aliases={
 real:['is x real','is x real person'],person:['is x person','is x human'],man:['is x man','is x male','is x boy'],woman:['is x woman','is x female','is x girl'],animal:['is x animal'],
 fromGame:['is x from game','is x game character','is x in game'],fromFilm:['is x from film','is x from movie','is x in film','is x in movie'],fromAnimatedFilm:['is x from animated film','is x from animated movie','is x from cartoon'],fromInternet:['is x from internet','is x from online'],fromMinecraft:['is x from minecraft','is x in minecraft'],
 singer:['is x singer'],footballPlayer:['is x football player','is x soccer player','is x footballer'],youtuber:['is x youtuber','is x blogger','is x video maker','is x vlogger'],superhero:['is x superhero','is x super hero'],
 makesVideos:['does x make videos','does x make video','does x create videos','does x film videos'],buildsThings:['does x build things','does x build','can x build things'],sings:['can x sing','does x sing'],playsFootball:['can x play football','can x play soccer','does x play football','does x play soccer'],yellow:['is x yellow'],blue:['is x blue'],wearsRed:['does x wear red','is x wearing red'],wearsMask:['does x wear mask','has x got mask','is x wearing mask'],hasMoustache:['has x got moustache','has x got mustache','does x have moustache','does x have mustache'],runsFast:['can x run very fast','can x run fast','does x run very fast'],climbsWalls:['can x climb walls','does x climb walls'],usesMagic:['can x use magic','does x use magic','has x got magic']
 };
 for(const q of data.questions){forms.set(canonical(q.en),q);for(const form of aliases[q.id]||[])forms.set(form,q);}
 const parse=value=>forms.get(canonical(value))||null;
 function suggest(value,used=[]){
  const text=canonical(value);if(!text)return[];const exact=parse(value);if(exact&&!used.includes(exact.id))return[exact];
  const words=new Set(text.split(' ').filter(w=>!['x','is','does','can','has','got','from'].includes(w)));
  return data.questions.filter(q=>!used.includes(q.id)).map(q=>{const target=canonical(q.en);return{q,score:[...words].reduce((sum,w)=>sum+(target.includes(w)?1:0),0)};}).filter(v=>v.score>0).sort((a,b)=>b.score-a.score).slice(0,3).map(v=>v.q);
 }
 function recommendations(journal){
  const used=journal.map(row=>row.id),candidates=data.characters.filter(c=>journal.every(row=>c.properties[data.questions.find(q=>q.id===row.id).property]===row.answer));
  return data.questions.filter(q=>!used.includes(q.id)).map(q=>{const yes=candidates.filter(c=>c.properties[q.property]).length;return{q,score:Math.min(yes,candidates.length-yes)};}).sort((a,b)=>b.score-a.score||a.q.group-b.q.group).slice(0,3).map(v=>v.q);
 }
 function choose(previous=[]){const pool=data.characters.filter(c=>!previous.includes(c.id));const available=pool.length>=2?pool:[...data.characters];const a=[...available];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,2).map(c=>c.id);}
 root.HanukkahMysteryA1Engine={normalize,parse,suggest,recommendations,choose};
})(globalThis);
