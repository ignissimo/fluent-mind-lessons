(function(root){
 'use strict';
 const tr=(en,ru,he)=>({en,ru,he});
 const normal=[
 ['A fish can swim.','Рыба умеет плавать.','דג יכול לשחות.'],
 ['We sleep in a bed.','Мы спим в кровати.','אנחנו ישנים במיטה.'],
 ['A bird has wings.','У птицы есть крылья.','לציפור יש כנפיים.'],
 ['The girl reads a book.','Девочка читает книгу.','הילדה קוראת ספר.'],
 ['We wear shoes on our feet.','Мы носим обувь на ногах.','אנחנו נועלים נעליים על הרגליים.'],
 ['The boy drinks water.','Мальчик пьёт воду.','הילד שותה מים.'],
 ['A cat has a tail.','У кошки есть хвост.','לחתול יש זנב.'],
 ['The dog eats food.','Собака ест еду.','הכלב אוכל אוכל.'],
 ['We sit on chairs.','Мы сидим на стульях.','אנחנו יושבים על כיסאות.'],
 ['The teacher writes on the board.','Учитель пишет на доске.','המורה כותב על הלוח.'],
 ['We wash our hands with water.','Мы моем руки водой.','אנחנו שוטפים ידיים במים.'],
 ['The girl wears a hat.','Девочка носит шляпу.','הילדה חובשת כובע.'],
 ['An apple is a fruit.','Яблоко — это фрукт.','תפוח הוא פרי.'],
 ['We eat soup with a spoon.','Мы едим суп ложкой.','אנחנו אוכלים מרק בכף.'],
 ['A bus has wheels.','У автобуса есть колёса.','לאוטובוס יש גלגלים.']
 ];
 // sentence, translations, replaced token, three choices (correct first), corrected sentence.
 const silly=[
 [tr('A cat drives a bus.','Кот водит автобус.','חתול נוהג באוטובוס.'),'A cat',[tr('A driver','Водитель','נהג'),tr('A fish','Рыба','דג'),tr('A banana','Банан','בננה')],tr('A driver drives a bus.','Водитель водит автобус.','נהג נוהג באוטובוס.')],
 [tr('A banana can talk.','Банан умеет говорить.','בננה יכולה לדבר.'),'A banana',[tr('A teacher','Учитель','מורה'),tr('A chair','Стул','כיסא'),tr('A shoe','Ботинок','נעל')],tr('A teacher can talk.','Учитель умеет говорить.','מורה יכול לדבר.')],
 [tr('The boy drinks a chair.','Мальчик пьёт стул.','הילד שותה כיסא.'),'a chair',[tr('milk','молоко','חלב'),tr('a shoe','ботинок','נעל'),tr('a book','книгу','ספר')],tr('The boy drinks milk.','Мальчик пьёт молоко.','הילד שותה חלב.')],
 [tr('The girl eats water.','Девочка ест воду.','הילדה אוכלת מים.'),'eats',[tr('drinks','пьёт','שותה'),tr('reads','читает','קוראת'),tr('wears','носит','לובשת')],tr('The girl drinks water.','Девочка пьёт воду.','הילדה שותה מים.')],
 [tr('The dog reads a bone.','Собака читает косточку.','הכלב קורא עצם.'),'reads',[tr('eats','ест','אוכל'),tr('drives','водит','נוהג'),tr('writes','пишет','כותב')],tr('The dog eats a bone.','Собака ест косточку.','הכלב אוכל עצם.')],
 [tr('We wear hats on our feet.','Мы носим шляпы на ногах.','אנחנו חובשים כובעים על הרגליים.'),'hats',[tr('shoes','обувь','נעליים'),tr('books','книги','ספרים'),tr('apples','яблоки','תפוחים')],tr('We wear shoes on our feet.','Мы носим обувь на ногах.','אנחנו נועלים נעליים על הרגליים.')],
 [tr('A fish rides a bike.','Рыба катается на велосипеде.','דג רוכב על אופניים.'),'A fish',[tr('A boy','Мальчик','ילד'),tr('A sandwich','Бутерброд','כריך'),tr('A pencil','Карандаш','עיפרון')],tr('A boy rides a bike.','Мальчик катается на велосипеде.','ילד רוכב על אופניים.')],
 [tr('We eat soup with a shoe.','Мы едим суп ботинком.','אנחנו אוכלים מרק בנעל.'),'a shoe',[tr('a spoon','ложкой','כף'),tr('a hat','шляпой','כובע'),tr('a sock','носком','גרב')],tr('We eat soup with a spoon.','Мы едим суп ложкой.','אנחנו אוכלים מרק בכף.')],
 [tr('The boy writes with a banana.','Мальчик пишет бананом.','הילד כותב בבננה.'),'a banana',[tr('a pencil','карандашом','עיפרון'),tr('a sock','носком','גרב'),tr('a bus','автобусом','אוטובוס')],tr('The boy writes with a pencil.','Мальчик пишет карандашом.','הילד כותב בעיפרון.')],
 [tr('A shoe can sing.','Ботинок умеет петь.','נעל יכולה לשיר.'),'A shoe',[tr('A girl','Девочка','ילדה'),tr('A table','Стол','שולחן'),tr('A spoon','Ложка','כף')],tr('A girl can sing.','Девочка умеет петь.','ילדה יכולה לשיר.')],
 [tr('We drink books.','Мы пьём книги.','אנחנו שותים ספרים.'),'drink',[tr('read','читаем','קוראים'),tr('wear','носим','לובשים'),tr('drive','водим','נוהגים')],tr('We read books.','Мы читаем книги.','אנחנו קוראים ספרים.')],
 [tr('A bus has ears.','У автобуса есть уши.','לאוטובוס יש אוזניים.'),'ears',[tr('wheels','колёса','גלגלים'),tr('hands','руки','ידיים'),tr('feet','ступни','כפות רגליים')],tr('A bus has wheels.','У автобуса есть колёса.','לאוטובוס יש גלגלים.')],
 [tr('We wash our hands with cake.','Мы моем руки тортом.','אנחנו שוטפים ידיים בעוגה.'),'cake',[tr('water','водой','מים'),tr('bread','хлебом','לחם'),tr('rice','рисом','אורז')],tr('We wash our hands with water.','Мы моем руки водой.','אנחנו שוטפים ידיים במים.')],
 [tr('A banana is an animal.','Банан — это животное.','בננה היא חיה.'),'an animal',[tr('a fruit','фрукт','פרי'),tr('a car','машина','מכונית'),tr('a house','дом','בית')],tr('A banana is a fruit.','Банан — это фрукт.','בננה היא פרי.')],
 [tr('The teacher eats the board.','Учитель ест доску.','המורה אוכל את הלוח.'),'eats',[tr('cleans','чистит','מנקה'),tr('drinks','пьёт','שותה'),tr('wears','носит','לובש')],tr('The teacher cleans the board.','Учитель чистит доску.','המורה מנקה את הלוח.')]
 ];
 const art=(sheet,index)=>({src:`assets/detective/${sheet}-cases.png`,index});
 const allCards=normal.map((v,i)=>({id:`normal-${i+1}`,type:'normal',sentence:tr(...v),image:art('normal',i),audio:null})).concat(silly.map(([sentence,replace,options,correctSentence],i)=>({id:`silly-${i+1}`,type:'silly',sentence,correction:{replace,options:options.map((o,j)=>({...o,correct:j===0})),correctSentence},image:art('silly',i),correctedImage:art('corrected',i),audio:null})));
 const caseIds=['normal-1','normal-4','normal-6','normal-13','normal-15','silly-1','silly-3','silly-7','silly-8','silly-10'];
 const cards=allCards.filter(c=>caseIds.includes(c.id));
 cards.filter(c=>c.type==='silly').forEach((card,row)=>card.correction.options.forEach((option,j)=>{
  option.image=j===0?card.correctedImage:{src:'assets/detective/option-cases.png',index:row*2+j-1,columns:2,rows:5};
 }));
 const ui={
 title:tr('Nonsense Detective','Детектив нелепиц','בלש השטויות'),intro:tr('Read the sentence. Is it OK or silly?','Прочитай предложение. Оно нормальное или нелепое?','קראו את המשפט. הוא הגיוני או מצחיק?'),
 start:tr('Start','Начать','התחילו'),continue:tr('Continue','Продолжить','המשיכו'),again:tr('Play again','Играть снова','שחקו שוב'),translate:tr('Translate','Перевести','תרגום'),hide:tr('Hide translation','Скрыть перевод','הסתרת תרגום'),
 ok:tr('OK!','Нормально!','הגיוני!'),silly:tr('Silly!','Нелепица!','לא הגיוני!'),yes:tr('Yes! This makes sense.','Да! Всё логично.','כן! זה הגיוני.'),retryNormal:tr('Look again. Is it really silly?','Посмотри ещё раз. Это правда нелепо?','הסתכלו שוב. זה באמת לא הגיוני?'),retrySilly:tr('Look again. Does it make sense?','Посмотри ещё раз. Это логично?','הסתכלו שוב. זה הגיוני?'),
 confirmChoice:tr('This one makes sense!','Этот вариант имеет смысл!','המשפט הזה הגיוני!'),preview:tr('Try the words. Read each funny sentence. Then choose one that makes sense.','Попробуй слова. Прочитай смешные фразы. Затем выбери осмысленную.','נסו את המילים. קראו כל משפט מצחיק. ואז בחרו משפט הגיוני.'),stillSilly:tr('Still silly! Try another one.','Всё ещё нелепица! Попробуй другой вариант.','עדיין מצחיק! נסו משפט אחר.'),fix:tr('Fix it!','Исправь!','תקנו!'),retry:tr('Try another word.','Попробуй другое слово.','נסו מילה אחרת.'),read:tr('Read aloud ✓','Прочитано вслух ✓','קראנו בקול ✓'),next:tr('Next case','Следующее дело','המקרה הבא'),
 creative:tr('Make Your Own Nonsense','Придумай свою нелепицу','המציאו שטות משלכם'),make:tr('Make a silly sentence!','Придумай нелепое предложение!','המציאו משפט מצחיק!'),who:tr('Who?','Кто?','מי?'),verb:tr('Does what?','Что делает?','מה עושה?'),what:tr('What?','Что?','מה?'),
 new:tr('New sentence','Новое предложение','משפט חדש'),like:tr('I like this one!','Мне нравится!','זה מוצא חן בעיניי!'),created:tr('Nonsense created ✓','Нелепица придумана ✓','המצאנו שטות ✓'),reward:tr('NONSENSE DETECTIVE','ДЕТЕКТИВ НЕЛЕПИЦ','בלש השטויות'),done:tr('You found and fixed silly sentences!','Ты нашёл и исправил нелепые предложения!','מצאתם ותיקנתם משפטים מצחיקים!'),light:tr('Light the candle','Зажечь свечу','הדליקו את הנר'),teacher:tr('Teacher: listen, then confirm.','Учитель: послушайте и подтвердите.','למורה: הקשיבו ואז אשרו.'),save:tr('Saving is unavailable. Keep this page open.','Не удаётся сохранить. Не закрывайте страницу.','אי אפשר לשמור. השאירו את הדף פתוח.')
 };
 const words=[
 [tr('the cat','кот','החתול'),tr('the robot','робот','הרובוט'),tr('the teacher','учитель','המורה'),tr('the banana','банан','הבננה')],
 [tr('eats','ест','אוכל'),tr('wears','носит','לובש'),tr('drives','водит','נוהג'),tr('reads','читает','קורא')],
 [tr('a bus','автобус','אוטובוס'),tr('a hat','шляпу','כובע'),tr('a book','книгу','ספר'),tr('an apple','яблоко','תפוח')]
 ];
 root.HanukkahDetectiveA1Data={cards,ui,words,tr};
})(globalThis);
