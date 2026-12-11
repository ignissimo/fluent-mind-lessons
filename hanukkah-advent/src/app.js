(function () {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const SETTINGS_KEY = 'fluentmind:hanukkah-advent:settings:v1';
  let storage;
  try { storage = window.localStorage; } catch { storage = { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); } }; }
  const players = HanukkahPlayers.create(storage);
  let store = null;
  let settings = { sound: false, reduceMotion: false };
  let settingsFailed = false;
  try {
    const saved = JSON.parse(storage.getItem(SETTINGS_KEY));
    settings = { sound: saved?.sound === true, reduceMotion: saved?.reduceMotion === true };
  } catch { settingsFailed = true; }
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let level = null;
  let activeModule = null;
  let activeCandle = null;
  let cleanupModule = null;
  let ignitionTimer = null;
  let hubGeneration = 0;
  let dialogTrigger = null;
  const statusLabels = { 'not-started': 'Not started', started: 'Started', completed: 'Completed' };

  function updateStorageWarning() { $('#storage-warning').hidden = !(store?.saveFailed() || players.saveFailed() || settingsFailed); }
  function renderPlayers() {
    const list = $('#player-list');
    list.replaceChildren();
    for (const player of players.list()) {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'secondary saved-player'; button.dataset.playerId = player.id;
      const name = document.createElement('strong'); name.textContent = player.name;
      const progress = document.createElement('span');
      const count = (Array.isArray(player.progress.candles) ? player.progress.candles : []).slice(0,8).filter(s => s === 'completed').length;
      progress.textContent = `${count} of 8 candles lit · Continue`;
      button.append(name, progress); list.append(button);
    }
    $('#reset-request').disabled = !level;
    updateStorageWarning();
  }
  function selectPlayer(id) {
    const player = players.list().find(entry => entry.id === id);
    if (!player) return;
    stopIgnition(); disposeModule();
    store = HanukkahState.createStore(players.adapter(id));
    $('#players-button').textContent = `Players · ${player.name}`;
    $('#players-button').dataset.playerId = id;
    $('#reset-player-name').textContent = player.name;
    $('#reset-request').disabled = false;
    chooseLevel('A2'); // Historical save namespace; all current lesson content is A1.
  }
  function showPlayers() {
    document.querySelector('dialog[open]')?.close();
    stopIgnition(); disposeModule(); level = null;
    showSection('welcome'); renderPlayers(); $('#player-name').value = ''; $('#player-name').focus();
  }
  function reducedMotion() { return settings.reduceMotion || motionPreference.matches; }
  function applySettings() {
    document.documentElement.dataset.reduceMotion = String(reducedMotion());
    $('#sound-button').textContent = `Sound: ${settings.sound ? 'on' : 'off'}`;
    $('#sound-button').setAttribute('aria-pressed', String(settings.sound));
    $('#sound-setting').checked = settings.sound;
    $('#motion-setting').checked = settings.reduceMotion;
    if (!settings.sound) HanukkahAudio.mute();
  }
  function saveSettings() {
    try { storage.setItem(SETTINGS_KEY, JSON.stringify(settings)); settingsFailed = false; }
    catch { settingsFailed = true; }
    applySettings(); updateStorageWarning();
  }
  function announce(text) { $('#announcement').textContent = text; }
  function disposeModule() {
    if (cleanupModule) cleanupModule();
    cleanupModule = null;
    activeModule = null;
    activeCandle = null;
  }
  function stopIgnition() {
    hubGeneration++;
    clearTimeout(ignitionTimer);
    ignitionTimer = null;
  }
  function showSection(id) {
    for (const name of ['welcome', 'hub', 'activity']) $('#' + name).hidden = name !== id;
  }
  function openDialog(id) {
    const existing = document.querySelector('dialog[open]');
    if (existing) existing.close();
    dialogTrigger = document.activeElement;
    $('#' + id).showModal();
  }
  function completedCount() { return store.get(level).candles.filter(s => s === 'completed').length; }

  function candleMarkup(id, state, shamash = false) {
    const lit = shamash || state === 'completed';
    const label = shamash ? 'Shamash: help and progress' : `Candle ${id}: ${statusLabels[state]}`;
    return `<button class="candle ${shamash ? 'shamash' : ''} ${lit ? 'is-lit' : ''} ${state === 'started' ? 'is-started' : ''}"
      ${shamash ? 'data-shamash' : `data-candle="${id}"`} aria-label="${label}">
      <span class="flame-space" aria-hidden="true"><span class="flame"></span></span>
      <span class="wax" aria-hidden="true"><span class="wick"></span></span>
      <span class="candle-number">${shamash ? '<span class="shamash-long">Shamash</span><span class="shamash-short" aria-hidden="true">Help</span>' : id}</span>
      <span class="candle-state" aria-hidden="true">${shamash ? 'Your helper' : state === 'completed' ? 'Lit' : state === 'started' ? 'Started' : 'Open'}</span>
    </button>`;
  }

  function renderHub() {
    const state = store.get(level);
    const count = completedCount();
    $('#hanukkiah').innerHTML = `<div class="candle-row">${[1, 2, 3, 4].map(id => candleMarkup(id, state.candles[id - 1])).join('')}${candleMarkup(null, null, true)}${[5, 6, 7, 8].map(id => candleMarkup(id, state.candles[id - 1])).join('')}</div><div class="stand" aria-hidden="true"><span></span></div>`;
    $('#progress-label').textContent = `${count} of 8 candles lit`;
    $('#progress-meter').setAttribute('aria-valuenow', String(count));
    $('#progress-fill').style.width = `${count * 12.5}%`;
    $('#finale-button').hidden = count !== 8;
    $('#shamash-progress').textContent = `A1 · ${count} of 8 candles lit.`;
    $('#shamash-finale').hidden = count !== 8;
    updateStorageWarning();
  }

  function showFinale() {
    if (!level || completedCount() !== 8) return;
    $('#finale-level').textContent = 'All eight candles are lit.';
    openDialog('finale-dialog');
    store.markFinaleSeen(level);
    updateStorageWarning();
  }

  function igniteNext(generation) {
    if (generation !== hubGeneration || $('#hub').hidden) return;
    const id = store.takeIgnition(level);
    updateStorageWarning();
    if (id === null) {
      if (store.needsFinale(level) && !document.querySelector('dialog[open]')) showFinale();
      return;
    }
    const candle = $(`[data-candle="${id}"]`);
    announce(`Candle ${id} is now lit. ${completedCount()} of 8 candles lit.`);
    if (settings.sound) HanukkahAudio.chime();
    if (reducedMotion()) { igniteNext(generation); return; }
    candle.classList.add('is-igniting');
    ignitionTimer = setTimeout(() => {
      ignitionTimer = null;
      candle.classList.remove('is-igniting');
      igniteNext(generation);
    }, 950);
  }

  function showHub(focusId) {
    disposeModule(); stopIgnition();
    showSection('hub'); renderHub();
    const focusTarget = focusId ? $(`[data-candle="${focusId}"]`) : $('#hub-title');
    focusTarget.focus();
    // Let the hub paint before the first lighting animation begins.
    const generation = hubGeneration;
    requestAnimationFrame(() => { if (generation === hubGeneration) igniteNext(generation); });
  }

  function chooseLevel(nextLevel) {
    if (nextLevel !== 'A2') return;
    level = nextLevel;
    showHub();
  }

  function openActivity(id) {
    const module = HanukkahModules.find(entry => entry.id === id);
    if (!module || !level) return;
    stopIgnition(); disposeModule();
    store.start(level, id);
    const saveLevel = level;
    const moduleLevel = 'A1';
    const round = {};
    activeModule = round;
    activeCandle = id;
    showSection('activity');
    $('#activity-eyebrow').textContent = `${moduleLevel} · CANDLE ${id} OF 8`;
    $('#activity-title').textContent = module.title || `Candle ${id}`;
    cleanupModule = module.mount($('#module-root'), {
      level: moduleLevel,
      roundStorage: players.roundStorage($('#players-button').dataset.playerId, `candle-${id}-a1`),
      onComplete(teacherConfirmed) {
        if (activeModule !== round || level !== saveLevel || teacherConfirmed !== true) return;
        store.complete(level, id, true);
        showHub(id);
      },
      onRestart() { if (activeModule === round) openActivity(id); },
    });
    $('#activity-title').focus(); updateStorageWarning();
  }

  $('#player-form').addEventListener('submit', event => {
    event.preventDefault();
    const name = $('#player-name').value.trim();
    if (!name) { $('#player-name').focus(); return; }
    selectPlayer(players.add(name).id);
  });
  $('#players-button').addEventListener('click', showPlayers);
  $('#player-list').addEventListener('click', event => {
    const button = event.target.closest('[data-player-id]');
    if (button) selectPlayer(button.dataset.playerId);
  });
  $('#hanukkiah').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-shamash')) openDialog('shamash-dialog');
    else if (button.dataset.candle) openActivity(Number(button.dataset.candle));
  });
  $('#back-button').addEventListener('click', () => {
    showHub(activeCandle);
  });
  $('#sound-button').addEventListener('click', () => {
    settings.sound = !settings.sound; saveSettings();
    if (settings.sound) HanukkahAudio.chime();
  });
  $('#settings-button').addEventListener('click', () => openDialog('settings-dialog'));
  $('#sound-setting').addEventListener('change', event => {
    settings.sound = event.target.checked; saveSettings();
    if (settings.sound) HanukkahAudio.chime();
  });
  $('#motion-setting').addEventListener('change', event => { settings.reduceMotion = event.target.checked; saveSettings(); });
  motionPreference.addEventListener('change', applySettings);
  $('#reset-request').addEventListener('click', () => {
    $('#reset-request').hidden = true; $('#reset-confirm').hidden = false; $('#reset-cancel').focus();
  });
  function cancelReset() { $('#reset-request').hidden = false; $('#reset-confirm').hidden = true; }
  $('#reset-cancel').addEventListener('click', () => { cancelReset(); $('#reset-request').focus(); });
  $('#reset-confirm-button').addEventListener('click', () => {
    if (!level || !store) return;
    stopIgnition(); players.clearRounds($('#players-button').dataset.playerId); store.resetAll(); cancelReset(); $('#settings-dialog').close();
    if (level) showHub();
    else { disposeModule(); showSection('welcome'); $('#start-button').focus(); }
    updateStorageWarning(); announce('Your progress has been reset.');
  });
  $('#finale-button').addEventListener('click', showFinale);
  $('#shamash-finale').addEventListener('click', showFinale);
  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('close', () => {
    if (dialog.id === 'settings-dialog') cancelReset();
    if (dialogTrigger?.isConnected && !dialogTrigger.closest('[hidden]')) dialogTrigger.focus();
    // If the last lighting finished while help/settings was open, show the finale after closing.
    if (level && !$('#hub').hidden) queueMicrotask(() => {
      if (!document.querySelector('dialog[open]') && !ignitionTimer && store.needsFinale(level)) showFinale();
    });
  }));
  applySettings(); renderPlayers(); updateStorageWarning();
})();
