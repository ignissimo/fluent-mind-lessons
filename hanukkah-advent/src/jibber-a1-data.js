(function(root){
 'use strict';const tr=(en,ru,he)=>({en,ru,he});
 const words={};
 const rows=[
 ['ice cream','мороженое','גלידה'],['scream','крик','צעקה'],['eye','глаз','עין'],
 ['sandwich','сэндвич','כריך'],['sand','песок','חול'],['witch','ведьма','מכשפה'],
 ['keyboard','клавиатура','מקלדת'],['key','ключ','מפתח'],['board','доска','לוח'],
 ['Sunday','воскресенье','יום ראשון'],['sun','солнце','שמש'],['day','день','יום'],
 ['forest','лес','יער'],['four','четыре','ארבע'],['rest','отдых','מנוחה'],
 ['cereal','хлопья для завтрака','דגני בוקר'],['sea','море','ים'],['rice','рис','אורז'],
 ['nightmare','страшный сон','סיוט'],['night','ночь','לילה'],['moon','луна','ירח'],
 ['because','потому что','כי'],['bee','пчела','דבורה'],['bird','птица','ציפור'],
 ['nobody','никто','אף אחד'],['body','тело','גוף'],['nose','нос','אף'],
 ['together','вместе','ביחד'],['tiger','тигр','טיגריס'],['three','три','שלוש'],
 ['butterfly','бабочка','פרפר'],['butter','сливочное масло','חמאה'],['fly','муха','זבוב'],
 ['rainbow','радуга','קשת בענן'],['rain','дождь','גשם'],['boat','лодка','סירה'],
 ['football','футбол','כדורגל'],['foot','ступня','כף רגל'],['ball','мяч','כדור'],
 ['basketball','баскетбол','כדורסל'],['basket','корзина','סל'],
 ['pancake','блинчик','פנקייק'],['pan','сковорода','מחבת'],['cake','торт','עוגה'],
 ['cupcake','кекс','קאפקייק'],['cup','чашка','כוס'],
 ['snowman','снеговик','איש שלג'],['snow','снег','שלג'],['man','мужчина','גבר'],
 ['bedroom','спальня','חדר שינה'],['bed','кровать','מיטה'],['room','комната','חדר'],
 ['bathroom','ванная комната','חדר אמבטיה'],['bath','ванна','אמבטיה'],
 ['toothbrush','зубная щётка','מברשת שיניים'],['tooth','зуб','שן'],['brush','щётка','מברשת'],
 ['seaside','морское побережье','חוף הים'],['side','сторона','צד'],
 ['weekend','выходные','סוף שבוע'],['week','неделя','שבוע'],['end','конец','סוף'],
 ['sunflower','подсолнух','חמנייה'],['flower','цветок','פרח'],
 ['schoolbag','школьный рюкзак','ילקוט'],['school','школа','בית ספר'],['bag','сумка','תיק']
 ];for(const r of rows)words[r[0]]=tr(...r);
 // The first ten are the author's sound riddles; compound-word splits offer an easier A1 contrast.
 // Spoken chunk stress/vowel length can differ from the target. Record each slow/fast/word version independently.
 const bank=[
 ['ice-cream',['eye','scream'],'ice cream','scream','eye'],
 ['sandwich',['sand','witch'],'sandwich','sand','witch'],
 ['keyboard',['key','bored'],'keyboard','key','board'],
 ['sunday',['sun','day'],'Sunday','sun','day'],
 ['forest',['four','rest'],'forest','four','rest'],
 ['cereal',['sea','real'],'cereal','sea','rice'],
 ['nightmare',['night','mayor'],'nightmare','night','moon'],
 ['because',['bee','cause'],'because','bee','bird'],
 ['nobody',['no','body'],'nobody','body','nose'],
 ['together',['to','get','her'],'together','tiger','three'],
 ['butterfly',['butter','fly'],'butterfly','butter','fly'],
 ['rainbow',['rain','bow'],'rainbow','rain','boat'],
 ['football',['foot','ball'],'football','foot','ball'],
 ['basketball',['basket','ball'],'basketball','basket','ball'],
 ['pancake',['pan','cake'],'pancake','pan','cake'],
 ['cupcake',['cup','cake'],'cupcake','cup','cake'],
 ['snowman',['snow','man'],'snowman','snow','man'],
 ['bedroom',['bed','room'],'bedroom','bed','room'],
 ['bathroom',['bath','room'],'bathroom','bath','room'],
 ['toothbrush',['tooth','brush'],'toothbrush','tooth','brush'],
 ['seaside',['sea','side'],'seaside','sea','side'],
 ['weekend',['weak','end'],'weekend','week','end'],
 ['sunflower',['sun','flour'],'sunflower','sun','flower'],
 ['schoolbag',['school','bag'],'schoolbag','school','bag']
 ];
 const cards=bank.map(([id,chunks,answer,...choices])=>({id,chunks,answer:words[answer],options:[answer,...choices].map(w=>words[w]),audioSlow:null,audioFast:null,audioWord:null,image:null}));
 const ui={
 intro:tr('Read the funny parts. Say them faster. Find the real word!','Прочитай смешные части. Скажи быстрее. Найди настоящее слово!','קראו את החלקים המצחיקים. אמרו אותם מהר יותר. מצאו את המילה האמיתית!'),
 start:tr('Start','Начать','התחילו'),continue:tr('Continue','Продолжить','המשיכו'),again:tr('Play again','Играть снова','שחקו שוב'),
 slow:tr('Read the parts slowly.','Прочитай части медленно.','קראו את החלקים לאט.'),fast:tr('Say the parts faster!','Скажи части быстрее!','אמרו את החלקים מהר יותר!'),faster:tr('Faster!','Быстрее!','מהר יותר!'),resetSpeed:tr('Slow again','Снова медленно','שוב לאט'),choose:tr('What word can you hear?','Какое слово ты слышишь?','איזו מילה אתם שומעים?'),
 repeat:tr('Say the real word again.','Произнеси настоящее слово ещё раз.','אמרו שוב את המילה האמיתית.'),said:tr('Teacher: we said it ✓','Учитель: произнесли ✓','למורה: אמרנו בקול ✓'),next:tr('Next card','Следующая карточка','הכרטיס הבא'),help:tr('Show the word','Показать слово','הציגו את המילה'),together:tr('Let’s say it together.','Давай произнесём вместе.','בואו נאמר את זה ביחד.'),
 audioSlow:tr('Listen slowly','Послушать медленно','האזינו לאט'),audioFast:tr('Listen faster','Послушать быстрее','האזינו מהר יותר'),audioWord:tr('Listen to the word','Послушать слово','האזינו למילה'),audioError:tr('This recording is not available. Say it together.','Запись недоступна. Произнесите вместе.','ההקלטה אינה זמינה. אמרו ביחד.'),
 create:tr('Make your own Jibber-Jabber!','Собери свою белиберду!','הרכיבו ג׳יבר־ג׳אבר משלכם!'),goal:tr('Choose a real word.','Выбери настоящее слово.','בחרו מילה אמיתית.'),build:tr('Choose the funny parts in order.','Выбери смешные части по порядку.','בחרו את החלקים המצחיקים לפי הסדר.'),yourParts:tr('Your parts','Твои части','החלקים שלכם'),undo:tr('Undo','Отменить последний выбор','בטלו את הבחירה האחרונה'),clear:tr('Start again','Начать сборку заново','התחילו להרכיב מחדש'),model:tr('Show the parts','Показать части','הציגו את החלקים'),try:tr('Try the parts again.','Попробуй собрать части ещё раз.','נסו להרכיב את החלקים שוב.'),created:tr('Teacher: Jibber-Jabber said ✓','Учитель: белиберда произнесена ✓','למורה: אמרנו ג׳יבר־ג׳אבר ✓'),
 reward:tr('SOUND DETECTIVE','ЗВУКОВОЙ ДЕТЕКТИВ','בלשי הצלילים'),done:tr('You found the words. You made your own Jibber-Jabber!','Ты нашёл слова и собрал свою белиберду!','מצאתם את המילים והרכבתם ג׳יבר־ג׳אבר משלכם!'),light:tr('Light the fifth candle','Зажечь пятую свечу','הדליקו את הנר החמישי'),translate:tr('Translate','Перевести','תרגום'),hide:tr('Hide translation','Скрыть перевод','הסתרת תרגום'),save:tr('Saving is unavailable. Keep this page open.','Не удаётся сохранить. Не закрывайте страницу.','אי אפשר לשמור. השאירו את הדף פתוח.')
 };
 root.HanukkahJibberA1Data={cards,ui,tr,creativeIds:['ice-cream','sandwich','together']};
})(globalThis);
