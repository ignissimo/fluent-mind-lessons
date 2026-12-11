(function (root) {
  'use strict';
  // Each entry can replace mount with its own mechanic. Keep IDs stable for saved progress.
  // mount(container, { level, onComplete(teacherConfirmed), onRestart() }) => cleanup()
  function mountPlaceholder(container, context) {
    container.innerHTML = `
      <div class="placeholder-symbol" aria-hidden="true"><span></span><span></span><span></span></div>
      <p class="placeholder-label">Activity placeholder</p>
      <p class="placeholder-copy">This activity will be added later.</p>
      <div class="teacher-panel">
        <p class="teacher-label">TEACHER MODE</p>
        <label class="confirmation"><input type="checkbox" id="teacher-confirm"><span>Teacher: I confirm this activity is complete.</span></label>
        <button id="complete-button" class="primary" disabled>Complete and return</button>
      </div>
      <button id="restart-button" class="quiet">Start this activity again</button>`;
    const checkbox = container.querySelector('#teacher-confirm');
    const complete = container.querySelector('#complete-button');
    checkbox.addEventListener('change', () => { complete.disabled = !checkbox.checked; });
    complete.addEventListener('click', () => { if (checkbox.checked) context.onComplete(true); });
    container.querySelector('#restart-button').addEventListener('click', context.onRestart);
    return () => container.replaceChildren();
  }
  root.HanukkahModules = Object.freeze([
    { id: 1, title: 'The Monsters’ Surprise Party', mount: root.HanukkahParty.mount },
    { id: 2, title: 'Nonsense Detective', mount: root.HanukkahDetectiveA1.mount },
    { id: 3, title: 'The Mystery Guest', mount: root.HanukkahMysteryA1.mount },
    { id: 4, title: 'The Mischievous Light', mount: root.HanukkahLightA1.mount },
    { id: 5, title: 'Jibber-Jabber', mount: root.HanukkahJibberA1.mount },
    { id: 6, title: 'The Word Thief', mount: root.HanukkahWordThief.mount },
    { id: 7, title: 'Broken Story', mount: root.HanukkahBrokenStory.mount },
    { id: 8, title: 'The Museum of Strange Things', mount: root.HanukkahMuseum.mount },
  ]);
})(globalThis);
