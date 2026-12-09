# GREYHAVEN / Lost Signal

Current public game: https://ignissimo.github.io/fluent-mind-lessons/greyhaven/

## Scene-first action update

The scene now occupies more screen space with a narrow control panel and compact squad strip. Native specialist buttons keep name, role and equipment icon in one valid card; no nested word buttons. Selected scout runs past the truck to the alley; medic and engineer move to their task positions, with selected name/role/portrait and actual kit badge. Movement can be replayed without changing progress. Reduced motion places the actor at the destination immediately.

Combat shows original first-person hands/weapon art, pointer-following crosshair and recoil. Enemy clicks hit; open-ground clicks miss and spend ammunition. Each hit has a30% elimination chance; other hits wound and reduce armour. Incapacitated wounded and eliminated enemies have different non-graphic reactions. Outcomes persist on reload. Lost Signal child state v2 migrates v1 progress in place. If misses exhaust all ammunition, a teacher-confirmed spoken More ammo! gives a resupply; no empty-ammo soft lock. The base rifle/SMG statistics and selected-weapon HUD remain authoritative; the POV artwork is a shared illustrative model.

## No in-game written exercises - 9 December 2026

All preparation and Training are now selection/action/spoken-command flows. Equipment continues after choosing one weapon and two extras; no equipment quiz, sentence form or written confirmation. Later Training rounds use spoken commands confirmed by the teacher, with optional model/audio. Only character name and call sign are typed. Existing answer drafts/flags are retained for save compatibility but do not gate gameplay. Writing belongs in separate future PDFs; none were created in this update.

## Current story - 9 December 2026

Training ends at the gate. Continue directly into Lost Signal, the first story chapter. No written training report or Silent Depot is required. The earlier depot implementation is archived, not part of the pupil's canonical route; its save data remains intact for compatibility.

Lost Signal: enter the North District, scout the blocked road, choose the left alley, take cover and fight, cross under squad cover, call the medic, ask the engineer to open a side gate, clear the station courtyard and bring all four people to the radio station. Station repair belongs to chapter two, which is not implemented. Reward: one-time100 XP and either Vanguard R5 (a new field variant using the existing rifle platform icon) or reinforced armour.

The pupil says key orders aloud. The teacher manually confirms each spoken order; speech recognition is not used. Audio/model can be shown or hidden. There are no written fields in this chapter; writing is homework. Selected hero, call sign, specialist IDs/portraits and their actual items carry forward.

Click/tap enemies to fire. Choose cover first. Rifle and SMG have different damage and magazines. Reload via button or R. Short Web Audio effects can be muted separately; educational speech is offline US MP3 with word IPA. No forced reading timer or unrecoverable loss. Normal ammunition suffices even without the extra-ammo item.

Profile version5 migrates versions1-4 without erasing preparation, training, answers, cast, gear or archived data. Chapter events, cover, hits, ammunition, route points, health and reward restore independently for each player. Ammo totals are checked against recorded shots. Weapon/extras remain locked during an active chapter, then become editable again after completion.

Three original ImageGen backgrounds and a transparent enemy sprite are in dist/assets/lost-*. Reward rifle artwork reuses rifle.webp; no separate new gun rendering was produced. DOM overlays supply the actual selected squad and all interactive targets. Respect reduced motion, keyboard, touch, no public downloads and no Stop button.

Source: dist/. Preview: python3 -m http.server 8765 --directory dist. Checks: node --test tests/*.test.cjs. Publish only the greyhaven folder/tests to the existing fluent-mind-lessons GitHub Pages repository.

## Archived preparation and November implementation notes

# GREYHAVEN — Build Your Squad

Игра: https://ignissimo.github.io/fluent-mind-lessons/greyhaven/

Первый экран — только имя и Start. Затем открывается отдельный выбор героя: три портрета, уже введённое имя, позывной и Continue. New player запускает тот же путь. До продолжения штаб, инвентарь, задания и учебные панели скрыты. Нет письменной фразы, проверки, описания внешности или выбора цвета. Сохранённого ученика выбирают в компактном меню Players наверху. Там же New player для нового прохождения. Выбор ученика восстанавливает его этап, ответы, героя, экипировку и команду. Сохранение автоматическое в текущем браузере; аккаунтов и облачной синхронизации нет. Старое одиночное сохранение переносится в отдельный профиль без удаления оригинала. Ключи профилей сохранены; прежние сохранения автоматически переводятся в формат v4 без удаления ответов, команды и экипировки.

Ручные Save squad / Load squad и перенос файлов убраны по решению автора. Одинаковые имена допустимы: профили имеют разные ID. Если браузер блокирует запись, игра продолжает работать в памяти страницы и показывает сообщение.

После героя идут Build your squad, Choose equipment и только затем Get your orders. На этапе команды только короткое вступление и девять кандидатов, по трое на роль. Выбор последовательно: медик, скаут, инженер; на экране только три портрета и по две простые фразы. Без штаба, тестов и письменного листа. Equipment также без штаба. Упоминание North District появляется только в приказах после экипировки. Портрет можно поменять нажатием на своего героя в Your squad, не сбрасывая задания. Кнопка удаления рядом с именем в Players требует подтверждения. Кнопка Stop удалена.

В игре семь этапов, оригинальные иллюстрации, аудио слов и фраз, выбор скорости, IPA и русские переводы основной лексики, письменные задания и подтверждение работы в тетради. Американское произношение; записи встроены и не включаются автоматически.

Публичных скачиваемых файлов и ссылок нет. Исходники: dist/. Сборка: python3 scripts/package.py. Локальный просмотр: python3 -m http.server 8765 --directory dist. Проверки: node --test tests/*.test.cjs. После миссии открывается карта следующего района; следующая миссия пока не реализована.

IPA: CMUdict-IPA (https://github.com/menelik3/cmudict-ipa), исходный CMU (https://github.com/cmusphinx/cmudict). Лицензия в docs/CMUDICT-LICENSE и assets. Medkit раскрывается через словарные части med + kit; SMG через названия букв. Для вымышленных имён задано авторское чтение.

Terminal — герой/команда, Weapons — экипировка, Radio Desk — приказ/ремонт радио. Затем доступны Training (часть 6) и The Silent Depot (часть 7). Сохранённый ранее прогресс не удаляется.

Training: три прохода пяти команд — выбор реплики, одно пропущенное слово, самостоятельная команда. Для устного ответа есть отдельное подтверждение преподавателя. Инженер решает вымышленное устройство moon/star/sun; разведка требует понять доклад и выбрать правые ворота. Медик восстанавливает здоровье учебного манекена. После тренировки — короткий отчёт с проверкой на экране или в тетради.

The Silent Depot: улица → переулок с раненым охранником → боковая дверь и склад. Разведчик находит путь, медик помогает охраннику, инженер отключает устройство, лидер выбирает синий ящик и возвращает весь отряд на базу. Отчёт завершает выдачу 100 XP и одной общей карты нового района; повторное открытие не дублирует награду. Действуют выбранные персонажи с их именами, портретами и экипировкой. Новые сцены — оригинальные ImageGen-иллюстрации; Squad накладывается отдельно. Ошибки, черновики, последовательность символов и результаты сохраняются автоматически в профиле.

15–20 минут на тренировку и 20–25 на миссию — ориентиры для занятия, без принудительного таймера; с учеником продолжительность ещё не измерена. Публичных файлов для скачивания нет.

Interactive scene objects: click/tap the training dummy, door, symbol device, gates or path to open their interaction. The mission also has a main gate, alley, guard, side door, exit and interactive crates. Highlighted objects are relevant to the current task. Route choices work directly on the pictured gates; commands and puzzles keep their original checks. Native buttons support keyboard Enter/Space. Save format is unchanged.
