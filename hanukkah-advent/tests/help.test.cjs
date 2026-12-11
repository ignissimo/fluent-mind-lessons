const{test}=require('node:test');const assert=require('node:assert/strict');const{JSDOM}=require('jsdom');const fs=require('node:fs');const path=require('node:path');
test('Russian/Hebrew hints keep English source and display Hebrew in its own RTL container',t=>{
 const dom=new JSDOM('<button id="translation-button">RU / HE</button><section id="activity"><div id="module-root"><blockquote>I’m scared. Can you help?</blockquote><button id="keep">Open it.</button></div></section><dialog id="help-dialog"><button id="help-close">Close</button><button data-help-lang="ru">Русский</button><button data-help-lang="he">עברית</button><div id="help-content"></div></dialog>',{url:'http://localhost',runScripts:'outside-only'});t.after(()=>dom.window.close());const w=dom.window;w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;};
 for(const file of ['help-data','translation-help'])w.eval(fs.readFileSync(path.join(__dirname,'../src',file+'.js'),'utf8'));
 w.document.querySelector('#translation-button').click();assert.match(w.document.querySelector('#help-content').textContent,/Мне страшно/);
 w.document.querySelector('[data-help-lang="he"]').click();assert.equal(w.document.querySelector('.help-translation').dir,'rtl');assert.match(w.document.querySelector('.help-translation').textContent,/עזרה/);
 assert.equal(w.document.querySelector('#keep').textContent,'Open it.');w.document.querySelector('#help-close').click();w.document.querySelector('blockquote').click();assert.equal(w.document.querySelector('#help-dialog').open,true);assert.equal(w.document.documentElement.dir,'');
 assert.equal(w.HanukkahHelp.translate('I’m scared. Can you help?','ru'),'Мне страшно. Поможешь?');
});
