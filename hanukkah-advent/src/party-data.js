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
   {id:'present',title:'The lost present',icon:'🎁',feeling:'sad',clue:'My present is gone. I want to cry.',choices:['happy','sad','angry'],image:'assets/party/sad-present.png',alt:'A blue monster with tears looking at its empty hands beside a gift ribbon'},
   {id:'box',title:'The noisy box',icon:'📦',feeling:'scared',clue:'Scratch, scratch! Something is in the box!',choices:['angry','happy','scared'],image:'assets/party/scared-box.png',alt:'A worried purple monster stepping away from a closed box'},
   {id:'stars',title:'The party lights',icon:'✦',feeling:'angry',clue:'Oh no! My paper stars are broken!',choices:['scared','angry','happy'],image:'assets/party/angry-stars.png',alt:'A red monster frowning and holding torn paper stars'},
  ],
  places:[{id:'chair',text:'Under the chair',icon:'🪑'},{id:'box',text:'In the box',icon:'📦'},{id:'door',text:'Behind the door',icon:'🚪'}],
  situations:[
   {id:'friends',icon:'🎉',clue:'My friends are here. We can play!',choices:['happy','love','scared'],image:'assets/party/feelings-friends.png',alt:'Three smiling monster friends waving at a party'},
   {id:'dreidel',icon:'🪀',clue:'My new dreidel is broken. I cannot play.',choices:['angry','sad','happy'],image:'assets/party/feelings-dreidel.png',alt:'A blue monster looking at its broken dreidel'},
   {id:'bang',icon:'🥁',clue:'Bang! Bang! What is that big noise?',choices:['happy','scared','angry'],image:'assets/party/feelings-noise.png',alt:'A purple monster startled by a toy drum'},
   {id:'share',icon:'🧸',clue:'I want a turn. My friend says, “No!”',choices:['sad','happy','angry'],image:'assets/party/feelings-share.png',alt:'A red monster waiting for a turn with a teddy bear'},
   {id:'try',icon:'⭐',clue:'This game is new. It is hard. I can try!',choices:['scared','brave','happy'],image:'assets/party/feelings-try.png',alt:'A coral monster trying to build a block tower'},
   {id:'kind',icon:'💛',clue:'My friend helps me. We are together.',choices:['love','happy','sad'],image:'assets/party/feelings-kind.png',alt:'Two friends helping to tie a gift ribbon'},
   {id:'gift',icon:'🎁',clue:'I get a present. It is for me!',choices:['happy','love','scared'],image:'assets/party/happy.png',alt:'A yellow monster smiling with its arms up'},
   {id:'away',icon:'💌',clue:'My friend is away. I miss my friend.',choices:['sad','love','angry'],image:'assets/party/sad.png',alt:'A blue monster with gentle tears'},
   {id:'tower',icon:'🧱',clue:'My tower falls down. Oh no!',choices:['angry','sad','brave'],image:'assets/party/angry.png',alt:'A red monster with lowered eyebrows and a frown'},
   {id:'dark',icon:'🌙',clue:'The room is dark. I hear a noise.',choices:['scared','brave','happy'],image:'assets/party/scared.png',alt:'A purple monster with wide worried eyes'},
   {id:'hello',icon:'👋',clue:'I say hello to a new friend. I can try!',choices:['brave','scared','happy'],image:'assets/party/brave.png',alt:'A coral monster offering a friendly hand'},
   {id:'family',icon:'💛',clue:'My family is here. I love them!',choices:['love','happy','sad'],image:'assets/party/love.png',alt:'A pink monster making a heart with its hands'},
  ],
 };
})(globalThis);
