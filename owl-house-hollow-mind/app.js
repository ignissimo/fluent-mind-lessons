'use strict';
(() => {
  const D = window.HollowLesson;
  const KEY = 'fm-owl-hollow-mind-v1';
  const $ = id => document.getElementById(id);
  const make = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const shuffle = values => {
    const a = [...values];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  function normalize(raw) {
    const v = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const ids = (list, max) => Array.isArray(list) ? [...new Set(list.filter(i => Number.isInteger(i) && i >= 0 && i < max))] : [];
    const order = ids(v.order, 4);
    const out = {version: 1, page: Number.isInteger(v.page) && v.page >= 0 && v.page < 5 ? v.page : 0,
      match: ids(v.match, 4), order: order.length === 4 ? order : shuffle([0, 1, 2, 3]),
      evidence: {}, language: {}, oral: ids(v.oral, 5), notes: {}, choice: Number.isInteger(v.choice) && v.choice >= 0 && v.choice < 3 ? v.choice : null,
      finished: v.finished === true};
    for (const group of ['evidence', 'language']) D[group].forEach((q, i) => {
      const a = v[group]?.[i];
      if (Number.isInteger(a) && a >= 0 && a < q.options.length) out[group][i] = a;
    });
    for (let i = 0; i < 5; i++) if (typeof v.notes?.[i] === 'string') out.notes[i] = v.notes[i];
    if (out.choice === null) out.oral = out.oral.filter(i => i !== 4);
    return out;
  }
  let state;
  try { state = normalize(JSON.parse(localStorage.getItem(KEY) || 'null')); }
  catch { state = normalize(null); }
  let chosen = null;
  let finishRequested = false;
  const quizRefreshers = [];
  const oralBoxes = [];
  const noteBoxes = [];
  function score() {
    return state.match.length + state.oral.length + ['evidence', 'language'].reduce((n, key) => n + D[key].filter((q, i) => state[key][i] === q.answer).length, 0);
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      $('storageStatus').textContent = 'Your answers and optional notes save in this browser.';
      $('storageStatus').classList.remove('storage-warning');
    } catch {
      $('storageStatus').textContent = 'This browser cannot save your work. Download it before closing the lesson.';
      $('storageStatus').classList.add('storage-warning');
    }
  }
  function remaining() {
    const left = [];
    if (state.match.length < 4) left.push('match all four expressions');
    if (D.evidence.some((q, i) => state.evidence[i] !== q.answer)) left.push('check the evidence answers');
    if (D.language.some((q, i) => state.language[i] !== q.answer)) left.push('check the language answers');
    if (state.oral.length < 5) left.push('complete the spoken task in each stage');
    return left;
  }
  function refreshProgress() {
    const value = score();
    if (value !== D.total) state.finished = false;
    $('progress').style.width = `${value / D.total * 100}%`;
    $('progress').parentElement.setAttribute('aria-valuenow', String(value));
    $('progressText').textContent = `${value} / ${D.total} activities complete · Stage ${state.page + 1} of 5 · You can revisit any stage.`;
    $('result').hidden = !state.finished;
    $('resultSummary').textContent = `${value} / ${D.total} activities complete. Your optional notes stay saved.`;
    $('finishStatus').textContent = finishRequested ? (value === D.total ? (state.finished ? 'Ready to review or download your work.' : 'All activities are ready. Select Finish lesson.') : 'Before finishing: ' + remaining().join('; ') + '.') : '';
    oralBoxes.forEach((box, i) => { box.checked = state.oral.includes(i); box.disabled = i === 4 && state.choice === null; });
  }
  function changed() { refreshProgress(); save(); }
  function go(n, focus = true) {
    if (!Number.isInteger(n) || n < 0 || n > 4) return;
    state.page = n;
    document.querySelectorAll('.screen').forEach((section, i) => { section.hidden = i !== n; });
    [...$('tabs').children].forEach((button, i) => {
      button.classList.toggle('active', i === n);
      if (i === n) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current');
    });
    $('back').disabled = n === 0;
    $('next').hidden = n === 4;
    changed();
    if (focus) { $('heading' + n).focus({preventScroll: true}); window.scrollTo({top: 0, behavior: 'auto'}); }
  }
  D.labels.forEach((label, i) => {
    const b = make('button', label); b.onclick = () => go(i); $('tabs').append(b);
  });
  $('back').onclick = () => go(state.page - 1);
  $('next').onclick = () => go(state.page + 1);
  function buildQuiz(key) {
    D[key].forEach((q, i) => {
      const wrap = make('div', undefined, 'q');
      wrap.append(make('p', `${i + 1}. ${q.q}`, 'question-title'));
      const options = make('div', undefined, 'options');
      options.setAttribute('role', 'group'); options.setAttribute('aria-label', q.q);
      const feedback = make('p', '', 'feedback'); feedback.setAttribute('role', 'status');
      const buttons = q.options.map((text, a) => {
        const b = make('button', text);
        b.onclick = () => { state[key][i] = a; update(); changed(); };
        options.append(b); return b;
      });
      function update() {
        const answer = state[key][i];
        buttons.forEach((b, a) => {
          b.setAttribute('aria-pressed', String(answer === a));
          b.classList.toggle('correct', answer === a && a === q.answer);
          b.classList.toggle('incorrect', answer === a && a !== q.answer);
        });
        feedback.textContent = answer === undefined ? '' : answer === q.answer ? '✓ Correct. ' + q.why : 'Not quite. Try again. Look for a clue in this episode.';
        feedback.className = 'feedback ' + (answer === undefined ? '' : answer === q.answer ? 'good' : 'bad');
      }
      wrap.append(options, feedback); $(key).append(wrap); quizRefreshers.push(update); update();
    });
  }
  buildQuiz('evidence'); buildQuiz('language');
  const terms = [], definitions = [];
  D.vocab.forEach(([term], i) => {
    const b = make('button', term); b.dataset.term = i;
    b.onclick = () => {
      if (state.match.includes(i)) return;
      chosen = i; refreshMatch(); $('matchFeedback').textContent = 'Now choose the meaning.';
      definitions.find(button => !button.disabled)?.focus();
    };
    terms[i] = b; $('terms').append(b);
  });
  state.order.forEach(i => {
    const b = make('button', D.vocab[i][1]); b.dataset.definition = i;
    b.onclick = () => {
      if (state.match.includes(i)) return;
      if (chosen === null || state.match.includes(chosen)) { $('matchFeedback').textContent = 'Choose an expression first.'; return; }
      if (chosen !== i) { $('matchFeedback').textContent = 'Not this meaning. Try another one.'; return; }
      state.match.push(i); chosen = null; refreshMatch(); changed();
      $('matchFeedback').textContent = state.match.length === 4 ? '✓ All four matched. Now use two expressions aloud.' : '✓ Good match. Choose another expression.';
      (terms.find(button => !button.disabled) || oralBoxes[1])?.focus();
    };
    definitions.push(b); $('definitions').append(b);
  });
  function refreshMatch() {
    terms.forEach((b, i) => {
      b.disabled = state.match.includes(i); b.classList.toggle('correct', b.disabled);
      b.classList.toggle('selected', chosen === i); b.setAttribute('aria-pressed', String(chosen === i));
    });
    definitions.forEach(b => { b.disabled = state.match.includes(Number(b.dataset.definition)); b.classList.toggle('correct', b.disabled); });
  }
  document.querySelectorAll('[data-oral]').forEach((slot, i) => {
    const label = make('label', undefined, 'check');
    const box = make('input'); box.type = 'checkbox'; box.id = 'oral' + i;
    box.onchange = () => {
      state.oral = box.checked ? [...new Set([...state.oral, i])] : state.oral.filter(n => n !== i); changed();
    };
    label.append(box, document.createTextNode(D.oral[i])); slot.append(label); oralBoxes[i] = box;
    if (i === 4) slot.append(make('p', 'Choose a way to help before marking the spoken task.', 'subtle'));
  });
  document.querySelectorAll('[data-note]').forEach((slot, i) => {
    const details = make('details'); details.append(make('summary', 'Optional notes · in class or for homework'));
    const label = make('label', D.notes[i]); label.htmlFor = 'note' + i;
    const textarea = make('textarea'); textarea.id = 'note' + i; textarea.value = state.notes[i] || '';
    textarea.placeholder = i === 4 ? 'Optional: write your three-sentence message.' : 'Optional: save a word, sentence or idea.';
    textarea.oninput = () => { state.notes[i] = textarea.value; save(); };
    details.append(label, textarea); slot.append(details); noteBoxes[i] = textarea;
  });
  const choiceButtons = D.choices.map((choice, i) => {
    const b = make('button'); b.append(make('b', choice.title), make('p', choice.text));
    b.onclick = () => {
      if (state.choice !== i) { state.choice = i; state.oral = state.oral.filter(n => n !== 4); }
      refreshChoices(); changed();
    };
    $('choices').append(b); return b;
  });
  function refreshChoices() {
    choiceButtons.forEach((b, i) => { b.setAttribute('aria-pressed', String(state.choice === i)); b.classList.toggle('selected', state.choice === i); });
  }
  D.phrases.forEach(([term, meaning, example]) => {
    const card = make('div', undefined, 'card'); card.append(make('b', term), make('p', meaning), make('p', example, 'hint')); $('phraseList').append(card);
  });
  $('phrases').onclick = () => $('phraseDialog').showModal();
  $('finish').onclick = () => {
    finishRequested = true; state.finished = score() === D.total; changed();
    if (state.finished) { $('result').querySelector('h3').tabIndex = -1; $('result').querySelector('h3').focus(); }
  };
  $('review').onclick = () => go(2);
  function report() {
    const lines = ['FLUENT MIND ADVENTURES', 'BEHIND THE MASK — HOLLOW MIND — S2E16',
      `${score()} / ${D.total} activities complete`, 'Lesson finished: ' + (state.finished ? 'yes' : 'not yet'), '', 'Vocabulary:'];
    D.vocab.forEach(([term, meaning], i) => lines.push(term + ': ' + (state.match.includes(i) ? 'matched — ' + meaning : 'not matched yet')));
    for (const key of ['evidence', 'language']) {
      lines.push('', key === 'evidence' ? 'Evidence answers:' : 'Language answers:');
      D[key].forEach((q, i) => lines.push(`${i + 1}. ${q.q}`, state[key][i] === undefined ? 'Not answered' : q.options[state[key][i]] + (state[key][i] === q.answer ? ' (correct)' : ' (try again)')));
    }
    lines.push('', 'My support choice:', state.choice === null ? 'Not chosen' : D.choices[state.choice].title, '', 'Spoken work:');
    D.oral.forEach((text, i) => lines.push((state.oral.includes(i) ? '[x] ' : '[ ] ') + text));
    lines.push('', 'Optional notes:'); D.notes.forEach((name, i) => lines.push(name + ':', state.notes[i] || '(blank)', ''));
    lines.push('Open answers are for discussion. The app does not assess speech or writing quality. Predictions are ideas, not later-episode facts.');
    return lines.join('\n');
  }
  function download() {
    const url = URL.createObjectURL(new Blob([report()], {type: 'text/plain;charset=utf-8'}));
    const link = make('a'); link.href = url; link.download = 'Hollow_Mind_My_Work.txt'; document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500); $('downloadStatus').textContent = 'Your work download has started.';
  }
  $('saveTop').onclick = download; $('download').onclick = download;
  $('resetOpen').onclick = () => { $('resetBox').hidden = false; $('resetCancel').focus(); };
  $('resetCancel').onclick = () => { $('resetBox').hidden = true; $('resetOpen').focus(); };
  $('resetConfirm').onclick = () => {
    state = normalize(null); chosen = null; finishRequested = false;
    // Keep the current meaning order and buttons aligned after a scoped reset.
    state.order = definitions.map(b => Number(b.dataset.definition));
    noteBoxes.forEach(box => { box.value = ''; }); quizRefreshers.forEach(update => update()); refreshChoices(); refreshMatch();
    $('matchFeedback').textContent = 'Choose an expression first.'; $('resetBox').hidden = true; $('downloadStatus').textContent = ''; go(0);
  };
  refreshMatch(); refreshChoices();
  if (state.match.length === 4) $('matchFeedback').textContent = '✓ All four matched. Now use two expressions aloud.';
  go(state.page, false);
})();
