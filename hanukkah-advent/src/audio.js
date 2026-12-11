(function (root) {
  'use strict';
  // One optional, short local effect. No downloads, speech or background loops.
  root.HanukkahAudio = {
    context: null,
    async chime() {
      try {
        const Audio = root.AudioContext || root.webkitAudioContext;
        if (!Audio) return;
        this.context ||= new Audio();
        await this.context.resume();
        const now = this.context.currentTime;
        for (const [offset, frequency] of [[0, 523.25], [0.13, 659.25], [0.26, 783.99]]) {
          const oscillator = this.context.createOscillator();
          const gain = this.context.createGain();
          oscillator.frequency.value = frequency;
          gain.gain.setValueAtTime(0, now + offset);
          gain.gain.linearRampToValueAtTime(0.07, now + offset + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.35);
          oscillator.connect(gain).connect(this.context.destination);
          oscillator.start(now + offset);
          oscillator.stop(now + offset + 0.36);
          oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
        }
      } catch { /* Audio must never block progress. */ }
    },
    mute() { if (this.context) this.context.suspend().catch(() => {}); },
  };
})(globalThis);
