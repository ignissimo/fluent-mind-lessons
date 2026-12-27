'use strict';
window.HollowLesson = {
  labels: ['Memory', 'Words', 'Evidence', 'Language', 'Your choice'],
  vocab: [
    ['change your mind', 'to start thinking differently'],
    ['find out the truth', 'to learn what really happened'],
    ['pretend to help', 'to act helpful when you have another plan'],
    ['keep someone safe', 'to protect someone from danger']
  ],
  phrases: [
    ['change your mind', 'to start thinking differently', 'I changed my mind after I saw the evidence.'],
    ['find out', 'to learn something new', 'They find out who Belos really is.'],
    ['pretend to', 'to act as if something is true', 'The child pretends to help them.'],
    ['keep someone safe', 'to protect someone from danger', 'Luz wants to keep Hunter safe.'],
    ['trust someone', 'to believe a person is honest or helpful', 'Hunter used to trust Belos.'],
    ['proof', 'information that shows something is true', 'A strong feeling is not always proof.'],
    ['make a choice', 'to decide what to do', 'Hunter needs time to make a choice.'],
    ['ask for help', 'to tell someone you need support', 'It is okay to ask for help.'],
    ['be trapped', 'to be unable to leave a place', 'Luz and Hunter are trapped in a mind.'],
    ['take your time', 'to do something without hurrying', 'Take your time. You do not need to answer now.']
  ],
  evidence: [
    {q: 'The first gallery makes Belos look like a hero. What is a useful next step?', options: ['Believe every picture.', 'Compare the pictures with the deeper memories.', 'Ignore every new clue.'], answer: 1, why: 'The deeper memories show a different story. A picture can leave out important facts.'},
    {q: 'The small masked child seems helpful. Who is the child really?', options: ['A lost child from Hexside.', 'Hunter as a young child.', 'Belos’s own inner self.'], answer: 2, why: 'The child is Inner Belos. Looking harmless does not make someone honest.'},
    {q: 'What does Luz learn about Philip Wittebane?', options: ['Philip and Belos are the same person.', 'Philip is Hunter’s real name.', 'Philip rescued them from the mind.'], answer: 0, why: 'Belos confirms that he used the name Philip. This connects the present to Luz’s earlier trip into the past.'},
    {q: 'What does Hunter learn about himself?', options: ['He is the first Golden Guard.', 'He is a Grimwalker, magically made like someone from Belos’s past.', 'He created the Collector.'], answer: 1, why: 'Hunter is one of several Grimwalkers. This episode does not explain every detail about the person he resembles.'},
    {q: 'Which statement is still a prediction at the end of S2E16?', options: ['Hunter will return and fight Belos tomorrow.', 'The Draining Spell is a danger.', 'Eda and King help Luz and Hunter escape.'], answer: 0, why: 'We do not know Hunter’s next choice. Predictions need words like might; they are not facts yet.'}
  ],
  language: [
    {q: 'Before this journey, Hunter used to ___ Belos.', options: ['trusted', 'trust', 'trusting'], answer: 1, why: 'Use used to + the base verb for a past habit or state. Now his view has changed.'},
    {q: 'At first, Hunter didn’t ___ the whole truth.', options: ['knew', 'knows', 'know'], answer: 2, why: 'After didn’t, use the base verb: know.'},
    {q: 'After this experience, Hunter might ___ some time alone.', options: ['need', 'needs', 'needed'], answer: 0, why: 'After might, use the base verb. This is a possibility, not a confirmed future event.'},
    {q: 'Show a contrast: ___ Hunter is frightened, Luz still tries to help him.', options: ['Because', 'Although', 'So'], answer: 1, why: 'Although joins two contrasting ideas. We might expect fear to make helping difficult.'}
  ],
  choices: [
    {title: 'Give him time', text: 'Let Hunter choose when he is ready to talk.'},
    {title: 'Offer a safe place', text: 'Tell him he can stay with people who want to help.'},
    {title: 'Listen first', text: 'Ask what he needs and listen to his answer.'}
  ],
  oral: [
    'I retold the main events and explained my title idea aloud.',
    'I used two expressions to describe the characters aloud.',
    'I explained which clue changed Hunter’s view and why.',
    'I described Hunter’s old belief, new view and a possible next step aloud.',
    'I explained my choice and gave Hunter a short spoken message.'
  ],
  notes: ['Memory notes', 'My two expressions', 'The strongest clue', 'Before, now and next', 'My message to Hunter'],
  total: 18
};
