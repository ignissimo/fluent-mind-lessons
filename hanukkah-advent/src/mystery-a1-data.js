(function(root){
 'use strict';
 const tr=(en,ru,he)=>({en,ru,he});
 const rows=[
 ['real',0,'Is this character real?','Этот персонаж настоящий?','האם הדמות הזאת אמיתית?'],
 ['person',0,'Is this character a person?','Это человек?','האם הדמות הזאת היא אדם?'],
 ['man',0,'Is it a man?','Это мужчина?','האם זה גבר?'],
 ['woman',0,'Is it a woman?','Это женщина?','האם זאת אישה?'],
 ['animal',0,'Is it an animal?','Это животное?','האם זאת חיה?'],
 ['fromGame',1,'Is this character from a game?','Этот персонаж из игры?','האם הדמות הזאת ממשחק?'],
 ['fromFilm',1,'Is this character from a film?','Этот персонаж из фильма?','האם הדמות הזאת מסרט?'],
 ['fromAnimatedFilm',1,'Is this character from an animated film?','Этот персонаж из мультфильма?','האם הדמות הזאת מסרט מצויר?'],
 ['fromInternet',1,'Is this character from the Internet?','Этот персонаж из интернета?','האם הדמות הזאת מהאינטרנט?'],
 ['fromMinecraft',1,'Is this character from Minecraft?','Этот персонаж из Майнкрафта?','האם הדמות הזאת ממיינקראפט?'],
 ['singer',2,'Is this character a singer?','Этот персонаж — певец или певица?','האם הדמות הזאת זמר או זמרת?'],
 ['footballPlayer',2,'Is this character a football player?','Этот персонаж — футболист?','האם הדמות הזאת שחקן כדורגל?'],
 ['youtuber',2,'Is this character a YouTuber?','Этот персонаж — ютубер?','האם הדמות הזאת יוטיובר?'],
 ['superhero',2,'Is this character a superhero?','Этот персонаж — супергерой?','האם הדמות הזאת גיבור על?'],
 ['makesVideos',2,'Does this character make videos?','Этот персонаж снимает видео?','האם הדמות הזאת יוצרת סרטונים?'],
 ['buildsThings',2,'Does this character build things?','Этот персонаж что-нибудь строит?','האם הדמות הזאת בונה דברים?'],
 ['sings',2,'Can this character sing?','Этот персонаж умеет петь?','האם הדמות הזאת יכולה לשיר?'],
 ['playsFootball',2,'Can this character play football?','Этот персонаж умеет играть в футбол?','האם הדמות הזאת יכולה לשחק כדורגל?'],
 ['yellow',3,'Is this character yellow?','Этот персонаж жёлтый?','האם הדמות הזאת צהובה?'],
 ['blue',3,'Is this character blue?','Этот персонаж синий?','האם הדמות הזאת כחולה?'],
 ['wearsRed',3,'Does this character wear red?','Этот персонаж носит красное?','האם הדמות הזאת לובשת אדום?'],
 ['wearsMask',3,'Does this character wear a mask?','Этот персонаж носит маску?','האם הדמות הזאת לובשת מסכה?'],
 ['hasMoustache',3,'Has this character got a moustache?','У этого персонажа есть усы?','האם לדמות הזאת יש שפם?'],
 ['runsFast',4,'Can this character run very fast?','Этот персонаж умеет очень быстро бегать?','האם הדמות הזאת יכולה לרוץ מהר מאוד?'],
 ['climbsWalls',4,'Can this character climb walls?','Этот персонаж умеет лазать по стенам?','האם הדמות הזאת יכולה לטפס על קירות?'],
 ['usesMagic',4,'Can this character use magic?','Этот персонаж умеет пользоваться магией?','האם הדמות הזאת יכולה להשתמש בקסם?']
 ];
 const questions=rows.map(([id,group,...v])=>({id,property:id,group,...tr(...v)}));
 const keys=questions.map(q=>q.property);
 // Appearance means the familiar fictional design, never a real person's changing outfit.
 // Source categories describe the familiar character/franchise, not celebrity cameos.
 const characters=[
 ['mrbeast','MrBeast',['real','person','man','fromInternet','youtuber','makesVideos'],[tr('He makes videos.','Он снимает видео.','הוא יוצר סרטונים.'),tr('He is a YouTuber.','Он ютубер.','הוא יוטיובר.')]],
 ['messi','Lionel Messi',['real','person','man','footballPlayer','playsFootball'],[tr('He plays football.','Он играет в футбол.','הוא משחק כדורגל.'),tr('He is a real person.','Он настоящий человек.','הוא אדם אמיתי.')]],
 ['taylor','Taylor Swift',['real','person','woman','singer','sings'],[tr('She is a singer.','Она певица.','היא זמרת.'),tr('She can sing.','Она умеет петь.','היא יכולה לשיר.')]],
 ['steve','Steve from Minecraft',['person','man','fromGame','fromMinecraft','buildsThings'],[tr('He is a game character.','Он персонаж игры.','הוא דמות ממשחק.'),tr('He is from Minecraft.','Он из Майнкрафта.','הוא ממיינקראפט.'),tr('He builds things.','Он строит.','הוא בונה דברים.')]],
 ['mario','Mario',['person','man','fromGame','fromFilm','fromAnimatedFilm','wearsRed','hasMoustache'],[tr('He is a game character.','Он персонаж игры.','הוא דמות ממשחק.'),tr('He has a moustache.','У него есть усы.','יש לו שפם.'),tr('He wears red.','Он носит красное.','הוא לובש אדום.')]],
 ['sonic','Sonic',['animal','fromGame','fromFilm','blue','wearsRed','runsFast'],[tr('He is blue.','Он синий.','הוא כחול.'),tr('He can run very fast.','Он умеет очень быстро бегать.','הוא יכול לרוץ מהר מאוד.')]],
 ['pikachu','Pikachu',['fromGame','fromFilm','fromAnimatedFilm','yellow'],[tr('It is yellow.','Он жёлтый.','הוא צהוב.'),tr('It is a game character.','Он персонаж игры.','הוא דמות ממשחק.')]],
 ['spiderman','Spider-Man',['person','man','fromGame','fromFilm','fromAnimatedFilm','superhero','wearsRed','wearsMask','climbsWalls'],[tr('He is a superhero.','Он супергерой.','הוא גיבור על.'),tr('He wears a mask.','Он носит маску.','הוא לובש מסכה.'),tr('He can climb walls.','Он умеет лазать по стенам.','הוא יכול לטפס על קירות.')]],
 ['elsa','Elsa',['person','woman','fromFilm','fromAnimatedFilm','sings','usesMagic'],[tr('She is from a film.','Она из фильма.','היא מסרט.'),tr('She can use magic.','Она умеет пользоваться магией.','היא יכולה להשתמש בקסם.')]],
 ['minion','a Minion',['fromFilm','fromAnimatedFilm','yellow'],[tr('It is yellow.','Он жёлтый.','הוא צהוב.'),tr('It is from an animated film.','Он из мультфильма.','הוא מסרט מצויר.')]]
 ].map(([id,name,truths,facts])=>({id,name,image:null,properties:Object.fromEntries(keys.map(k=>[k,truths.includes(k)])),facts}));
 const ui={
 intro:tr('A famous guest is hiding behind the card. Ask questions and find out who it is!','Известный гость спрятался за карточкой. Задавайте вопросы и угадайте, кто это!','אורח מפורסם מסתתר מאחורי הכרטיס. שאלו שאלות וגלו מי זה!'),
 start:tr('Start the game','Начать игру','התחילו במשחק'),continue:tr('Continue','Продолжить','המשיכו'),again:tr('Play again','Играть снова','שחקו שוב'),student:tr('Student','Ученик','תלמיד'),teacher:tr('Teacher','Преподаватель','מורה'),first:tr('Who asks first?','Кто спрашивает первым?','מי שואל ראשון?'),
 studentTurn:tr('Student’s turn','Ход ученика','תור התלמיד'),teacherTurn:tr('Teacher’s turn','Ход преподавателя','תור המורה'),change:tr('Change turn','Поменять ход','החליפו תור'),who:tr('Who is the mystery guest?','Кто таинственный гость?','מי האורח המסתורי?'),
 question:tr('Your question','Ваш вопрос','השאלה שלכם'),prepare:tr('Use this question','Выбрать этот вопрос','בחרו בשאלה הזאת'),book:tr('Need a question?','Нужна подсказка?','צריכים עזרה?'),bookTitle:tr('Question Book','Книга вопросов','ספר השאלות'),closeBook:tr('Close Question Book','Закрыть книгу вопросов','סגרו את ספר השאלות'),try:tr('Try asking:','Попробуйте спросить:','נסו לשאול:'),say:tr('Say the question aloud.','Произнесите вопрос вслух.','אמרו את השאלה בקול.'),ask:tr('We said it — ask!','Мы произнесли — спросить!','אמרנו בקול — שאלו!'),edit:tr('Change question','Изменить вопрос','שנו את השאלה'),
 yes:tr('YES','Да','כן'),no:tr('NO','Нет','לא'),unknown:tr('I don’t understand this question. Try another way.','Я не понимаю этот вопрос. Попробуйте сказать по-другому.','אני לא מבין את השאלה. נסו לשאול בדרך אחרת.'),mean:tr('Did you mean:','Вы имели в виду:','האם התכוונתם ל:'),use:tr('Yes, use this question','Да, выбрать этот вопрос','כן, בחרו בשאלה הזאת'),retry:tr('No, try again','Нет, попробовать ещё','לא, נסו שוב'),openBook:tr('Open Question Book','Открыть книгу вопросов','פתחו את ספר השאלות'),duplicate:tr('You already asked this question.','Вы уже задавали этот вопрос.','כבר שאלתם את השאלה הזאת.'),asked:tr('Asked','Уже задан','כבר נשאלה'),journal:tr('Our questions','Наши вопросы','השאלות שלנו'),
 guess:tr('Make a guess','Сделать догадку','נחשו'),think:tr('I think it is…','Я думаю, это…','אני חושב/ת שזה…'),check:tr('Check my guess','Проверить догадку','בדקו את הניחוש'),back:tr('Back to questions','Вернуться к вопросам','חזרו לשאלות'),round2:tr('Play round 2','Сыграть второй раунд','שחקו בסיבוב השני'),reward:tr('See our reward','Получить награду','ראו את הפרס שלנו'),award:tr('MYSTERY MASTER','МАСТЕР ЗАГАДОК','אלופי התעלומות'),done:tr('You asked questions and found the mystery guests!','Вы задавали вопросы и нашли таинственных гостей!','שאלתם שאלות וגיליתם מי האורחים המסתוריים!'),light:tr('Light the candle','Зажечь свечу','הדליקו את הנר'),translate:tr('Translate','Перевести','תרגום'),hide:tr('Hide translation','Скрыть перевод','הסתרת תרגום'),save:tr('Saving is unavailable. Keep this page open.','Не удаётся сохранить. Не закрывайте страницу.','אי אפשר לשמור. השאירו את הדף פתוח.')
 };
 const groups=[tr('Who is it?','Кто это?','מי זה?'),tr('Where is the character from?','Откуда этот персонаж?','מאיפה הדמות?'),tr('What does the character do?','Что делает персонаж?','מה הדמות עושה?'),tr('What does the character look like?','Как выглядит персонаж?','איך הדמות נראית?'),tr('What can the character do?','Что умеет персонаж?','מה הדמות יכולה לעשות?')];
 root.HanukkahMysteryA1Data={characters,questions,ui,groups,tr};
})(globalThis);
