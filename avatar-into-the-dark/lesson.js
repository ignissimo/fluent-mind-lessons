'use strict';
window.LESSON = {
  key: 'fm-avatar-into-dark-part1-v1',
  title: 'Into the Dark · Before the next step',
  words: [
    ['rescue', 'help someone get out of danger', 'They want to rescue their friend.'],
    ['prison', 'a place where prisoners are kept', 'Aang is in prison.'],
    ['guard', 'a person who protects a place or watches prisoners', 'A guard stands by the door.'],
    ['trust', 'believe that someone is honest or will help you', 'Can we trust him?'],
    ['protect', 'keep someone or something safe', 'She wants to protect her family.'],
    ['secret', 'known by only a few people', 'There is a secret path.'],
    ['tunnel', 'a passage under the ground', 'The tunnel goes under the mountain.'],
    ['find a way', 'discover how to do something', 'We need to find a way inside.'],
    ['stay together', 'not leave each other', 'Let’s stay together.'],
    ['have no choice', 'have no other possible action', 'They feel they have no choice.'],
    ['innocent', 'not responsible for doing something wrong', 'Innocent people should not be hurt.'],
    ['betray', 'break someone’s trust', 'Jet believes Katara betrayed him.']
  ],
  stages: [
    {short:'The split team',title:'One city. Different problems.',time:'5–6 min',image:'prison',caption:'Aang with Earth Kingdom guards · Episode 4',alt:'Aang stands between two Earth Kingdom guards.',
     lead:'Your mission: explain who needs help before we enter the tunnels.',
     reading:[
       ['Aang and Iroh','At the start, both are prisoners in Omashu. Later, guards take Iroh away. Aang goes to the king and recognises Bumi, his childhood friend.'],
       ['Katara and Sokka','They want to reach Aang. Sai says the prison is hard to enter. The secret tunnels may offer another route.'],
       ['Zuko','He puts on a guard’s uniform and looks for Iroh.']
     ],
     questions:[
       {id:'start',q:'Where is Aang at the start of this episode?',o:['On his way to the North Pole.','In an Omashu prison.','At home with Katara.'],a:1,why:'He is a prisoner in Omashu.'},
       {id:'king',q:'Who is the king Aang recognises?',o:['Bumi, his childhood friend.','Sai, the engineer.','Jet, the rebel.'],a:0,why:'Aang knew Bumi when they were children.'},
       {id:'rescue',q:'Who are Katara and Sokka trying to reach?',o:['The Fire Lord.','A music teacher.','Aang.'],a:2,why:'Their friend is being held in Omashu.'},
       {id:'zuko',q:'Who is Zuko looking for?',o:['Iroh.','Teo.','The musicians.'],a:0,why:'Zuko is trying to find his uncle.'}
     ],
     speak:{title:'Give a team update',prompt:'Choose two people. Where are they? What do they want?',help:'Aang is ___. He wants to ___.\nKatara and Sokka want to ___.\nZuko is looking for ___.',mark:'I gave an update about two people.'}},
    {short:'Trust & choices',title:'A reason is not the whole answer.',time:'6–7 min',image:'workshop',caption:'Sai and Teo · Episode 3 reference image',alt:'Sai and Teo in the workshop.',
     lead:'Remember what people say. Then decide what you think.',
     reading:[
       ['Sai’s explanation','Sai admits helping the Fire Nation. He says he did it to keep his family safe. Sokka and Teo are upset.'],
       ['Katara’s choice','Jet thinks Katara betrayed him. Katara says hurting innocent people is wrong. She stops Jet from blocking her way and leaves.']
     ],
     questions:[
       {id:'sai',q:'Why does Sai say he helped the Fire Nation?',o:['He wanted to become king.','He wanted a music lesson.','He wanted to protect his family.'],a:2,why:'This is his stated reason. It does not prove that every choice he made was right.'},
       {id:'jet',q:'Which idea fits Katara’s position?',o:['Everyone outside our group is an enemy.','Innocent people should not be hurt.','A friend must always agree with Jet.'],a:1,why:'She challenges Jet’s way of treating other people.'},
       {id:'fact',q:'Which sentence gives an opinion?',o:['Sai admits helping the Fire Nation.','Katara leaves Jet.','Sai’s reason makes all his actions right.'],a:2,why:'That is a judgement. People may disagree, and a reason does not remove the consequences.'}
     ],
     choice:{label:'Would you trust Sai to help with the rescue now?',options:['Yes, but I would check his information.','Not yet. I would need more information.','I am not sure. I would ask him a question.']},
     speak:{title:'Ask before you judge',prompt:'Choose Sai or Katara. Explain one choice. Then ask the character a question. You can disagree with their decision.',help:'He / She did it because ___.\nI agree / disagree because ___.\nMy question is: “Why did you ___?”',mark:'I explained a choice and asked a question.'}},
    {short:'Tell it in the past',title:'What happened? What did they do?',time:'7–8 min',image:'feast',caption:'Aang at Bumi’s table · Episode 4',alt:'Aang sits at a table in Bumi’s palace.',
     lead:'Past Simple helps you tell the story. These are practice sentences, not lines from the show.',
     rules:[
       ['An action in the past','They found a route. / Sai helped the Fire Nation.','find → found · go → went · meet → met · build → built'],
       ['Questions and negatives','Did they find a route? / They didn’t find a route.','did / didn’t + base verb: find, not found'],
       ['Be in the past','Aang was in prison. / The friends were worried.','Was Aang free? No, he wasn’t. / Were they worried? Yes, they were.']
     ],
     questions:[
       {id:'was',q:'At the start, Aang ___ in prison.',o:['were','was','did'],a:1,why:'Use was with Aang / he.'},
       {id:'were',q:'Sokka and Teo ___ upset about Sai’s actions.',o:['was','did','were'],a:2,why:'Two people: Sokka and Teo were upset.'},
       {id:'did',q:'Choose the correct question.',o:['Why did Sai help the Fire Nation?','Why did Sai helped the Fire Nation?','Why Sai helped the Fire Nation?'],a:0,why:'After did, use the base verb help.'},
       {id:'negative',q:'Aang ___ to stay in prison. He wanted to leave.',o:['didn’t wanted','didn’t want','wasn’t want'],a:1,why:'Use didn’t + base verb: didn’t want.'},
       {id:'met',q:'Aang ___ his old friend Bumi again.',o:['meet','did met','met'],a:2,why:'Met is the past form of meet. There is no did in this positive sentence.'}
     ],
     speak:{title:'Ask about the story',prompt:'Ask two questions about the part you watched. Your partner answers. Then swap roles.',help:'Where was ___?\nWhy did ___ help / leave / go?\nDid ___ want to ___? Yes, he / she did. / No, he / she didn’t.',mark:'I asked and answered past-tense questions.'}},
    {short:'Make a plan',title:'What do we have to do?',time:'6–7 min',image:'katara-jet',caption:'Katara and Jet · Episode 3 reference image',alt:'Katara and Jet speak in the forest.',
     lead:'Imagine you are helping the team plan. These plans and rules are invented for English practice.',
     rules:[
       ['have to · necessary','We have to find our friend.','Something is needed.'],
       ['don’t have to · not necessary','You don’t have to agree with every idea.','You can do it, but it is not required.'],
       ['mustn’t · forbidden','You mustn’t hurt innocent people.','A rule says: do not do this.'],
       ['should · advice','We should listen to each other.','You think this is a good idea.']
     ],
     questions:[
       {id:'need',q:'Finding Aang is necessary for their mission: They ___ find him.',o:['don’t have to','have to','mustn’t'],a:1,why:'Have to expresses a need.'},
       {id:'optional',q:'Writing notes is optional in this lesson: You ___ write them.',o:['mustn’t','have to','don’t have to'],a:2,why:'Don’t have to means it is not necessary. Writing is still allowed.'},
       {id:'forbidden',q:'The team has a strict rule: You ___ hurt innocent people.',o:['mustn’t','don’t have to','should'],a:0,why:'Mustn’t means it is forbidden.'},
       {id:'advice',q:'Choose the sentence that gives advice.',o:['We have to find Aang.','We should check the map together.','We mustn’t hurt anyone.'],a:1,why:'Should gives advice; have to gives a need; mustn’t gives a prohibition.'}
     ],
     speak:{title:'Your rescue briefing',prompt:'Say one thing the team has to do, one thing they should do and one thing they mustn’t do. Add a reason to one sentence.',help:'We have to ___ because ___.\nWe should ___.\nWe mustn’t ___.',mark:'I used have to, should and mustn’t.'}},
    {short:'At the tunnel',title:'Pause at the edge of the dark.',time:'6–7 min',image:'prison',caption:'The rescue goal: reach Aang · Episode 4 reference image',alt:'Aang with guards, the friend Katara and Sokka want to reach.',
     lead:'We stop just after the musicians, when Katara and Sokka head into the dark tunnel. Nothing after that moment is needed.',
     reading:[
       ['The musicians','Katara and Sokka meet musicians in a cave. They hear about Oma and Shu. Oma and Shu loved each other and built secret tunnels to meet. The city’s name comes from their names.'],
       ['Your stopping point','Katara and Sokka continue into the dark to look for Aang. We do not know the result yet.']
     ],
     order:['Katara learns that Aang is in prison.','The group discusses the secret tunnels with Sai.','Katara and Sokka meet the musicians.','Katara and Sokka head into the dark tunnel.'],
     speak:{title:'Your last report before we pause',prompt:'Retell the rescue route using First, Then and Finally. What might happen next? Give two different possibilities. They are guesses, not facts.',help:'First, ___. Then, ___. Finally, ___.\nThey might find ___. / They might need ___.\nI think ___ because ___.',mark:'I retold the route and made two predictions.'}}
  ]
};
