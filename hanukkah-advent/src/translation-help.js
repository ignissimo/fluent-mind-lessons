(function(root){
 'use strict';
 const normalize=text=>String(text).replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
 const entries=new Map((root.HanukkahHelpData||[]).map(([en,ru,he])=>[normalize(en).toLowerCase(),{en,ru,he}]));
 function translate(text,lang){
  const key=normalize(text);const direct=entries.get(key.toLowerCase());if(direct)return direct[lang];
  const caseMatch=key.match(/^Case (\d+) of (\d+)$/);if(caseMatch)return lang==='he'?`מקרה ${caseMatch[1]} מתוך ${caseMatch[2]}`:`Дело ${caseMatch[1]} из ${caseMatch[2]}`;
  let match=key.match(/^(\d+) of (\d+) (jobs done|candles lit|changes described)$/);
  if(match)return lang==='he'?`${{ 'jobs done':'משימות שהושלמו','candles lit':'נרות דולקים','changes described':'שינויים שתוארו'}[match[3]]}: ${match[1]} מתוך ${match[2]}`:`${{'jobs done':'Готово дел','candles lit':'Зажжено свечей','changes described':'Описано изменений'}[match[3]]}: ${match[1]} из ${match[2]}`;
  match=key.match(/^A (blue|yellow|pink) present\. It's for you!$/);
  if(match)return lang==='he'?`המתנה ${ {blue:'הכחולה',yellow:'הצהובה',pink:'הוורודה'}[match[1]] } בשבילך!`:`${{blue:'Синий',yellow:'Жёлтый',pink:'Розовый'}[match[1]]} подарок. Это тебе!`;
  if(key.startsWith('Here it is! ')){const place=key.slice(12).replace(/\.$/,'');const hint=translate(place,lang);if(hint)return(lang==='he'?'הנה המתנה! ':'Вот он! ')+hint;}
  return null;
 }
 let lang='ru',sources=[],trigger=null;
 const nd=root.HanukkahDetectiveA1Data;
 if(nd){for(const item of [...Object.values(nd.ui),...nd.words.flat(),...nd.cards.flatMap(c=>[c.sentence,...(c.correction?[c.correction.correctSentence,...c.correction.options]:[])])])entries.set(normalize(item.en).toLowerCase(),item);}
 const mg=root.HanukkahMysteryA1Data;
 if(mg){for(const item of [...Object.values(mg.ui),...mg.questions,...mg.groups,...mg.characters.flatMap(c=>c.facts)])entries.set(normalize(item.en).toLowerCase(),item);}
 const ml=root.HanukkahLightA1Data;
 if(ml){for(const item of [...Object.values(ml.ui),...ml.rooms.flatMap(r=>[r.name,...r.objects.flatMap(o=>[o.label,...o.lines])])])entries.set(normalize(item.en).toLowerCase(),item);}
 const ja=root.HanukkahJibberA1Data;
 if(ja){for(const item of [...Object.values(ja.ui),...ja.cards.flatMap(c=>[c.answer,...c.options])])entries.set(normalize(item.en).toLowerCase(),item);}
 const wt=root.HanukkahWordThiefData;
 if(wt){for(const item of [...Object.values(wt.ui),...wt.support,...wt.cards.flatMap(c=>[c.word,...c.banned])])entries.set(normalize(item.en).toLowerCase(),item);}
 const bs=root.HanukkahBrokenStoryData;
 if(bs){for(const item of [...Object.values(bs.ui),...Object.values(bs.categories),...bs.support,...bs.connectors.map(c=>c.word),...bs.endings.map(c=>c.word),...Object.values(bs.banks).flat().map(c=>c.word)])entries.set(normalize(item.en).toLowerCase(),item);}
 const mu=root.HanukkahMuseumData;
 if(mu){for(const item of [...Object.values(mu.ui),...Object.values(mu.properties).flat().map(p=>p.label),...mu.parts.map(p=>p.label),...mu.functions.map(f=>f.line),...mu.problems.map(p=>p.line)])entries.set(normalize(item.en).toLowerCase(),item);}
 root.HanukkahHelp={translate,language:()=>lang};
 const dialog=document.querySelector('#help-dialog');if(!dialog)return;
 try{const saved=localStorage.getItem('fluentmind:hanukkah-advent:help-language');if(['ru','he'].includes(saved))lang=saved;}catch{}
 function currentTexts(){
  const screen=document.querySelector('dialog[open]:not(#help-dialog)')||document.querySelector('#activity:not([hidden]) #module-root')||document.querySelector('#hub:not([hidden])')||document.querySelector('#welcome');
  if(!screen)return[];
  return [...new Set([...screen.querySelectorAll('h1,h2,h3,p,blockquote,button,figcaption,label,li,summary')].filter(el=>!el.closest('[hidden]')).map(el=>normalize(el.textContent)).filter(Boolean))];
 }
 function draw(){
  const content=document.querySelector('#help-content');content.replaceChildren();const seen=new Set();
  const add=(english,hint)=>{if(!hint||seen.has(english.toLowerCase()))return;seen.add(english.toLowerCase());const row=document.createElement('div');row.className='help-row';const source=document.createElement('bdi');source.lang='en';source.dir='ltr';source.textContent=english;const translation=document.createElement('p');translation.className='help-translation';translation.lang=lang;translation.dir=lang==='he'?'rtl':'ltr';translation.textContent=hint;row.append(source,translation);content.append(row);};
  for(const source of sources)add(source,translate(source,lang));
  const words=new Set(sources.join(' ').match(/[a-z]+(?:['’][a-z]+)?/gi)||[]);
  for(const word of words){const entry=entries.get(normalize(word).toLowerCase());if(entry)add(entry.en,entry[lang]);}
  if(!content.children.length){const p=document.createElement('p');p.textContent=lang==='he'?'בחרו מילה או משפט במשחק כדי לקבל עזרה.':'Выбери слово или фразу в игре, чтобы открыть подсказку.';p.dir=lang==='he'?'rtl':'ltr';content.append(p);}
  document.querySelectorAll('[data-help-lang]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.helpLang===lang)));
 }
 function open(text){sources=text?[text]:currentTexts();trigger=document.activeElement;draw();if(!dialog.open)dialog.showModal();}
 document.querySelector('#translation-button')?.addEventListener('click',()=>open());
 document.querySelectorAll('[data-help-lang]').forEach(button=>button.addEventListener('click',()=>{lang=button.dataset.helpLang;try{localStorage.setItem('fluentmind:hanukkah-advent:help-language',lang);}catch{}draw();document.dispatchEvent(new Event('help-language-change'));button.focus();}));
 document.querySelector('#help-close')?.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{if(trigger?.isConnected)trigger.focus();});
 document.addEventListener('click',event=>{
  if(event.target.closest('button,a,input,textarea,select,summary,label,dialog'))return;
  const text=event.target.closest('#module-root p,#module-root h2,#module-root h3,#module-root blockquote,#module-root figcaption');
  if(text){const source=normalize(text.textContent);if(/[a-z]/i.test(source))open(source);}
 });
})(globalThis);
