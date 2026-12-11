(function(root){
 'use strict';
 const rows=`
Can you help? Do you love cats?|Ты можешь помочь? Ты любишь кошек?|אתם יכולים לעזור? אתם אוהבים חתולים?
Can you cook?|Ты умеешь готовить?|אתם יכולים לבשל?
A cold food. You eat it.|Холодная еда. Её едят.|אוכל קר. אוכלים אותו.
A1 · PLAY TOGETHER|А1 · Играем вместе|A1 · משחקים יחד
Sound: off|Звук выключен|הצליל כבוי
Sound: on|Звук включён|הצליל מופעל
Sound effects|Звуковые эффекты|אפקטים קוליים
Reduce motion|Уменьшить анимацию|צמצמו את התנועה
Your device’s reduced-motion setting is always respected.|Настройка уменьшения анимации на устройстве всегда учитывается.|הגדרת צמצום התנועה במכשיר תמיד נשמרת.
Reset all progress|Сбросить прогресс этого игрока|אפסו את ההתקדמות של השחקן הזה
Keep my progress|Сохранить мой прогресс|שמרו את ההתקדמות שלי
Yes, reset my progress|Да, сбросить мой прогресс|כן, אפסו את ההתקדמות שלי
Close|Закрыть|סגרו

Joy|Радость|שמחה
Sadness|Грусть|עצב
Anger|Злость|כעס
Fear|Страх|פחד
I love…|Я люблю…|אני אוהב או אוהבת…
Light up the city|Зажги огни города|הדליקו את אורות העיר
Let’s name it.|Давай назовём это чувство.|בואו ניתן שם לרגש.
Let’s look together.|Давай посмотрим вместе.|בואו נסתכל יחד.
Try again, or ask your teacher.|Попробуй ещё раз или попроси учителя помочь.|נסו שוב, או בקשו עזרה מהמורה.
Happy or Sad?|Радостно или грустно?|שמחים או עצובים?
Scared or Happy?|Страшно или радостно?|מפחדים או שמחים?
Sad or Happy?|Грустно или радостно?|עצובים או שמחים?
Scared and Brave|Страшно — и всё равно смело|מפחדים וגם אמיצים
A Birthday Surprise|Сюрприз на день рождения|הפתעה ליום ההולדת
Maya makes a big picture. Her friends clap. Her teacher smiles.|Майя рисует большую картину. Её друзья хлопают. Учитель улыбается.|מאיה מציירת ציור גדול. החברים שלה מוחאים כפיים. המורה שלה מחייכת.
Maya feels happy. She likes her picture.|Майе радостно. Ей нравится её рисунок.|מאיה שמחה. היא אוהבת את הציור שלה.
Noah is at the station. His sister is late. Where is she? Is she OK?|Ноа на станции. Его сестра опаздывает. Где она? С ней всё хорошо?|נוח בתחנה. אחותו מאחרת. איפה היא? היא בסדר?
Noah feels scared. He wants his sister to be safe.|Ноа страшно. Он хочет, чтобы его сестра была в безопасности.|נוח מפחד. הוא רוצה שאחותו תהיה בטוחה.
His sister calls. She is OK! She is on the train. She will be here soon.|Сестра звонит. Всё хорошо! Она в поезде. Она скоро приедет.|אחותו מתקשרת. היא בסדר! היא ברכבת. היא תהיה כאן בקרוב.
Noah feels happy. His sister is safe.|Ноа радостно. Его сестра в безопасности.|נוח שמח. אחותו בטוחה.
Alex plays football with his team. They do not win. Alex wants to cry.|Алекс играет в футбол со своей командой. Они не побеждают. Алексу хочется плакать.|אלכס משחק כדורגל עם הקבוצה שלו. הם לא מנצחים. אלכס רוצה לבכות.
Alex feels sad. He wanted to win.|Алексу грустно. Он хотел победить.|אלכס עצוב. הוא רצה לנצח.
You sit next to Alex.|Ты садишься рядом с Алексом.|אתם יושבים ליד אלכס.
“I am here. We can play again.”|«Я рядом. Мы можем сыграть ещё раз».|״אני כאן. אפשר לשחק שוב.״
“Go away!”|«Уходи!»|״לכו מכאן!״
“Stop it!”|«Прекрати!»|״די!״
You can sit with a friend and listen.|Можно посидеть рядом с другом и послушать.|אפשר לשבת עם חבר או חברה ולהקשיב.
It is dark. Lina hears a big noise behind her.|Темно. Лина слышит громкий звук позади себя.|חשוך. לינה שומעת רעש חזק מאחוריה.
How might Lina feel?|Что может чувствовать Лина?|איך לינה אולי מרגישה?
A big noise can make you feel scared.|От громкого звука может стать страшно.|רעש חזק יכול להפחיד.
Lina asks a friend to come with her. She is scared, but she can try.|Лина просит друга пойти вместе с ней. Ей страшно, но она может попробовать.|לינה מבקשת מחבר לבוא איתה. היא מפחדת, אבל היא יכולה לנסות.
Lina can be scared and…|Лине может быть страшно, и при этом она…|לינה יכולה לפחד וגם להיות…
You can feel scared and be brave, too.|Можно бояться и при этом быть смелым.|אפשר לפחד וגם להיות אמיצים.
Jamie opens the café door. Friends jump up. “Happy birthday!”|Джейми открывает дверь кафе. Друзья вскакивают: «С днём рождения!»|ג׳יימי פותח או פותחת את דלת בית הקפה. החברים קופצים: ״יום הולדת שמח!״
Jamie might feel surprised. The friends were hiding!|Джейми может удивиться. Друзья прятались!|ג׳יימי אולי מופתע או מופתעת. החברים התחבאו!
Oh no! Jamie drops a bag. Three oranges fall out.|О нет! Джейми роняет сумку. Выпадают три апельсина.|אוי לא! התיק של ג׳יימי נופל. שלושה תפוזים נופלים ממנו.
Jamie might feel sad. The oranges are on the floor.|Джейми может стать грустно. Апельсины на полу.|ג׳יימי אולי עצוב או עצובה. התפוזים על הרצפה.
The friends help. They pick up the oranges. “Come and eat cake!”|Друзья помогают. Они поднимают апельсины. «Пойдём есть торт!»|החברים עוזרים. הם מרימים את התפוזים. ״בואו לאכול עוגה!״
Jamie might feel happy. The friends are kind.|Джейми может обрадоваться. Друзья добрые.|ג׳יימי אולי שמח או שמחה. החברים נחמדים.
Your friend wins a game. You do not win.|Твой друг побеждает в игре. Ты не побеждаешь.|החבר או החברה מנצחים במשחק. אתם לא מנצחים.
Happy? Sad? Both? Tell your teacher.|Радостно? Грустно? И то и другое? Расскажи учителю.|שמחים? עצובים? גם וגם? ספרו למורה.
You get an answer wrong. Your teacher says, “Good try! I can help.”|Ты отвечаешь неправильно. Учитель говорит: «Хорошая попытка! Я могу помочь».|עניתם תשובה לא נכונה. המורה אומרת: ״ניסיון יפה! אני יכולה לעזור.״
How might you feel? Tell your teacher.|Что ты можешь почувствовать? Расскажи учителю.|איך אולי תרגישו? ספרו למורה.
You cannot find your cat. Then you see it asleep in a box.|Ты не можешь найти кота. Потом видишь, что он спит в коробке.|אתם לא מוצאים את החתול. ואז רואים שהוא ישן בקופסה.
How do you feel at first? And now?|Что ты чувствуешь сначала? А сейчас?|איך אתם מרגישים בהתחלה? ועכשיו?
I like…|Мне нравится…|אני אוהב או אוהבת…
I can…|Я могу…|אני יכול או יכולה…
I am here.|Я рядом.|אני כאן.
We can try.|Мы можем попробовать.|אפשר לנסות.
I can help.|Я могу помочь.|אני יכול או יכולה לעזור.
Meet our guest|Познакомимся с гостем|בואו נכיר את האורח
Ask and find!|Спрашивай и найди!|שאלו ומצאו!
Who is our guest?|Кто наш гость?|מי האורח שלנו?
Say a question. Choose it below. Read the answer.|Задай вопрос. Выбери его ниже. Прочитай ответ.|אמרו שאלה. בחרו אותה למטה. קראו את התשובה.
Not sure? Keep the guest. You can ask more.|Не уверен(а)? Оставь гостя. Можно ещё спросить.|לא בטוחים? השאירו את האורח. אפשר לשאול עוד.
Who can it be?|Кто это может быть?|מי זה יכול להיות?
You choose who to remove. You can bring them back.|Ты выбираешь, кого убрать. Их можно вернуть.|אתם בוחרים את מי להוריד. אפשר להחזיר אותם.
Bring everyone back|Вернуть всех|החזירו את כולם
Choose a guest. Tell your teacher why.|Выбери гостя. Объясни учителю почему.|בחרו אורח. ספרו למורה למה.
Now you are the mystery guest!|Теперь ты — таинственный гость!|עכשיו אתם האורח המסתורי!
Teacher, look away while the student chooses a guest.|Учитель, отвернись, пока ребёнок выбирает гостя.|המורה, אל תסתכלו בזמן שהילד או הילדה בוחרים אורח.
Show my guest|Показать моего гостя|הציגו את האורח שלי
Hide my guest|Спрятать моего гостя|הסתירו את האורח שלי
The door is open!|Дверь открыта!|הדלת פתוחה!
Read the words aloud. Say them faster. What can you hear?|Прочитай слова вслух. Произнеси быстрее. Что ты слышишь?|קראו את המילים בקול. אמרו מהר יותר. מה שומעים?
Real word or phrase (optional)|Настоящее слово или фраза (необязательно)|מילה או משפט אמיתיים (לא חובה)
Your Jibber-Jabber (optional)|Твоя белиберда (необязательно)|הג׳יבר־ג׳בר שלכם (לא חובה)
Has the student created and said their own Jibber-Jabber aloud?|Ученик придумал и произнёс вслух свою белиберду?|האם הילד או הילדה יצרו ג׳יבר־ג׳בר משלהם ואמרו אותו בקול?
Yes, complete the game|Да, завершить игру|כן, סיימו את המשחק
Not yet|Ещё нет|עדיין לא
Find the little light|Найди маленький огонёк|מצאו את האור הקטן
A little light is in the house. Look! Some things are different. Find the light!|Маленький огонёк в доме. Смотри! Что-то изменилось. Найди огонёк!|אור קטן נמצא בבית. הסתכלו! יש דברים שהשתנו. מצאו את האור!
Enter the test room|Войти в тестовую комнату|היכנסו לחדר הבדיקה
You found the Mischievous Light!|Ты нашёл озорной огонёк!|מצאתם את האור השובב!
Has the student described what changed?|Ученик описал, что изменилось?|האם הילד או הילדה תיארו מה השתנה?
Keep looking|Продолжить поиск|המשיכו לחפש
`;
 root.HanukkahHelpData.push(...rows.trim().split('\n').map(line=>line.split('|')));
})(globalThis);
