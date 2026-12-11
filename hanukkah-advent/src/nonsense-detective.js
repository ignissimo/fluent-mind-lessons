(function (root) {
  'use strict';
  function mount(container, { onComplete }) {
    const data = root.HanukkahDetectiveContent;
    let phase = 'intro';
    let index = 0;
    let selection = null;
    let hint = false;
    let confirming = false;
    let draft = '';
    let prompts = [];
    let disposed = false;
    let completed = false;
    const explained = [false, false];
    const answered = { classify: new Set(), repair: new Set() };
    const button = (action, text, style = 'primary') => `<button type="button" class="${style}" data-action="${action}">${text}</button>`;
    const support = lines => `<div class="detective-support"><p class="support-label">Words to help you</p><ul>${lines.map(line => `<li>${line}</li>`).join('')}</ul></div>`;
    const quote = text => `<blockquote class="evidence">${text}</blockquote>`;
    function shuffle() {
      prompts = data.banks.map((bank, i) => {
        const choices = bank.filter(word => word !== prompts[i]);
        return choices[Math.floor(Math.random() * choices.length)];
      });
    }
    shuffle();
    function change(next) {
      phase = next; index = 0; selection = null; hint = false; confirming = false;
      render();
    }
    function stageNumber() {
      return { intro: 0, classify: 0, transition1: 0, repair: 1, transition2: 1, explain: 2, create: 3, reward: 3 }[phase];
    }
    function render(focus = true) {
      if (disposed) return;
      const stage = stageNumber();
      let content = '';
      if (phase === 'intro') {
        content = `<div class="detective-icon" aria-hidden="true"></div><h2 tabindex="-1">Meet Detective Spark</h2><p class="detective-intro">${data.intro}</p>${button('begin', 'Start the investigation')}`;
      } else if (phase === 'classify' || phase === 'repair') {
        const isRepair = phase === 'repair';
        const questions = isRepair ? data.repairs : data.classify;
        const item = questions[index];
        const correct = isRepair ? selection === '0' : selection === item.answer;
        const options = isRepair ? item.options.map((text, id) => ({ id: String(id), text })) : [{ id: 'sense', text: 'Makes sense' }, { id: 'nonsense', text: 'Nonsense!' }];
        // Rotate repairs so the logical answer is not always in the first position.
        if (isRepair) for (let i = 0; i < index % 3; i++) options.unshift(options.pop());
        const choices = options.map(option => `<button type="button" class="secondary answer ${selection === option.id ? 'is-selected' : ''}" data-answer="${option.id}" aria-pressed="${selection === option.id}">${option.text}</button>`).join('');
        content = `<p class="question-count">Sentence ${index + 1} of ${questions.length}</p><h2 tabindex="-1">${isRepair ? 'Fix the Nonsense' : 'Possible or Nonsense?'}</h2>${quote(item.text)}<div class="answer-list ${isRepair ? '' : 'two-answers'}" role="group" aria-label="Choose an answer">${choices}</div>`;
        if (selection !== null) {
          content += `<div class="detective-feedback" role="status"><p><strong>${correct ? 'Good detective work!' : 'Let’s think about it.'}</strong></p><p>${isRepair && !correct ? item.hint : item.feedback}</p>${isRepair && !correct ? '<p class="small">Try again, or talk it through with your teacher and go on.</p>' : ''}</div><div class="button-row detective-actions">${button('retry', 'Try again', 'secondary')}${button('next', 'Next')}</div>`;
        }
      } else if (phase === 'transition1' || phase === 'transition2') {
        content = `<div class="detective-icon" aria-hidden="true"></div><h2 tabindex="-1">${phase === 'transition1' ? 'Good detective work!' : 'The evidence is ready.'}</h2><p class="detective-intro">${phase === 'transition1' ? 'Excellent! You found the suspicious sentences. Now let’s repair the evidence.' : 'The evidence has been repaired. But can you explain the next mysteries?'}</p>${button('continue', 'Continue')}`;
      } else if (phase === 'explain') {
        const item = data.explanations[index];
        content = `<p class="question-count">Mystery ${index + 1} of 2 · Speak with your teacher</p><h2 tabindex="-1">Explain What’s Wrong</h2>${quote(item.text)}<p>Explain the problem. Then suggest a change.</p>${support(data.speakingSupport)}${hint ? `<p class="detective-hint" role="status">${item.hint}</p>` : ''}<div class="button-row detective-actions">${button('hint', 'Show a hint', 'secondary')}${button('retry', 'Try again', 'secondary')}${button('explain', 'Explanation complete')}</div>${confirming ? `<div class="teacher-panel teacher-check" role="group" aria-labelledby="teacher-question"><p class="teacher-label">TEACHER MODE</p><p id="teacher-question" tabindex="-1">Has the student explained the problem and suggested a logical change?</p><div class="button-row detective-actions">${button('teacher-yes', 'Yes, continue')}${button('teacher-no', 'Not yet', 'secondary')}</div></div>` : ''}`;
      } else if (phase === 'create') {
        content = `<h2 tabindex="-1">Create Your Own Nonsense</h2><p>Create one ridiculous sentence. Make it grammatically correct but logically impossible or very silly.</p><div class="word-prompt" aria-live="polite">${prompts.map((word, i) => `<div><span>${['Character', 'Action', 'Object or situation'][i]}</span><strong>${word}</strong></div>`).join('')}</div>${button('shuffle', 'Shuffle', 'secondary')}${support(data.creationSupport)}<label class="draft-label" for="nonsense-sentence">Your sentence <span>(optional — you can say it aloud)</span></label><textarea id="nonsense-sentence" rows="3" placeholder="Write here, or tell your teacher."></textarea><div class="teacher-panel"><p class="teacher-label">TEACHER CONFIRMATION</p><p>Has the student created and shared a silly sentence?</p>${button('created', 'Nonsense created!')}</div>`;
      } else if (phase === 'reward') {
        content = `<div class="detective-badge" aria-hidden="true">✓</div><p class="eyebrow">NONSENSE DETECTIVE</p><h2 tabindex="-1">Case closed!</h2><p>You are a certified Nonsense Detective.</p><p>You spotted strange ideas, repaired silly sentences and created your own nonsense.</p>${draft.trim() ? '<p class="support-label">Your nonsense</p><blockquote class="evidence created-sentence"></blockquote>' : ''}${button('light', 'Light the candle')}`;
      }
      container.innerHTML = `<div class="detective" data-phase="${phase}"><ol class="detective-stages" aria-label="Four investigation stages">${data.stages.map((label, i) => `<li ${i === stage ? 'aria-current="step"' : ''} class="${i < stage ? 'stage-done' : ''}"><span aria-hidden="true">${i < stage ? '✓' : i + 1}</span>${label}</li>`).join('')}</ol><div class="detective-round">${content}</div></div>`;
      if (phase === 'create') container.querySelector('textarea').value = draft;
      if (phase === 'reward' && draft.trim()) container.querySelector('.created-sentence').textContent = draft.trim();
      if (focus) container.querySelector('h2')?.focus();
    }
    function handleClick(event) {
      if (disposed || completed) return;
      const answer = event.target.closest('[data-answer]');
      if (answer && (phase === 'classify' || phase === 'repair')) {
        selection = answer.dataset.answer;
        answered[phase].add(index);
        render(false);
        container.querySelector(`[data-answer="${selection}"]`).focus();
        return;
      }
      const action = event.target.closest('[data-action]')?.dataset.action;
      if (action === 'begin' && phase === 'intro') change('classify');
      else if (action === 'next' && (phase === 'classify' || phase === 'repair') && selection !== null) {
        const total = phase === 'classify' ? 6 : 4;
        if (index + 1 === total) change(phase === 'classify' ? 'transition1' : 'transition2');
        else { index++; selection = null; render(); }
      } else if (action === 'continue' && phase === 'transition1') change('repair');
      else if (action === 'continue' && phase === 'transition2') change('explain');
      else if (action === 'retry' && ['classify', 'repair', 'explain'].includes(phase)) {
        selection = null; hint = false; confirming = false; render();
      } else if (action === 'hint' && phase === 'explain') {
        hint = true; render(false); container.querySelector('[data-action="hint"]').focus();
      } else if (action === 'explain' && phase === 'explain') {
        confirming = true; render(false); container.querySelector('#teacher-question').focus();
      } else if (action === 'teacher-no' && phase === 'explain') {
        confirming = false; render();
      } else if (action === 'teacher-yes' && phase === 'explain' && confirming) {
        explained[index] = true;
        if (index === 0) { index++; hint = false; confirming = false; render(); }
        else change('create');
      } else if (action === 'shuffle' && phase === 'create') {
        shuffle(); render(false); container.querySelector('[data-action="shuffle"]').focus();
      } else if (action === 'created' && phase === 'create' && explained.every(Boolean)) change('reward');
      else if (action === 'light' && phase === 'reward' && answered.classify.size === 6 && answered.repair.size === 4 && explained.every(Boolean)) {
        completed = true;
        onComplete(true);
      }
    }
    function handleInput(event) { if (event.target.id === 'nonsense-sentence') draft = event.target.value; }
    container.addEventListener('click', handleClick);
    container.addEventListener('input', handleInput);
    render(false);
    return () => {
      disposed = true;
      container.removeEventListener('click', handleClick);
      container.removeEventListener('input', handleInput);
      container.replaceChildren();
    };
  }
  root.HanukkahDetective = { mount };
})(globalThis);
