(function(root){
 'use strict';
 root.HanukkahPartyContent={
  title:'The Monsters’ Surprise Party',
  monsters:[
   {id:'happy',name:'Joy',line:'I’m happy.',image:'assets/party/happy.png',alt:'A yellow monster smiling with its arms up'},
   {id:'sad',name:'Sadness',line:'I’m sad.',image:'assets/party/sad.png',alt:'A blue monster with tears'},
   {id:'angry',name:'Anger',line:'I’m angry.',image:'assets/party/angry.png',alt:'A red monster with a frown'},
   {id:'scared',name:'Fear',line:'I’m scared.',image:'assets/party/scared.png',alt:'A purple monster looking scared'},
   {id:'brave',name:'Brave',line:'I can try.',image:'assets/party/brave.png',alt:'A coral-red monster offering a friendly hand'},
   {id:'love',name:'Love',line:'I love my friends.',image:'assets/party/love.png',alt:'A pink monster making a heart with its hands'},
  ],
  visits:[
   {id:'present',title:'The lost present',icon:'🎁',feeling:'sad',clue:'My present is gone. I want to cry.',choices:['happy','sad','angry']},
   {id:'box',title:'The noisy box',icon:'📦',feeling:'scared',clue:'Scratch, scratch! Something is in the box!',choices:['angry','happy','scared']},
   {id:'stars',title:'The party lights',icon:'✦',feeling:'angry',clue:'Oh no! My paper stars are broken!',choices:['scared','angry','happy'],image:'assets/party/angry-stars.png',alt:'A red monster frowning and holding torn paper stars'},
  ],
  places:[{id:'chair',text:'Under the chair',icon:'🪑'},{id:'box',text:'In the box',icon:'📦'},{id:'door',text:'Behind the door',icon:'🚪'}],
  situations:[
   {id:'friends',icon:'🎉',clue:'My friends are here. We can play!',choices:['happy','love','scared']},
   {id:'dreidel',icon:'🪀',clue:'My new dreidel is broken. I cannot play.',choices:['angry','sad','happy']},
   {id:'bang',icon:'🥁',clue:'Bang! Bang! What is that big noise?',choices:['happy','scared','angry']},
   {id:'share',icon:'🧸',clue:'I want a turn. My friend says, “No!”',choices:['sad','happy','angry']},
   {id:'try',icon:'⭐',clue:'This game is new. It is hard. I can try!',choices:['scared','brave','happy']},
   {id:'kind',icon:'💛',clue:'My friend helps me. We are together.',choices:['love','happy','sad']},
  ],
 };
})(globalThis);
