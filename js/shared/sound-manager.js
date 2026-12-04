/* Album Tablic — oryginalny system dźwięku interfejsu i nastrojowej muzyki.
   Muzyka jest generowana lokalnie przez Web Audio API — bez zewnętrznych usług i licencjonowanych sampli. */
(function () {
  "use strict";
  if (window.__albumSoundManagerLoaded) return;
  window.__albumSoundManagerLoaded = true;

  const KEY = "albumTablicSoundSettings";
  const defaults = { music: true, effects: true, musicVolume: 0.16, effectsVolume: 0.42 };
  let settings = Object.assign({}, defaults);
  try { settings = Object.assign(settings, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (_) {}
  let audio = null, musicTimer = null, nextBarTime = 0, barIndex = 0, musicGain = null, effectsGain = null;
  const progression = [
    { chord: [60, 64, 67, 71], bass: 36, melody: [76, 79, 83, 79] }, // Cmaj7
    { chord: [57, 60, 64, 67], bass: 33, melody: [76, 79, 81, 79] }, // Am7
    { chord: [50, 53, 57, 60], bass: 38, melody: [74, 77, 81, 77] }, // Dm7
    { chord: [55, 59, 62, 65], bass: 31, melody: [74, 77, 79, 77] }  // G7
  ];
  const beat = 60 / 78;
  const midi = n => 440 * Math.pow(2, (n - 69) / 12);

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (_) {}
    if (musicGain) musicGain.gain.setTargetAtTime(settings.music ? settings.musicVolume : 0, audio.currentTime, .12);
    if (effectsGain) effectsGain.gain.setTargetAtTime(settings.effects ? settings.effectsVolume : 0, audio.currentTime, .04);
  }
  function ensureAudio() {
    if (!audio) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      audio = new Ctx();
      musicGain = audio.createGain(); musicGain.gain.value = 0;
      effectsGain = audio.createGain(); effectsGain.gain.value = 0;
      const musicFilter = audio.createBiquadFilter(); musicFilter.type = "lowpass"; musicFilter.frequency.value = 3600;
      musicGain.connect(musicFilter); musicFilter.connect(audio.destination);
      effectsGain.connect(audio.destination);
      save();
    }
    if (audio.state === "suspended") audio.resume().catch(() => {});
    return true;
  }
  function note(freq, start, duration, volume, type, destination, harmonics) {
    if (!audio) return;
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = type || "sine"; osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + .025);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    osc.connect(gain); gain.connect(destination);
    osc.start(start); osc.stop(start + duration + .035);
    if (harmonics) {
      const overtone = audio.createOscillator(), og = audio.createGain();
      overtone.type = "sine"; overtone.frequency.setValueAtTime(freq * 2.01, start);
      og.gain.setValueAtTime(.0001, start); og.gain.linearRampToValueAtTime(volume * .16, start + .02);
      og.gain.exponentialRampToValueAtTime(.0001, start + duration * .65);
      overtone.connect(og); og.connect(destination); overtone.start(start); overtone.stop(start + duration);
    }
  }
  function scheduleBar(index, start) {
    const part = progression[index % progression.length];
    part.chord.forEach((m, i) => {
      note(midi(m), start + i * .012, beat * 3.65, .025, "triangle", musicGain, true);
    });
    note(midi(part.bass), start, beat * 1.65, .085, "sine", musicGain, false);
    note(midi(part.bass + 7), start + beat * 2, beat * 1.5, .045, "sine", musicGain, false);
    part.melody.forEach((m, i) => {
      note(midi(m), start + beat * (i + .52), beat * .38, .018, "sine", musicGain, true);
    });
    // Bardzo cichy, szczotkowy puls zamiast wyraźnej perkusji.
    for (let i = 0; i < 8; i++) {
      const at = start + i * beat / 2;
      const osc = audio.createOscillator(), g = audio.createGain(), filter = audio.createBiquadFilter();
      osc.type = "triangle"; osc.frequency.value = 7200;
      filter.type = "highpass"; filter.frequency.value = 5200;
      g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(i % 2 ? .0014 : .0022, at + .004);
      g.gain.exponentialRampToValueAtTime(.0001, at + .045);
      osc.connect(filter); filter.connect(g); g.connect(musicGain); osc.start(at); osc.stop(at + .05);
    }
  }
  function startMusic() {
    if (!settings.music || !ensureAudio() || musicTimer) return;
    nextBarTime = audio.currentTime + .12; barIndex = 0;
    const tick = () => {
      if (!audio || !settings.music) return;
      while (nextBarTime < audio.currentTime + 1.1) {
        scheduleBar(barIndex++, nextBarTime);
        nextBarTime += beat * 4;
      }
    };
    tick(); musicTimer = window.setInterval(tick, 220);
    musicGain.gain.setTargetAtTime(settings.musicVolume, audio.currentTime, .8);
  }
  function stopMusic() {
    if (musicTimer) window.clearInterval(musicTimer);
    musicTimer = null;
    if (musicGain && audio) musicGain.gain.setTargetAtTime(0, audio.currentTime, .18);
  }
  function clickSound() {
    if (!settings.effects || !ensureAudio()) return;
    const now = audio.currentTime;
    note(1180, now, .045, .045, "sine", effectsGain, false);
    note(760, now + .012, .055, .018, "triangle", effectsGain, false);
  }
  function pageTurnSound() {
    if (!settings.effects || !ensureAudio()) return;
    const now = audio.currentTime;
    const length = Math.floor(audio.sampleRate * .34);
    const buffer = audio.createBuffer(1, length, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const t = i / length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.6) * (Math.sin(t * Math.PI) * .75 + .25);
    }
    const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
    source.buffer = buffer; filter.type = "lowpass"; filter.frequency.setValueAtTime(2100, now); filter.frequency.exponentialRampToValueAtTime(650, now + .3);
    gain.gain.value = .23; source.connect(filter); filter.connect(gain); gain.connect(effectsGain); source.start(now);
    note(180, now + .015, .18, .018, "sine", effectsGain, false);
  }
  function mountWidget() {
    if (!document.body || document.querySelector(".album-sound-widget")) return;
    const root = document.createElement("details");
    root.className = "album-sound-widget";
    root.innerHTML = '<summary aria-label="Ustawienia dźwięku" title="Dźwięk i muzyka"><span class="sound-widget-icon">♫</span></summary>' +
      '<div class="sound-widget-panel"><div class="sound-widget-title">DŹWIĘK ALBUMU</div>' +
      '<label class="sound-widget-toggle"><input type="checkbox" data-sound="music"><span>Muzyka jazzowa</span></label>' +
      '<label class="sound-widget-range"><span>Głośność muzyki</span><input type="range" min="0" max="0.35" step="0.01" data-volume="music"></label>' +
      '<label class="sound-widget-toggle"><input type="checkbox" data-sound="effects"><span>Efekty przycisków i kart</span></label>' +
      '<label class="sound-widget-range"><span>Głośność efektów</span><input type="range" min="0" max="0.8" step="0.02" data-volume="effects"></label>' +
      '<p class="sound-widget-note">Muzyka uruchomi się po pierwszym dotknięciu ekranu.</p></div>';
    document.body.appendChild(root);
    root.querySelector('[data-sound="music"]').checked = !!settings.music;
    root.querySelector('[data-sound="effects"]').checked = !!settings.effects;
    root.querySelector('[data-volume="music"]').value = settings.musicVolume;
    root.querySelector('[data-volume="effects"]').value = settings.effectsVolume;
    root.addEventListener("change", event => {
      const el = event.target;
      if (el.dataset.sound) settings[el.dataset.sound] = el.checked;
      if (el.dataset.volume) settings[el.dataset.volume + "Volume"] = Number(el.value);
      save();
      if (settings.music) startMusic(); else stopMusic();
    });
  }
  function firstGesture() {
    if (!ensureAudio()) return;
    if (settings.music) startMusic();
    document.removeEventListener("pointerdown", firstGesture, true);
    document.removeEventListener("keydown", firstGesture, true);
  }
  document.addEventListener("pointerdown", firstGesture, true);
  document.addEventListener("keydown", firstGesture, true);

  // Mobile browsers may suspend Web Audio when the PWA is backgrounded.
  function resumeAfterBackground() {
    if (!audio || document.visibilityState === "hidden") return;
    if (audio.state === "suspended") {
      audio.resume().then(() => {
        if (settings.music) {
          if (!musicTimer) startMusic();
          else nextBarTime = audio.currentTime + .12;
        }
      }).catch(() => {});
    } else if (settings.music && !musicTimer) {
      startMusic();
    }
  }
  document.addEventListener("visibilitychange", resumeAfterBackground);
  window.addEventListener("pageshow", resumeAfterBackground);
  document.addEventListener("click", event => {
    const target = event.target;
    if (!target || !target.closest || target.closest(".album-sound-widget")) return;
    const button = target.closest("button, .album-page-nav, .action, .tab, .start-menu-option");
    if (!button || button.disabled) return;
    if (button.id === "album-previous" || button.id === "album-next" ||
        button.id === "album-frontmatter-next" || button.closest(".album-frontmatter-navigation") ||
        button.closest("#album-pagination") || button.closest("[id^='friend-pagination']")) pageTurnSound();
    else clickSound();
  }, true);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountWidget, { once: true });
  else mountWidget();
})();