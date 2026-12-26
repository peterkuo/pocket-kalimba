'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'pocket-kalimba.language';
const prefsStorageKey = 'pocket-kalimba.prefs';
const SCHEMA_VERSION = 1;

const defaultPrefs = Object.freeze({
  schemaVersion: SCHEMA_VERSION,
  volume: 80,
  tone: 'warm',
  sustain: 'standard',
  labels: 'both',
  haptic: true
});

function loadPrefs() {
  try {
    const raw = localStorage.getItem(prefsStorageKey);
    if (!raw) return { ...defaultPrefs };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...defaultPrefs };
    const vol = Number(parsed.volume);
    return {
      schemaVersion: SCHEMA_VERSION,
      volume: Number.isFinite(vol) ? Math.max(0, Math.min(100, Math.round(vol))) : defaultPrefs.volume,
      tone: ['warm', 'bright', 'soft'].includes(parsed.tone) ? parsed.tone : defaultPrefs.tone,
      sustain: ['standard', 'long'].includes(parsed.sustain) ? parsed.sustain : defaultPrefs.sustain,
      labels: ['both', 'num', 'note'].includes(parsed.labels) ? parsed.labels : defaultPrefs.labels,
      haptic: typeof parsed.haptic === 'boolean' ? parsed.haptic : defaultPrefs.haptic
    };
  } catch {
    return { ...defaultPrefs };
  }
}

function savePrefs(next) {
  try {
    localStorage.setItem(prefsStorageKey, JSON.stringify({ ...next, schemaVersion: SCHEMA_VERSION }));
  } catch {}
}

let prefs = loadPrefs();
let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try {
  choice ||= matchLanguage(localStorage.getItem(langStorageKey));
} catch {}

const synth = new KalimbaSynth();
synth.setVolume(prefs.volume / 100);
synth.setTone(prefs.tone);
synth.setSustain(prefs.sustain);

const language = el('language');
const dialog = el('helpDialog');
const tineBed = el('tineBed');
const songSelect = el('songSelect');
const demoToggle = el('demoToggle');
const demoIconPlay = el('demoIconPlay');
const demoIconStop = el('demoIconStop');
const songReset = el('songReset');
const noteReadout = el('noteReadout');
const stepReadout = el('stepReadout');
const labelToggle = el('labelToggle');
const labelModeText = el('labelModeText');
const holeGlow = el('holeGlow');
const toastEl = el('toast');
const shareFallback = el('shareFallback');
const errorBanner = el('errorBanner');
const volumeRange = el('volumeRange');
const volumeValue = el('volumeValue');
const toneSelect = el('toneSelect');
const sustainSelect = el('sustainSelect');
const hapticToggle = el('hapticToggle');

const tineNodes = [];
const noteToIndex = new Map();
const keyboardToIndex = new Map();
const activePointers = new Map();
const lastPluckAt = new Array(KALIMBA_KEYS.length).fill(0);

let currentSongId = '';
let guideStep = 0;
let isDemoPlaying = false;
let demoTimer = null;
let toastTimer = null;
let glowTimer = null;
let guidePulseTimer = null;

function activeLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function tNow() {
  return messages[activeLang()] || messages.en;
}

function showToast(text) {
  toastEl.textContent = text;
  toastEl.hidden = false;
  if (typeof toastEl.showPopover === 'function') {
    try { toastEl.hidePopover(); } catch {}
    try { toastEl.showPopover(); } catch {}
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    if (typeof toastEl.hidePopover === 'function') {
      try { toastEl.hidePopover(); } catch {}
    }
    toastEl.hidden = true;
  }, 1800);
}

function labelCodeText(mode) {
  if (mode === 'num') return '123';
  if (mode === 'note') return 'CDE';
  return '123·C';
}

function formatJianpuText(item) {
  return item.jianpu + (item.oct === 2 ? '••' : item.oct === 1 ? '•' : '');
}

// Build 17 realistic spring-steel tines
function buildTines() {
  tineBed.replaceChildren();
  tineNodes.length = 0;
  noteToIndex.clear();
  keyboardToIndex.clear();

  KALIMBA_KEYS.forEach((item, index) => {
    noteToIndex.set(item.note, index);
    keyboardToIndex.set(item.key, index);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tine' + (item.marked ? ' marked' : '');
    btn.dataset.index = String(index);
    btn.dataset.note = item.note;
    btn.style.setProperty('--tine-len', String(item.len));
    btn.setAttribute('aria-label', item.note + ' (' + formatJianpuText(item) + ')');

    const wrap = document.createElement('span');
    wrap.className = 'tine-label';

    const dots = document.createElement('span');
    dots.className = 'tine-dots';
    dots.setAttribute('aria-hidden', 'true');
    for (let d = 0; d < item.oct; d++) {
      const dot = document.createElement('span');
      dot.className = 'oct-dot';
      dots.append(dot);
    }

    const num = document.createElement('span');
    num.className = 'tine-num';
    num.textContent = item.jianpu;

    const note = document.createElement('span');
    note.className = 'tine-note';
    note.textContent = item.note;

    const hint = document.createElement('span');
    hint.className = 'tine-keyhint';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = item.key.toUpperCase();

    wrap.append(dots, num, note, hint);
    btn.append(wrap);
    btn.addEventListener('click', event => {
      // Keyboard activation via Enter/Space or synthetic click trigger
      if (event.detail === 0) pluck(index, 0.92);
    });

    tineBed.append(btn);
    tineNodes.push(btn);
  });
}

function applyLabelMode(mode) {
  prefs.labels = mode;
  tineBed.dataset.labels = mode;
  labelModeText.textContent = labelCodeText(mode);
  savePrefs(prefs);
}

function getSongById(id) {
  return KALIMBA_SONGS.find(song => song.id === id) || null;
}

function updateGuideUI(pulse = false) {
  clearTimeout(guidePulseTimer);
  for (const node of tineNodes) node.classList.remove('guide', 'guide-pulse');
  const song = getSongById(currentSongId);
  if (!song) {
    stepReadout.textContent = '';
    demoToggle.disabled = true;
    songReset.hidden = true;
    return;
  }
  demoToggle.disabled = false;
  songReset.hidden = false;
  const total = song.steps.length;
  const idx = Math.max(0, Math.min(total - 1, guideStep));
  const paddedCur = String(idx + 1).padStart(2, '0');
  const paddedTot = String(total).padStart(2, '0');
  stepReadout.textContent = paddedCur + '/' + paddedTot;
  const [targetNote] = song.steps[idx];
  const tineIdx = noteToIndex.get(targetNote);
  if (tineIdx !== undefined && tineNodes[tineIdx]) {
    const targetNode = tineNodes[tineIdx];
    targetNode.classList.add('guide');
    if (pulse) {
      void targetNode.offsetWidth;
      targetNode.classList.add('guide-pulse');
      guidePulseTimer = setTimeout(() => targetNode.classList.remove('guide-pulse'), 240);
    }
  }
}

function stopDemo() {
  clearTimeout(demoTimer);
  demoTimer = null;
  isDemoPlaying = false;
  demoToggle.setAttribute('aria-pressed', 'false');
  demoToggle.setAttribute('aria-label', tNow().playDemo);
  demoIconPlay.hidden = false;
  demoIconStop.hidden = true;
}

function scheduleDemoStep() {
  const song = getSongById(currentSongId);
  if (!isDemoPlaying || !song) {
    stopDemo();
    return;
  }
  if (guideStep >= song.steps.length) {
    guideStep = 0;
    stopDemo();
    updateGuideUI();
    showToast(tNow().melodyComplete);
    return;
  }
  const [noteName, beats] = song.steps[guideStep];
  const idx = noteToIndex.get(noteName);
  updateGuideUI(true);
  if (idx !== undefined) {
    pluck(idx, 0.9, true);
  }
  guideStep += 1;
  const beatMs = 60000 / song.bpm;
  demoTimer = setTimeout(scheduleDemoStep, Math.round(beats * beatMs));
}

function startDemo() {
  const song = getSongById(currentSongId);
  if (!song) return;
  if (guideStep >= song.steps.length) guideStep = 0;
  isDemoPlaying = true;
  demoToggle.setAttribute('aria-pressed', 'true');
  demoToggle.setAttribute('aria-label', tNow().stopDemo);
  demoIconPlay.hidden = true;
  demoIconStop.hidden = false;
  scheduleDemoStep();
}

function pluck(index, velocity = 1, fromDemo = false) {
  const item = KALIMBA_KEYS[index];
  const node = tineNodes[index];
  if (!item || !node) return;

  const now = performance.now();
  if (!fromDemo && now - lastPluckAt[index] < 55) return;
  lastPluckAt[index] = now;

  synth.play(item.freq, velocity);

  if (!fromDemo && prefs.haptic && typeof navigator.vibrate === 'function') {
    try { navigator.vibrate(7); } catch {}
  }

  // Trigger clean cantilever vibration without layout shift
  node.classList.remove('vibrating', 'struck');
  void node.offsetWidth;
  node.classList.add('vibrating', 'struck');
  setTimeout(() => node.classList.remove('struck'), 160);

  // Subtle warm pulse in the center soundhole
  holeGlow.classList.add('pulse');
  clearTimeout(glowTimer);
  glowTimer = setTimeout(() => holeGlow.classList.remove('pulse'), 140);

  noteReadout.textContent = item.note + ' · ' + formatJianpuText(item);

  // Advance guided melody when the player plucks the highlighted tine
  if (!fromDemo) {
    if (isDemoPlaying) {
      stopDemo();
      updateGuideUI(false);
    }
    const song = getSongById(currentSongId);
    if (song && guideStep < song.steps.length) {
      const [expectedNote] = song.steps[guideStep];
      if (item.note === expectedNote) {
        guideStep += 1;
        if (guideStep >= song.steps.length) {
          guideStep = 0;
          updateGuideUI(true);
          showToast(tNow().melodyComplete);
        } else {
          updateGuideUI(true);
        }
      }
    }
  }
}

function tineIndexAtPoint(clientX, clientY) {
  const target = document.elementFromPoint(clientX, clientY);
  const tine = target?.closest?.('.tine');
  if (!tine || !tineBed.contains(tine)) return -1;
  const idx = Number(tine.dataset.index);
  return Number.isInteger(idx) ? idx : -1;
}

tineBed.addEventListener('pointerdown', event => {
  if (event.button && event.button !== 0) return;
  const idx = tineIndexAtPoint(event.clientX, event.clientY);
  if (idx < 0) return;
  try { tineBed.setPointerCapture(event.pointerId); } catch {}
  activePointers.set(event.pointerId, idx);
  pluck(idx, event.pressure > 0 ? 0.65 + event.pressure * 0.5 : 0.96);
});

tineBed.addEventListener('pointermove', event => {
  if (!activePointers.has(event.pointerId)) return;
  const idx = tineIndexAtPoint(event.clientX, event.clientY);
  const prev = activePointers.get(event.pointerId);
  if (idx >= 0 && idx !== prev) {
    activePointers.set(event.pointerId, idx);
    pluck(idx, 0.84);
  }
});

function releasePointer(event) {
  activePointers.delete(event.pointerId);
}
tineBed.addEventListener('pointerup', releasePointer);
tineBed.addEventListener('pointercancel', releasePointer);

function populateSelectOptions() {
  const t = tNow();

  const savedSong = currentSongId;
  songSelect.replaceChildren();
  songSelect.add(new Option(t.freePlay, ''));
  for (const song of KALIMBA_SONGS) {
    songSelect.add(new Option(t[song.labelKey], song.id));
  }
  songSelect.value = savedSong;

  toneSelect.replaceChildren(
    new Option(t.toneWarm, 'warm'),
    new Option(t.toneBright, 'bright'),
    new Option(t.toneSoft, 'soft')
  );
  toneSelect.value = prefs.tone;

  sustainSelect.replaceChildren(
    new Option(t.sustainStd, 'standard'),
    new Option(t.sustainLong, 'long')
  );
  sustainSelect.value = prefs.sustain;
}

function translate() {
  const code = activeLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = t.appName;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';

  el('version').textContent = RELEASE + ' · Beta';
  el('language').setAttribute('aria-label', t.language);
  el('help').setAttribute('aria-label', t.help);
  el('close').setAttribute('aria-label', t.close);
  el('songSelect').setAttribute('aria-label', t.melodyLabel);
  el('labelToggle').setAttribute('aria-label', t.labelToggleAria);
  demoToggle.setAttribute('aria-label', isDemoPlaying ? t.stopDemo : t.playDemo);
  songReset.setAttribute('aria-label', t.restartMelody);

  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (t[key]) node.textContent = t[key];
  }

  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'pocket-kalimba', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }

  populateSelectOptions();
  updateGuideUI();
}

// Language selector setup
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) {
  language.add(new Option(text.name, code));
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});

// Controls wiring
labelToggle.onclick = () => {
  const order = ['both', 'num', 'note'];
  const next = order[(order.indexOf(prefs.labels) + 1) % order.length];
  applyLabelMode(next);
};

songSelect.onchange = () => {
  stopDemo();
  currentSongId = songSelect.value;
  guideStep = 0;
  updateGuideUI();
};

demoToggle.onclick = () => {
  if (!currentSongId) return;
  if (isDemoPlaying) stopDemo();
  else startDemo();
};

songReset.onclick = () => {
  if (!currentSongId) return;
  stopDemo();
  guideStep = 0;
  updateGuideUI(true);
};

el('help').onclick = () => {
  shareFallback.hidden = true;
  dialog.showModal();
};

volumeRange.value = String(prefs.volume);
volumeValue.textContent = prefs.volume + '%';
volumeRange.oninput = () => {
  const val = Math.max(0, Math.min(100, Number(volumeRange.value) || 0));
  prefs.volume = val;
  volumeValue.textContent = val + '%';
  synth.setVolume(val / 100);
  savePrefs(prefs);
};

toneSelect.onchange = () => {
  prefs.tone = toneSelect.value;
  synth.setTone(prefs.tone);
  savePrefs(prefs);
};

sustainSelect.onchange = () => {
  prefs.sustain = sustainSelect.value;
  synth.setSustain(prefs.sustain);
  savePrefs(prefs);
};

hapticToggle.checked = prefs.haptic;
hapticToggle.onchange = () => {
  prefs.haptic = hapticToggle.checked;
  savePrefs(prefs);
};

// Share action inside Help dialog top (R053 personal instant instrument)
el('shareBtn').onclick = async () => {
  const t = tNow();
  const shareUrl = location.protocol === 'file:'
    ? 'https://peterkuo.github.io/pocket-kalimba/'
    : location.origin + location.pathname;
  const shareData = { title: t.appName, text: t.shareText, url: shareUrl };
  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(shareUrl);
      shareFallback.hidden = true;
      showToast(t.copied);
      return;
    }
  } catch {}
  shareFallback.textContent = shareUrl;
  shareFallback.hidden = false;
};

// Error recovery button (resets local preferences without forcing reload)
el('errorReset').onclick = () => {
  stopDemo();
  try {
    localStorage.removeItem(prefsStorageKey);
    localStorage.removeItem(langStorageKey);
  } catch {}
  prefs = { ...defaultPrefs };
  synth.setVolume(prefs.volume / 100);
  synth.setTone(prefs.tone);
  synth.setSustain(prefs.sustain);
  volumeRange.value = String(prefs.volume);
  volumeValue.textContent = prefs.volume + '%';
  hapticToggle.checked = prefs.haptic;
  applyLabelMode(prefs.labels);
  choice = undefined;
  translate();
  errorBanner.hidden = true;
  showToast(tNow().prefsResetDone);
};

window.addEventListener('error', () => {
  errorBanner.hidden = false;
});
window.addEventListener('unhandledrejection', () => {
  errorBanner.hidden = false;
});

// Suspend AudioContext and halt active demo when tab moves to background (R020 friendly)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    stopDemo();
    activePointers.clear();
    synth.suspend();
  }
});

// Unified keyboard shortcuts (?, Esc, and Z-M / A-J / Q-E instrument keys)
document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const tag = event.target?.tagName;
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

  if (event.key === '?' && !dialog.open) {
    event.preventDefault();
    shareFallback.hidden = true;
    dialog.showModal();
    return;
  }
  if (dialog.open) return;

  if (event.repeat) return;
  const idx = keyboardToIndex.get(event.key.toLowerCase());
  if (idx !== undefined) {
    event.preventDefault();
    pluck(idx, 0.94);
  }
});

// Boot
buildTines();
applyLabelMode(prefs.labels);
translate();
