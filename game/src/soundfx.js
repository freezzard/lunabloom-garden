// Lunabloom sound: tiny WebAudio chimes, synthesized live, no assets.
// The context starts on the first player gesture, never before.

var Luna = window.Luna || {};
window.Luna = Luna;

function makeChimeBox() {
  const chimeBox = {
    audioCtx: null,
    enabled: true,
    play: function (kind) {
      const boxEnabled = chimeBox.enabled;
      const startedBox = boxEnabled ? Luna.ensureAudioContext(chimeBox) : null;
      const sounded = startedBox !== null ? Luna.soundChimeKind(startedBox, kind) : 0;
      return sounded;
    },
    toggle: function () {
      chimeBox.enabled = chimeBox.enabled === false;
      return chimeBox.enabled;
    }
  };
  return chimeBox;
};
Luna.makeChimeBox = makeChimeBox;

function ensureAudioContext(chimeBox) {
  const existingCtx = chimeBox.audioCtx;
  const createdCtx = existingCtx === null ? Luna.createAudioContextSafely() : existingCtx;
  chimeBox.audioCtx = createdCtx;
  const resumedCtx = createdCtx !== null && createdCtx.state === "suspended" ? Luna.resumeAudioContext(createdCtx) : createdCtx;
  return resumedCtx;
};
Luna.ensureAudioContext = ensureAudioContext;

function createAudioContextSafely() {
  let freshCtx = null;
  try { freshCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (caughtErr) { freshCtx = null; }
  return freshCtx;
};
Luna.createAudioContextSafely = createAudioContextSafely;

function resumeAudioContext(audioCtx) {
  let resumedCtx = audioCtx;
  try { audioCtx.resume(); } catch (caughtErr) { resumedCtx = audioCtx; }
  return resumedCtx;
};
Luna.resumeAudioContext = resumeAudioContext;

function soundChimeKind(audioCtx, kind) {
  const chimeNotes = {
    plant: [523.25, 659.25],
    water: [392, 329.63],
    harvest: [659.25, 783.99, 1046.5],
    tap: [440],
    night: [261.63, 329.63, 392],
    sell: [783.99, 1046.5]
  };
  const notes = chimeNotes[kind] || chimeNotes.tap;
  let soundedCount = 0;
  for (let noteIndex = 0; noteIndex < notes.length; noteIndex++) {
    const playedNote = Luna.soundSingleNote(audioCtx, notes[noteIndex], noteIndex * 0.09);
    soundedCount += playedNote;
  }
  return soundedCount;
};
Luna.soundChimeKind = soundChimeKind;

function soundSingleNote(audioCtx, frequency, delaySeconds) {
  let soundedNote = 0;
  try {
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    const startAt = audioCtx.currentTime + delaySeconds;
    gainNode.gain.setValueAtTime(0.0001, startAt);
    gainNode.gain.exponentialRampToValueAtTime(0.12, startAt + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.5);
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + 0.55);
    soundedNote = 1;
  } catch (caughtErr) { soundedNote = 0; }
  return soundedNote;
};
Luna.soundSingleNote = soundSingleNote;
