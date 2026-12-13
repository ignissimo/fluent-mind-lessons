(function(root){
 'use strict';const tr=(en,ru,he)=>({en,ru,he});
 const state=(x,y,sprite,size=1,hue=0,visible=true)=>({x,y,sprite,size,hue,visible});
 const object=(id,label,before,after,lines)=>({id,label:tr(...label),before,after,lines:lines.map(v=>tr(...v))});
 const cupLines=[['The cup was blue.','Чашка была синей.','הכוס הייתה כחולה.'],['Now it is red.','Теперь она красная.','עכשיו היא אדומה.']];
 const catLines=[['The cat was sleeping.','Кот спал.','החתול ישן.'],['Now the cat is eating.','Теперь кот ест.','עכשיו החתול אוכל.']];
 const bookLines=[['The book was on the table.','Книга была на столе.','הספר היה על השולחן.'],['Now it is under the chair.','Теперь она под стулом.','עכשיו הוא מתחת לכיסא.']];
 const rooms=[
 {id:'kitchen',name:tr('Kitchen','Кухня','מטבח'),image:'assets/light/kitchen.png',required:2,count:2,objects:[
 object('cup',['Cup','Чашка','כוס'],state(28,62,0),state(28,62,0,1,145),cupLines),
 object('book',['Book','Книга','ספר'],state(48,63,1),state(78,93,1),bookLines),
 object('cat',['Cat','Кот','חתול'],state(46,91,2,1.25),state(46,91,3,1.25),catLines),
 object('ball',['Ball','Мяч','כדור'],state(66,95,5,.7),state(66,95,5,1.35),[['The ball was small.','Мяч был маленьким.','הכדור היה קטן.'],['Now it is big.','Теперь он большой.','עכשיו הוא גדול.']]),
 object('plant',['Plant','Растение','עציץ'],state(24,31,6),state(24,31,6,1,0,false),[['There was a plant on the shelf.','На полке было растение.','היה עציץ על המדף.'],['Now it is not there.','Теперь его там нет.','עכשיו הוא לא שם.']]),
 object('gift',['Present','Подарок','מתנה'],state(88,46,7,1,0,false),state(88,46,7),[['There was no present.','Подарка не было.','לא הייתה מתנה.'],['Now there is a present.','Теперь есть подарок.','עכשיו יש מתנה.']]),
 object('star',['Star','Звезда','כוכב'],state(63,24,8,.8),state(63,24,8,.8,180),[['The star was yellow.','Звезда была жёлтой.','הכוכב היה צהוב.'],['Now it is blue.','Теперь она синяя.','עכשיו הוא כחול.']]),
 object('hat',['Hat','Шляпа','כובע'],state(80,75,9),state(72,46,9),[['The hat was on the chair.','Шляпа была на стуле.','הכובע היה על הכיסא.'],['Now it is next to the window.','Теперь она рядом с окном.','עכשיו הוא ליד החלון.']])]},
 {id:'bedroom',name:tr('Bedroom','Спальня','חדר שינה'),image:'assets/light/bedroom.png',required:3,count:3,objects:[
 object('pillow',['Pillow','Подушка','כרית'],state(68,64,10),state(68,64,10,1,175),[['The pillow was purple.','Подушка была фиолетовой.','הכרית הייתה סגולה.'],['Now it is green.','Теперь она зелёная.','עכשיו היא ירוקה.']]),
 object('bear',['Teddy bear','Мишка','דובי'],state(87,72,4,.75),state(87,72,4,1.4),[['The teddy bear was small.','Мишка был маленьким.','הדובי היה קטן.'],['Now it is big.','Теперь он большой.','עכשיו הוא גדול.']]),
 object('book',['Book','Книга','ספר'],state(41,62,1),state(20,93,1),bookLines),
 object('cat',['Cat','Кот','חתול'],state(63,93,2,1.2),state(63,93,3,1.2),catLines),
 object('ball',['Ball','Мяч','כדור'],state(35,93,5,.8,0,false),state(35,93,5,.8),[['There was no ball.','Мяча не было.','לא היה כדור.'],['Now there is a ball.','Теперь есть мяч.','עכשיו יש כדור.']]),
 object('clock',['Clock','Часы','שעון'],state(32,33,11,.8),state(32,33,11,.8,0,false),[['There was a clock on the shelf.','На полке были часы.','היה שעון על המדף.'],['Now it is not there.','Теперь их там нет.','עכשיו הוא לא שם.']]),
 object('plant',['Plant','Растение','עציץ'],state(16,33,6),state(46,83,6),[['The plant was on the shelf.','Растение было на полке.','העציץ היה על המדף.'],['Now it is next to the table.','Теперь оно рядом со столиком.','עכשיו הוא ליד השולחן.']]),
 object('gift',['Present','Подарок','מתנה'],state(21,72,7,.8),state(21,72,7,.8,145),[['The present was blue.','Подарок был синим.','המתנה הייתה כחולה.'],['Now it is red.','Теперь он красный.','עכשיו היא אדומה.']])]},
 {id:'magic-room',name:tr('Magic Room','Волшебная комната','חדר הקסמים'),image:'assets/light/magic-room.png',required:3,count:4,objects:[
 object('book',['Book','Книга','ספר'],state(38,53,1,.7),state(38,53,1,1.5),[['The book was small.','Книга была маленькой.','הספר היה קטן.'],['Now it is big.','Теперь она большая.','עכשיו הוא גדול.']]),
 object('hat',['Hat','Шляпа','כובע'],state(57,53,9),state(57,53,9,1,220),[['The hat was red.','Шляпа была красной.','הכובע היה אדום.'],['Now it is blue.','Теперь она синяя.','עכשיו הוא כחול.']]),
 object('star',['Star','Звезда','כוכב'],state(64,24,8,.8,0,false),state(64,24,8,.8),[['There was no star.','Звезды не было.','לא היה כוכב.'],['Now there is a star.','Теперь есть звезда.','עכשיו יש כוכב.']]),
 object('cat',['Cat','Кот','חתול'],state(50,87,2,1.25),state(50,87,3,1.25),catLines),
 object('gift',['Present','Подарок','מתנה'],state(82,65,7),state(81,94,7),[['The present was on the box.','Подарок был на сундуке.','המתנה הייתה על התיבה.'],['Now it is next to the box.','Теперь он рядом с сундуком.','עכשיו היא ליד התיבה.']]),
 object('cup',['Cup','Чашка','כוס'],state(24,29,0,.8),state(24,29,0,.8,0,false),[['There was a cup on the shelf.','На полке была чашка.','הייתה כוס על המדף.'],['Now it is not there.','Теперь её там нет.','עכשיו היא לא שם.']]),
 object('ball',['Ball','Мяч','כדור'],state(68,94,5,.8),state(68,94,5,.8,180),[['The ball was yellow.','Мяч был жёлтым.','הכדור היה צהוב.'],['Now it is blue.','Теперь он синий.','עכשיו הוא כחול.']]),
 object('plant',['Plant','Растение','עציץ'],state(11,29,6,.6),state(11,29,6,1.25),[['The plant was small.','Растение было маленьким.','העציץ היה קטן.'],['Now it is big.','Теперь оно большое.','עכשיו הוא גדול.']])]}
 ];
 // New rooms use the same illustrated prop atlas, with their own placements and changes.
 const lines=(...sentences)=>sentences.map(en=>[en,'','']);
 const prop=(id,label,before,after,...sentences)=>object(id,[label,'',''],before,after,lines(...sentences));
 rooms.push(
 {id:'living-room',name:tr('Living Room','Гостиная','סלון'),image:'assets/light/living-room.png',objects:[
 prop('cup','Cup',state(12,60,0,.8),state(12,60,0,.8,145),'The cup was blue.','Now it is red.'),
 prop('book','Book',state(27,60,1,.85),state(27,91,1,.85),'The book was on the table.','Now it is under the table.'),
 prop('pillow','Pillow',state(70,72,10),state(70,72,10,1,175),'The pillow was purple.','Now it is green.'),
 prop('bear','Teddy bear',state(87,72,4,.7),state(87,72,4,1.15),'The teddy bear was small.','Now it is big.'),
 prop('clock','Clock',state(26,26,11,.7),state(26,26,11,.7,0,false),'There was a clock on the shelf.','Now it is not there.'),
 prop('plant','Plant',state(12,26,6,.85),state(12,91,6,.85),'The plant was on the shelf.','Now it is under the table.'),
 prop('cat','Cat',state(47,94,2,1.2),state(47,94,3,1.2),'The cat was sleeping.','Now the cat is eating.'),
 prop('gift','Present',state(54,72,7,.8,0,false),state(54,72,7,.8),'There was no present on the sofa.','Now there is a present.')
 ]},
 {id:'playroom',name:tr('Playroom','Игровая','חדר משחקים'),image:'assets/light/playroom.png',objects:[
 prop('ball','Ball',state(57,94,5,.7),state(57,94,5,1.3),'The ball was small.','Now it is big.'),
 prop('bear','Teddy bear',state(84,64,4,.8),state(84,64,4,.8,0,false),'There was a teddy bear on the chair.','Now it is not there.'),
 prop('hat','Hat',state(59,58,9,.8),state(24,29,9,.8),'The hat was on the bench.','Now it is on the shelf.'),
 prop('book','Book',state(30,58,1,.85),state(30,58,1,.85,150),'The book was red.','Now it is blue.'),
 prop('cat','Cat',state(76,94,2,1.1),state(76,94,3,1.1),'The cat was sleeping.','Now the cat is eating.'),
 prop('gift','Present',state(40,94,7,.8,0,false),state(40,94,7,.8),'There was no present on the rug.','Now there is a present.'),
 prop('star','Star',state(13,29,8,.65),state(13,29,8,.65,180),'The star was yellow.','Now it is blue.'),
 prop('clock','Clock',state(45,58,11,.65),state(45,58,11,1.15),'The clock was small.','Now it is big.')
 ]},
 {id:'art-room',name:tr('Art Room','Арт-мастерская','חדר יצירה'),image:'assets/light/art-room.png',objects:[
 prop('cup','Cup',state(13,55,0,.8),state(13,55,0,.8,145),'The cup was blue.','Now it is red.'),
 prop('book','Book',state(33,55,1,.85),state(33,90,1,.85),'The book was on the table.','Now it is under the table.'),
 prop('plant','Plant',state(14,26,6,.7),state(14,26,6,1.1),'The plant was small.','Now it is big.'),
 prop('hat','Hat',state(80,67,9,.8),state(80,67,9,.8,0,false),'There was a hat on the stool.','Now it is not there.'),
 prop('star','Star',state(31,26,8,.7),state(31,26,8,.7,180),'The star was yellow.','Now it is blue.'),
 prop('ball','Ball',state(61,93,5,.75,0,false),state(61,93,5,.75),'There was no ball on the floor.','Now there is a ball.'),
 prop('clock','Clock',state(49,55,11,.7),state(49,55,11,.7,0,false),'There was a clock on the table.','Now it is not there.'),
 prop('gift','Present',state(66,55,7,.8),state(86,93,7,.8),'The present was on the table.','Now it is next to the stool.')
 ]}
 );
 const ui={start:tr('Follow the light','За огоньком','עקבו אחרי האור'),continue:tr('Continue','Продолжить','המשיכו'),again:tr('Play again','Играть снова','שחקו שוב'),intro:tr('A little light is changing the rooms. Find what changed!','Маленький огонёк меняет комнаты. Найди изменения!','אור קטן משנה את החדרים. מצאו מה השתנה!'),before:tr('Before','До','לפני'),after:tr('After','После','אחרי'),look:tr('Look carefully. Take your time.','Рассмотри внимательно. Не спеши.','הסתכלו היטב. קחו את הזמן.'),ready:tr('I’m ready','Я готов(а)','אני מוכן/ה'),find:tr('What changed? Tap the changed places.','Что изменилось? Нажми на эти места.','מה השתנה? לחצו על המקומות שהשתנו.'),say:tr('Say what changed. You can use these words.','Расскажи, что изменилось. Можно использовать эти фразы.','ספרו מה השתנה. אפשר להשתמש במשפטים האלה.'),confirm:tr('Teacher: we described it ✓','Учитель: описание готово ✓','למורה: תיארנו את השינוי ✓'),cancel:tr('Keep looking','Продолжить поиск','המשיכו לחפש'),same:tr('That looks the same. Keep looking.','Здесь всё как раньше. Ищи дальше.','זה נראה אותו דבר. המשיכו לחפש.'),already:tr('You described this change already.','Это изменение уже описано.','כבר תיארתם את השינוי הזה.'),peek:tr('Look at Before','Посмотреть «До»','הסתכלו על ״לפני״'),return:tr('Back to After','Вернуться к «После»','חזרו ל״אחרי״'),next:tr('Follow the light','За огоньком','עקבו אחרי האור'),roomDone:tr('You found the changes!','Изменения найдены!','מצאתם את השינויים!'),reward:tr('You found the Mischievous Light!','Ты нашёл озорной огонёк!','מצאתם את האור השובב!'),home:tr('The little light is going home.','Маленький огонёк возвращается домой.','האור הקטן חוזר הביתה.'),light:tr('Light the fourth candle','Зажечь четвёртую свечу','הדליקו את הנר הרביעי'),translate:tr('Translate','Перевести','תרגום'),hide:tr('Hide translation','Скрыть перевод','הסתרת תרגום'),save:tr('Saving is unavailable. Keep this page open.','Не удаётся сохранить. Не закрывайте страницу.','אי אפשר לשמור. השאירו את הדף פתוח.')};
 root.HanukkahLightA1Data={rooms,ui,tr};
})(globalThis);
