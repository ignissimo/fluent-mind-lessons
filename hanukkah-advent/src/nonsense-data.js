(function (root) {
  'use strict';
  // Author-supplied lesson content is separate from round logic.
  root.HanukkahDetectiveContent = {
    title: 'Nonsense Detective',
    intro: 'Something is wrong! Read each sentence, spot the nonsense and help Detective Spark fix it.',
    stages: ['Spot it', 'Fix it', 'Explain it', 'Create it'],
    classify: [
      { text: 'Leo was exhausted, so he stayed up all night to get some rest.', answer: 'nonsense', feedback: 'You can’t get much rest by staying up all night!' },
      { text: 'Nina took an umbrella because dark clouds were gathering outside.', answer: 'sense', feedback: 'Good thinking. It might rain.' },
      { text: 'The waiter brought us the menu after we had paid the bill.', answer: 'nonsense', feedback: 'We normally need the menu before we order and pay.' },
      { text: 'Max whispered because the baby was asleep.', answer: 'sense', feedback: 'That makes perfect sense.' },
      { text: 'Sofia put her winter coat in the freezer to keep it warm.', answer: 'nonsense', feedback: 'A freezer makes things cold, not warm.' },
      { text: 'The train was delayed, so we arrived later than expected.', answer: 'sense', feedback: 'A delay can make you arrive late.' },
    ],
    repairs: [
      { text: 'Oliver was very thirsty, so he made himself a sandwich.', options: ['He drank a glass of water.', 'He put on a warm jacket.', 'He opened the window.'], feedback: 'Right! A drink can help when you are thirsty.', hint: 'What can help someone who is thirsty?' },
      { text: 'It was pouring with rain, so Mia took her sunglasses to stay dry.', options: ['She took an umbrella.', 'She turned on the fan.', 'She put the milk in the fridge.'], feedback: 'Exactly. An umbrella can help you stay dry.', hint: 'What could keep the rain off Mia?' },
      { text: 'We couldn’t hear the film, so Dad turned the volume down.', options: ['He turned the volume up.', 'He switched off the screen.', 'He closed his eyes.'], feedback: 'Correct. Turning the volume up makes the sound louder.', hint: 'How can Dad make the sound louder?' },
      { text: 'Daniel wanted to wake up early, so he set his alarm for midnight.', options: ['He set his alarm for seven in the morning.', 'He hid the alarm under the bed.', 'He stayed awake for three days.'], feedback: 'Good repair! An alarm in the morning can help him wake up early.', hint: 'What time would help Daniel get up for the day?' },
    ],
    explanations: [
      { text: 'Chloe couldn’t find her phone, so she called it from the phone she was looking for.', hint: 'What did she use to make the call?' },
      { text: 'Ben was late for school, so he decided to walk as slowly as possible.', hint: 'Would walking slowly help him arrive sooner?' },
    ],
    speakingSupport: ['It doesn’t make sense because…', 'The problem is that…', 'It would make more sense if…', 'Instead, they should…'],
    creationSupport: ['The ___ decided to ___ because ___.', 'It was strange because ___.', 'This makes no sense because ___.'],
    banks: [
      ['a sleepy dragon', 'a nervous teacher', 'an invisible chef', 'a tiny giant', 'a confused astronaut', 'a very serious cat'],
      ['tried to cook', 'decided to wear', 'bought', 'hid', 'opened', 'used'],
      ['an umbrella underwater', 'ice cream to keep warm', 'a ladder to go downstairs', 'sunglasses in a dark cave', 'a map of their own bedroom', 'a fridge to heat their dinner'],
    ],
  };
})(globalThis);
