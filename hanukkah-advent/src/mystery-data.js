(function(root){
  'use strict';
  root.HanukkahMysteryContent={
    title:'The Mystery Guest',
    intro:'A new guest is in the Box of Wonders. Who is it? Ask questions. Find your guest and open the party door.',
    warmup:[
      {words:['fly','you','can'],order:[2,1,0],question:'Can you fly?',hint:'Start with Can, then you.'},
      {words:['like','do','books','you'],order:[1,3,0,2],question:'Do you like books?',hint:'Start with Do you, then the action.'},
      {words:['a robot','are','you'],order:[1,2,0],question:'Are you a robot?',hint:'Start with Are, then you.'},
    ],
    questions:['Are you human?','Are you an animal?','Can you fly?','Do you use magic?','Do you help people?','Do you wear work clothes?','Do you work at night?','Can you cook?','Do you make things?','Do you like books?'],
    // Traits belong to these original story characters, not every member of a profession.
    characters:[
      {id:'moon-gardener',name:'moon gardener',symbol:'☾',color:'#476b80',art:'',answers:['No', 'No', 'Sometimes', 'No', 'No', 'No', 'Yes', 'No', 'Yes', 'No']},
      {id:'dragon-dentist',name:'dragon dentist',symbol:'◇',color:'#725b86',art:'',answers:['No', 'Yes', 'No', 'No', 'Yes', 'Yes', 'No', 'No', 'No', 'No']},
      {id:'robot-chef',name:'robot chef',symbol:'▣',color:'#5d7482',art:'',answers:['Not exactly', 'No', 'No', 'No', 'Yes', 'Yes', 'Sometimes', 'Yes', 'Yes', 'No']},
      {id:'ghost-librarian',name:'ghost librarian',symbol:'◎',color:'#567c86',art:'',answers:['Not exactly', 'No', 'Yes', 'Sometimes', 'Yes', 'No', 'Yes', 'No', 'No', 'Yes']},
      {id:'pirate-musician',name:'pirate musician',symbol:'♫',color:'#7b6558',art:'',answers:['Yes', 'No', 'No', 'No', 'Yes', 'No', 'Yes', 'No', 'Yes', 'No']},
      {id:'witch-scientist',name:'witch scientist',symbol:'✦',color:'#685f89',art:'',answers:['Yes', 'No', 'Sometimes', 'Yes', 'Sometimes', 'Yes', 'Yes', 'Sometimes', 'Yes', 'Yes']},
      {id:'alien-teacher',name:'alien teacher',symbol:'✧',color:'#4e7a71',art:'',answers:['No', 'No', 'Sometimes', 'No', 'Yes', 'Yes', 'No', 'No', 'No', 'Yes']},
      {id:'cat-detective',name:'cat detective',symbol:'⌕',color:'#7c704c',art:'',answers:['No', 'Yes', 'No', 'No', 'Yes', 'No', 'Sometimes', 'No', 'No', 'Yes']},
    ],
    support:['I think you are the…','…because you…','You can… but you can’t…','You are… and you aren’t…'],
  };
})(globalThis);
