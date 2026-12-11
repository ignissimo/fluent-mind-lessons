(function (root) {
  'use strict';
  const art = alt => ({ src: '', alt });
  root.HanukkahCityContent = {
    title: 'The City of Feelings: The Lost Lights',
    intro: 'Feelings City is dark. Five friends need help. Read their stories. Help them name their feelings. Bring the lights back!',
    words: ['happy', 'sad', 'angry', 'scared', 'surprised', 'brave'],
    definitions: {
      happy: 'You feel good. You want to smile.',
      sad: 'You want to cry. You may need a friend.',
      angry: 'You feel cross. You may need a little time.',
      scared: 'You feel afraid. You can ask for help.',
      surprised: 'You did not know it was coming!',
      brave: 'You can feel scared and still try.',
    },
    art: {
      map: art('Feelings City before its evening celebration'),
      locations: ['School Square', 'Central Station', 'Sports Park', 'Moonlight Street', 'Surprise Café'].map(art),
      characters: { maya: art('Maya at School Square'), noah: { ...art('Noah at Central Station'), variants: { scared: art('Noah waiting with a tense face'), happy: art('Noah after his sister calls, smiling') } }, alex: art('Alex at Sports Park'), lina: art('Lina on Moonlight Street'), jamie: art('Jamie at Surprise Café') },
      lights: { off: Array.from({ length: 5 }, (_, i) => art(`City light ${i + 1}, unlit`)), on: Array.from({ length: 5 }, (_, i) => art(`City light ${i + 1}, lit`)) },
    },
    locations: [
      { name: 'School Square', pair: 'Happy or Sad?', person: 'Maya', character: 'maya', icon: '▥', tasks: [
        { type: 'choice', story: 'Maya makes a big picture. Her friends clap. Her teacher smiles.', question: 'How does Maya feel?', options: ['angry', 'happy', 'scared'], answer: 1, feeling: 'happy', feedback: 'Maya feels happy. She likes her picture.' },
        { type: 'oral', question: 'What makes you happy?', support: ['I like…', 'I love…', 'My friends…', 'I can…'], button: 'Student answered' },
      ] },
      { name: 'Central Station', pair: 'Scared or Happy?', person: 'Noah', character: 'noah', icon: '≋', tasks: [
        { type: 'choice', mood: 'scared', story: 'Noah is at the station. His sister is late. Where is she? Is she OK?', question: 'How does Noah feel now?', options: ['scared', 'angry', 'happy'], answer: 0, feeling: 'scared', feedback: 'Noah feels scared. He wants his sister to be safe.' },
        { type: 'choice', mood: 'happy', story: 'His sister calls. She is OK! She is on the train. She will be here soon.', question: 'How does Noah feel now?', options: ['sad', 'happy', 'angry'], answer: 1, feeling: 'happy', feedback: 'Noah feels happy. His sister is safe.' },
      ] },
      { name: 'Sports Park', pair: 'Sad or Happy?', person: 'Alex', character: 'alex', icon: '○', tasks: [
        { type: 'choice', story: 'Alex plays football with his team. They do not win. Alex wants to cry.', question: 'How does Alex feel?', options: ['surprised', 'sad', 'happy'], answer: 1, feeling: 'sad', feedback: 'Alex feels sad. He wanted to win.' },
        { type: 'choice', story: 'You sit next to Alex.', question: 'What can you say to Alex?', options: ['“I am here. We can play again.”', '“Go away!”', '“Stop it!”'], answer: 0, feedback: 'You can sit with a friend and listen.' },
      ] },
      { name: 'Moonlight Street', pair: 'Scared and Brave', person: 'Lina', character: 'lina', icon: '☾', tasks: [
        { type: 'choice', story: 'It is dark. Lina hears a big noise behind her.', question: 'How might Lina feel?', options: ['scared', 'happy'], answer: 0, feeling: 'scared', feedback: 'A big noise can make you feel scared.' },
        { type: 'choice', story: 'Lina asks a friend to come with her. She is scared, but she can try.', question: 'Lina can be scared and…', options: ['angry', 'brave'], answer: 1, feeling: 'brave', feedback: 'You can feel scared and be brave, too.' },
        { type: 'oral', question: 'What can you say to a scared friend?', support: ['I am here.', 'Come with me.', 'We can try.', 'I can help.'], button: 'We said it' },
      ] },
      { name: 'Surprise Café', pair: 'A Birthday Surprise', person: 'Jamie', character: 'jamie', icon: '☕', tasks: [
        { type: 'choice', story: 'Jamie opens the café door. Friends jump up. “Happy birthday!”', question: 'How might Jamie feel?', options: ['surprised', 'sad', 'angry'], answer: 0, feeling: 'surprised', feedback: 'Jamie might feel surprised. The friends were hiding!' },
        { type: 'choice', story: 'Oh no! Jamie drops a bag. Three oranges fall out.', question: 'How might Jamie feel now?', options: ['happy', 'sad', 'brave'], answer: 1, feeling: 'sad', feedback: 'Jamie might feel sad. The oranges are on the floor.' },
        { type: 'choice', story: 'The friends help. They pick up the oranges. “Come and eat cake!”', question: 'How might Jamie feel now?', options: ['scared', 'angry', 'happy'], answer: 2, feeling: 'happy', feedback: 'Jamie might feel happy. The friends are kind.' },
      ] },
    ],
    finalSituations: [
      { story: 'Your friend wins a game. You do not win.', options: ['happy', 'sad', 'angry'], question: 'Happy? Sad? Both? Tell your teacher.' },
      { story: 'You get an answer wrong. Your teacher says, “Good try! I can help.”', options: ['sad', 'happy', 'scared', 'brave'], question: 'How might you feel? Tell your teacher.' },
      { story: 'You cannot find your cat. Then you see it asleep in a box.', options: ['scared', 'surprised', 'happy', 'angry'], question: 'How do you feel at first? And now?' },
    ],
    finalSupport: ['I feel…', 'I am…', 'First…, now…', 'Happy and sad!'],
  };
})(globalThis);
