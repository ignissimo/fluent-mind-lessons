(function (root) {
  'use strict';
  let finalBag = [];
  let lastFinal = null;
  function drawFinal(count) {
    if (!finalBag.length) {
      finalBag = Array.from({ length: count }, (_, i) => i);
      for (let i = count - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [finalBag[i], finalBag[j]] = [finalBag[j], finalBag[i]]; }
      if (finalBag[count - 1] === lastFinal) [finalBag[0], finalBag[count - 1]] = [finalBag[count - 1], finalBag[0]];
    }
    lastFinal = finalBag.pop();
    return lastFinal;
  }
  const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  function mount(container, { onComplete }) {
    const data = root.HanukkahCityContent;
    const visits = data.locations.map(() => ({ step: 0, selection: null, done: false }));
    const finalIndex = drawFinal(data.finalSituations.length);
    const selectedFeelings = new Set();
    let view = 'intro';
    let active = 0;
    let explained = false;
    let disposed = false;
    let completed = false;
    const button = (action, text, style = 'primary', extra = '') => `<button type="button" class="${style}" data-city-action="${action}" ${extra}>${text}</button>`;
    const allVisited = () => visits.every(visit => visit.done);
    const litCount = () => visits.filter(visit => visit.done).length;
    function art(slot, config, fallback, classes = '') {
      return `<span class="city-art ${classes}" data-art-slot="${slot}">${config?.src ? `<img src="${escape(config.src)}" alt="${escape(config.alt || '')}">` : `<span class="city-art-fallback" aria-hidden="true">${fallback}</span>`}</span>`;
    }
    function support(lines) { return `<div class="detective-support"><p class="support-label">Words to help you</p><ul>${lines.map(line => `<li>${line}</li>`).join('')}</ul></div>`; }
    function wordLights() { return `<div class="city-words" role="list" aria-label="Six feelings">${data.words.map(word => `<span class="city-word-light" role="listitem">${word}</span>`).join('')}</div>`; }
    function map(reward = false) {
      return `<div class="city-map ${reward ? 'city-celebration' : ''}">${art('map', data.art.map, '<i></i><i></i><i></i><i></i><i></i>', 'city-skyline')}<ol class="city-route" aria-label="City route">${data.locations.map((place, i) => {
        const done = visits[i].done;
        const unlocked = !done && visits.slice(0, i).every(visit => visit.done);
        return `<li class="${done ? 'route-done' : ''}"><button type="button" class="city-location ${done ? 'city-restored' : ''}" data-city-location="${i}" ${reward || !unlocked ? 'disabled' : ''} aria-label="${place.name}: ${done ? 'light restored' : unlocked ? 'visit next' : 'not yet'}">${art(`location:${i}`, data.art.locations[i], place.icon, 'city-location-art')}${art(`light:${i}:${done ? 'on' : 'off'}`, data.art.lights[done ? 'on' : 'off'][i], '✦', `city-light ${done ? 'city-light-on' : ''}`)}<span class="city-place-name">${place.name}</span><span class="city-place-state">${done ? 'Light restored' : unlocked ? 'Visit next' : 'Not yet'}</span></button></li>`;
      }).join('')}</ol></div>`;
    }
    function render(focus = true) {
      if (disposed) return;
      let content = '';
      const mapButton = button('map', 'Back to the city map', 'quiet');
      if (view === 'intro') {
        content = `<div class="city-intro-icon" aria-hidden="true">✦</div><h2 tabindex="-1">Become a Feelings Guide</h2><p class="detective-intro">${data.intro}</p>${button('enter', 'Enter the city')}`;
      } else if (view === 'map') {
        content = `<h2 tabindex="-1">Feelings City</h2><p>Follow the path. Help your new friends.</p><p class="city-route-count" role="status">${litCount()} of 5 city lights restored</p>${map()}${allVisited() ? `<p>Five lights are on. Let’s help the city!</p>${button('final', 'Light up the city')}` : ''}`;
      } else if (view === 'location') {
        const place = data.locations[active];
        const visit = visits[active];
        const task = place.tasks[visit.step];
        const character = data.art.characters[place.character];
        const mood = task.mood || 'listening';
        const variant = character.variants?.[mood];
        const characterArt = variant?.src ? variant : character;
        const face = mood === 'scared' ? ':|' : mood === 'happy' ? ':)' : place.person[0];
        const characterCard = `<div class="city-character mood-${mood}" data-character-state="${mood}">${art(`character:${place.character}`, characterArt, face, 'city-portrait')}<div><strong>${place.person}</strong><span>${task.mood && visit.selection !== null ? `Feeling ${mood}` : place.name}</span></div></div>`;
        content = `${mapButton}<p class="question-count">Stop ${active + 1} of 5 · ${place.name}</p><h2 tabindex="-1">${place.pair}</h2>${characterCard}`;
        if (task.type === 'choice') {
          content += `<p class="city-story">${task.story}</p><h3 class="city-question">${task.question}</h3><div class="answer-list" role="group" aria-label="Choose a possible feeling or response">${task.options.map((option, i) => `<button type="button" class="secondary answer ${visit.selection === i ? 'is-selected' : ''}" data-city-answer="${i}" aria-pressed="${visit.selection === i}">${option}</button>`).join('')}</div>`;
          if (visit.selection !== null) {
            content += `<div class="detective-feedback" role="status"><p><strong>${visit.selection === task.answer ? 'Let’s name it.' : 'Let’s look together.'}</strong></p><p>${task.feedback}</p>${task.feeling && data.definitions[task.feeling] ? `<p class="city-definition"><strong>${task.feeling}</strong> · ${data.definitions[task.feeling]}</p>` : ''}${visit.selection !== task.answer ? '<p class="small">Try again, or ask your teacher.</p>' : ''}</div><div class="button-row detective-actions">${button('retry', 'Try again', 'secondary')}${button('next', 'Next')}</div>`;
          }
        } else {
          content += `<h3 class="city-question">${task.question}</h3>${support(task.support)}<div class="teacher-panel"><p class="teacher-label">TEACHER CONFIRMATION</p><p>Listen to the child, then confirm.</p>${button('oral', task.button)}</div>`;
        }
      } else if (view === 'final') {
        const situation = data.finalSituations[finalIndex];
        content = `${mapButton}<h2 tabindex="-1">Light up the city</h2>${wordLights()}<blockquote class="evidence city-final-situation">${situation.story}</blockquote><h3 class="city-question">${situation.question}</h3><p>Choose a feeling. You can choose two! Tell your teacher. There is no one right answer.</p><div class="city-feeling-choices" role="group" aria-label="Possible feelings">${situation.options.map(word => `<button type="button" class="secondary answer ${selectedFeelings.has(word) ? 'is-selected' : ''}" data-final-feeling="${word}" aria-pressed="${selectedFeelings.has(word)}">${word}</button>`).join('')}</div>${support(data.finalSupport)}<div class="teacher-panel"><p class="teacher-label">TEACHER CONFIRMATION</p><p>Has the student explained the feelings they chose?</p>${button('explain-final', 'Feelings explained', 'primary', selectedFeelings.size ? '' : 'disabled')}<p class="small">Choose at least one feeling before confirming.</p></div>`;
      } else if (view === 'reward') {
        content = `<h2 tabindex="-1">The lights are back!</h2><p>Our city has its lights! We can name our feelings.</p>${map(true)}${wordLights()}<div class="city-reward"><p class="eyebrow">FEELINGS GUIDE</p><p>You listened. You helped. The city has its lights!</p>${button('light', 'Light the second candle')}</div>`;
      }
      container.innerHTML = `<div class="feelings-city detective" data-city-view="${view}">${content}</div>`;
      if (focus) container.querySelector('h2')?.focus();
    }
    function finishStep() {
      const visit = visits[active];
      if (visit.step + 1 < data.locations[active].tasks.length) { visit.step++; visit.selection = null; }
      else { visit.done = true; view = 'map'; }
      render();
    }
    function click(event) {
      if (disposed || completed) return;
      const locationButton = event.target.closest('[data-city-location]');
      if (locationButton && view === 'map') {
        const id = Number(locationButton.dataset.cityLocation);
        if (!Number.isInteger(id) || !visits[id] || visits[id].done || !visits.slice(0, id).every(visit => visit.done)) return;
        active = id; view = 'location'; render(); return;
      }
      const answer = event.target.closest('[data-city-answer]');
      if (answer && view === 'location') {
        const task = data.locations[active].tasks[visits[active].step];
        const value = Number(answer.dataset.cityAnswer);
        if (task.type !== 'choice' || !Number.isInteger(value) || !task.options[value]) return;
        visits[active].selection = value; render(false);
        container.querySelector(`[data-city-answer="${value}"]`).focus(); return;
      }
      const feeling = event.target.closest('[data-final-feeling]');
      if (feeling && view === 'final') {
        const word = feeling.dataset.finalFeeling;
        if (!data.finalSituations[finalIndex].options.includes(word)) return;
        if (selectedFeelings.has(word)) selectedFeelings.delete(word); else selectedFeelings.add(word);
        render(false); container.querySelector(`[data-final-feeling="${word}"]`).focus(); return;
      }
      const action = event.target.closest('[data-city-action]')?.dataset.cityAction;
      if (action === 'enter' && view === 'intro') { view = 'map'; render(); }
      else if (action === 'map' && ['location', 'final'].includes(view)) { view = 'map'; render(); }
      else if (action === 'retry' && view === 'location') { visits[active].selection = null; render(); }
      else if ((action === 'next' || action === 'oral') && view === 'location') {
        const task = data.locations[active].tasks[visits[active].step];
        if ((action === 'next' && task.type === 'choice' && visits[active].selection !== null) || (action === 'oral' && task.type === 'oral')) finishStep();
      } else if (action === 'final' && view === 'map' && allVisited()) { view = 'final'; render(); }
      else if (action === 'explain-final' && view === 'final' && allVisited() && selectedFeelings.size) { explained = true; view = 'reward'; render(); }
      else if (action === 'light' && view === 'reward' && allVisited() && explained) { completed = true; onComplete(true); }
    }
    container.addEventListener('click', click);
    render(false);
    return () => { disposed = true; container.removeEventListener('click', click); container.replaceChildren(); };
  }
  root.HanukkahCity = { mount };
})(globalThis);
